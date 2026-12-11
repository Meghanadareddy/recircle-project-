package com.recircle.app.data.model.response

import kotlinx.serialization.Serializable

@Serializable
data class DriverTelemetry(
    val latitude: Double? = null,
    val longitude: Double? = null,
    val name: String = "Logistics Driver",
    val phone: String = "+91 98765 43210",
    val vehicle_number: String = "KA-01-ME-1234",
    val speed: Int = 0,
    val heading: Int = 0
)

@Serializable
data class PickupLocationTelemetry(
    val latitude: Double? = null,
    val longitude: Double? = null,
    val address: String = "Pickup Location",
    val waste_type: String = "Recyclable Waste",
    val weight_kg: Double = 0.0
)

@Serializable
data class FactoryTelemetry(
    val id: Int = 0,
    val name: String = "Recycling Partner",
    val latitude: Double? = null,
    val longitude: Double? = null,
    val city: String = "",
    val is_verified: Boolean = true
)

@Serializable
data class TrackingResponse(
    val id: Int = 0,
    val status: String = "pending",
    val scheduled_date: String? = null,
    val time_slot: String? = null,
    val driver: DriverTelemetry? = null,
    val pickup: PickupLocationTelemetry? = null,
    val factory: FactoryTelemetry? = null,
    val eta_minutes: Int = 15,
    val remaining_distance_km: Double = 3.5
)
