package com.recircle.app.ui.history.adapter

import android.graphics.Color
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.paging.PagingDataAdapter
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.RecyclerView
import com.recircle.app.R
import com.recircle.app.data.model.response.RewardTransactionItem
import com.recircle.app.databinding.ItemWalletTransactionBinding

class TransactionPagingAdapter(
    private val onItemClick: (RewardTransactionItem) -> Unit
) : PagingDataAdapter<RewardTransactionItem, TransactionPagingAdapter.TransactionViewHolder>(TransactionDiffCallback()) {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): TransactionViewHolder {
        val binding = ItemWalletTransactionBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return TransactionViewHolder(binding)
    }

    override fun onBindViewHolder(holder: TransactionViewHolder, position: Int) {
        val item = getItem(position)
        if (item != null) {
            holder.bind(item)
        }
    }

    inner class TransactionViewHolder(private val binding: ItemWalletTransactionBinding) : RecyclerView.ViewHolder(binding.root) {

        fun bind(item: RewardTransactionItem) {
            val isRedemption = item.type == "redemption"
            val titleText = when {
                isRedemption -> "Points Cash Redemption"
                item.description != null -> item.description
                else -> "Pickup Reward #${item.id}"
            }
            binding.txtTxTitle.text = titleText
            binding.txtTxDate.text = item.created_at?.take(10) ?: "Recent"

            val amt = item.amount
            if (amt != null && amt != 0.0) {
                val prefix = if (amt > 0) "+" else ""
                binding.txtTxAmount.text = "$prefix₹%.2f".format(amt)
                binding.txtTxAmount.setTextColor(if (amt > 0) Color.parseColor("#00E676") else Color.parseColor("#EF4444"))
            } else {
                binding.txtTxAmount.text = "₹0.00"
                binding.txtTxAmount.setTextColor(Color.parseColor("#A1A1AA"))
            }

            val pts = item.points
            if (pts != 0) {
                val prefix = if (pts > 0) "+" else ""
                binding.txtTxPoints.text = "$prefix$pts pts"
                binding.txtTxPoints.visibility = View.VISIBLE
            } else {
                binding.txtTxPoints.visibility = View.GONE
            }

            val iconRes = if (isRedemption) R.drawable.ic_wallet else R.drawable.ic_coins
            binding.imgTxIcon.setImageResource(iconRes)

            binding.root.setOnClickListener {
                onItemClick(item)
            }
        }
    }

    class TransactionDiffCallback : DiffUtil.ItemCallback<RewardTransactionItem>() {
        override fun areItemsTheSame(oldItem: RewardTransactionItem, newItem: RewardTransactionItem): Boolean = oldItem.id == newItem.id
        override fun areContentsTheSame(oldItem: RewardTransactionItem, newItem: RewardTransactionItem): Boolean = oldItem == newItem
    }
}
