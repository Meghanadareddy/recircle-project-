package com.recircle.app.core.location

import android.annotation.SuppressLint
import android.content.Context
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.Bundle
import android.os.Looper
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeoutOrNull
import kotlin.coroutines.resume

class LocationController(private val context: Context) {

    private val locationManager = context.getSystemService(Context.LOCATION_SERVICE) as LocationManager

    @SuppressLint("MissingPermission")
    fun getLastKnownLocation(): Location? {
        val providers = try {
            locationManager.getProviders(true)
        } catch (_: Exception) {
            emptyList()
        }
        var bestLocation: Location? = null
        for (provider in providers) {
            val l = try {
                locationManager.getLastKnownLocation(provider)
            } catch (_: Exception) {
                null
            } ?: continue
            val isNewer = bestLocation == null || (l.time - bestLocation.time > 60_000L)
            val isMoreAccurate = bestLocation == null || (kotlin.math.abs(l.time - bestLocation.time) <= 60_000L && l.accuracy < bestLocation.accuracy)
            if (isNewer || isMoreAccurate) {
                bestLocation = l
            }
        }
        return bestLocation
    }

    @SuppressLint("MissingPermission")
    suspend fun getCurrentOrLastLocation(timeoutMs: Long = 4500L): Location? {
        val cached = getLastKnownLocation()
        if (cached != null && (System.currentTimeMillis() - cached.time) < 120_000L) {
            return cached
        }

        val fresh = withTimeoutOrNull(timeoutMs) {
            suspendCancellableCoroutine<Location?> { cont ->
                val listeners = mutableListOf<LocationListener>()
                fun finish(loc: Location?) {
                    listeners.forEach {
                        try {
                            locationManager.removeUpdates(it)
                        } catch (_: Exception) {}
                    }
                    listeners.clear()
                    if (cont.isActive) cont.resume(loc)
                }

                val candidateProviders = listOf(
                    LocationManager.NETWORK_PROVIDER,
                    LocationManager.GPS_PROVIDER
                ).filter {
                    try {
                        locationManager.isProviderEnabled(it)
                    } catch (_: Exception) {
                        false
                    }
                }

                if (candidateProviders.isEmpty()) {
                    finish(cached)
                    return@suspendCancellableCoroutine
                }

                for (provider in candidateProviders) {
                    val listener = object : LocationListener {
                        override fun onLocationChanged(location: Location) {
                            finish(location)
                        }
                        @Deprecated("Deprecated in Java")
                        override fun onStatusChanged(provider: String?, status: Int, extras: Bundle?) {}
                        override fun onProviderEnabled(provider: String) {}
                        override fun onProviderDisabled(provider: String) {}
                    }
                    listeners.add(listener)
                    try {
                        locationManager.requestLocationUpdates(
                            provider,
                            0L,
                            0f,
                            listener,
                            Looper.getMainLooper()
                        )
                    } catch (_: Exception) {
                        // Try remaining providers
                    }
                }

                cont.invokeOnCancellation {
                    listeners.forEach {
                        try {
                            locationManager.removeUpdates(it)
                        } catch (_: Exception) {}
                    }
                }
            }
        }
        return fresh ?: cached
    }

    @SuppressLint("MissingPermission")
    fun requestLocationUpdates(): Flow<Location> = callbackFlow {
        val listener = object : LocationListener {
            override fun onLocationChanged(location: Location) {
                trySend(location)
            }
            @Deprecated("Deprecated in Java")
            override fun onStatusChanged(provider: String?, status: Int, extras: Bundle?) {}
            override fun onProviderEnabled(provider: String) {}
            override fun onProviderDisabled(provider: String) {}
        }

        val providers = listOf(LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER)
            .filter { locationManager.isProviderEnabled(it) }

        try {
            providers.forEach { provider ->
                locationManager.requestLocationUpdates(provider, 3000L, 5f, listener, Looper.getMainLooper())
            }
            if (providers.isEmpty()) close()
        } catch (e: Exception) {
            close(e)
        }

        awaitClose {
            locationManager.removeUpdates(listener)
        }
    }
}
