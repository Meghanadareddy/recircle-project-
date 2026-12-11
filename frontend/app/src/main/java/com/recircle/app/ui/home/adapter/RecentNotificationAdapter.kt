package com.recircle.app.ui.home.adapter

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import com.recircle.app.R
import com.recircle.app.data.model.response.NotificationItemResponse
import com.recircle.app.databinding.ItemRecentNotificationBinding

class RecentNotificationAdapter(
    private val onItemClick: (NotificationItemResponse) -> Unit = {}
) : ListAdapter<NotificationItemResponse, RecentNotificationAdapter.NotificationViewHolder>(NotificationDiffCallback()) {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): NotificationViewHolder {
        val binding = ItemRecentNotificationBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return NotificationViewHolder(binding)
    }

    override fun onBindViewHolder(holder: NotificationViewHolder, position: Int) {
        holder.bind(getItem(position))
    }

    inner class NotificationViewHolder(private val binding: ItemRecentNotificationBinding) : RecyclerView.ViewHolder(binding.root) {
        fun bind(item: NotificationItemResponse) {
            binding.txtNotifTitle.text = item.title
            binding.txtNotifMessage.text = item.message
            binding.viewUnreadDot.visibility = if (!item.is_read) View.VISIBLE else View.GONE
            binding.root.setOnClickListener { onItemClick(item) }
        }
    }

    class NotificationDiffCallback : DiffUtil.ItemCallback<NotificationItemResponse>() {
        override fun areItemsTheSame(oldItem: NotificationItemResponse, newItem: NotificationItemResponse): Boolean = oldItem.id == newItem.id
        override fun areContentsTheSame(oldItem: NotificationItemResponse, newItem: NotificationItemResponse): Boolean = oldItem == newItem
    }
}
