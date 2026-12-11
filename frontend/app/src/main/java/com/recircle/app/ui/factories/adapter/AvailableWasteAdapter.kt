package com.recircle.app.ui.factories.adapter

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.paging.PagingDataAdapter
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.RecyclerView
import coil3.load
import com.recircle.app.R
import com.recircle.app.core.utils.DateTimeUtils
import com.recircle.app.core.utils.WeightFormatterUtils
import com.recircle.app.data.model.response.WasteItemResponse
import com.recircle.app.databinding.ItemAvailableWasteCardBinding
import com.recircle.app.ui.components.ReCBadge

class AvailableWasteAdapter(
    private val onDetailsClick: (WasteItemResponse) -> Unit,
    private val onRequestPickupClick: (WasteItemResponse) -> Unit,
    private val onLocationClick: (WasteItemResponse) -> Unit,
    private val onChatClick: (WasteItemResponse) -> Unit
) : PagingDataAdapter<WasteItemResponse, AvailableWasteAdapter.WasteViewHolder>(WasteDiffCallback()) {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): WasteViewHolder {
        val binding = ItemAvailableWasteCardBinding.inflate(
            LayoutInflater.from(parent.context),
            parent,
            false
        )
        return WasteViewHolder(binding)
    }

    override fun onBindViewHolder(holder: WasteViewHolder, position: Int) {
        val item = getItem(position)
        if (item != null) {
            holder.bind(item)
        }
    }

    inner class WasteViewHolder(
        private val binding: ItemAvailableWasteCardBinding
    ) : RecyclerView.ViewHolder(binding.root) {

        fun bind(item: WasteItemResponse) {
            val context = binding.root.context

            // Title & ID
            binding.txtWasteTitle.text = item.title.ifBlank { "Untitled Waste Listing" }
            binding.txtListingIdTag.text = "#LST-${item.id}"
            binding.txtCategoryBadge.text = item.category_name ?: item.category?.name ?: "Recyclable"

            // Description if present
            if (!item.description.isNullOrBlank()) {
                binding.txtWasteDescription.visibility = View.VISIBLE
                binding.txtWasteDescription.text = item.description
            } else {
                binding.txtWasteDescription.visibility = View.GONE
            }

            // Weight Formatting
            binding.txtFormattedWeight.text = WeightFormatterUtils.formatWeight(
                item.quantity_kg,
                item.quantity_unit
            )

            // Date Formatting
            binding.txtFormattedDate.text = DateTimeUtils.formatListingDate(
                context,
                item.created_at ?: item.preferred_pickup_date
            )

            // Address formatting
            val addressParts = listOfNotNull(
                item.pickup_address,
                item.pickup_city,
                item.pickup_state,
                item.pickup_pincode
            ).filter { it.isNotBlank() }

            val fullAddress = addressParts.joinToString(", ")
            binding.txtPickupAddress.text = fullAddress.ifBlank { "Pickup location specified upon request" }

            // Distance Badge (Only show if backend provided coordinates/distance)
            if (item.distance_km != null && item.distance_km > 0.0) {
                binding.txtDistanceAway.visibility = View.VISIBLE
                binding.txtDistanceAway.text = "%.1f km away".format(item.distance_km)
            } else {
                binding.txtDistanceAway.visibility = View.GONE
            }

            // Status Badge Color Mapping
            val statusClean = item.status.lowercase().trim()
            val displayStatus = when (statusClean) {
                "active", "created", "published", "draft" -> "Available"
                "accepted" -> "Accepted"
                "scheduled" -> "Scheduled"
                "in_transit", "processing" -> "Processing"
                "completed" -> "Completed"
                "cancelled" -> "Cancelled"
                "expired" -> "Expired"
                else -> statusClean.replaceFirstChar { it.uppercase() }
            }
            binding.badgeWasteStatus.text = displayStatus
            when (statusClean) {
                "active", "created", "published", "available" -> binding.badgeWasteStatus.status = ReCBadge.Status.COMPLETED
                "accepted" -> binding.badgeWasteStatus.status = ReCBadge.Status.PENDING
                "scheduled" -> binding.badgeWasteStatus.status = ReCBadge.Status.SCHEDULED
                "in_transit", "processing" -> binding.badgeWasteStatus.status = ReCBadge.Status.IN_TRANSIT
                "completed" -> binding.badgeWasteStatus.status = ReCBadge.Status.COMPLETED
                "cancelled" -> binding.badgeWasteStatus.status = ReCBadge.Status.CANCELLED
                else -> binding.badgeWasteStatus.status = ReCBadge.Status.DRAFT
            }

            // Primary Image Coil Load or Fallback Placeholder
            val primaryImageUrl = item.firstImageUrl
            if (!primaryImageUrl.isNullOrBlank()) {
                binding.imgWastePrimary.visibility = View.VISIBLE
                binding.layoutFallbackPlaceholder.visibility = View.GONE
                binding.imgWastePrimary.load(primaryImageUrl)
            } else {
                binding.imgWastePrimary.visibility = View.GONE
                binding.layoutFallbackPlaceholder.visibility = View.VISIBLE
            }

            // Recycler Info Section (Only display if backend exposes user details)
            if (!item.user_name.isNullOrBlank()) {
                binding.layoutRecyclerSection.visibility = View.VISIBLE
                binding.txtRecyclerName.text = item.user_name
                if (!item.user_avatar.isNullOrBlank()) {
                    binding.avatarRecycler.loadImage(item.user_avatar)
                } else {
                    binding.avatarRecycler.setInitials(item.user_name)
                }
                binding.imgRecyclerVerified.visibility = if (item.user_verified == true) View.VISIBLE else View.GONE
                binding.txtRecyclerRating.text = if (item.user_rating != null && item.user_rating > 0.0) {
                    "★ %.1f Verified Recycler".format(item.user_rating)
                } else {
                    "Verified Community Recycler"
                }
            } else {
                binding.layoutRecyclerSection.visibility = View.GONE
            }

            // Quick Actions Enabled State & Handlers
            val isAvailable = statusClean in listOf("available", "active", "published", "created", "draft")
            val isScheduledOrAccepted = statusClean in listOf("accepted", "scheduled", "in_transit")
            val hasCoordinates = item.pickup_latitude != null && item.pickup_longitude != null

            binding.btnCardRequestPickup.visibility = if (isAvailable) View.VISIBLE else View.GONE
            binding.btnCardViewLocation.visibility = View.VISIBLE
            binding.btnCardChat.visibility = if (isScheduledOrAccepted) View.VISIBLE else View.GONE

            binding.btnCardViewDetails.setOnClickListener { onDetailsClick(item) }
            binding.btnCardRequestPickup.setOnClickListener { onRequestPickupClick(item) }
            binding.btnCardViewLocation.setOnClickListener { onLocationClick(item) }
            binding.btnCardChat.setOnClickListener { onChatClick(item) }
            binding.root.setOnClickListener { onDetailsClick(item) }
        }
    }

    class WasteDiffCallback : DiffUtil.ItemCallback<WasteItemResponse>() {
        override fun areItemsTheSame(oldItem: WasteItemResponse, newItem: WasteItemResponse): Boolean =
            oldItem.id == newItem.id

        override fun areContentsTheSame(oldItem: WasteItemResponse, newItem: WasteItemResponse): Boolean =
            oldItem == newItem
    }
}
