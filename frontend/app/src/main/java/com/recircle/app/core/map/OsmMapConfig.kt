package com.recircle.app.core.map

import android.content.Context
import android.location.Geocoder
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.util.Locale
import java.util.concurrent.ConcurrentHashMap

data class OsmPlaceResult(
    val displayName: String,
    val lat: Double,
    val lng: Double,
    val road: String = "",
    val area: String = "",
    val city: String = "",
    val state: String = "",
    val postcode: String = ""
) {
    val shortLabel: String
        get() {
            val areaFirst = area.split(",").map { it.trim() }.firstOrNull { it.isNotBlank() }
            val cityParts = city.split(",").map { it.trim() }.filter { it.isNotBlank() }
            val combined = (cityParts + listOfNotNull(areaFirst)).distinct()
            return when {
                cityParts.size >= 2 -> "${cityParts[0]}, ${cityParts[1]}"
                combined.size >= 2 -> "${combined[1]}, ${combined[0]}"
                combined.size == 1 -> combined[0]
                road.isNotBlank() -> road
                displayName.isNotBlank() -> displayName.split(",").map { it.trim() }.filter { it.isNotBlank() }.take(2).joinToString(", ")
                else -> "%.4f, %.4f".format(Locale.US, lat, lng)
            }
        }
}

/**
 * Provides free, key-less OpenStreetMap MapLibre Style JSON and Nominatim/Photon geocoding helpers.
 */
object OsmMapConfig {

    private val reverseCache = ConcurrentHashMap<String, OsmPlaceResult>()
    private val plusCodeRegex = Regex("^[A-Z0-9]{4,8}\\+[A-Z0-9]{2,3}$")

    val OSM_STYLE_JSON: String = """
        {
          "version": 8,
          "name": "OpenStreetMap Standard",
          "sources": {
            "osm-tiles": {
              "type": "raster",
              "tiles": [
                "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              ],
              "tileSize": 256,
              "attribution": "© OpenStreetMap contributors"
            }
          },
          "layers": [
            {
              "id": "osm-base-layer",
              "type": "raster",
              "source": "osm-tiles",
              "minzoom": 0,
              "maxzoom": 19
            }
          ]
        }
    """.trimIndent()

    suspend fun searchPlaces(query: String, limit: Int = 5): List<OsmPlaceResult> {
        val trimmed = query.trim()
        if (trimmed.length < 2) return emptyList()

        return withContext(Dispatchers.IO) {
            try {
                val encoded = URLEncoder.encode(trimmed, "UTF-8")
                val url = URL("https://nominatim.openstreetmap.org/search?format=json&q=$encoded&addressdetails=1&accept-language=en&limit=$limit")
                val conn = (url.openConnection() as HttpURLConnection).apply {
                    requestMethod = "GET"
                    setRequestProperty("User-Agent", "ReCircleAndroid/1.0")
                    setRequestProperty("Accept", "application/json")
                    setRequestProperty("Accept-Language", "en")
                    connectTimeout = 8000
                    readTimeout = 8000
                }
                if (conn.responseCode == 200) {
                    val body = conn.inputStream.bufferedReader().use { it.readText() }
                    val arr = JSONArray(body)
                    val results = mutableListOf<OsmPlaceResult>()
                    for (i in 0 until arr.length()) {
                        val item = arr.getJSONObject(i)
                        val addr = item.optJSONObject("address")
                        results.add(parsePlace(item, addr))
                    }
                    if (results.isNotEmpty()) return@withContext results
                }
            } catch (_: Exception) {
                // Fall back to Photon Komoot API
            }

            try {
                val encoded = URLEncoder.encode(trimmed, "UTF-8")
                val url = URL("https://photon.komoot.io/api/?q=$encoded&lang=en&limit=$limit")
                val conn = (url.openConnection() as HttpURLConnection).apply {
                    requestMethod = "GET"
                    setRequestProperty("User-Agent", "ReCircleAndroid/1.0")
                    setRequestProperty("Accept-Language", "en")
                    connectTimeout = 8000
                    readTimeout = 8000
                }
                if (conn.responseCode == 200) {
                    val body = conn.inputStream.bufferedReader().use { it.readText() }
                    val results = parsePhotonFeatures(JSONObject(body))
                    if (results.isNotEmpty()) return@withContext results
                }
            } catch (_: Exception) {
                // Ignore fallback errors
            }

            emptyList()
        }
    }

