package com.recircle.app.ui.listings.adapter

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.core.content.ContextCompat
import androidx.paging.PagingDataAdapter
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.RecyclerView
import coil3.load
import com.recircle.app.R
import com.recircle.app.data.model.response.WasteItemResponse
import com.recircle.app.databinding.ItemListingCardBinding
import com.recircle.app.ui.components.ReCBadge

class ListingPagingAdapter(
    private val onDetailsClick: (WasteItemResponse) -> Unit,
    private val onEditClick: (WasteItemResponse) -> Unit,
    private val onTrackClick: (WasteItemResponse) -> Unit,
    private val onDeleteClick: (WasteItemResponse) -> Unit
) : PagingDataAdapter<WasteItemResponse, ListingPagingAdapter.ListingViewHolder>(ListingDiffCallback()) {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ListingViewHolder {
        val binding = ItemListingCardBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return ListingViewHolder(binding)
    }

    override fun onBindViewHolder(holder: ListingViewHolder, position: Int) {
        val item = getItem(position)
        if (item != null) {
            holder.bind(item)
        }
    }

    inner class ListingViewHolder(private val binding: ItemListingCardBinding) : RecyclerView.ViewHolder(binding.root) {

        fun bind(item: WasteItemResponse) {
            val context = binding.root.context

            binding.txtListingCategory.text = item.category_name ?: "Recyclable Waste"
            binding.txtListingTitle.text = item.title.ifBlank { "Untitled Listing" }
            binding.txtListingWeight.text = "%.1f %s".format(item.quantity_kg, item.quantity_unit)

            val fullAddr = listOf(item.pickup_address, item.pickup_city)
                .filter { !it.isNullOrBlank() }
                .joinToString(", ")
            binding.txtListingAddress.text = fullAddr.ifBlank { "Pickup Address Not Specified" }

            // Thumbnail coil load or fallback
            val imgUrl = item.firstImageUrl
            if (!imgUrl.isNullOrEmpty()) {
                binding.imgListingThumbnail.visibility = View.VISIBLE
                binding.imgFallbackIcon.visibility = View.GONE
                binding.imgListingThumbnail.load(imgUrl)
            } else {
                binding.imgListingThumbnail.visibility = View.GONE
                binding.imgFallbackIcon.visibility = View.VISIBLE
            }

            // Status Badge Color Mapping
            val status = item.status.lowercase()
            binding.badgeStatus.text = status.replaceFirstChar { it.uppercase() }
            when (status) {
                "draft" -> binding.badgeStatus.status = ReCBadge.Status.DRAFT
                "requested" -> binding.badgeStatus.status = ReCBadge.Status.PENDING
                "scheduled" -> binding.badgeStatus.status = ReCBadge.Status.SCHEDULED
                "in_transit" -> binding.badgeStatus.status = ReCBadge.Status.IN_TRANSIT
                "completed" -> binding.badgeStatus.status = ReCBadge.Status.COMPLETED
                "cancelled" -> binding.badgeStatus.status = ReCBadge.Status.CANCELLED
                else -> binding.badgeStatus.status = ReCBadge.Status.PENDING
            }

            // Progress Timeline Indicator
            val activeRes = R.drawable.rec_progress_indicator_active
            val inactiveRes = R.drawable.rec_progress_indicator_inactive

            binding.stepCreated.setBackgroundResource(activeRes)
            binding.stepAccepted.setBackgroundResource(if (status in listOf("accepted", "scheduled", "in_transit", "completed")) activeRes else inactiveRes)
            binding.stepScheduled.setBackgroundResource(if (status in listOf("scheduled", "in_transit", "completed")) activeRes else inactiveRes)
            binding.stepInTransit.setBackgroundResource(if (status in listOf("in_transit", "completed")) activeRes else inactiveRes)
            binding.stepCompleted.setBackgroundResource(if (status == "completed") activeRes else inactiveRes)

            // Button actions & visibility
            binding.btnCardEdit.visibility = if (status == "draft" || status == "requested") View.VISIBLE else View.GONE
            binding.btnCardDelete.visibility = if (status == "draft" || status == "requested") View.VISIBLE else View.GONE
            binding.btnCardTrack.visibility = if (status in listOf("scheduled", "in_transit")) View.VISIBLE else View.GONE

            binding.btnCardDetails.setOnClickListener { onDetailsClick(item) }
            binding.btnCardEdit.setOnClickListener { onEditClick(item) }
            binding.btnCardTrack.setOnClickListener { onTrackClick(item) }
            binding.btnCardDelete.setOnClickListener { onDeleteClick(item) }
            binding.root.setOnClickListener { onDetailsClick(item) }
        }
    }

    class ListingDiffCallback : DiffUtil.ItemCallback<WasteItemResponse>() {
        override fun areItemsTheSame(oldItem: WasteItemResponse, newItem: WasteItemResponse): Boolean = oldItem.id == newItem.id
        override fun areContentsTheSame(oldItem: WasteItemResponse, newItem: WasteItemResponse): Boolean = oldItem == newItem
    }
}
