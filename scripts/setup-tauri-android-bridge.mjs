import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const androidMainDir = path.join(rootDir, 'src-tauri', 'gen', 'android', 'app', 'src', 'main');
const manifestPath = path.join(androidMainDir, 'AndroidManifest.xml');
const javaPkgDir = path.join(androidMainDir, 'java', 'com', 'daydock', 'app');
const mainActivityPath = path.join(javaPkgDir, 'MainActivity.kt');
const bridgeSrcPath = path.join(rootDir, 'src-tauri', 'android-bridge', 'CalendarBridge.kt');
const bridgeDestPath = path.join(javaPkgDir, 'CalendarBridge.kt');
const proguardPath = path.join(rootDir, 'src-tauri', 'gen', 'android', 'app', 'proguard-rules.pro');

if (!fs.existsSync(androidMainDir)) {
  console.error('Error: src-tauri/gen/android does not exist. Run `npx tauri android init --ci` first.');
  process.exit(1);
}

// 1. Copy CalendarBridge.kt into the generated Android app package
fs.mkdirSync(javaPkgDir, { recursive: true });
fs.copyFileSync(bridgeSrcPath, bridgeDestPath);
console.log('[DayDock Android] Copied CalendarBridge.kt');

// 2. Inject permissions into AndroidManifest.xml (idempotently)
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf8');
  const requiredPermissions = [
    '<uses-permission android:name="android.permission.READ_CALENDAR" />',
    '<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />',
    '<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="29" />',
  ];

  const missing = requiredPermissions.filter((perm) => {
    const nameMatch = perm.match(/android:name="([^"]+)"/);
    return nameMatch && !manifest.includes(nameMatch[1]);
  });

  if (missing.length > 0) {
    manifest = manifest.replace(
      /<application\b/,
      `${missing.map((p) => `    ${p}`).join('\n')}\n    <application`
    );
  }

  // Enable cleartext HTTP traffic for local LAN NAS WebDAV servers (e.g. http://192.168.x.x:5005)
  if (!manifest.includes('android:usesCleartextTraffic')) {
    manifest = manifest.replace(
      /<application\b/,
      '<application\n        android:usesCleartextTraffic="true"'
    );
  }

  fs.writeFileSync(manifestPath, manifest, 'utf8');
  console.log('[DayDock Android] Updated AndroidManifest.xml with calendar/storage permissions');
}

// 3. Patch MainActivity.kt to register window.DayDockAndroidCalendar
const mainActivityCode = `package com.daydock.app

import android.os.Bundle
import android.webkit.WebView

class MainActivity : TauriActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
  }

  override fun onWebViewCreate(webView: WebView) {
    super.onWebViewCreate(webView)
    webView.addJavascriptInterface(CalendarBridge(this), "DayDockAndroidCalendar")
  }
}
`;
fs.writeFileSync(mainActivityPath, mainActivityCode, 'utf8');
console.log('[DayDock Android] Patched MainActivity.kt with DayDockAndroidCalendar WebView bridge');

// 4. Preserve @JavascriptInterface methods in R8/ProGuard release builds
const keepRule = `
# Keep DayDock native Android CalendarContract bridge
-keepattributes JavascriptInterface
-keepclassmembers class com.daydock.app.CalendarBridge {
    @android.webkit.JavascriptInterface <methods>;
}
`;
if (fs.existsSync(proguardPath)) {
  const existing = fs.readFileSync(proguardPath, 'utf8');
  if (!existing.includes('com.daydock.app.CalendarBridge')) {
    fs.appendFileSync(proguardPath, keepRule, 'utf8');
    console.log('[DayDock Android] Appended CalendarBridge keep rules to proguard-rules.pro');
  }
} else {
  fs.writeFileSync(proguardPath, keepRule.trimStart(), 'utf8');
  console.log('[DayDock Android] Created proguard-rules.pro with CalendarBridge keep rules');
}
