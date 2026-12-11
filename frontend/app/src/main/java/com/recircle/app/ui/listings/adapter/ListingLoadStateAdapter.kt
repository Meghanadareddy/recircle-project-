package com.recircle.app.ui.listings.adapter

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.paging.LoadState
import androidx.paging.LoadStateAdapter
import androidx.recyclerview.widget.RecyclerView
import com.recircle.app.databinding.ItemPagingFooterBinding

class ListingLoadStateAdapter(
    private val onRetry: () -> Unit
) : LoadStateAdapter<ListingLoadStateAdapter.LoadStateViewHolder>() {

    override fun onCreateViewHolder(parent: ViewGroup, loadState: LoadState): LoadStateViewHolder {
        val binding = ItemPagingFooterBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return LoadStateViewHolder(binding, onRetry)
    }

    override fun onBindViewHolder(holder: LoadStateViewHolder, loadState: LoadState) {
        holder.bind(loadState)
    }

    class LoadStateViewHolder(
        private val binding: ItemPagingFooterBinding,
        private val onRetry: () -> Unit
    ) : RecyclerView.ViewHolder(binding.root) {

        init {
            binding.btnPagingRetry.setOnClickListener { onRetry() }
        }

        fun bind(loadState: LoadState) {
            val isLoading = loadState is LoadState.Loading
            val isError = loadState is LoadState.Error

            binding.progressPagingFooter.visibility = if (isLoading) View.VISIBLE else View.GONE
            binding.txtPagingError.visibility = if (isError) View.VISIBLE else View.GONE
            binding.btnPagingRetry.visibility = if (isError) View.VISIBLE else View.GONE

            if (isError) {
                val err = loadState as LoadState.Error
                binding.txtPagingError.text = err.error.localizedMessage ?: "Failed to load more listings."
            }
        }
    }
}
