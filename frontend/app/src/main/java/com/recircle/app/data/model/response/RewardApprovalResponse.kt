package com.recircle.app.data.model.response

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class RewardApprovalResponse(
    val id: Int = 0,
    val user_id: Int = 0,
    val pickup_request_id: Int? = null,
    val type: String = "credit",
    val points: Int = 0,
    val balance_after: Int = 0,
    val amount: Double? = null,
    val description: String = "",
    val created_at: String? = null
)
