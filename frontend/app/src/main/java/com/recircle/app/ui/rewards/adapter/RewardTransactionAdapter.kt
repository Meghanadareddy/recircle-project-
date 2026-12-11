package com.recircle.app.ui.rewards.adapter

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import com.recircle.app.data.model.response.RewardTransactionItem
import com.recircle.app.databinding.ItemRewardTransactionBinding

class RewardTransactionAdapter : ListAdapter<RewardTransactionItem, RewardTransactionAdapter.RewardTxViewHolder>(RewardTxDiffCallback()) {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): RewardTxViewHolder {
        val binding = ItemRewardTransactionBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return RewardTxViewHolder(binding)
    }

    override fun onBindViewHolder(holder: RewardTxViewHolder, position: Int) {
        holder.bind(getItem(position))
    }

    inner class RewardTxViewHolder(private val binding: ItemRewardTransactionBinding) : RecyclerView.ViewHolder(binding.root) {
        fun bind(item: RewardTransactionItem) {
            binding.txtRewardTxTitle.text = item.description?.ifBlank { "Recycling Reward Credit" } ?: "Recycling Reward Credit"
            binding.txtRewardTxDate.text = item.created_at?.take(10) ?: "Recent"

            val ptsStr = if (item.points >= 0) "+${item.points} pts" else "${item.points} pts"
            binding.txtRewardTxPoints.text = ptsStr
        }
    }

    class RewardTxDiffCallback : DiffUtil.ItemCallback<RewardTransactionItem>() {
        override fun areItemsTheSame(oldItem: RewardTransactionItem, newItem: RewardTransactionItem): Boolean = oldItem.id == newItem.id
        override fun areContentsTheSame(oldItem: RewardTransactionItem, newItem: RewardTransactionItem): Boolean = oldItem == newItem
    }
}
