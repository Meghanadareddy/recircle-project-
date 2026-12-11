package com.recircle.app.ui.requests.adapter

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.paging.PagingDataAdapter
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.RecyclerView
import com.recircle.app.R
import com.recircle.app.data.model.response.PickupResponse
import com.recircle.app.databinding.ItemRequestCardBinding
import com.recircle.app.ui.components.ReCBadge

class RequestPagingAdapter(
    private val onDetailsClick: (PickupResponse) -> Unit,
    private val onTrackClick: (PickupResponse) -> Unit
) : PagingDataAdapter<PickupResponse, RequestPagingAdapter.RequestViewHolder>(RequestDiffCallback()) {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): RequestViewHolder {
        val binding = ItemRequestCardBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return RequestViewHolder(binding)
    }

    override fun onBindViewHolder(holder: RequestViewHolder, position: Int) {
        getItem(position)?.let { holder.bind(it) }
    }

    inner class RequestViewHolder(private val binding: ItemRequestCardBinding) : RecyclerView.ViewHolder(binding.root) {

        fun bind(item: PickupResponse) {
            binding.txtRequestId.text = "Pickup #${item.id}"
            binding.txtRequestFactoryName.text = item.factory_name?.ifBlank { "Recycling Partner" } ?: "Recycling Partner"

            val weightStr = if (item.actual_weight_kg != null && item.actual_weight_kg > 0) "%.1f kg".format(item.actual_weight_kg) else "Estimated Weight"
            val priceStr = if (item.offered_price != null && item.offered_price > 0) " • Offered: ₹%.2f".format(item.offered_price) else ""
            binding.txtRequestWeightPrice.text = "$weightStr$priceStr"

            val dateStr = item.scheduled_date ?: "Date Pending"
            val slotStr = if (item.scheduled_time_slot != null) " • ${item.scheduled_time_slot}" else ""
            binding.txtRequestSchedule.text = "📅 $dateStr$slotStr"

            if (!item.driver_name.isNullOrBlank()) {
                binding.txtDriverInfo.visibility = View.VISIBLE
                val vehicleStr = if (!item.vehicle_number.isNullOrBlank()) " (${item.vehicle_number})" else ""
                binding.txtDriverInfo.text = "🚚 Driver: ${item.driver_name}$vehicleStr"
            } else {
                binding.txtDriverInfo.visibility = View.GONE
            }

            // Status Badge & Progress Timeline
            val status = item.status.lowercase()
            binding.badgeRequestStatus.text = status.replace("_", " ").replaceFirstChar { it.uppercase() }

            when (status) {
                "pending" -> binding.badgeRequestStatus.status = ReCBadge.Status.PENDING
                "accepted" -> binding.badgeRequestStatus.status = ReCBadge.Status.ACCEPTED
                "scheduled" -> binding.badgeRequestStatus.status = ReCBadge.Status.SCHEDULED
                "in_transit", "driver_assigned", "driver_on_the_way", "arrived", "collecting" -> binding.badgeRequestStatus.status = ReCBadge.Status.IN_TRANSIT
                "completed", "collected", "delivered" -> binding.badgeRequestStatus.status = ReCBadge.Status.COMPLETED
                "cancelled", "rejected" -> binding.badgeRequestStatus.status = ReCBadge.Status.CANCELLED
                else -> binding.badgeRequestStatus.status = ReCBadge.Status.PENDING
            }

            val activeRes = R.drawable.rec_progress_indicator_active
            val inactiveRes = R.drawable.rec_progress_indicator_inactive

            binding.stepReqCreated.setBackgroundResource(activeRes)
            binding.stepReqAccepted.setBackgroundResource(if (status in listOf("accepted", "scheduled", "driver_assigned", "driver_on_the_way", "arrived", "collecting", "in_transit", "completed", "collected", "delivered")) activeRes else inactiveRes)
            binding.stepReqScheduled.setBackgroundResource(if (status in listOf("scheduled", "driver_assigned", "driver_on_the_way", "arrived", "collecting", "in_transit", "completed", "collected", "delivered")) activeRes else inactiveRes)
            binding.stepReqInTransit.setBackgroundResource(if (status in listOf("driver_on_the_way", "arrived", "collecting", "in_transit", "completed", "collected", "delivered")) activeRes else inactiveRes)
            binding.stepReqCompleted.setBackgroundResource(if (status in listOf("completed", "collected", "delivered")) activeRes else inactiveRes)

            binding.btnRequestTrack.visibility = if (status in listOf("accepted", "scheduled", "driver_assigned", "driver_on_the_way", "arrived", "collecting", "in_transit")) View.VISIBLE else View.GONE

            binding.btnRequestDetails.setOnClickListener { onDetailsClick(item) }
            binding.btnRequestTrack.setOnClickListener { onTrackClick(item) }
            binding.root.setOnClickListener { onDetailsClick(item) }
        }
    }

    class RequestDiffCallback : DiffUtil.ItemCallback<PickupResponse>() {
        override fun areItemsTheSame(oldItem: PickupResponse, newItem: PickupResponse): Boolean = oldItem.id == newItem.id
        override fun areContentsTheSame(oldItem: PickupResponse, newItem: PickupResponse): Boolean = oldItem == newItem
    }
}
