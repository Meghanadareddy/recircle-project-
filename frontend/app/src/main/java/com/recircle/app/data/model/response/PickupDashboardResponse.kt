package com.recircle.app.data.model.response

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class PickupDashboardResponse(
    val total_pickups: Int = 0,
    @SerialName("pending_requests")
    val pending_count: Int = 0,
    @SerialName("accepted_pickups")
    val accepted_count: Int = 0,
    @SerialName("scheduled_pickups")
    val scheduled_count: Int = 0,
    @SerialName("assigned_count")
    val assigned_count: Int = 0,
    @SerialName("in_transit_pickups")
    val in_transit_count: Int = 0,
    @SerialName("completed_pickups")
    val completed_count: Int = 0,
    @SerialName("cancelled_pickups")
    val cancelled_count: Int = 0
)
