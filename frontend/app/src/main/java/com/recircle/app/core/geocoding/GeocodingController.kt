package com.recircle.app.core.geocoding

import com.recircle.app.core.map.OsmMapConfig

object GeocodingController {

    suspend fun reverseGeocode(latitude: Double, longitude: Double): String? {
        return OsmMapConfig.reverseGeocode(latitude, longitude)?.displayName
    }
}