    suspend fun reverseGeocode(lat: Double, lng: Double): OsmPlaceResult? {
        val cacheKey = String.format(Locale.US, "%.4f,%.4f", lat, lng)
        reverseCache[cacheKey]?.let { return it }

        return withContext(Dispatchers.IO) {
            try {
                val url = URL("https://nominatim.openstreetmap.org/reverse?format=json&lat=$lat&lon=$lng&addressdetails=1&accept-language=en")
                val conn = (url.openConnection() as HttpURLConnection).apply {
                    requestMethod = "GET"
                    setRequestProperty("User-Agent", "ReCircleAndroid/1.0")
                    setRequestProperty("Accept", "application/json")
                    setRequestProperty("Accept-Language", "en")
                    connectTimeout = 8000
                    readTimeout = 8000
                }
                if (conn.responseCode == 200) {
                    val body = conn.inputStream.bufferedReader().use { it.readText() }
                    val item = JSONObject(body)
                    val addr = item.optJSONObject("address")
                    val parsed = parsePlace(item, addr, lat, lng)
                    reverseCache[cacheKey] = parsed
                    return@withContext parsed
                }
            } catch (_: Exception) {
                // Fall back to Photon Komoot reverse endpoint
            }

            try {
                val url = URL("https://photon.komoot.io/reverse?lat=$lat&lon=$lng&lang=en")
                val conn = (url.openConnection() as HttpURLConnection).apply {
                    requestMethod = "GET"
                    setRequestProperty("User-Agent", "ReCircleAndroid/1.0")
                    setRequestProperty("Accept-Language", "en")
                    connectTimeout = 8000
                    readTimeout = 8000
                }
                if (conn.responseCode == 200) {
                    val body = conn.inputStream.bufferedReader().use { it.readText() }
                    val parsed = parsePhotonFeatures(JSONObject(body), lat, lng).firstOrNull()
                    if (parsed != null) {
                        reverseCache[cacheKey] = parsed
                        return@withContext parsed
                    }
                }
            } catch (_: Exception) {
                // Ignore Photon fallback errors
            }
            null
        }
    }

    suspend fun resolveLocationAddress(context: Context, lat: Double, lng: Double): OsmPlaceResult? {
        reverseGeocode(lat, lng)?.let { return it }

        val cacheKey = String.format(Locale.US, "%.4f,%.4f", lat, lng)
        return withContext(Dispatchers.IO) {
            try {
                val geocoder = Geocoder(context.applicationContext, Locale.ENGLISH)
                @Suppress("DEPRECATION")
                val addresses = geocoder.getFromLocation(lat, lng, 1)
                if (!addresses.isNullOrEmpty()) {
                    val addr = addresses[0]
                    val feature = addr.featureName?.takeUnless { isPlusCode(it) || it.equals("Unnamed Road", true) }
                    val road = listOfNotNull(
                        addr.thoroughfare?.takeUnless { isPlusCode(it) || it.equals("Unnamed Road", true) },
                        feature
                    ).distinct().joinToString(", ")
                    val area = addr.subLocality?.takeUnless { isPlusCode(it) }.orEmpty()
                    val cityRaw = addr.locality ?: addr.subAdminArea ?: ""
                    val state = addr.adminArea.orEmpty()
                    val postcode = addr.postalCode.orEmpty()
                    val line0 = addr.getAddressLine(0)?.takeUnless { it.isBlank() }.orEmpty()
                    val display = line0.ifBlank {
                        listOf(road, area, cityRaw, state).filter { it.isNotBlank() }.joinToString(", ")
                    }
                    if (display.isNotBlank() || cityRaw.isNotBlank() || area.isNotBlank()) {
                        val parsed = OsmPlaceResult(
                            displayName = display,
                            lat = lat,
                            lng = lng,
                            road = road.ifBlank { area },
                            area = area.ifBlank { cityRaw },
                            city = cityRaw.ifBlank { area },
                            state = state,
                            postcode = postcode
                        )
                        reverseCache[cacheKey] = parsed
                        return@withContext parsed
                    }
                }
            } catch (_: Exception) {
                // Geocoder unavailable on device
            }
            null
        }
    }

