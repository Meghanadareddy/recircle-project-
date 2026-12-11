package com.recircle.app.data.model.response

import kotlinx.serialization.Serializable

@Serializable
data class RewardTransactionItem(
    val id: Int = 0,
    val type: String = "credit",
    val points: Int = 0,
    val amount: Double? = null,
    val category: String? = null,
    val description: String? = null,
    val created_at: String? = null
)

@Serializable
data class RewardDashboardResponse(
    val reward_points: Int = 0,
    val wallet_balance: Double = 0.0,
    val lifetime_points_earned: Int = 0,
    val monthly_rewards: Int = 0,
    val completed_pickups: Int = 0,
    val active_pickups_count: Int = 0,
    val current_tier: String = "Bronze",
    val leaderboard_rank: Int = 1,
    val recent_transactions: List<RewardTransactionItem> = emptyList(),
    val redemption_history: List<RewardTransactionItem> = emptyList()
)
