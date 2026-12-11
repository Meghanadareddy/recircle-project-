package com.recircle.app.ui.components

import android.content.Context
import android.content.res.Configuration
import android.graphics.Color
import android.location.Location
import android.os.Bundle
import android.util.AttributeSet
import android.view.LayoutInflater
import android.view.View
import android.widget.FrameLayout
import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.LifecycleOwner
import com.recircle.app.R
import com.recircle.app.core.location.LocationController
import com.recircle.app.core.map.OsmMapConfig
import com.recircle.app.core.map.ReCMarkerFactory
import com.recircle.app.core.routing.RouteController
import com.recircle.app.core.utils.NavigationUtils
import com.recircle.app.data.model.response.FactoryResponse
import com.recircle.app.databinding.RecMapViewLayoutBinding
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import org.maplibre.android.MapLibre
import org.maplibre.android.annotations.Marker
import org.maplibre.android.annotations.MarkerOptions
import org.maplibre.android.annotations.Polyline
import org.maplibre.android.annotations.PolylineOptions
import org.maplibre.android.camera.CameraPosition
import org.maplibre.android.camera.CameraUpdateFactory
import org.maplibre.android.geometry.LatLng
import org.maplibre.android.maps.MapLibreMap
import org.maplibre.android.maps.Style
import java.util.Locale

class ReCMapView @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : FrameLayout(context, attrs, defStyleAttr), DefaultLifecycleObserver {

    private val binding: RecMapViewLayoutBinding = RecMapViewLayoutBinding.inflate(
        LayoutInflater.from(context), this, true
    )

    private var mapLibreMap: MapLibreMap? = null
    private var currentPolyline: Polyline? = null
    private val locationController = LocationController(context)
    private var userLocation: Location? = null
    private val factoryMarkerMap = mutableMapOf<Marker, FactoryResponse>()
    private val coroutineScope = CoroutineScope(Dispatchers.Main + Job())

    private var userLocationMarker: Marker? = null
    private var selectedPinMarker: Marker? = null

    var onFactorySelectedListener: ((FactoryResponse) -> Unit)? = null
    var onNavigateRequestedListener: ((FactoryResponse) -> Unit)? = null
    var onLocationSelectedListener: ((Double, Double) -> Unit)? = null
    var isLocationPickerEnabled: Boolean = false

    var darkStyleUrl: String = OsmMapConfig.OSM_STYLE_JSON
    var lightStyleUrl: String = OsmMapConfig.OSM_STYLE_JSON

    init {
        MapLibre.getInstance(context)
        parseAttributes(attrs)
        setupControls()
    }

    private fun parseAttributes(attrs: AttributeSet?) {
        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCMapView)
            val darkStyle = typedArray.getString(R.styleable.ReCMapView_recDarkStyle)
            if (!darkStyle.isNullOrEmpty()) darkStyleUrl = darkStyle

            val lightStyle = typedArray.getString(R.styleable.ReCMapView_recLightStyle)
            if (!lightStyle.isNullOrEmpty()) lightStyleUrl = lightStyle

