package com.example.planhub

interface Platform {
    val name: String
}

expect fun getPlatform(): Platform
