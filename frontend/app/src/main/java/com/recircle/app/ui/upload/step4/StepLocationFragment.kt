package com.recircle.app.ui.upload.step4

import android.Manifest
import android.content.pm.PackageManager
import android.location.Location
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.fragment.app.activityViewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.core.location.LocationController
import com.recircle.app.core.map.OsmMapConfig
import com.recircle.app.core.utils.NavigationUtils
import com.recircle.app.databinding.FragmentStepLocationBinding
import com.recircle.app.ui.components.ReCSnackbar
import com.recircle.app.ui.upload.UploadViewModel
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.util.Locale

@AndroidEntryPoint
class StepLocationFragment : BaseFragment() {

    private var _binding: FragmentStepLocationBinding? = null
    private val binding get() = _binding!!

    private val viewModel: UploadViewModel by activityViewModels()

    private val locationPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { permissions ->
        val granted = permissions[Manifest.permission.ACCESS_FINE_LOCATION] == true ||
                permissions[Manifest.permission.ACCESS_COARSE_LOCATION] == true
        if (granted) {
            performLocationDetection()
        } else {
            useDefaultLocation("Location permission denied. Using default location.")
        }
    }

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentStepLocationBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        binding.mapPreviewStep.isLocationPickerEnabled = true
        binding.mapPreviewStep.bindLifecycle(viewLifecycleOwner)
        binding.mapPreviewStep.onCreate(savedInstanceState)

        setupListeners()
        observeViewModel()

