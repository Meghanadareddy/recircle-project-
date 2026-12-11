package com.recircle.app.ui.factories.adapter

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import com.recircle.app.core.utils.DateTimeUtils
import com.recircle.app.data.model.response.ProcessingStatusResponse
import com.recircle.app.databinding.ItemProcessingTimelineStepBinding

class ProcessingTimelineAdapter : ListAdapter<ProcessingStatusResponse, ProcessingTimelineAdapter.TimelineViewHolder>(TimelineDiffCallback()) {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): TimelineViewHolder {
        val binding = ItemProcessingTimelineStepBinding.inflate(
            LayoutInflater.from(parent.context),
            parent,
            false
        )
        return TimelineViewHolder(binding)
    }

    override fun onBindViewHolder(holder: TimelineViewHolder, position: Int) {
        val isLast = (position == itemCount - 1)
        holder.bind(getItem(position), isLast)
    }

    inner class TimelineViewHolder(
        private val binding: ItemProcessingTimelineStepBinding
    ) : RecyclerView.ViewHolder(binding.root) {

        fun bind(item: ProcessingStatusResponse, isLast: Boolean) {
            val context = binding.root.context

            val displayStage = item.stage.lowercase().trim().replaceFirstChar { it.uppercase() }
            binding.txtTimelineStage.text = displayStage
            binding.txtTimelineTime.text = DateTimeUtils.formatListingDate(context, item.created_at)

            if (!item.note.isNullOrBlank()) {
                binding.txtTimelineNote.text = item.note
                binding.txtTimelineNote.visibility = View.VISIBLE
            } else {
                binding.txtTimelineNote.visibility = View.GONE
            }

            binding.viewTimelineLine.visibility = if (isLast) View.INVISIBLE else View.VISIBLE
        }
    }

    class TimelineDiffCallback : DiffUtil.ItemCallback<ProcessingStatusResponse>() {
        override fun areItemsTheSame(oldItem: ProcessingStatusResponse, newItem: ProcessingStatusResponse): Boolean =
            oldItem.id == newItem.id

        override fun areContentsTheSame(oldItem: ProcessingStatusResponse, newItem: ProcessingStatusResponse): Boolean =
            oldItem == newItem
    }
}
