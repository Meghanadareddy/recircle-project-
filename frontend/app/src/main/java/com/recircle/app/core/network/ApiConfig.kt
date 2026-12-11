package com.recircle.app.core.network

import com.recircle.app.BuildConfig

/**
 * Global API Network Configuration supporting dynamic IP address updates
 * for external server connections, physical ADB devices, and local emulators.
 */
object ApiConfig {

    /**
     * Default Server IP and Port.
     * - Emulator: "http://10.0.2.2:8000/api/v1/"
     * - Physical Device LAN: "http://192.168.x.x:8000/api/v1/"
     * - Production: "https://api.recircle.com/api/v1/"
     */
    var BASE_URL: String = BuildConfig.API_BASE_URL

    fun getEffectiveBaseUrl(): String {
        return if (BASE_URL.endsWith("/")) BASE_URL else "$BASE_URL/"
    }

    fun setServerIp(ipOrHost: String, port: Int = 8000, isHttps: Boolean = false) {
        val scheme = if (isHttps) "https" else "http"
        BASE_URL = "$scheme://$ipOrHost:$port/api/v1/"
    }
}
