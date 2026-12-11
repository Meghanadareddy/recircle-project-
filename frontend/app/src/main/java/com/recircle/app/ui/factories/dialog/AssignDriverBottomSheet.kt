package com.recircle.app.ui.factories.dialog

import android.content.Context
import android.view.LayoutInflater
import android.view.View
import androidx.recyclerview.widget.LinearLayoutManager
import com.recircle.app.R
import com.recircle.app.data.model.response.DriverResponse
import com.recircle.app.databinding.BottomSheetAssignDriverBinding
import com.recircle.app.ui.components.ReCBottomSheet
import com.recircle.app.ui.factories.adapter.DriverSelectionAdapter

class AssignDriverBottomSheet(
    context: Context,
    private val drivers: List<DriverResponse>,
    private val onConfirmAssignment: (DriverResponse) -> Unit,
    private val onAddNewDriver: () -> Unit
) : ReCBottomSheet(context) {

    private var _binding: BottomSheetAssignDriverBinding? = null
    private val binding get() = _binding!!

    private lateinit var adapter: DriverSelectionAdapter
    private var selectedDriver: DriverResponse? = null

    init {
        val inflated = LayoutInflater.from(context).inflate(R.layout.bottom_sheet_assign_driver, null)
        _binding = BottomSheetAssignDriverBinding.bind(inflated)
        setContent(inflated)
        setupViews()
    }

    private fun setupViews() {
        binding.btnCloseAssignSheet.setOnClickListener { dismiss() }

        adapter = DriverSelectionAdapter { driver ->
            selectedDriver = driver
            binding.btnConfirmAssign.isEnabled = true
        }

        binding.rvAvailableDrivers.apply {
            layoutManager = LinearLayoutManager(context)
            adapter = this@AssignDriverBottomSheet.adapter
        }

        updateDriversList(drivers)

        binding.inputSearchDriver.onSearchQueryChanged = { query ->
            if (query.isNullOrBlank()) {
                updateDriversList(drivers)
            } else {
                val q = query.lowercase().trim()
                val filtered = drivers.filter { d ->
                    d.name.lowercase().contains(q) ||
                    d.vehicle_number.lowercase().contains(q) ||
                    d.phone.contains(q)
                }
                updateDriversList(filtered)
            }
        }

        binding.btnAddDriverQuick.setOnClickListener {
            dismiss()
            onAddNewDriver()
        }

        binding.btnConfirmAssign.setOnClickListener {
            val target = selectedDriver
            if (target != null) {
                onConfirmAssignment(target)
                dismiss()
            }
        }
    }

    private fun updateDriversList(list: List<DriverResponse>) {
        if (list.isEmpty()) {
            binding.emptyStateDrivers.visibility = View.VISIBLE
            binding.rvAvailableDrivers.visibility = View.GONE
        } else {
            binding.emptyStateDrivers.visibility = View.GONE
            binding.rvAvailableDrivers.visibility = View.VISIBLE
            adapter.submitList(list)
        }
    }
}
