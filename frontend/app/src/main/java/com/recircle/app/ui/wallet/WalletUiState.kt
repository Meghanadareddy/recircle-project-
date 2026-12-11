package com.recircle.app.ui.wallet

import com.recircle.app.data.model.response.RewardDashboardResponse
import com.recircle.app.data.model.response.RewardTransactionItem

data class WalletUiState(
    val isLoading: Boolean = true,
    val isRefreshing: Boolean = false,
    val errorMessage: String? = null,
    val wallet: RewardDashboardResponse? = null,
    val filteredTransactions: List<RewardTransactionItem> = emptyList()
)
