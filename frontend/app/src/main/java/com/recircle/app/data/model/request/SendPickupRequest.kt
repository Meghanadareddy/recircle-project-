package com.recircle.app.data.model.request

import kotlinx.serialization.Serializable

@Serializable
data class SendPickupRequest(
    val waste_listing_id: Int,
    val offered_price: Double? = null,
    val message: String? = null
)
