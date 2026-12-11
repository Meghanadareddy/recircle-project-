package com.recircle.app.ui.schedule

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
import com.recircle.app.data.model.response.PickupResponse
import com.recircle.app.databinding.FragmentPickupScheduleBinding
import com.recircle.app.ui.components.ReCBadge
import com.recircle.app.ui.components.ReCSnackbar
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class PickupScheduleFragment : BaseFragment() {

    private var _binding: FragmentPickupScheduleBinding? = null
    private val binding get() = _binding!!

    private val viewModel: PickupScheduleViewModel by viewModels()

    // Cached pickup ID for navigation
    private var currentPickupId: Int = 0

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentPickupScheduleBinding.inflate(inflater, container, false)
        try {
            binding.recMapViewSchedule.onCreate(savedInstanceState)
            binding.recMapViewSchedule.bindLifecycle(viewLifecycleOwner)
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
        binding.toolbarPickupSchedule.setNavigationOnClickListener {
            findNavController().popBackStack()
        }

        binding.pullRefreshPickupSchedule.setOnRefreshListener {
            viewModel.loadPickupDetail(isSwipeToRefresh = true)
        }

        binding.emptyStatePickupSchedule.setAction("Retry") {
            viewModel.loadPickupDetail()
        }

        // Live Tracking button
        binding.btnScheduleLiveTracking.setOnClickListener {
            navigateToFragment(R.id.liveTrackingFragment, "Live Tracking")
        }

        // Chat button
        binding.btnScheduleChat.setOnClickListener {
            navigateToFragment(R.id.chatFragment, "Chat")
        }

        // Mark as Collected button
        binding.btnScheduleMarkCollected.setOnClickListener {
            viewModel.markPickupCollected()
            ReCSnackbar.make(binding.root, "Pickup marked as collected!", ReCSnackbar.Variant.SUCCESS).show()
        }
    }

    private fun navigateToFragment(destinationId: Int, label: String) {
        try {
            val pId = currentPickupId
            if (pId > 0) {
                val bundle = Bundle().apply {
                    putInt("pickupId", pId)
                }
                findNavController().navigate(destinationId, bundle)
            } else {
                ReCSnackbar.make(binding.root, "Pickup details not yet loaded for $label.", ReCSnackbar.Variant.INFORMATION).show()
            }
        } catch (e: Exception) {
            ReCSnackbar.make(binding.root, "Unable to open $label: ${e.localizedMessage}", ReCSnackbar.Variant.ERROR).show()
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.uiState.collect { state ->
                        binding.pullRefreshPickupSchedule.isRefreshing = state.isRefreshing
                        binding.shimmerPickupSchedule.visibility = if (state.isLoading && !state.isRefreshing) View.VISIBLE else View.GONE
                        binding.emptyStatePickupSchedule.visibility = if (state.errorMessage != null) View.VISIBLE else View.GONE
                        binding.containerScheduleContent.visibility = if (state.isLoading || state.errorMessage != null) View.GONE else View.VISIBLE
                        binding.bottomActionBarSchedule.visibility = if (state.isLoading || state.errorMessage != null) View.GONE else View.VISIBLE

                        if (state.errorMessage != null) {
                            binding.emptyStatePickupSchedule.bodyText = state.errorMessage
                        }

                        state.pickup?.let { pickup ->
                            currentPickupId = pickup.idInt
                            bindPickupData(pickup)
                        }
                    }
                }
            }
        }
    }

    private fun bindPickupData(pickup: PickupResponse) {
        binding.txtSchedulePickupId.text = "Pickup #${pickup.id}"

        val dateStr = pickup.displayDate
        val slotStr = if (pickup.scheduled_time_slot != null) " • ${pickup.scheduled_time_slot}" else ""
        binding.txtScheduleDateTime.text = "📅 Date: $dateStr$slotStr"

        val statusClean = pickup.status.lowercase().trim()
        val displayStatus = when (statusClean) {
            "pending", "requested" -> "Pending"
            "accepted" -> "Accepted"
            "scheduled" -> "Scheduled"
            "driver_assigned", "assigned" -> "Driver Assigned"
            "in_transit", "driver_on_the_way", "arrived", "collecting" -> "In Transit"
            "collected" -> "Collected"
            "processing" -> "Processing"
            "completed", "delivered" -> "Completed"
            "rejected" -> "Rejected"
            "cancelled" -> "Cancelled"
            else -> statusClean.replaceFirstChar { it.uppercase() }
        }
        binding.badgeScheduleStatus.text = displayStatus
        when (statusClean) {
            "pending", "requested", "accepted" -> binding.badgeScheduleStatus.status = ReCBadge.Status.PENDING
            "scheduled", "driver_assigned", "assigned" -> binding.badgeScheduleStatus.status = ReCBadge.Status.SCHEDULED
            "in_transit", "driver_on_the_way", "arrived", "collecting", "collected", "processing" -> binding.badgeScheduleStatus.status = ReCBadge.Status.IN_TRANSIT
            "completed", "delivered" -> binding.badgeScheduleStatus.status = ReCBadge.Status.COMPLETED
            "rejected", "cancelled" -> binding.badgeScheduleStatus.status = ReCBadge.Status.CANCELLED
            else -> binding.badgeScheduleStatus.status = ReCBadge.Status.PENDING
        }

        // Waste Listing & Weight Specs
        val listingObj = pickup.listing ?: pickup.waste_listing
        val wasteTitle = listingObj?.title?.takeIf { it.isNotBlank() } ?: pickup.notes ?: "Recyclable Waste Material"
        val weightVal = pickup.actual_weight_kg ?: listingObj?.quantity_kg ?: 25.0
        val weightFormatted = com.recircle.app.core.utils.WeightFormatterUtils.formatWeight(weightVal)
        val categoryName = listingObj?.category_name ?: listingObj?.category?.name ?: "Recyclable Waste"
        val priceVal = pickup.offered_price

        binding.txtScheduleWasteTitle.text = "📦 Item: $wasteTitle"
        binding.txtScheduleWeight.text = "⚖️ Quantity / Weight: $weightFormatted"
        binding.txtScheduleCategory.text = "🏷️ Category: $categoryName"
        binding.txtScheduleOfferedPrice.text = if (priceVal != null && priceVal > 0) "💰 Offered Value: ₹%.0f".format(priceVal) else "💰 Value: Market Rate"

        binding.txtScheduleDriverName.text = "👤 Assigned Driver: ${pickup.displayDriverName}"
        binding.txtScheduleVehicleNumber.text = "🚚 Vehicle: ${pickup.displayVehicleNumber}"
        binding.txtScheduleDriverPhone.text = "📞 Driver Phone: ${pickup.displayDriverPhone}"

        binding.txtScheduleFactoryName.text = "🏭 ${pickup.displayFactoryName}"
        binding.txtSchedulePickupAddress.text = "📍 Pickup Address: ${pickup.displayAddress}"

        val destLat = pickup.displayLatitude
        val destLng = pickup.displayLongitude
        try {
            binding.recMapViewSchedule.centerOnLatLng(destLat, destLng, zoom = 14.0)
        } catch (_: Exception) {}

        // Action Button State
        val isCompleted = statusClean in listOf("completed", "delivered")
        val isCancelled = statusClean in listOf("cancelled", "rejected")

        if (isCompleted) {
            binding.btnScheduleMarkCollected.text = "Pickup Completed ✓"
            binding.btnScheduleMarkCollected.isEnabled = false
            binding.btnScheduleMarkCollected.visibility = View.VISIBLE
        } else if (isCancelled) {
            binding.btnScheduleMarkCollected.visibility = View.GONE
        } else {
            binding.btnScheduleMarkCollected.text = "Mark as Collected ✓"
            binding.btnScheduleMarkCollected.isEnabled = true
            binding.btnScheduleMarkCollected.visibility = View.VISIBLE
        }

        binding.btnScheduleCallDriver.setOnClickListener {
            if (!pickup.driver_phone.isNullOrBlank()) {
                val intent = Intent(Intent.ACTION_DIAL, Uri.parse("tel:${pickup.driver_phone}"))
                startActivity(intent)
            } else {
                ReCSnackbar.make(binding.root, "Driver contact not available", ReCSnackbar.Variant.INFORMATION).show()
            }
        }

        binding.btnScheduleNavigate.setOnClickListener {
            try {
                binding.recMapViewSchedule.acquireUserLocation()
                binding.recMapViewSchedule.drawRoute(
                    startLat = 12.9716,
                    startLng = 77.5946,
                    destLat = destLat,
                    destLng = destLng
                )
            } catch (_: Exception) {}
            ReCSnackbar.make(binding.root, "Tracing live route for Pickup #${pickup.id}", ReCSnackbar.Variant.SUCCESS).show()
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}

