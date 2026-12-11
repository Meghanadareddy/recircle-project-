package com.recircle.app.ui.factories.adapter

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import coil3.load
import com.recircle.app.data.model.response.FactoryReviewResponse
import com.recircle.app.databinding.ItemFactoryReviewBinding

class FactoryReviewAdapter : ListAdapter<FactoryReviewResponse, FactoryReviewAdapter.ReviewViewHolder>(ReviewDiffCallback()) {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ReviewViewHolder {
        val binding = ItemFactoryReviewBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return ReviewViewHolder(binding)
    }

    override fun onBindViewHolder(holder: ReviewViewHolder, position: Int) {
        holder.bind(getItem(position))
    }

    inner class ReviewViewHolder(private val binding: ItemFactoryReviewBinding) : RecyclerView.ViewHolder(binding.root) {

        fun bind(item: FactoryReviewResponse) {
            binding.txtReviewUserName.text = item.displayName
            binding.txtReviewRating.text = "★ %.1f".format(item.rating)
            binding.txtReviewComment.text = item.comment?.ifBlank { "Great recycling partner!" } ?: "Great recycling partner!"
            binding.txtReviewDate.text = item.created_at?.take(10) ?: "Recent"

            if (!item.user_avatar.isNullOrBlank()) {
                binding.imgReviewUserAvatar.load(item.user_avatar)
            }
        }
    }

    class ReviewDiffCallback : DiffUtil.ItemCallback<FactoryReviewResponse>() {
        override fun areItemsTheSame(oldItem: FactoryReviewResponse, newItem: FactoryReviewResponse): Boolean = oldItem.id == newItem.id
        override fun areContentsTheSame(oldItem: FactoryReviewResponse, newItem: FactoryReviewResponse): Boolean = oldItem == newItem
    }
}
