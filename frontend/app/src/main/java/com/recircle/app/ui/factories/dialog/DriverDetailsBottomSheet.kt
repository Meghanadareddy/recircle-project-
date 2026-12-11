package com.recircle.app.ui.factories.dialog

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.view.LayoutInflater
import com.recircle.app.R
import com.recircle.app.data.model.response.DriverResponse
import com.recircle.app.databinding.BottomSheetDriverDetailsBinding
import com.recircle.app.ui.components.ReCBottomSheet

class DriverDetailsBottomSheet(
    context: Context,
    private val driver: DriverResponse
) : ReCBottomSheet(context) {

    private var _binding: BottomSheetDriverDetailsBinding? = null
    private val binding get() = _binding!!

    init {
        val inflated = LayoutInflater.from(context).inflate(R.layout.bottom_sheet_driver_details, null)
        _binding = BottomSheetDriverDetailsBinding.bind(inflated)
        setContent(inflated)
        setupViews()
    }

    private fun setupViews() {
        binding.btnCloseDriverDetails.setOnClickListener { dismiss() }

        binding.txtDriverDetailName.text = driver.name.ifBlank { "Fleet Driver" }
        binding.avatarDriverDetail.setInitials(driver.name)
        binding.txtDriverDetailPhone.text = driver.phone.ifBlank { "Phone unavailable" }

        binding.txtDriverDetailVehicleNumber.text = driver.vehicle_number.ifBlank { "Not Specified" }
        binding.txtDriverDetailVehicleType.text = driver.vehicle_type.ifBlank { "Flatbed Truck" }
        val completedCount = driver.completed_pickups
        binding.txtDriverDetailCompleted.text = "$completedCount Successful Pickups"

        binding.btnCallDriverProfile.setOnClickListener {
            if (driver.phone.isNotBlank()) {
                val intent = Intent(Intent.ACTION_DIAL, Uri.parse("tel:${driver.phone}"))
                context.startActivity(intent)
            }
            dismiss()
        }
    }
}
