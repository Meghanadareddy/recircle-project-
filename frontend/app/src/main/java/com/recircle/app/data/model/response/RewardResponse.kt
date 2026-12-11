package com.recircle.app.data.model.response

import kotlinx.serialization.Serializable

@Serializable
data class RewardResponse(
    val id: String = "",
    val points: Int = 0
)
