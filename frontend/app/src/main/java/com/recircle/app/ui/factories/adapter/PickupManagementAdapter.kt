package com.recircle.app.ui.factories.adapter

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.paging.PagingDataAdapter
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.RecyclerView
import coil3.load
import com.recircle.app.core.utils.DateTimeUtils
import com.recircle.app.core.utils.WeightFormatterUtils
import com.recircle.app.data.model.response.PickupResponse
import com.recircle.app.databinding.ItemPickupManagementCardBinding
import com.recircle.app.ui.components.ReCBadge

class PickupManagementAdapter(
    private val onDetailsClick: (PickupResponse) -> Unit,
    private val onAssignDriverClick: (PickupResponse) -> Unit,
    private val onStatusUpdateClick: (PickupResponse) -> Unit,
    private val onTrackClick: (PickupResponse) -> Unit,
    private val onChatClick: (PickupResponse) -> Unit,
    private val onCallClick: (PickupResponse) -> Unit,
    private val onDriverClick: (PickupResponse) -> Unit
) : PagingDataAdapter<PickupResponse, PickupManagementAdapter.PickupViewHolder>(PickupDiffCallback()) {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): PickupViewHolder {
        val binding = ItemPickupManagementCardBinding.inflate(
            LayoutInflater.from(parent.context),
            parent,
            false
        )
        return PickupViewHolder(binding)
    }

    override fun onBindViewHolder(holder: PickupViewHolder, position: Int) {
        val item = getItem(position)
        if (item != null) {
            holder.bind(item)
        }
    }

    inner class PickupViewHolder(
        private val binding: ItemPickupManagementCardBinding
    ) : RecyclerView.ViewHolder(binding.root) {

        fun bind(item: PickupResponse) {
            val context = binding.root.context
            val listingObj = item.listing ?: item.waste_listing

            // Waste Listing Image Thumbnail
            val imageUrl = listingObj?.firstImageUrl
            if (!imageUrl.isNullOrBlank()) {
                binding.imgListingThumbnail.visibility = View.VISIBLE
                binding.imgListingThumbnail.load(imageUrl)
            } else {
                binding.imgListingThumbnail.visibility = View.GONE
            }

            // Header Info & Title
            binding.txtPickupIdTag.text = "#PKP-${item.id}"
            val titleText = when {
                !listingObj?.title.isNullOrBlank() -> listingObj!!.title
                !item.notes.isNullOrBlank() -> item.notes
                !item.displayAddress.isNullOrBlank() -> "Pickup at ${item.displayAddress}"
                else -> "Pickup Request #${item.id}"
            }
            binding.txtPickupTitle.text = titleText

            // Weight & Schedule Date
            val weightVal = item.actual_weight_kg
                ?: item.listing?.quantity_kg
                ?: item.waste_listing?.quantity_kg
                ?: 25.0
            binding.txtPickupWeight.text = WeightFormatterUtils.formatWeight(weightVal)

            binding.txtPickupScheduleTime.text = DateTimeUtils.formatListingDate(
                context,
                item.scheduled_date ?: item.created_at
            )

            // Address
            val fullAddr = listOfNotNull(item.pickup_address, item.pickup_city)
                .filter { it.isNotBlank() }
                .joinToString(", ")
            binding.txtPickupAddress.text = fullAddr.ifBlank { item.displayAddress }

            // Status Badge Color Mapping
            val statusClean = item.status.lowercase().trim()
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
            binding.badgePickupStatus.text = displayStatus
            when (statusClean) {
                "pending", "requested" -> binding.badgePickupStatus.status = ReCBadge.Status.PENDING
                "accepted" -> binding.badgePickupStatus.status = ReCBadge.Status.PENDING
                "scheduled", "driver_assigned", "assigned" -> binding.badgePickupStatus.status = ReCBadge.Status.SCHEDULED
                "in_transit", "driver_on_the_way", "arrived", "collecting", "collected", "processing" -> binding.badgePickupStatus.status = ReCBadge.Status.IN_TRANSIT
                "completed", "delivered" -> binding.badgePickupStatus.status = ReCPickupStatusCompleted()
                "rejected", "cancelled" -> binding.badgePickupStatus.status = ReCBadge.Status.CANCELLED
                else -> binding.badgePickupStatus.status = ReCBadge.Status.DRAFT
            }

            // Driver Information Block
            val driverName = item.displayDriverName
            val vehicleNum = item.displayVehicleNumber
            val hasDriver = !item.driver_name.isNullOrBlank() || statusClean in listOf("driver_assigned", "assigned", "in_transit", "collected", "processing", "completed", "delivered")

            if (hasDriver) {
                binding.avatarDriver.setInitials(driverName)
                binding.txtDriverName.text = driverName
                binding.txtDriverVehicle.text = listOfNotNull(vehicleNum, "Fleet Truck")
                    .filter { it.isNotBlank() }
                    .joinToString(" • ")
                binding.btnAssignDriverBlock.visibility = View.GONE
                binding.layoutDriverBlock.setOnClickListener { onDriverClick(item) }
            } else {
                binding.avatarDriver.clear()
                binding.txtDriverName.text = "No Driver Assigned"
                binding.txtDriverVehicle.text = "Tap to assign fleet driver to pickup"
                binding.btnAssignDriverBlock.visibility = View.VISIBLE
                binding.btnAssignDriverBlock.setOnClickListener { onAssignDriverClick(item) }
                binding.layoutDriverBlock.setOnClickListener { onAssignDriverClick(item) }
            }

            // Timeline Progress Step (1 to 5)
            val currentStep = when (statusClean) {
                "pending", "requested" -> 1
                "accepted", "scheduled" -> 2
                "driver_assigned", "assigned" -> 3
                "in_transit", "driver_on_the_way", "arrived", "collecting", "collected", "processing" -> 4
                "completed", "delivered" -> 5
                else -> 1
            }
            binding.timelinePickupProgress.currentStep = currentStep

            // Action Buttons Handlers & Visibility
            val canAssignDriver = statusClean in listOf("pending", "accepted", "scheduled", "driver_assigned", "assigned")
            val canTrack = statusClean in listOf("scheduled", "driver_assigned", "assigned", "in_transit")
            val canCall = !item.driver_phone.isNullOrBlank()
            val canCollect = statusClean != "completed" && statusClean != "cancelled" && statusClean != "rejected"

            binding.btnCardTrack.visibility = if (canTrack) View.VISIBLE else View.GONE
            binding.btnCardCall.visibility = if (canCall) View.VISIBLE else View.GONE
            binding.btnCardCollect.visibility = if (canCollect) View.VISIBLE else View.GONE

            binding.btnCardDetails.setOnClickListener { onDetailsClick(item) }
            binding.btnCardStatusUpdate.setOnClickListener { onStatusUpdateClick(item) }
            binding.badgePickupStatus.setOnClickListener { onStatusUpdateClick(item) }
            binding.btnCardCollect.setOnClickListener { onStatusUpdateClick(item) }
            binding.btnCardTrack.setOnClickListener { onTrackClick(item) }
            binding.btnCardChat.setOnClickListener { onChatClick(item) }
            binding.btnCardCall.setOnClickListener { onCallClick(item) }
            binding.root.setOnClickListener { onDetailsClick(item) }
        }

        private fun ReCPickupStatusCompleted(): ReCBadge.Status = ReCBadge.Status.COMPLETED
    }

    class PickupDiffCallback : DiffUtil.ItemCallback<PickupResponse>() {
        override fun areItemsTheSame(oldItem: PickupResponse, newItem: PickupResponse): Boolean =
            oldItem.id == newItem.id

        override fun areContentsTheSame(oldItem: PickupResponse, newItem: PickupResponse): Boolean =
            oldItem == newItem
    }
}
