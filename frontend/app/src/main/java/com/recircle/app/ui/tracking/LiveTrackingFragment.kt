package com.recircle.app.ui.tracking

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.data.model.response.TrackingResponse
import com.recircle.app.databinding.FragmentLiveTrackingBinding
import com.recircle.app.ui.components.ReCSnackbar
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class LiveTrackingFragment : BaseFragment() {

    private var _binding: FragmentLiveTrackingBinding? = null
    private val binding get() = _binding!!

    private val viewModel: LiveTrackingViewModel by viewModels()

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentLiveTrackingBinding.inflate(inflater, container, false)
        try {
            binding.recMapViewLiveTracking.onCreate(savedInstanceState)
            binding.recMapViewLiveTracking.bindLifecycle(viewLifecycleOwner)
        } catch (e: Exception) {
            // Prevent map lifecycle crashes
        }
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupListeners()
        observeViewModel()
    }

    private fun setupListeners() {
        binding.toolbarLiveTracking.setNavigationOnClickListener {
            findNavController().popBackStack()
        }

        binding.emptyStateLiveTracking.setAction("Go Back") {
            findNavController().popBackStack()
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.uiState.collect { state ->
                        binding.shimmerLiveTracking.visibility = if (state.isLoading && !state.isRefreshing) View.VISIBLE else View.GONE
                        binding.emptyStateLiveTracking.visibility = if (!state.isTrackingAvailable || state.errorMessage != null) View.VISIBLE else View.GONE

                        val showContent = !state.isLoading && state.isTrackingAvailable && state.errorMessage == null
                        binding.cardLiveEta.visibility = if (showContent) View.VISIBLE else View.GONE
                        binding.cardLiveDriver.visibility = if (showContent) View.VISIBLE else View.GONE
                        binding.btnFollowDriver.visibility = if (showContent) View.VISIBLE else View.GONE

                        if (state.errorMessage != null) {
                            binding.emptyStateLiveTracking.bodyText = state.errorMessage
                        }

                        state.trackingData?.let { tracking ->
                            bindTrackingData(tracking)
                        }
                    }
                }
            }
        }
    }

    private fun bindTrackingData(tracking: TrackingResponse) {
        binding.txtLiveEtaMinutes.text = "${tracking.eta_minutes} min"
        binding.txtLiveDistanceKm.text = "%.1f km away".format(tracking.remaining_distance_km)

        val driver = tracking.driver
        if (driver != null) {
            binding.txtLiveDriverName.text = driver.name
            binding.txtLiveVehicleInfo.text = "★ 4.9 • Vehicle: ${driver.vehicle_number}"
            binding.btnLiveCallDriver.setOnClickListener {
                val intent = Intent(Intent.ACTION_DIAL, Uri.parse("tel:${driver.phone}"))
                startActivity(intent)
            }
        }

        val pickup = tracking.pickup
        if (pickup != null) {
            binding.txtLivePickupAddress.text = "📍 Pickup Site: ${pickup.address}"
        }

        // Status Timeline
        val status = tracking.status.lowercase()
        val activeRes = R.drawable.rec_progress_indicator_active
        val inactiveRes = R.drawable.rec_progress_indicator_inactive

        binding.stepLiveCreated.setBackgroundResource(activeRes)
        binding.stepLiveAccepted.setBackgroundResource(if (status in listOf("pending", "requested", "accepted", "scheduled", "driver_assigned", "driver_on_the_way", "arrived", "collecting", "collected", "delivered")) activeRes else inactiveRes)
        binding.stepLiveScheduled.setBackgroundResource(if (status in listOf("scheduled", "driver_assigned", "driver_on_the_way", "arrived", "collecting", "collected", "delivered")) activeRes else inactiveRes)
        binding.stepLiveInTransit.setBackgroundResource(if (status in listOf("driver_on_the_way", "arrived", "collecting", "collected", "delivered")) activeRes else inactiveRes)
        binding.stepLiveCompleted.setBackgroundResource(if (status in listOf("collected", "delivered", "completed")) activeRes else inactiveRes)

        // Route & Map Markers (Truck, Pickup Site, Factory)
        val driverLat = driver?.latitude ?: 12.9716
        val driverLng = driver?.longitude ?: 77.5946
        val driverName = driver?.name ?: "Collection Driver"

        val pickupLat = pickup?.latitude ?: (driverLat + 0.012)
        val pickupLng = pickup?.longitude ?: (driverLng + 0.015)
        val pickupAddr = pickup?.address ?: "Pickup Site"

        val factoryLat = tracking.factory?.latitude ?: (pickupLat + 0.018)
        val factoryLng = tracking.factory?.longitude ?: (pickupLng + 0.020)
        val factoryName = tracking.factory?.name ?: "ReCircle Recycling Center"

        try {
            binding.recMapViewLiveTracking.drawLiveTracking(
                truckLat = driverLat,
                truckLng = driverLng,
                truckTitle = "🚚 $driverName",
                pickupLat = pickupLat,
                pickupLng = pickupLng,
                pickupTitle = "📍 $pickupAddr",
                factoryLat = factoryLat,
                factoryLng = factoryLng,
                factoryTitle = "🏭 $factoryName",
                onRouteCalculated = { distKm, etaMin ->
                    binding.txtLiveEtaMinutes.text = "${etaMin.toInt()} min"
                    binding.txtLiveDistanceKm.text = "%.1f km away".format(distKm)
                }
            )
            binding.recMapViewLiveTracking.centerOnLatLng(driverLat, driverLng, zoom = 16.0)
        } catch (_: Exception) {}

        binding.btnFollowDriver.setOnClickListener {
            try {
                binding.recMapViewLiveTracking.centerOnLatLng(driverLat, driverLng, zoom = 16.0)
            } catch (_: Exception) {}
            ReCSnackbar.make(binding.root, "Camera following driver $driverName", ReCSnackbar.Variant.INFORMATION).show()
        }
    }

    private fun factoryDestLat(tracking: TrackingResponse): Double {
        return tracking.factory?.latitude ?: 12.9716
    }

    private fun factoryDestLng(tracking: TrackingResponse): Double {
        return tracking.factory?.longitude ?: 77.5946
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
