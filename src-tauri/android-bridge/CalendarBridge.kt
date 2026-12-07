package io.github.apteka81.daydock

import android.Manifest
import android.app.Activity
import android.content.ContentUris
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.CalendarContract
import android.provider.Settings
import android.webkit.JavascriptInterface
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.Calendar

/**
 * Native Android bridge exposed to DayDock's WebView as `window.DayDockAndroidCalendar`.
 * Provides read-only access to Android CalendarContract providers (Google, Samsung, Yandex, DAVx5)
 * using CalendarContract.Instances (expanding recurring events), All Files Access checks on
 * Android 11+, and local Obsidian vault discovery on external storage.
 */
class CalendarBridge(private val activity: Activity) {

    companion object {
        const val REQUEST_CODE_CALENDAR = 4102
        const val REQUEST_CODE_STORAGE = 4103
    }

    @JavascriptInterface
    fun hasCalendarPermission(): Boolean {
        return ContextCompat.checkSelfPermission(
            activity,
            Manifest.permission.READ_CALENDAR
        ) == PackageManager.PERMISSION_GRANTED
    }

    @JavascriptInterface
    fun requestCalendarPermission() {
        activity.runOnUiThread {
            ActivityCompat.requestPermissions(
                activity,
                arrayOf(Manifest.permission.READ_CALENDAR),
                REQUEST_CODE_CALENDAR
            )
        }
    }

