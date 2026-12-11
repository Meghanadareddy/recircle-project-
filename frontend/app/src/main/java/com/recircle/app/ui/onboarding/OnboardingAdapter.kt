package com.recircle.app.ui.onboarding

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.recircle.app.databinding.ItemOnboardingPageBinding

class OnboardingAdapter(
    private val pageList: List<OnboardingPageData>
) : RecyclerView.Adapter<OnboardingAdapter.PageViewHolder>() {

    inner class PageViewHolder(val binding: ItemOnboardingPageBinding) : RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): PageViewHolder {
        val binding = ItemOnboardingPageBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return PageViewHolder(binding)
    }

    override fun onBindViewHolder(holder: PageViewHolder, position: Int) {
        val item = pageList[position]
        holder.binding.apply {
            txtTitle.text = item.title
            txtDescription.text = item.description
            imgMainIcon.setImageResource(item.mainIconRes)
            imgSubIcon1.setImageResource(item.subIcon1Res)
            imgSubIcon2.setImageResource(item.subIcon2Res)
        }
    }

    override fun getItemCount(): Int = pageList.size
}
