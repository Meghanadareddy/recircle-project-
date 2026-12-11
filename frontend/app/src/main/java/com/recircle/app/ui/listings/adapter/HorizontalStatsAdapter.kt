package com.recircle.app.ui.listings.adapter

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.recircle.app.R
import com.recircle.app.databinding.ItemStatHorizontalCardBinding

data class HorizontalStatItem(
    val title: String,
    val value: String,
    val iconRes: Int
)

class HorizontalStatsAdapter : RecyclerView.Adapter<HorizontalStatsAdapter.StatViewHolder>() {

    private var items = listOf<HorizontalStatItem>()

    fun submitList(newItems: List<HorizontalStatItem>) {
        items = newItems
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): StatViewHolder {
        val binding = ItemStatHorizontalCardBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return StatViewHolder(binding)
    }

    override fun onBindViewHolder(holder: StatViewHolder, position: Int) {
        holder.bind(items[position])
    }

    override fun getItemCount(): Int = items.size

    inner class StatViewHolder(private val binding: ItemStatHorizontalCardBinding) : RecyclerView.ViewHolder(binding.root) {
        fun bind(item: HorizontalStatItem) {
            binding.txtStatTitle.text = item.title
            binding.txtStatValue.text = item.value
            binding.imgStatIcon.setImageResource(item.iconRes)
        }
    }
}