            typedArray.recycle()
        }
    }

    fun onCreate(savedInstanceState: Bundle?) {
        try {
            binding.mapLibreView.onCreate(savedInstanceState)
            initMap()
        } catch (e: Exception) {
            // Protect against map init failures
        }
    }

    private var cachedFactories: List<FactoryResponse>? = null
    private var cachedSinglePinLat: Double? = null
    private var cachedSinglePinLng: Double? = null
    private var cachedSinglePinTitle: String? = null
    private var cachedSinglePinSnippet: String? = null
    private var cachedZoom: Double = 14.0

    private fun initMap() {
        binding.mapLibreView.getMapAsync { map ->
            mapLibreMap = map
            val styleBuilder = Style.Builder().fromJson(OsmMapConfig.OSM_STYLE_JSON)

            map.setStyle(styleBuilder) {
                setupMapListeners(map)

                if (cachedTrackingData != null) {
                    val t = cachedTrackingData!!
                    drawLiveTracking(
                        t.truckLat, t.truckLng, t.truckTitle,
                        t.pickupLat, t.pickupLng, t.pickupTitle,
                        t.factoryLat, t.factoryLng, t.factoryTitle
                    )
                } else if (cachedSinglePinLat != null && cachedSinglePinLng != null) {
                    setSinglePin(
                        lat = cachedSinglePinLat!!,
                        lng = cachedSinglePinLng!!,
                        title = cachedSinglePinTitle ?: "Selected Location",
                        snippet = cachedSinglePinSnippet ?: ""
                    )
                } else if (!cachedFactories.isNullOrEmpty()) {
                    setFactories(cachedFactories!!)
                } else {
                    acquireUserLocation()
                }
            }
        }
    }

    private var badgeLookupJob: Job? = null
    private var resolvedLocationLabel: String? = null

    private fun updateCoordinatesBadge(lat: Double, lng: Double, labelOverride: String? = null) {
        binding.badgeCoordsPill.visibility = View.VISIBLE
        val coordsText = String.format(Locale.US, "%.5f°, %.5f°", lat, lng)
        val initialLabel = labelOverride ?: resolvedLocationLabel
        binding.badgeCoordsPill.text = if (!initialLabel.isNullOrBlank()) {
            "$initialLabel • $coordsText"
        } else {
            coordsText
        }

        if (labelOverride != null) {
            resolvedLocationLabel = labelOverride
            return
        }

        badgeLookupJob?.cancel()
        badgeLookupJob = coroutineScope.launch {
            val place = OsmMapConfig.resolveLocationAddress(context, lat, lng)
            if (place != null) {
                resolvedLocationLabel = place.shortLabel
                binding.badgeCoordsPill.text = "${place.shortLabel} • $coordsText"
            }
        }
    }

    private fun setupMapListeners(map: MapLibreMap) {
        map.addOnCameraMoveListener {
            val bearing = map.cameraPosition.bearing.toFloat()
            binding.imgCompassNeedle.rotation = -bearing
            binding.btnRecenter.visibility = View.VISIBLE
        }

        map.setOnMarkerClickListener { marker ->
            val factory = factoryMarkerMap[marker]
            if (factory != null) {
                showFactoryCard(factory)
                onFactorySelectedListener?.invoke(factory)
            }
            true
        }

        map.addOnMapClickListener { point ->
            if (isLocationPickerEnabled) {
                setSinglePin(
                    lat = point.latitude,
                    lng = point.longitude,
                    title = "Selected Location",
                    snippet = String.format(Locale.US, "%.5f°, %.5f°", point.latitude, point.longitude)
                )
                onLocationSelectedListener?.invoke(point.latitude, point.longitude)
                true
            } else {
                false
            }
        }
    }

    private fun setupControls() {
        binding.btnCompass.setOnClickListener {
            mapLibreMap?.animateCamera(CameraUpdateFactory.bearingTo(0.0))
            binding.imgCompassNeedle.rotation = 0f
        }

        binding.btnMyLocation.setOnClickListener {
            acquireUserLocation()
        }

        binding.btnRecenter.setOnClickListener {
            acquireUserLocation()
            binding.btnRecenter.visibility = View.GONE
        }

        binding.btnZoomIn.setOnClickListener {
            mapLibreMap?.animateCamera(CameraUpdateFactory.zoomIn())
        }

        binding.btnZoomOut.setOnClickListener {
            mapLibreMap?.animateCamera(CameraUpdateFactory.zoomOut())
        }
    }

    fun acquireUserLocation() {
        val lastLoc = locationController.getLastKnownLocation()
        if (lastLoc != null) {
            applyUserLocation(lastLoc)
        } else {
            coroutineScope.launch {
                val freshLoc = locationController.getCurrentOrLastLocation()
                if (freshLoc != null) {
                    applyUserLocation(freshLoc)
                } else {
                    // Default center only when location services cannot provide any fix
                    centerOnLatLng(13.0479, 80.0521, zoom = 12.0)
                }
            }
        }
    }

    private fun applyUserLocation(location: Location) {
        userLocation = location
        updateLocationUI(location)
        showUserLocationMarker(location.latitude, location.longitude)
        centerOnLatLng(location.latitude, location.longitude, zoom = 15.0)
    }

    fun showUserLocationMarker(lat: Double, lng: Double) {
        updateCoordinatesBadge(lat, lng)
        val coordsText = String.format(Locale.US, "%.5f°, %.5f°", lat, lng)
        fun placeMarker(titleText: String, snippetText: String) {
            mapLibreMap?.let { map ->
                userLocationMarker?.let { map.removeMarker(it) }
                val userIcon = ReCMarkerFactory.createUserIcon(context)
                userLocationMarker = map.addMarker(
                    MarkerOptions()
                        .position(LatLng(lat, lng))
                        .title(titleText)
                        .snippet(snippetText)
                        .icon(userIcon)
                )
            }
        }
        placeMarker(resolvedLocationLabel ?: "Your Current Location", coordsText)
        coroutineScope.launch {
            val place = OsmMapConfig.resolveLocationAddress(context, lat, lng)
            if (place != null) {
                resolvedLocationLabel = place.shortLabel
                placeMarker(place.shortLabel, place.displayName.ifBlank { coordsText })
            }
        }
    }

    private fun updateLocationUI(location: Location) {
        if (location.hasSpeed() && location.speed > 0) {
            binding.badgeSpeedPill.visibility = View.VISIBLE
            val kmh = (location.speed * 3.6).toInt()
            binding.badgeSpeedPill.text = "$kmh km/h"
        } else {
            binding.badgeSpeedPill.visibility = View.GONE
        }

        if (location.hasAccuracy()) {
            binding.badgeAccuracyPill.visibility = View.VISIBLE
            binding.badgeAccuracyPill.text = "±${location.accuracy.toInt()} m"
        } else {
            binding.badgeAccuracyPill.visibility = View.GONE
        }
    }

    fun centerOnLatLng(lat: Double, lng: Double, zoom: Double = 15.0) {
        cachedSinglePinLat = lat
        cachedSinglePinLng = lng
        cachedZoom = zoom
        updateCoordinatesBadge(lat, lng)

        mapLibreMap?.let { map ->
            val position = CameraPosition.Builder()
                .target(LatLng(lat, lng))
                .zoom(zoom)
                .tilt(30.0)
                .build()
            map.animateCamera(CameraUpdateFactory.newCameraPosition(position), 1200)
        }
    }

    fun setSinglePin(lat: Double, lng: Double, title: String = "Factory Location", snippet: String = "") {
        cachedSinglePinLat = lat
        cachedSinglePinLng = lng
        cachedSinglePinTitle = title
        cachedSinglePinSnippet = snippet
        updateCoordinatesBadge(lat, lng)

        mapLibreMap?.let { map ->
            selectedPinMarker?.let { map.removeMarker(it) }
            if (!isLocationPickerEnabled) {
                map.clear()
                factoryMarkerMap.clear()
            }
            val customIcon = if (isLocationPickerEnabled) {
                ReCMarkerFactory.createUserIcon(context)
            } else {
                ReCMarkerFactory.createFactoryIcon(context, isVerified = true)
            }
            val markerOptions = MarkerOptions()
                .position(LatLng(lat, lng))
                .title(title)
                .snippet(snippet)
                .icon(customIcon)
            val marker = map.addMarker(markerOptions)
            selectedPinMarker = marker
            try {
                map.selectMarker(marker)
            } catch (e: Exception) {
                // Ignore if marker overlay pending
            }
            centerOnLatLng(lat, lng, zoom = 15.0)

            if (title == "Selected Location" || title == "Your GPS Location" || title == "Factory Location") {
                coroutineScope.launch {
                    val place = OsmMapConfig.resolveLocationAddress(context, lat, lng)
                    if (place != null) {
                        val updatedTitle = place.shortLabel
                        cachedSinglePinTitle = updatedTitle
                        cachedSinglePinSnippet = place.displayName
                        marker.title = updatedTitle
                        marker.snippet = place.displayName
                        updateCoordinatesBadge(lat, lng, updatedTitle)
                    }
                }
            }
        }
    }

    fun setFactories(factories: List<FactoryResponse>) {
        cachedFactories = factories
        mapLibreMap?.let { map ->
            map.clear()
            factoryMarkerMap.clear()

            factories.forEach { f ->
                val lat = f.latitude ?: return@forEach
                val lng = f.longitude ?: return@forEach
                val customIcon = ReCMarkerFactory.createFactoryIcon(context, isVerified = f.is_verified)
                val markerOptions = MarkerOptions()
                    .position(LatLng(lat, lng))
                    .title(f.name)
                    .snippet(f.address ?: "")
                    .icon(customIcon)
                val marker = map.addMarker(markerOptions)
                factoryMarkerMap[marker] = f
            }

            userLocation?.let { loc ->
                showUserLocationMarker(loc.latitude, loc.longitude)
            } ?: run {
                val firstWithLoc = factories.firstOrNull { it.latitude != null && it.longitude != null }
                if (firstWithLoc != null) {
                    centerOnLatLng(firstWithLoc.latitude!!, firstWithLoc.longitude!!, zoom = 13.0)
                }
            }
        }
    }

    fun showFactoryCard(factory: FactoryResponse) {
        binding.cardSelectedFactoryMap.visibility = View.VISIBLE
        binding.txtMapFactoryName.text = factory.name.ifBlank { "Recycling Partner" }

        val distStr = if (factory.distance_km != null) " • %.1f km away".format(factory.distance_km) else ""
        binding.txtMapFactoryAddress.text = "${factory.address ?: factory.city ?: "Partner Location"}$distStr"
        binding.badgeMapFactoryVerified.text = if (factory.is_verified) "Verified" else "Partner"

        binding.btnMapCardDetails.setOnClickListener {
            onFactorySelectedListener?.invoke(factory)
        }

        binding.btnMapCardNavigate.setOnClickListener {
            onNavigateRequestedListener?.invoke(factory)
            val destLat = factory.latitude
            val destLng = factory.longitude
            val startLat = userLocation?.latitude ?: 12.9716
            val startLng = userLocation?.longitude ?: 77.5946
            if (destLat != null && destLng != null) {
                drawRoute(startLat, startLng, destLat, destLng)
                NavigationUtils.launchExternalNavigation(context, destLat, destLng, factory.name)
            }
        }
    }

    private data class TrackingParams(
        val truckLat: Double, val truckLng: Double, val truckTitle: String,
        val pickupLat: Double?, val pickupLng: Double?, val pickupTitle: String,
        val factoryLat: Double?, val factoryLng: Double?, val factoryTitle: String
    )

    private var cachedTrackingData: TrackingParams? = null

    fun drawLiveTracking(
        truckLat: Double, truckLng: Double, truckTitle: String = "Collection Truck",
        pickupLat: Double? = null, pickupLng: Double? = null, pickupTitle: String = "Pickup Site",
        factoryLat: Double? = null, factoryLng: Double? = null, factoryTitle: String = "Recycling Factory",
        onRouteCalculated: ((Double, Double) -> Unit)? = null
    ) {
        cachedTrackingData = TrackingParams(truckLat, truckLng, truckTitle, pickupLat, pickupLng, pickupTitle, factoryLat, factoryLng, factoryTitle)
        mapLibreMap?.let { map ->
            map.clear()

            val pointsForBounds = mutableListOf<LatLng>()

            // 1. Truck / Driver Marker
            val truckIcon = ReCMarkerFactory.createTruckIcon(context)
            map.addMarker(
                MarkerOptions()
                    .position(LatLng(truckLat, truckLng))
                    .title(truckTitle)
                    .snippet("Driver live location")
                    .icon(truckIcon)
            )
            pointsForBounds.add(LatLng(truckLat, truckLng))

            // 2. Pickup Site Marker
            if (pickupLat != null && pickupLng != null) {
                val userIcon = ReCMarkerFactory.createUserIcon(context)
                map.addMarker(
                    MarkerOptions()
                        .position(LatLng(pickupLat, pickupLng))
                        .title(pickupTitle)
                        .snippet("Collection address")
                        .icon(userIcon)
                )
                pointsForBounds.add(LatLng(pickupLat, pickupLng))
            }

            // 3. Factory Center Marker
            if (factoryLat != null && factoryLng != null) {
                val factoryIcon = ReCMarkerFactory.createFactoryIcon(context, isVerified = true)
                map.addMarker(
                    MarkerOptions()
                        .position(LatLng(factoryLat, factoryLng))
                        .title(factoryTitle)
                        .snippet("Processing center")
                        .icon(factoryIcon)
                )
                pointsForBounds.add(LatLng(factoryLat, factoryLng))
            }

            // Draw driving route from Truck to Pickup or Factory
            val destLat = pickupLat ?: factoryLat
            val destLng = pickupLng ?: factoryLng
            if (destLat != null && destLng != null) {
                drawRoute(truckLat, truckLng, destLat, destLng, onRouteCalculated)
            }

            // Fit camera bounds to show Truck, Pickup Site, and Factory simultaneously
            if (pointsForBounds.size >= 2) {
                val builder = org.maplibre.android.geometry.LatLngBounds.Builder()
                pointsForBounds.forEach { builder.include(it) }
                val bounds = builder.build()
                val padding = (80 * context.resources.displayMetrics.density).toInt()
                map.animateCamera(CameraUpdateFactory.newLatLngBounds(bounds, padding), 1200)
            } else {
                centerOnLatLng(truckLat, truckLng, zoom = 15.0)
            }
        }
    }

    fun drawRoute(
        startLat: Double, startLng: Double, destLat: Double, destLng: Double,
        onRouteCalculated: ((Double, Double) -> Unit)? = null
    ) {
        coroutineScope.launch {
            var routeResult = RouteController.fetchRoute(startLat, startLng, destLat, destLng)

            val realDistKm: Double
            val realEtaMin: Double

            if (routeResult != null && routeResult.distanceKm > 0.0) {
                realDistKm = routeResult.distanceKm
                realEtaMin = routeResult.durationMinutes.coerceAtLeast(1.0)
            } else {
                realDistKm = calculateHaversineDistanceKm(startLat, startLng, destLat, destLng)
                realEtaMin = (realDistKm / 25.0 * 60.0).coerceAtLeast(2.0)
                val points = listOf(LatLng(startLat, startLng), LatLng(destLat, destLng))
                routeResult = com.recircle.app.core.routing.RouteResult(points, realDistKm, realEtaMin)
            }

            if (mapLibreMap != null) {
                currentPolyline?.let { mapLibreMap?.removePolyline(it) }
                val polylineOptions = PolylineOptions()
                    .addAll(routeResult.points)
                    .color(Color.parseColor("#00E676"))
                    .width(8f)
                currentPolyline = mapLibreMap?.addPolyline(polylineOptions)
            }

            onRouteCalculated?.invoke(realDistKm, realEtaMin)
        }
    }

    private fun calculateHaversineDistanceKm(lat1: Double, lon1: Double, lat2: Double, lon2: Double): Double {
        val r = 6371.0
        val dLat = Math.toRadians(lat2 - lat1)
        val dLon = Math.toRadians(lon2 - lon1)
        val a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2)
        val c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
        return r * c
    }

    fun bindLifecycle(lifecycleOwner: LifecycleOwner) {
        lifecycleOwner.lifecycle.addObserver(this)
    }

    override fun onStart(owner: LifecycleOwner) {
        try { binding.mapLibreView.onStart() } catch (e: Exception) {}
    }

    override fun onResume(owner: LifecycleOwner) {
        try { binding.mapLibreView.onResume() } catch (e: Exception) {}
    }

    override fun onPause(owner: LifecycleOwner) {
        try { binding.mapLibreView.onPause() } catch (e: Exception) {}
    }

    override fun onStop(owner: LifecycleOwner) {
        try { binding.mapLibreView.onStop() } catch (e: Exception) {}
    }

    override fun onDestroy(owner: LifecycleOwner) {
        try { binding.mapLibreView.onDestroy() } catch (e: Exception) {}
        factoryMarkerMap.clear()
        mapLibreMap = null
    }
}
