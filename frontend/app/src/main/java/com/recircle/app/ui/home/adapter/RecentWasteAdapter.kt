package com.recircle.app.ui.home.adapter

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import com.recircle.app.data.model.response.WasteItemResponse
import com.recircle.app.databinding.ItemRecentWasteBinding

class RecentWasteAdapter(
    private val onItemClick: (WasteItemResponse) -> Unit = {}
) : ListAdapter<WasteItemResponse, RecentWasteAdapter.WasteViewHolder>(WasteDiffCallback()) {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): WasteViewHolder {
        val binding = ItemRecentWasteBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return WasteViewHolder(binding)
    }

    override fun onBindViewHolder(holder: WasteViewHolder, position: Int) {
        holder.bind(getItem(position))
    }

    inner class WasteViewHolder(private val binding: ItemRecentWasteBinding) : RecyclerView.ViewHolder(binding.root) {
        fun bind(item: WasteItemResponse) {
            binding.txtWasteTitle.text = item.title
            val cat = item.category_name ?: "Recyclable Waste"
            val qty = "%.1f %s".format(item.quantity_kg, item.quantity_unit)
            binding.txtWasteDetails.text = "$cat • $qty"
            binding.badgeWasteStatus.text = item.status.replaceFirstChar { it.uppercase() }
            binding.root.setOnClickListener { onItemClick(item) }
        }
    }

    class WasteDiffCallback : DiffUtil.ItemCallback<WasteItemResponse>() {
        override fun areItemsTheSame(oldItem: WasteItemResponse, newItem: WasteItemResponse): Boolean = oldItem.id == newItem.id
        override fun areContentsTheSame(oldItem: WasteItemResponse, newItem: WasteItemResponse): Boolean = oldItem == newItem
    }
}
