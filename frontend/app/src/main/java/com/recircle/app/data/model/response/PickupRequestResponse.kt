package com.recircle.app.data.model.response

import kotlinx.serialization.Serializable

@Serializable
data class PickupRequestResponse(
    val id: String = "",
    val status: String = ""
)
