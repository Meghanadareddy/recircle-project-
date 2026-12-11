package com.recircle.app.ui.factories.dialog

import android.content.Context
import android.view.LayoutInflater
import android.widget.LinearLayout
import com.recircle.app.R
import com.recircle.app.data.paging.WasteSortOption
import com.recircle.app.databinding.BottomSheetAvailableWasteSortBinding
import com.recircle.app.ui.components.ReCBottomSheet
import com.recircle.app.ui.components.ReCChip

class AvailableWasteSortBottomSheet(
    context: Context,
    private val currentSort: WasteSortOption,
    private val onSortSelected: (WasteSortOption) -> Unit
) : ReCBottomSheet(context) {

    private var _binding: BottomSheetAvailableWasteSortBinding? = null
    private val binding get() = _binding!!

    private var selectedSort: WasteSortOption = currentSort

    init {
        val inflated = LayoutInflater.from(context).inflate(R.layout.bottom_sheet_available_waste_sort, null)
        _binding = BottomSheetAvailableWasteSortBinding.bind(inflated)
        setContent(inflated)
        setupViews()
    }

    private fun setupViews() {
        binding.btnCloseSortSheet.setOnClickListener { dismiss() }

        setupSortOptions()

        binding.btnApplySort.setOnClickListener {
            onSortSelected(selectedSort)
            dismiss()
        }
    }

    private fun setupSortOptions() {
        binding.layoutSortOptions.removeAllViews()
        val density = context.resources.displayMetrics.density
        val margin = (8 * density).toInt()

        WasteSortOption.values().forEach { option ->
            val chip = ReCChip(context).apply {
                text = option.label
                isSelectedState = (selectedSort == option)
                setOnClickListener {
                    selectedSort = option
                    setupSortOptions()
                }
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply {
                    bottomMargin = margin
                }
            }
            binding.layoutSortOptions.addView(chip)
        }
    }
}