    @JavascriptInterface
    fun hasAllFilesAccess(): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            Environment.isExternalStorageManager()
        } else {
            ContextCompat.checkSelfPermission(
                activity,
                Manifest.permission.READ_EXTERNAL_STORAGE
            ) == PackageManager.PERMISSION_GRANTED
        }
    }

    @JavascriptInterface
    fun requestAllFilesAccess() {
        activity.runOnUiThread {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                try {
                    val intent = Intent(
                        Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION,
                        Uri.parse("package:${activity.packageName}")
                    )
                    activity.startActivity(intent)
                } catch (_: Exception) {
                    val fallback = Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION)
                    activity.startActivity(fallback)
                }
            } else {
                ActivityCompat.requestPermissions(
                    activity,
                    arrayOf(
                        Manifest.permission.READ_EXTERNAL_STORAGE,
                        Manifest.permission.WRITE_EXTERNAL_STORAGE
                    ),
                    REQUEST_CODE_STORAGE
                )
            }
        }
    }

    @JavascriptInterface
    fun listCalendars(): String {
        val result = JSONArray()
        if (!hasCalendarPermission()) {
            return result.toString()
        }

        val projection = arrayOf(
            CalendarContract.Calendars._ID,
            CalendarContract.Calendars.CALENDAR_DISPLAY_NAME,
            CalendarContract.Calendars.ACCOUNT_NAME,
            CalendarContract.Calendars.CALENDAR_COLOR
        )

        try {
            activity.contentResolver.query(
                CalendarContract.Calendars.CONTENT_URI,
                projection,
                null,
                null,
                null
            )?.use { cursor ->
                val idIdx = cursor.getColumnIndex(CalendarContract.Calendars._ID)
                val nameIdx = cursor.getColumnIndex(CalendarContract.Calendars.CALENDAR_DISPLAY_NAME)
                val accountIdx = cursor.getColumnIndex(CalendarContract.Calendars.ACCOUNT_NAME)
                val colorIdx = cursor.getColumnIndex(CalendarContract.Calendars.CALENDAR_COLOR)

                while (cursor.moveToNext()) {
                    val calId = if (idIdx >= 0) cursor.getLong(idIdx) else continue
                    val name = if (nameIdx >= 0) cursor.getString(nameIdx) ?: "Calendar" else "Calendar"
                    val account = if (accountIdx >= 0) cursor.getString(accountIdx) ?: "" else ""
                    val colorInt = if (colorIdx >= 0) cursor.getInt(colorIdx) else 0x6366F1
                    val hexColor = String.format("#%06X", 0xFFFFFF and colorInt)

                    val eventCount = countEventsForCalendar(calId)

                    val obj = JSONObject().apply {
                        put("id", calId.toString())
                        put("name", name)
                        put("accountName", account)
                        put("source", "android")
                        put("color", hexColor)
                        put("eventCount", eventCount)
                    }
                    result.put(obj)
                }
            }
        } catch (_: Exception) {
            // Return whatever was collected safely
        }

        return result.toString()
    }

    @JavascriptInterface
    fun readCalendarEvents(calendarId: String): String = getCalendarEvents(calendarId)

    @JavascriptInterface
    fun getCalendarEvents(calendarId: String): String {
        val result = JSONArray()
        if (!hasCalendarPermission()) {
            return result.toString()
        }

        val parsedId = calendarId.toLongOrNull() ?: return result.toString()

        // Expand all regular & recurring event instances within [-1 year, +2 years]
        val startMillis = Calendar.getInstance().apply { add(Calendar.YEAR, -1) }.timeInMillis
        val endMillis = Calendar.getInstance().apply { add(Calendar.YEAR, 2) }.timeInMillis

        val projection = arrayOf(
            CalendarContract.Instances.EVENT_ID,
            CalendarContract.Instances.TITLE,
            CalendarContract.Instances.DESCRIPTION,
            CalendarContract.Instances.BEGIN,
            CalendarContract.Instances.END,
            CalendarContract.Instances.ALL_DAY
        )

        val builder = CalendarContract.Instances.CONTENT_URI.buildUpon()
        ContentUris.appendId(builder, startMillis)
        ContentUris.appendId(builder, endMillis)

        val selection = "${CalendarContract.Instances.CALENDAR_ID} = ?"
        val selectionArgs = arrayOf(parsedId.toString())

        try {
            activity.contentResolver.query(
                builder.build(),
                projection,
                selection,
                selectionArgs,
                "${CalendarContract.Instances.BEGIN} ASC"
            )?.use { cursor ->
                val idIdx = cursor.getColumnIndex(CalendarContract.Instances.EVENT_ID)
                val titleIdx = cursor.getColumnIndex(CalendarContract.Instances.TITLE)
                val descIdx = cursor.getColumnIndex(CalendarContract.Instances.DESCRIPTION)
                val beginIdx = cursor.getColumnIndex(CalendarContract.Instances.BEGIN)
                val endIdx = cursor.getColumnIndex(CalendarContract.Instances.END)
                val allDayIdx = cursor.getColumnIndex(CalendarContract.Instances.ALL_DAY)

                while (cursor.moveToNext()) {
                    val eventId = if (idIdx >= 0) cursor.getLong(idIdx) else continue
                    val title = if (titleIdx >= 0) cursor.getString(titleIdx) ?: "Untitled Event" else "Untitled Event"
                    val description = if (descIdx >= 0) cursor.getString(descIdx) ?: "" else ""
                    val startMs = if (beginIdx >= 0) cursor.getLong(beginIdx) else continue
                    val rawEndMs = if (endIdx >= 0) cursor.getLong(endIdx) else 0L
                    val endMs = if (rawEndMs > startMs) rawEndMs else startMs + 3_600_000L
                    val allDay = if (allDayIdx >= 0) cursor.getInt(allDayIdx) == 1 else false

                    // Unique per recurring instance so repeating occurrences don't overwrite each other
                    val obj = JSONObject().apply {
                        put("id", "${eventId}-${startMs}")
                        put("title", title)
                        put("description", description)
                        put("startMs", startMs)
                        put("endMs", endMs)
                        put("allDay", allDay)
                    }
                    result.put(obj)
                }
            }
        } catch (_: Exception) {
            // Safe fallback
        }

        return result.toString()
    }

    @JavascriptInterface
    fun discoverObsidianVaults(): String {
        val result = JSONArray()
        if (!hasAllFilesAccess()) {
            return result.toString()
        }

        val seenPaths = mutableSetOf<String>()
        val candidateRoots = listOf(
            File("/storage/emulated/0/Documents") to 3,
            File("/storage/emulated/0/Obsidian") to 3,
            File("/storage/emulated/0/Notes") to 3,
            File("/storage/emulated/0") to 2
        )

        for ((root, maxDepth) in candidateRoots) {
            if (root.exists() && root.isDirectory) {
                scanForVaults(root, 0, maxDepth, seenPaths, result)
            }
        }

        return result.toString()
    }

    private fun scanForVaults(
        dir: File,
        depth: Int,
        maxDepth: Int,
        seen: MutableSet<String>,
        out: JSONArray
    ) {
        if (depth > maxDepth) return
        val obsidianDir = File(dir, ".obsidian")
        if (obsidianDir.exists() && obsidianDir.isDirectory) {
            val canonical = try {
                dir.canonicalPath
            } catch (_: Exception) {
                dir.absolutePath
            }
            if (seen.add(canonical)) {
                val noteCount = countMarkdownFiles(dir, 0, 5)
                val obj = JSONObject().apply {
                    put("name", dir.name.ifBlank { "Obsidian Vault" })
                    put("path", canonical)
                    put("noteCount", noteCount)
                    put("source", "android-storage")
                }
                out.put(obj)
            }
            return
        }

        val children = dir.listFiles() ?: return
        for (child in children) {
            if (!child.isDirectory) continue
            val name = child.name
            if (name.startsWith(".") || name == "Android" || name == "DCIM" || name == "Download") {
                continue
            }
            scanForVaults(child, depth + 1, maxDepth, seen, out)
        }
    }

    private fun countMarkdownFiles(dir: File, depth: Int, maxDepth: Int): Int {
        if (depth > maxDepth) return 0
        var count = 0
        val children = dir.listFiles() ?: return 0
        for (child in children) {
            if (child.name.startsWith(".")) continue
            if (child.isDirectory) {
                count += countMarkdownFiles(child, depth + 1, maxDepth)
            } else if (child.isFile && child.name.endsWith(".md", ignoreCase = true)) {
                count++
            }
        }
        return count
    }

    private fun countEventsForCalendar(calendarId: Long): Int {
        val startMillis = Calendar.getInstance().apply { add(Calendar.YEAR, -1) }.timeInMillis
        val endMillis = Calendar.getInstance().apply { add(Calendar.YEAR, 2) }.timeInMillis
        val builder = CalendarContract.Instances.CONTENT_URI.buildUpon()
        ContentUris.appendId(builder, startMillis)
        ContentUris.appendId(builder, endMillis)

        val projection = arrayOf(CalendarContract.Instances.EVENT_ID)
        val selection = "${CalendarContract.Instances.CALENDAR_ID} = ?"
        val args = arrayOf(calendarId.toString())

        return try {
            activity.contentResolver.query(
                builder.build(),
                projection,
                selection,
                args,
                null
            )?.use { it.count } ?: 0
        } catch (_: Exception) {
            0
        }
    }
}
