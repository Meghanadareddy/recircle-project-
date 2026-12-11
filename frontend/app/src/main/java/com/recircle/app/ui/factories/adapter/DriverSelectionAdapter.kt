package com.recircle.app.ui.factories.adapter

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import com.recircle.app.data.model.response.DriverResponse
import com.recircle.app.databinding.ItemDriverSelectionCardBinding

class DriverSelectionAdapter(
    var isSelectionMode: Boolean = true,
    private val onDriverSelected: (DriverResponse) -> Unit
) : ListAdapter<DriverResponse, DriverSelectionAdapter.DriverViewHolder>(DriverDiffCallback()) {

    private var selectedDriverId: Int? = null

    fun setSelectedDriver(driverId: Int?) {
        selectedDriverId = driverId
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): DriverViewHolder {
        val binding = ItemDriverSelectionCardBinding.inflate(
            LayoutInflater.from(parent.context),
            parent,
            false
        )
        return DriverViewHolder(binding)
    }

    override fun onBindViewHolder(holder: DriverViewHolder, position: Int) {
        holder.bind(getItem(position))
    }

    inner class DriverViewHolder(
        private val binding: ItemDriverSelectionCardBinding
    ) : RecyclerView.ViewHolder(binding.root) {

        fun bind(driver: DriverResponse) {
            binding.txtSelectDriverName.text = driver.name
            binding.avatarSelectDriver.setInitials(driver.name)
            binding.txtSelectDriverDetails.text = "${driver.vehicle_number} • ${driver.vehicle_type} • ★ %.1f".format(driver.rating)
            binding.txtDriverStatusTag.text = if (driver.is_available) "Available" else "On Duty"

            if (isSelectionMode) {
                binding.chipSelectDriver.visibility = android.view.View.VISIBLE
                val isSelected = (selectedDriverId == driver.id)
                binding.chipSelectDriver.isSelectedState = isSelected
                binding.chipSelectDriver.text = if (isSelected) "Selected" else "Select"
                binding.chipSelectDriver.setOnClickListener {
                    selectedDriverId = driver.id
                    notifyDataSetChanged()
                    onDriverSelected(driver)
                }
            } else {
                binding.chipSelectDriver.visibility = android.view.View.GONE
            }

            binding.root.setOnClickListener {
                if (isSelectionMode) {
                    selectedDriverId = driver.id
                    notifyDataSetChanged()
                }
                onDriverSelected(driver)
            }
        }
    }

    class DriverDiffCallback : DiffUtil.ItemCallback<DriverResponse>() {
        override fun areItemsTheSame(oldItem: DriverResponse, newItem: DriverResponse): Boolean =
            oldItem.id == newItem.id

        override fun areContentsTheSame(oldItem: DriverResponse, newItem: DriverResponse): Boolean =
            oldItem == newItem
    }
}
