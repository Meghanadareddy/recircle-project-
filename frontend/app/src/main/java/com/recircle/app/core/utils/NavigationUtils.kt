package com.recircle.app.core.utils

import android.content.Context
import android.content.Intent
import android.net.Uri

object NavigationUtils {

    /**
     * Opens an installed external maps application using a standard geo: URI
     * (works with OsmAnd, Organic Maps, Google Maps, etc.) and falls back to OpenStreetMap web directions.
     */
    fun launchExternalNavigation(
        context: Context,
        latitude: Double,
        longitude: Double,
        label: String = "Recycling Center"
    ) {
        try {
            val geoUri = Uri.parse("geo:$latitude,$longitude?q=$latitude,$longitude(${Uri.encode(label)})")
            val mapIntent = Intent(Intent.ACTION_VIEW, geoUri)
            if (mapIntent.resolveActivity(context.packageManager) != null) {
                context.startActivity(Intent.createChooser(mapIntent, "Open in Maps"))
                return
            }
        } catch (_: Exception) {
            // Fall through to browser OpenStreetMap directions
        }

        val osmUri = Uri.parse(
            "https://www.openstreetmap.org/?mlat=$latitude&mlon=$longitude#map=16/$latitude/$longitude"
        )
        val browserIntent = Intent(Intent.ACTION_VIEW, osmUri)
        context.startActivity(browserIntent)
    }

    /**
     * Backward-compatible alias delegating to provider-agnostic external maps navigation.
     */
    fun launchGoogleMapsNavigation(
        context: Context,
        latitude: Double,
        longitude: Double,
        label: String = "Recycling Center"
    ) {
        launchExternalNavigation(context, latitude, longitude, label)
    }
}
