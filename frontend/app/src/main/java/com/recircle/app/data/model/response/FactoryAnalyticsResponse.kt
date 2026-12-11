package com.recircle.app.data.model.response

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class FactoryAnalyticsResponse(
    @SerialName("total_pickups") val total_pickups: Int = 0,
    @SerialName("active_pickups") val active_pickups: Int = 0,
    @SerialName("completed_pickups") val completed_pickups: Int = 0,
    @SerialName("cancelled_pickups") val cancelled_pickups: Int = 0,
    @SerialName("monthly_recycling_volume") val monthly_recycling_volume: Double = 0.0,
    @SerialName("total_waste") val total_waste: Double = 0.0,
    @SerialName("category_distribution") val category_distribution: Map<String, Double> = emptyMap(),
    @SerialName("revenue_summary") val revenue_summary: Double = 0.0,
    @SerialName("revenue") val revenue: Double = 0.0,
    @SerialName("revenue_trend") val revenue_trend: List<DailyRevenueTrend> = emptyList(),
    @SerialName("co2_saved") val co2_saved: Double = 0.0,
    @SerialName("co2_offset") val co2_offset: Double = 0.0,
    @SerialName("reward_approvals") val reward_approvals: Int = 0,
    @SerialName("customer_ratings") val customer_ratings: CustomerRatingSummary? = null,
    @SerialName("factory_performance_score") val factory_performance_score: Int = 0
)

@Serializable
data class DailyRevenueTrend(
    val day: String = "",
    val revenue: Double = 0.0,
    val payouts: Double = 0.0
)

@Serializable
data class CustomerRatingSummary(
    val rating: Double = 0.0,
    val total_reviews: Int = 0
)
