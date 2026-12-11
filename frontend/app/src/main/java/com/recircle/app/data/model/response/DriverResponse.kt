package com.recircle.app.data.model.response

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class DriverResponse(
    val id: Int = 0,
    val factory_id: Int? = null,
    val name: String = "",
    val phone: String = "",
    val vehicle_number: String = "",
    val vehicle_type: String = "Truck",
    val rating: Double = 5.0,
    val completed_pickups: Int = 0,
    val is_available: Boolean = true,
    val is_active: Boolean = true,
    val avatar_url: String? = null,
    val current_status: String? = "available"
)
