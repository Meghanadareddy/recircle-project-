package com.recircle.app.ui.categories.adapter

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import com.recircle.app.R
import com.recircle.app.data.model.response.CategoryResponse
import com.recircle.app.databinding.ItemCategoryCardBinding

class CategoryAdapter(
    private val onCategoryClick: (CategoryResponse) -> Unit
) : ListAdapter<CategoryResponse, CategoryAdapter.CategoryViewHolder>(CategoryDiffCallback()) {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): CategoryViewHolder {
        val binding = ItemCategoryCardBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return CategoryViewHolder(binding)
    }

    override fun onBindViewHolder(holder: CategoryViewHolder, position: Int) {
        holder.bind(getItem(position))
    }

    inner class CategoryViewHolder(private val binding: ItemCategoryCardBinding) : RecyclerView.ViewHolder(binding.root) {
        fun bind(category: CategoryResponse) {
            binding.txtCategoryName.text = category.name
            binding.txtRewardRate.text = "₹${category.reward_rate.toInt()} / kg"

            if (!category.description.isNullOrEmpty()) {
                binding.txtCategoryDescription.text = category.description
                binding.txtCategoryDescription.visibility = View.VISIBLE
            } else {
                binding.txtCategoryDescription.visibility = View.GONE
            }

            val iconRes = when {
                category.name.contains("Plastic", ignoreCase = true) -> R.drawable.ic_plastic
                category.name.contains("Paper", ignoreCase = true) -> R.drawable.ic_paper
                category.name.contains("Metal", ignoreCase = true) -> R.drawable.ic_metal
                category.name.contains("Glass", ignoreCase = true) -> R.drawable.ic_glass
                category.name.contains("Electronics", ignoreCase = true) || category.name.contains("E-Waste", ignoreCase = true) -> R.drawable.ic_ewaste
                category.name.contains("Organic", ignoreCase = true) -> R.drawable.ic_organic
                category.name.contains("Textile", ignoreCase = true) -> R.drawable.ic_textile
                else -> R.drawable.ic_recycle
            }
            binding.imgCategoryIcon.setImageResource(iconRes)

            binding.root.setOnClickListener {
                onCategoryClick(category)
            }
        }
    }

    class CategoryDiffCallback : DiffUtil.ItemCallback<CategoryResponse>() {
        override fun areItemsTheSame(oldItem: CategoryResponse, newItem: CategoryResponse): Boolean = oldItem.id == newItem.id
        override fun areContentsTheSame(oldItem: CategoryResponse, newItem: CategoryResponse): Boolean = oldItem == newItem
    }
}
