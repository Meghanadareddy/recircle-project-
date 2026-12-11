package com.recircle.app.ui.factories

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.content.res.Configuration
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.LinearLayout
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import com.google.android.gms.location.FusedLocationProviderClient
import com.google.android.gms.location.LocationServices
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.core.location.LocationController
import com.recircle.app.core.map.OsmMapConfig
import com.recircle.app.core.map.ReCMarkerFactory
import com.recircle.app.core.routing.RouteController
import com.recircle.app.core.utils.NavigationUtils
import com.recircle.app.data.model.response.CategoryResponse
import com.recircle.app.data.model.response.FactoryResponse
import com.recircle.app.databinding.FragmentFactoryMapBinding
import com.recircle.app.ui.components.ReCChip
import com.recircle.app.ui.components.ReCSnackbar
import com.recircle.app.ui.home.SectionState
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch
import org.maplibre.android.MapLibre
import org.maplibre.android.camera.CameraPosition
import org.maplibre.android.camera.CameraUpdateFactory
import org.maplibre.android.geometry.LatLng
import org.maplibre.android.geometry.LatLngBounds
import org.maplibre.android.maps.MapLibreMap
import org.maplibre.android.maps.Style
import org.maplibre.android.annotations.Marker
import org.maplibre.android.annotations.MarkerOptions
import org.maplibre.android.annotations.Polyline
import org.maplibre.android.annotations.PolylineOptions
import java.util.Locale

@AndroidEntryPoint
class FactoryMapFragment : BaseFragment() {

    private var _binding: FragmentFactoryMapBinding? = null
    private val binding get() = _binding!!

    private val viewModel: FactoryMapViewModel by viewModels()

    private var mapLibreMap: MapLibreMap? = null
    private val factoryMarkerMap = mutableMapOf<Marker, FactoryResponse>()
    private var userLocationMarker: Marker? = null
    private var currentPolyline: Polyline? = null

    private lateinit var fusedLocationClient: FusedLocationProviderClient
    private var resolvedUserLocationName: String? = null

    private val locationPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { permissions ->
        val fine = permissions[Manifest.permission.ACCESS_FINE_LOCATION] ?: false
        val coarse = permissions[Manifest.permission.ACCESS_COARSE_LOCATION] ?: false

        if (fine || coarse) {
            binding.cardPermissionDenied.visibility = View.GONE
            acquireUserGpsLocation()
        } else {
            viewModel.setPermissionDenied(true)
            binding.cardPermissionDenied.visibility = View.VISIBLE
        }
    }

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        try {
            MapLibre.getInstance(requireContext().applicationContext)
        } catch (e: Exception) {
            // Ignore if already initialized
        }
        _binding = FragmentFactoryMapBinding.inflate(inflater, container, false)
        fusedLocationClient = LocationServices.getFusedLocationProviderClient(requireActivity())

