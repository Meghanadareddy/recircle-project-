package com.recircle.app.data.model.response

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class ProcessingStatusResponse(
    val id: Int = 0,
    val pickup_request_id: Int = 0,
    val stage: String = "received",
    val note: String? = null,
    val created_at: String? = null,
    val operator: String? = null
)
