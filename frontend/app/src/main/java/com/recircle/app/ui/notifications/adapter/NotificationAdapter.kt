package com.recircle.app.ui.notifications.adapter

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import com.recircle.app.R
import com.recircle.app.data.model.response.NotificationItemResponse
import com.recircle.app.databinding.ItemNotificationCardBinding

class NotificationAdapter(
    private val onItemClick: (NotificationItemResponse) -> Unit
) : ListAdapter<NotificationItemResponse, NotificationAdapter.NotificationViewHolder>(NotificationDiffCallback()) {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): NotificationViewHolder {
        val binding = ItemNotificationCardBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return NotificationViewHolder(binding)
    }

    override fun onBindViewHolder(holder: NotificationViewHolder, position: Int) {
        holder.bind(getItem(position))
    }

    inner class NotificationViewHolder(private val binding: ItemNotificationCardBinding) : RecyclerView.ViewHolder(binding.root) {

        fun bind(item: NotificationItemResponse) {
            binding.txtNotifTitle.text = item.title.ifBlank { "Notification" }
            binding.txtNotifBody.text = item.displayBody
            binding.txtNotifTime.text = item.created_at?.take(16)?.replace("T", " ") ?: "Recent"

            binding.viewUnreadDot.visibility = if (item.is_read) View.GONE else View.VISIBLE

            val iconRes = when {
                item.type.contains("pickup", ignoreCase = true) -> R.drawable.ic_truck
                item.type.contains("reward", ignoreCase = true) -> R.drawable.ic_coins
                item.type.contains("wallet", ignoreCase = true) -> R.drawable.ic_wallet
                item.type.contains("chat", ignoreCase = true) -> R.drawable.ic_chat
                item.type.contains("factory", ignoreCase = true) -> R.drawable.ic_building
                else -> R.drawable.ic_bell
            }
            binding.imgNotifIcon.setImageResource(iconRes)

            binding.root.setOnClickListener {
                onItemClick(item)
            }
        }
    }

    class NotificationDiffCallback : DiffUtil.ItemCallback<NotificationItemResponse>() {
        override fun areItemsTheSame(oldItem: NotificationItemResponse, newItem: NotificationItemResponse): Boolean = oldItem.id == newItem.id
        override fun areContentsTheSame(oldItem: NotificationItemResponse, newItem: NotificationItemResponse): Boolean = oldItem == newItem
    }
}
