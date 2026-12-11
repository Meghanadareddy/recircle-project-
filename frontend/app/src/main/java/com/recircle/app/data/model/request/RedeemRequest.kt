package com.recircle.app.data.model.request

import kotlinx.serialization.Serializable

@Serializable
data class RedeemRequest(val rewardId: String = "", val points: Int = 0)
