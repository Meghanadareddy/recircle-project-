package com.recircle.app.data.model.request

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class RewardApproveRequest(
    val pickup_request_id: Int
)