        val ctx = context
        if (ctx != null && viewModel.draft.value.pickupAddress.isBlank() &&
            (ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED ||
                ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED)
        ) {
            performLocationDetection()
        }
    }

    private fun setupListeners() {
        binding.btnDetectLocation.setOnClickListener {
            detectCurrentLocation()
        }

        binding.btnSearchOsmLocation.setOnClickListener {
            searchOsmLocation(binding.inputSearchOsmLocation.value)
        }

        binding.btnOpenExternalMaps.setOnClickListener {
            val d = viewModel.draft.value
            val targetLat = if (d.latitude != 0.0) d.latitude else 12.9716
            val targetLng = if (d.longitude != 0.0) d.longitude else 77.5946
            NavigationUtils.launchExternalNavigation(
                requireContext(),
                targetLat,
                targetLng,
                d.pickupAddress.ifBlank { "Selected Pickup Location" }
            )
        }

        binding.mapPreviewStep.onLocationSelectedListener = { lat, lng ->
            updateCoordinatesText(lat, lng)
            reverseGeocodeAndApply(lat, lng)
        }

        val saveAction = {
            saveToDraft()
        }

        binding.inputAddress.setOnTextChangedListener { saveAction() }
        binding.inputArea.setOnTextChangedListener { saveAction() }
        binding.inputCity.setOnTextChangedListener { saveAction() }
        binding.inputState.setOnTextChangedListener { saveAction() }
        binding.inputPincode.setOnTextChangedListener { saveAction() }
        binding.inputInstructions.setOnTextChangedListener { saveAction() }
    }

    private fun detectCurrentLocation() {
        val context = context ?: return
        val fineGranted = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
        val coarseGranted = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED

        if (fineGranted || coarseGranted) {
            performLocationDetection()
        } else {
            locationPermissionLauncher.launch(
                arrayOf(
                    Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION
                )
            )
        }
    }

    private fun performLocationDetection() {
        val safeContext = context ?: return
        _binding?.btnDetectLocation?.isLoading = true
        viewLifecycleOwner.lifecycleScope.launch {
            var loc: Location? = null
            try {
                loc = LocationController(safeContext).getCurrentOrLastLocation()
            } catch (e: Exception) {
                android.util.Log.e("StepLocationFragment", "Location acquisition error", e)
            } finally {
                _binding?.btnDetectLocation?.isLoading = false
            }

            if (loc != null) {
                val lat = loc.latitude
                val lng = loc.longitude

                _binding?.mapPreviewStep?.setSinglePin(lat, lng, title = "Your GPS Location")
                updateCoordinatesText(lat, lng)
                reverseGeocodeAndApply(lat, lng)
            } else {
                useDefaultLocation("GPS signal unavailable. Tap the map or search your area above.")
            }
        }
    }

    private fun updateCoordinatesText(lat: Double, lng: Double, placeLabel: String? = null) {
        val coords = String.format(Locale.US, "%.5f°, %.5f°", lat, lng)
        _binding?.txtStepCoordinates?.text = if (!placeLabel.isNullOrBlank()) {
            "$placeLabel • $coords"
        } else {
            "Selected: $coords"
        }
    }

    private fun searchOsmLocation(query: String) {
        val trimmed = query.trim()
        if (trimmed.length < 2) {
            _binding?.let {
                ReCSnackbar.make(it.rootStepLocation, "Enter at least 2 characters to search OpenStreetMap", ReCSnackbar.Variant.INFORMATION).show()
            }
            return
        }

        binding.btnSearchOsmLocation.isLoading = true
        viewLifecycleOwner.lifecycleScope.launch {
            val results = OsmMapConfig.searchPlaces(trimmed, limit = 1)
            _binding?.btnSearchOsmLocation?.isLoading = false
            val first = results.firstOrNull()
            if (first != null) {
                _binding?.let { b ->
                    b.mapPreviewStep.setSinglePin(first.lat, first.lng, title = first.shortLabel, snippet = first.displayName)
                    updateCoordinatesText(first.lat, first.lng, first.shortLabel)
                    val addrLine = first.road.ifBlank { first.shortLabel }.ifBlank { first.displayName.substringBefore(",") }
                    if (addrLine.isNotBlank()) b.inputAddress.text = addrLine
                    b.inputArea.text = first.area
                    b.inputCity.text = first.city.ifBlank { first.shortLabel }
                    b.inputState.text = first.state
                    b.inputPincode.text = first.postcode
                    saveToDraft(first.lat, first.lng)
                    ReCSnackbar.make(b.rootStepLocation, "Location selected: ${first.shortLabel}", ReCSnackbar.Variant.SUCCESS).show()
                }
            } else {
                _binding?.let { b ->
                    ReCSnackbar.make(b.rootStepLocation, "No OpenStreetMap location matched \"$trimmed\"", ReCSnackbar.Variant.WARNING).show()
                }
            }
        }
    }

    private fun reverseGeocodeAndApply(lat: Double, lng: Double) {
        val safeContext = context?.applicationContext ?: return
        viewLifecycleOwner.lifecycleScope.launch {
            val place = OsmMapConfig.resolveLocationAddress(safeContext, lat, lng)
            withContext(Dispatchers.Main) {
                _binding?.let { b ->
                    if (place != null) {
                        val street = place.road.ifBlank { place.area }.ifBlank { place.shortLabel }
                        b.inputAddress.text = street
                        if (place.area.isNotBlank()) b.inputArea.text = place.area
                        if (place.city.isNotBlank()) b.inputCity.text = place.city
                        if (place.state.isNotBlank()) b.inputState.text = place.state
                        if (place.postcode.isNotBlank()) b.inputPincode.text = place.postcode
                        updateCoordinatesText(lat, lng, place.shortLabel)
                        saveToDraft(lat, lng)
                        ReCSnackbar.make(b.rootStepLocation, "Location detected: ${place.shortLabel}", ReCSnackbar.Variant.SUCCESS).show()
                    } else {
                        updateCoordinatesText(lat, lng)
                        if (b.inputAddress.text.isBlank()) {
                            b.inputAddress.text = String.format(Locale.US, "GPS: %.4f, %.4f", lat, lng)
                        }
                        saveToDraft(lat, lng)
                        ReCSnackbar.make(b.rootStepLocation, "Coordinates updated", ReCSnackbar.Variant.INFORMATION).show()
                    }
                }
            }
        }
    }

    private fun useDefaultLocation(message: String) {
        _binding?.let { b ->
            b.mapPreviewStep.centerOnLatLng(13.0479, 80.0521, zoom = 14.0)
            saveToDraft(13.0479, 80.0521)
            ReCSnackbar.make(b.rootStepLocation, message, ReCSnackbar.Variant.INFORMATION).show()
        }
    }

    private fun saveToDraft(customLat: Double? = null, customLng: Double? = null) {
        val b = _binding ?: return
        val address = b.inputAddress.text
        val area = b.inputArea.text
        val city = b.inputCity.text
        val state = b.inputState.text
        val pincode = b.inputPincode.text
        val instructions = b.inputInstructions.text

        val draftLat = customLat ?: viewModel.draft.value.latitude
        val draftLng = customLng ?: viewModel.draft.value.longitude

        viewModel.updateLocation(
            address = address,
            area = area,
            city = city,
            state = state,
            pincode = pincode,
            lat = draftLat,
            lng = draftLng,
            instructions = instructions
        )
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.draft.collect { d ->
                    val b = _binding ?: return@collect
                    if (b.inputAddress.text.isBlank() && d.pickupAddress.isNotBlank()) {
                        b.inputAddress.text = d.pickupAddress
                    }
                    if (b.inputArea.text.isBlank() && d.area.isNotBlank()) {
                        b.inputArea.text = d.area
                    }
                    if (b.inputCity.text.isBlank() && d.city.isNotBlank()) {
                        b.inputCity.text = d.city
                    }
                    if (b.inputState.text.isBlank() && d.state.isNotBlank()) {
                        b.inputState.text = d.state
                    }
                    if (b.inputPincode.text.isBlank() && d.postalCode.isNotBlank()) {
                        b.inputPincode.text = d.postalCode
                    }
                    if (b.inputInstructions.text.isBlank() && d.pickupInstructions.isNotBlank()) {
                        b.inputInstructions.text = d.pickupInstructions
                    }

                    if (d.latitude != 0.0 && d.longitude != 0.0) {
                        b.mapPreviewStep.centerOnLatLng(d.latitude, d.longitude, zoom = 14.0)
                        updateCoordinatesText(d.latitude, d.longitude)
                    }
                }
            }
        }
    }

    override fun onDestroyView() {
        saveToDraft()
        super.onDestroyView()
        _binding = null
    }
}
