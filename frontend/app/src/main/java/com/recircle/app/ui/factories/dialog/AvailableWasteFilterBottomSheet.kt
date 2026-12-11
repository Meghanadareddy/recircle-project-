package com.recircle.app.ui.factories.dialog

import android.content.Context
import android.view.LayoutInflater
import android.view.View
import android.widget.LinearLayout
import com.recircle.app.R
import com.recircle.app.databinding.BottomSheetAvailableWasteFilterBinding
import com.recircle.app.ui.components.ReCBottomSheet
import com.recircle.app.ui.components.ReCChip

class AvailableWasteFilterBottomSheet(
    context: Context,
    private val currentStatus: String?,
    private val currentMinWeight: Double?,
    private val currentMaxWeight: Double?,
    private val currentMaxDistance: Double?,
    private val onApplyFilters: (status: String?, minWeight: Double?, maxWeight: Double?, maxDistance: Double?) -> Unit,
    private val onResetFilters: () -> Unit
) : ReCBottomSheet(context) {

    private var _binding: BottomSheetAvailableWasteFilterBinding? = null
    private val binding get() = _binding!!

    private var selectedStatus: String? = currentStatus
    private var selectedMaxDistance: Double? = currentMaxDistance

    private val statusOptions = listOf(
        "All" to null,
        "Available" to "available",
        "Accepted" to "accepted",
        "Scheduled" to "scheduled",
        "Processing" to "processing",
        "Completed" to "completed",
        "Cancelled" to "cancelled"
    )

    private val distanceOptions = listOf(
        "Any" to null,
        "5 km" to 5.0,
        "10 km" to 10.0,
        "25 km" to 25.0,
        "50 km" to 50.0,
        "100 km" to 100.0
    )

    init {
        val inflated = LayoutInflater.from(context).inflate(R.layout.bottom_sheet_available_waste_filter, null)
        _binding = BottomSheetAvailableWasteFilterBinding.bind(inflated)
        setContent(inflated)
        setupViews()
    }

    private fun setupViews() {
        binding.btnCloseFilterSheet.setOnClickListener { dismiss() }

        // Populate Status Chips
        setupStatusChips()

        // Populate Distance Chips
        setupDistanceChips()

        // Pre-fill Weight Inputs
        if (currentMinWeight != null && currentMinWeight > 0.0) {
            binding.inputMinWeight.text = currentMinWeight.toString()
        }
        if (currentMaxWeight != null && currentMaxWeight > 0.0) {
            binding.inputMaxWeight.text = currentMaxWeight.toString()
        }

        binding.btnResetFilters.setOnClickListener {
            onResetFilters()
            dismiss()
        }

        binding.btnApplyFilters.setOnClickListener {
            val minW = binding.inputMinWeight.text.toDoubleOrNull()
            val maxW = binding.inputMaxWeight.text.toDoubleOrNull()

            onApplyFilters(selectedStatus, minW, maxW, selectedMaxDistance)
            dismiss()
        }
    }

    private fun setupStatusChips() {
        binding.layoutStatusFilterChips.removeAllViews()
        val density = context.resources.displayMetrics.density
        val margin = (6 * density).toInt()

        statusOptions.forEach { (label, value) ->
            val chip = ReCChip(context).apply {
                text = label
                isSelectedState = (selectedStatus == value)
                setOnClickListener {
                    selectedStatus = value
                    setupStatusChips()
                }
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.WRAP_CONTENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply {
                    rightMargin = margin
                }
            }
            binding.layoutStatusFilterChips.addView(chip)
        }
    }

    private fun setupDistanceChips() {
        binding.layoutDistanceChips.removeAllViews()
        val density = context.resources.displayMetrics.density
        val margin = (6 * density).toInt()

        distanceOptions.forEach { (label, value) ->
            val chip = ReCChip(context).apply {
                text = label
                isSelectedState = (selectedMaxDistance == value)
                setOnClickListener {
                    selectedMaxDistance = value
                    setupDistanceChips()
                }
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.WRAP_CONTENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply {
                    rightMargin = margin
                }
            }
            binding.layoutDistanceChips.addView(chip)
        }
    }
}