        binding.mapLibreFullMapView.onCreate(savedInstanceState)
        initMapLibre()

        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupListeners()
        observeViewModel()
        checkLocationPermission()
    }

    private fun initMapLibre() {
        binding.mapLibreFullMapView.getMapAsync { map ->
            mapLibreMap = map
            val styleBuilder = Style.Builder().fromJson(OsmMapConfig.OSM_STYLE_JSON)

            map.setStyle(styleBuilder) {
                setupMapListeners(map)
                acquireUserGpsLocation()
            }
        }
    }

    private fun setupMapListeners(map: MapLibreMap) {
        map.addOnCameraMoveListener {
            val bearing = map.cameraPosition.bearing.toFloat()
            binding.btnMapCompass.rotation = -bearing
        }

        map.setOnMarkerClickListener { marker ->
            val factory = factoryMarkerMap[marker]
            if (factory != null) {
                showFactoryBottomSheet(factory)
            }
            true
        }

        map.addOnMapClickListener {
            binding.cardFactoryBottomSheet.visibility = View.GONE
            true
        }
    }

    private fun checkLocationPermission() {
        val context = context ?: return
        val hasFine = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
        val hasCoarse = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED

        if (hasFine || hasCoarse) {
            binding.cardPermissionDenied.visibility = View.GONE
            acquireUserGpsLocation()
        } else {
            locationPermissionLauncher.launch(
                arrayOf(
                    Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION
                )
            )
        }
    }

    private fun acquireUserGpsLocation() {
        val context = context ?: return
        if (ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED &&
            ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED
        ) {
            return
        }

        try {
            fusedLocationClient.lastLocation.addOnSuccessListener { location ->
                if (location != null) {
                    onUserLocationAcquired(location)
                } else {
                    fallbackAcquireViaController()
                }
            }.addOnFailureListener {
                fallbackAcquireViaController()
            }
        } catch (e: SecurityException) {
            viewModel.loadFactories()
        }
    }

    private fun fallbackAcquireViaController() {
        val ctx = context ?: return
        viewLifecycleOwner.lifecycleScope.launch {
            val loc = LocationController(ctx).getCurrentOrLastLocation()
            if (loc != null) {
                onUserLocationAcquired(loc)
            } else {
                viewModel.loadFactories()
            }
        }
    }

    private fun onUserLocationAcquired(location: android.location.Location) {
        viewModel.setUserLocation(location)
        plotUserMarker(location.latitude, location.longitude)
        animateCameraToLocation(location.latitude, location.longitude, zoom = 14.5, tilt = 35.0)
        val ctx = context?.applicationContext ?: return
        viewLifecycleOwner.lifecycleScope.launch {
            val place = OsmMapConfig.resolveLocationAddress(ctx, location.latitude, location.longitude)
            if (place != null && _binding != null) {
                resolvedUserLocationName = place.shortLabel
                binding.toolbarFactoryMap.setSubtitle("📍 ${place.shortLabel}")
                plotUserMarker(location.latitude, location.longitude, place.shortLabel, place.displayName)
            }
        }
    }

    private fun plotUserMarker(
        lat: Double,
        lng: Double,
        titleText: String? = null,
        snippetText: String? = null
    ) {
        val map = mapLibreMap ?: return
        val ctx = context ?: return
        userLocationMarker?.let { map.removeMarker(it) }
        val userIcon = ReCMarkerFactory.createUserIcon(ctx)
        userLocationMarker = map.addMarker(
            MarkerOptions()
                .position(LatLng(lat, lng))
                .title(titleText ?: resolvedUserLocationName ?: "Your Current Location")
                .snippet(snippetText ?: String.format(Locale.US, "%.5f°, %.5f°", lat, lng))
                .icon(userIcon)
        )
    }

    private fun animateCameraToLocation(lat: Double, lng: Double, zoom: Double = 16.0, tilt: Double = 45.0) {
        val map = mapLibreMap ?: return
        val position = CameraPosition.Builder()
            .target(LatLng(lat, lng))
            .zoom(zoom)
            .tilt(tilt)
            .bearing(0.0)
            .build()
        map.animateCamera(CameraUpdateFactory.newCameraPosition(position), 1200)
    }

    private fun setupListeners() {
        binding.toolbarFactoryMap.setNavigationOnClickListener {
            findNavController().popBackStack()
        }

        binding.btnGrantPermission.setOnClickListener {
            checkLocationPermission()
        }

        binding.btnOpenAppSettings.setOnClickListener {
            val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                data = Uri.fromParts("package", requireContext().packageName, null)
            }
            startActivity(intent)
        }

        binding.btnMapCompass.setOnClickListener {
            mapLibreMap?.animateCamera(CameraUpdateFactory.bearingTo(0.0))
            binding.btnMapCompass.rotation = 0f
        }

        binding.btnMapLocation.setOnClickListener {
            acquireUserGpsLocation()
        }

        binding.btnMapZoomIn.setOnClickListener {
            mapLibreMap?.animateCamera(CameraUpdateFactory.zoomIn())
        }

        binding.btnMapZoomOut.setOnClickListener {
            mapLibreMap?.animateCamera(CameraUpdateFactory.zoomOut())
        }

        binding.inputSearchMapFactory.setOnTextChangedListener { query ->
            viewModel.setSearchQuery(query)
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.factoriesState.collect { state ->
                        binding.pillMapLoading.visibility = if (state is SectionState.Loading) View.VISIBLE else View.GONE
                        if (state is SectionState.Success) {
                            plotFactoryMarkers(state.data)
                        } else if (state is SectionState.Error) {
                            ReCSnackbar.make(binding.root, state.message, ReCSnackbar.Variant.ERROR).show()
                        }
                    }
                }

                launch {
                    viewModel.categoriesState.collect { categories ->
                        renderCategoryFilterChips(categories)
                    }
                }

                launch {
                    viewModel.selectedCategory.collect {
                        renderCategoryFilterChips(viewModel.categoriesState.value)
                    }
                }

                launch {
                    viewModel.permissionDenied.collect { denied ->
                        binding.cardPermissionDenied.visibility = if (denied) View.VISIBLE else View.GONE
                    }
                }
            }
        }
    }

    private fun plotFactoryMarkers(factories: List<FactoryResponse>) {
        val map = mapLibreMap ?: return
        try {
            map.clear()
            factoryMarkerMap.clear()

            val context = context ?: return
            factories.forEach { factory ->
                val lat = factory.latitude ?: return@forEach
                val lng = factory.longitude ?: return@forEach
                val customIcon = ReCMarkerFactory.createFactoryIcon(context, isVerified = factory.is_verified)
                val markerOptions = MarkerOptions()
                    .position(LatLng(lat, lng))
                    .title(factory.name)
                    .snippet(factory.address ?: factory.city ?: "")
                    .icon(customIcon)
                val marker = map.addMarker(markerOptions)
                factoryMarkerMap[marker] = factory
            }
            viewModel.userLocation.value?.let { loc ->
                plotUserMarker(loc.latitude, loc.longitude, resolvedUserLocationName)
            }
            val locPrefix = resolvedUserLocationName?.let { "📍 $it • " } ?: ""
            binding.toolbarFactoryMap.setSubtitle("$locPrefix${factories.size} nearby factories")
        } catch (e: Exception) {
            // Safe fallback
        }
    }

    private fun showFactoryBottomSheet(factory: FactoryResponse) {
        viewModel.selectFactory(factory)
        binding.cardFactoryBottomSheet.visibility = View.VISIBLE

        binding.txtBottomFactoryName.text = factory.name.ifBlank { "Recycling Partner" }
        val distStr = if (factory.distance_km != null) "%.1f km away".format(factory.distance_km) else "Nearby"
        val ratingStr = if (factory.rating > 0) " • %.1f ★".format(factory.rating) else ""
        binding.txtBottomDistance.text = "$distStr$ratingStr"

        val coordsLabel = if (factory.latitude != null && factory.longitude != null) {
            String.format(Locale.US, " (%.4f°, %.4f°)", factory.latitude, factory.longitude)
        } else ""
        binding.txtBottomAddress.text = "${factory.address ?: factory.city ?: "Partner Location"}$coordsLabel"
        binding.badgeBottomVerified.text = if (factory.is_verified) "Verified" else "Partner"

        binding.btnBottomDetails.setOnClickListener {
            val bundle = Bundle().apply {
                putInt("factoryId", factory.idInt)
            }
            findNavController().navigate(R.id.factoryDetailFragment, bundle)
        }

        binding.btnBottomCall.setOnClickListener {
            val phone = factory.displayPhone?.takeIf { it.isNotBlank() } ?: factory.phone?.takeIf { it.isNotBlank() }
            if (!phone.isNullOrBlank()) {
                val intent = Intent(Intent.ACTION_DIAL, Uri.parse("tel:$phone"))
                startActivity(intent)
            } else {
                ReCSnackbar.make(binding.root, "Phone number not provided", ReCSnackbar.Variant.INFORMATION).show()
            }
        }

        binding.btnBottomNavigate.setOnClickListener {
            val fLat = factory.latitude
            val fLng = factory.longitude
            val uLoc = viewModel.userLocation.value

            if (fLat != null && fLng != null) {
                val startLat = uLoc?.latitude ?: (fLat - 0.01)
                val startLng = uLoc?.longitude ?: (fLng - 0.01)

                drawValhallaRoute(startLat, startLng, fLat, fLng)
                NavigationUtils.launchExternalNavigation(requireContext(), fLat, fLng, factory.name)
            }
        }

        // Camera fit to include user location and selected factory
        val fLat = factory.latitude
        val fLng = factory.longitude
        val uLoc = viewModel.userLocation.value
        if (fLat != null && fLng != null && uLoc != null) {
            val bounds = LatLngBounds.Builder()
                .include(LatLng(uLoc.latitude, uLoc.longitude))
                .include(LatLng(fLat, fLng))
                .build()
            mapLibreMap?.animateCamera(CameraUpdateFactory.newLatLngBounds(bounds, 120))
        }
    }

    private fun drawValhallaRoute(startLat: Double, startLng: Double, destLat: Double, destLng: Double) {
        lifecycleScope.launch {
            val routeResult = RouteController.fetchRoute(startLat, startLng, destLat, destLng)
            if (routeResult != null && mapLibreMap != null) {
                currentPolyline?.let { mapLibreMap?.removePolyline(it) }
                val polylineOptions = PolylineOptions()
                    .addAll(routeResult.points)
                    .color(Color.parseColor("#00E676"))
                    .width(8f)
                currentPolyline = mapLibreMap?.addPolyline(polylineOptions)

                val distKm = routeResult.distanceKm
                val durationMin = routeResult.durationMinutes.toInt()
                ReCSnackbar.make(binding.root, "Route drawn: %.1f km (%d min)".format(distKm, durationMin), ReCSnackbar.Variant.SUCCESS).show()
            }
        }
    }

    private fun renderCategoryFilterChips(categories: List<CategoryResponse>) {
        val b = _binding ?: return
        b.layoutMapCategoryChips.removeAllViews()

        val density = resources.displayMetrics.density
        val margin = (6 * density).toInt()
        val selectedCat = viewModel.selectedCategory.value

        val allChip = ReCChip(requireContext()).apply {
            text = "All"
            isSelectedState = (selectedCat == null)
            setOnClickListener {
                viewModel.selectCategory(null)
            }
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
                rightMargin = margin
            }
        }
        b.layoutMapCategoryChips.addView(allChip)

        categories.forEach { cat ->
            val isSelected = selectedCat != null && selectedCat.id == cat.id
            val chip = ReCChip(requireContext()).apply {
                text = cat.name
                isSelectedState = isSelected
                setOnClickListener {
                    viewModel.selectCategory(cat)
                }
                layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
                    rightMargin = margin
                }
            }
            b.layoutMapCategoryChips.addView(chip)
        }
    }

    override fun onStart() {
        super.onStart()
        try { binding.mapLibreFullMapView.onStart() } catch (e: Exception) {}
    }

    override fun onResume() {
        super.onResume()
        try { binding.mapLibreFullMapView.onResume() } catch (e: Exception) {}
    }

    override fun onPause() {
        super.onPause()
        try { binding.mapLibreFullMapView.onPause() } catch (e: Exception) {}
    }

    override fun onStop() {
        super.onStop()
        try { binding.mapLibreFullMapView.onStop() } catch (e: Exception) {}
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        try { binding.mapLibreFullMapView.onSaveInstanceState(outState) } catch (e: Exception) {}
    }

    override fun onDestroyView() {
        try { binding.mapLibreFullMapView.onDestroy() } catch (e: Exception) {}
        mapLibreMap = null
        factoryMarkerMap.clear()
        super.onDestroyView()
        _binding = null
    }
}
