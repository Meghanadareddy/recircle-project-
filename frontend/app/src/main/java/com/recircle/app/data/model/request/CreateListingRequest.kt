package com.recircle.app.data.model.request

import kotlinx.serialization.Serializable

@Serializable
data class CreateListingRequest(
    val category_id: Int,
    val title: String,
    val description: String,
    val quantity_kg: Double,
    val quantity_unit: String = "kg",
    val pickup_address: String,
    val pickup_city: String = "Bangalore",
    val pickup_state: String? = null,
    val pickup_pincode: String? = null,
    val pickup_latitude: Double? = null,
    val pickup_longitude: Double? = null,
    val preferred_pickup_date: String? = null,
    val preferred_time_slot: String? = null,
    val notes: String? = null
)