    private fun parsePhotonFeatures(
        root: JSONObject,
        fallbackLat: Double? = null,
        fallbackLng: Double? = null
    ): List<OsmPlaceResult> {
        val features = root.optJSONArray("features") ?: return emptyList()
        val results = mutableListOf<OsmPlaceResult>()
        for (i in 0 until features.length()) {
            val feat = features.getJSONObject(i)
            val props = feat.optJSONObject("properties") ?: JSONObject()
            val coords = feat.optJSONObject("geometry")?.optJSONArray("coordinates")
            val lng = if (coords != null && coords.length() >= 2) coords.getDouble(0) else (fallbackLng ?: continue)
            val lat = if (coords != null && coords.length() >= 2) coords.getDouble(1) else (fallbackLat ?: continue)
            val street = props.optString("street").ifBlank { props.optString("name") }
            val district = props.optString("district").ifBlank { props.optString("locality") }
            val county = props.optString("county")
            val cityProp = props.optString("city")
            val state = props.optString("state")
            val postcode = props.optString("postcode")
            val cityResolved = when {
                district.isNotBlank() && cityProp.isNotBlank() && !district.equals(cityProp, true) -> "$district, $cityProp"
                cityProp.isNotBlank() -> cityProp
                district.isNotBlank() && county.isNotBlank() && !district.equals(county, true) -> "$district, $county"
                county.isNotBlank() -> county
                else -> district
            }
            val display = listOf(street, district, county, cityProp, state, postcode)
                .filter { it.isNotBlank() }
                .distinct()
                .joinToString(", ")
            results.add(
                OsmPlaceResult(
                    displayName = display.ifBlank { String.format(Locale.US, "%.5f, %.5f", lat, lng) },
                    lat = lat,
                    lng = lng,
                    road = street.ifBlank { district },
                    area = listOf(district, county).filter { it.isNotBlank() }.distinct().joinToString(", "),
                    city = cityResolved,
                    state = state,
                    postcode = postcode
                )
            )
        }
        return results
    }

    private fun parsePlace(
        item: JSONObject,
        addr: JSONObject?,
        fallbackLat: Double = 0.0,
        fallbackLng: Double = 0.0
    ): OsmPlaceResult {
        val lat = item.optString("lat").toDoubleOrNull() ?: fallbackLat
        val lng = item.optString("lon").toDoubleOrNull() ?: fallbackLng
        val micro = firstNonBlank(addr, "road", "pedestrian", "footway", "amenity", "building", "house_name")
        val neighbourhood = firstNonBlank(addr, "neighbourhood", "quarter", "hamlet", "residential", "isolated_dwelling")
        val suburb = firstNonBlank(addr, "suburb", "city_district", "subdistrict", "borough")
        val townOrVillage = firstNonBlank(addr, "town", "village", "municipality", "township")
        val metroCity = firstNonBlank(addr, "city", "county", "state_district")?.let { cleanMetroCity(it) }

        val road = listOfNotNull(micro, neighbourhood, suburb)
            .distinct()
            .take(2)
            .joinToString(", ")
        val area = listOfNotNull(neighbourhood, suburb, townOrVillage)
            .distinct()
            .take(2)
            .joinToString(", ")
        val city = when {
            townOrVillage != null && metroCity != null && !townOrVillage.equals(metroCity, ignoreCase = true) ->
                "$townOrVillage, $metroCity"
            townOrVillage != null -> townOrVillage
            !metroCity.isNullOrBlank() -> metroCity
            !suburb.isNullOrBlank() -> suburb
            else -> ""
        }
        val state = addr?.optString("state").orEmpty()
        val postcode = addr?.optString("postcode").orEmpty()
        val display = item.optString("display_name").ifBlank {
            listOf(road, area, city, state, postcode).filter { it.isNotBlank() }.distinct().joinToString(", ")
        }
        return OsmPlaceResult(
            displayName = display,
            lat = lat,
            lng = lng,
            road = road,
            area = area,
            city = city,
            state = state,
            postcode = postcode
        )
    }

    private fun firstNonBlank(addr: JSONObject?, vararg keys: String): String? {
        if (addr == null) return null
        for (key in keys) {
            val value = addr.optString(key).trim()
            if (value.isNotBlank()) return value
        }
        return null
    }

    private fun cleanMetroCity(value: String): String {
        return value
            .removeSuffix(" Metropolitan Area")
            .removeSuffix(" Metropolitan Region")
            .trim()
    }

    private fun isPlusCode(text: String): Boolean = plusCodeRegex.matches(text.trim())
}
