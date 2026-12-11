package com.recircle.app.ui.history

import com.recircle.app.data.model.response.RewardDashboardResponse
import com.recircle.app.data.model.response.RewardTransactionItem

data class TransactionHistoryUiState(
    val isLoadingSummary: Boolean = true,
    val summaryError: String? = null,
    val walletSummary: RewardDashboardResponse? = null,
    val selectedFilter: String = "All",
    val searchQuery: String = "",
    val selectedTransaction: RewardTransactionItem? = null
)
