package com.recircle.app.data.model.request

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class ProcessingStageCreateRequest(
    val pickup_request_id: Int,
    val stage: String,
    val note: String? = null
)
