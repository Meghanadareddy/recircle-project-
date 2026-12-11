package com.recircle.app.ui.factories.adapter

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import coil3.load
import com.recircle.app.data.model.response.FactoryResponse
import com.recircle.app.databinding.ItemFactoryCardBinding

class FactoryListAdapter(
    private val onDetailsClick: (FactoryResponse) -> Unit,
    private val onNavigateClick: (FactoryResponse) -> Unit
) : ListAdapter<FactoryResponse, FactoryListAdapter.FactoryViewHolder>(FactoryDiffCallback()) {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): FactoryViewHolder {
        val binding = ItemFactoryCardBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return FactoryViewHolder(binding)
    }

    override fun onBindViewHolder(holder: FactoryViewHolder, position: Int) {
        holder.bind(getItem(position))
    }

    inner class FactoryViewHolder(private val binding: ItemFactoryCardBinding) : RecyclerView.ViewHolder(binding.root) {

        fun bind(item: FactoryResponse) {
            binding.txtFactoryName.text = item.name.ifBlank { "Recycling Partner" }

            val ratingText = if (item.rating > 0) "★ %.1f (%d reviews)".format(item.rating, item.total_reviews) else "★ New Partner"
            val distText = if (item.distance_km != null) " • %.1f km away".format(item.distance_km) else ""
            binding.txtFactoryRating.text = "$ratingText$distText"

            val fullAddr = listOf(item.address, item.city).filter { !it.isNullOrBlank() }.joinToString(", ")
            binding.txtFactoryAddress.text = fullAddr.ifBlank { "Address Not Provided" }

            val cats = item.accepted_categories?.joinToString(", ") { it.name }
            binding.txtAcceptedCategories.text = if (!cats.isNullOrBlank()) "Accepts: $cats" else "Accepts General Recyclables"

            binding.imgVerifiedCheck.visibility = if (item.is_verified) View.VISIBLE else View.GONE
            binding.badgeFactoryStatus.text = if (item.is_verified) "Verified" else "Partner"

            val logoUrl = item.fullLogoUrl
            if (!logoUrl.isNullOrEmpty()) {
                binding.imgFactoryLogo.visibility = View.VISIBLE
                binding.imgFallbackFactoryIcon.visibility = View.GONE
                binding.imgFactoryLogo.load(logoUrl)
            } else {
                binding.imgFactoryLogo.visibility = View.GONE
                binding.imgFallbackFactoryIcon.visibility = View.VISIBLE
            }

            binding.btnFactoryDetails.setOnClickListener { onDetailsClick(item) }
            binding.btnFactoryNavigate.setOnClickListener { onNavigateClick(item) }
            binding.root.setOnClickListener { onDetailsClick(item) }
        }
    }

    class FactoryDiffCallback : DiffUtil.ItemCallback<FactoryResponse>() {
        override fun areItemsTheSame(oldItem: FactoryResponse, newItem: FactoryResponse): Boolean = oldItem.id == newItem.id
        override fun areContentsTheSame(oldItem: FactoryResponse, newItem: FactoryResponse): Boolean = oldItem == newItem
    }
}
