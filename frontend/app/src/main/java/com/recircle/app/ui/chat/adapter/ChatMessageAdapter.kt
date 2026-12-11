package com.recircle.app.ui.chat.adapter

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import com.recircle.app.data.model.response.ChatMessageResponse
import com.recircle.app.databinding.ItemChatMessageIncomingBinding
import com.recircle.app.databinding.ItemChatMessageOutgoingBinding

class ChatMessageAdapter(
    private val currentUserId: Int
) : ListAdapter<ChatMessageResponse, RecyclerView.ViewHolder>(ChatDiffCallback()) {

    companion object {
        private const val TYPE_INCOMING = 1
        private const val TYPE_OUTGOING = 2
    }

    override fun getItemViewType(position: Int): Int {
        val item = getItem(position)
        return if (item.sender_id == currentUserId) TYPE_OUTGOING else TYPE_INCOMING
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): RecyclerView.ViewHolder {
        val inflater = LayoutInflater.from(parent.context)
        return if (viewType == TYPE_OUTGOING) {
            val binding = ItemChatMessageOutgoingBinding.inflate(inflater, parent, false)
            OutgoingViewHolder(binding)
        } else {
            val binding = ItemChatMessageIncomingBinding.inflate(inflater, parent, false)
            IncomingViewHolder(binding)
        }
    }

    override fun onBindViewHolder(holder: RecyclerView.ViewHolder, position: Int) {
        val item = getItem(position)
        if (holder is OutgoingViewHolder) {
            holder.bind(item)
        } else if (holder is IncomingViewHolder) {
            holder.bind(item)
        }
    }

    inner class OutgoingViewHolder(private val binding: ItemChatMessageOutgoingBinding) : RecyclerView.ViewHolder(binding.root) {
        fun bind(item: ChatMessageResponse) {
            binding.txtOutgoingMessageText.text = item.message
            binding.txtOutgoingMessageTime.text = formatTimestamp(item.created_at)
        }
    }

    inner class IncomingViewHolder(private val binding: ItemChatMessageIncomingBinding) : RecyclerView.ViewHolder(binding.root) {
        fun bind(item: ChatMessageResponse) {
            binding.txtIncomingMessageText.text = item.message
            binding.txtIncomingMessageTime.text = formatTimestamp(item.created_at)
        }
    }

    private fun formatTimestamp(created_at: String): String {
        return if (created_at.length >= 16 && created_at.contains("T")) {
            created_at.substringAfter("T").take(5)
        } else {
            "Recent"
        }
    }

    class ChatDiffCallback : DiffUtil.ItemCallback<ChatMessageResponse>() {
        override fun areItemsTheSame(oldItem: ChatMessageResponse, newItem: ChatMessageResponse): Boolean = oldItem.id == newItem.id
        override fun areContentsTheSame(oldItem: ChatMessageResponse, newItem: ChatMessageResponse): Boolean = oldItem == newItem
    }
}
