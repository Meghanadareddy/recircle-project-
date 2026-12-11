package com.recircle.app.data.model.request

import kotlinx.serialization.Serializable

@Serializable
data class UpdateProfileRequest(
    val name: String? = null,
    val phone: String? = null,
    val address: String? = null,
    val city: String? = null,
    val state: String? = null,
    val pincode: String? = null,
    val factory_name: String? = null,
    val latitude: Double? = null,
    val longitude: Double? = null
)
