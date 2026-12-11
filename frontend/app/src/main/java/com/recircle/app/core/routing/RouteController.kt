package com.recircle.app.core.routing

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import org.maplibre.android.geometry.LatLng
import java.net.HttpURLConnection
import java.net.URL

data class RouteResult(
    val points: List<LatLng>,
    val distanceKm: Double,
    val durationMinutes: Double
)

object RouteController {

    suspend fun fetchRoute(
        startLat: Double,
        startLng: Double,
        destLat: Double,
        destLng: Double
    ): RouteResult? {
        return withContext(Dispatchers.IO) {
            try {
                val jsonPayload = JSONObject().apply {
                    put("locations", org.json.JSONArray().apply {
                        put(JSONObject().put("lat", startLat).put("lon", startLng))
                        put(JSONObject().put("lat", destLat).put("lon", destLng))
                    })
                    put("costing", "auto")
                    put("directions_options", JSONObject().put("units", "km"))
                }

                val url = URL("https://valhalla1.openstreetmap.de/route")
                val conn = url.openConnection() as HttpURLConnection
                conn.requestMethod = "POST"
                conn.setRequestProperty("Content-Type", "application/json")
                conn.setRequestProperty("User-Agent", "ReCircleAndroid/1.0")
                conn.doOutput = true
                conn.connectTimeout = 8000
                conn.readTimeout = 8000

                conn.outputStream.use { os ->
                    os.write(jsonPayload.toString().toByteArray(Charsets.UTF_8))
                }

                if (conn.responseCode == 200) {
                    val responseText = conn.inputStream.bufferedReader().use { it.readText() }
                    val json = JSONObject(responseText)
                    val trip = json.getJSONObject("trip")
                    val summary = trip.getJSONObject("summary")
                    val distKm = summary.optDouble("length", 0.0)
                    val durationMin = summary.optDouble("time", 0.0) / 60.0

                    val legs = trip.getJSONArray("legs")
                    val pointsList = mutableListOf<LatLng>()

                    if (legs.length() > 0) {
                        val shapeStr = legs.getJSONObject(0).getString("shape")
                        val decoded = decodeValhallaPolyline(shapeStr)
                        pointsList.addAll(decoded)
                    }

                    if (pointsList.isEmpty()) {
                        pointsList.add(LatLng(startLat, startLng))
                        pointsList.add(LatLng(destLat, destLng))
                    }

                    RouteResult(
                        points = pointsList,
                        distanceKm = distKm,
                        durationMinutes = durationMin
                    )
                } else {
                    fallbackDirectRoute(startLat, startLng, destLat, destLng)
                }
            } catch (e: Exception) {
                fallbackDirectRoute(startLat, startLng, destLat, destLng)
            }
        }
    }

    private fun fallbackDirectRoute(
        startLat: Double, startLng: Double, destLat: Double, destLng: Double
    ): RouteResult {
        val points = listOf(LatLng(startLat, startLng), LatLng(destLat, destLng))
        return RouteResult(points = points, distanceKm = 0.0, durationMinutes = 0.0)
    }

    private fun decodeValhallaPolyline(encoded: String, precision: Double = 1e6): List<LatLng> {
        val poly = mutableListOf<LatLng>()
        var index = 0
        val len = encoded.length
        var lat = 0
        var lng = 0

        while (index < len) {
            var b: Int
            var shift = 0
            var result = 0
            do {
                b = encoded[index++].code - 63
                result = result or (b and 0x1f shl shift)
                shift += 5
            } while (b >= 0x20)
            val dlat = if (result and 1 != 0) (result shr 1).inv() else result shr 1
            lat += dlat

            shift = 0
            result = 0
            do {
                b = encoded[index++].code - 63
                result = result or (b and 0x1f shl shift)
                shift += 5
            } while (b >= 0x20)
            val dlng = if (result and 1 != 0) (result shr 1).inv() else result shr 1
            lng += dlng

            val pLat = lat / precision
            val pLng = lng / precision
            poly.add(LatLng(pLat, pLng))
        }
        return poly
    }
}
