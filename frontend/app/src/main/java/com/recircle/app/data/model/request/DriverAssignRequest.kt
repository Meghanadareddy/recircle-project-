package com.recircle.app.data.model.request

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class DriverAssignRequest(
    val driver_name: String,
    val driver_phone: String,
    val vehicle_number: String
)

@Serializable
data class DriverCreateRequest(
    val name: String,
    val phone: String,
    val vehicle_number: String,
    val vehicle_type: String = "Truck"
)
