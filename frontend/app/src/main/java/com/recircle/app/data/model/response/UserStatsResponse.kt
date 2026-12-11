package com.recircle.app.data.model.response

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class UserStatsResponse(
    @SerialName("total_listings") val total_listings: Int = 0,
    @SerialName("active_listings") val active_listings: Int = 0,
    @SerialName("completed_pickups") val completed_pickups: Int = 0,
    @SerialName("pending_pickups") val pending_pickups: Int = 0,
    @SerialName("reward_points") val reward_points: Int = 0,
    @SerialName("wallet_balance") val wallet_balance: Double = 0.0,
    @SerialName("environmental_impact") val environmental_impact: EnvironmentalImpact? = null
)

@Serializable
data class EnvironmentalImpact(
    @SerialName("total_weight_recycled_kg") val total_weight_recycled_kg: Double = 0.0,
    @SerialName("carbon_offset_saved_kg") val carbon_offset_saved_kg: Double = 0.0,
    @SerialName("co2_saved_kg") val co2_saved_kg: Double = 0.0,
    @SerialName("trees_saved") val trees_saved: Double = 0.0,
    @SerialName("plastic_recycled_kg") val plastic_recycled_kg: Double = 0.0
)
