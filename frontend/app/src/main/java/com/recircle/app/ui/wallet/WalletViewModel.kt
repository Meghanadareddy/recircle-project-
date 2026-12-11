package com.recircle.app.ui.wallet

import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.RewardDashboardResponse
import com.recircle.app.data.model.response.RewardTransactionItem
import com.recircle.app.data.repository.RewardRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class WalletViewModel @Inject constructor(
    private val rewardRepository: RewardRepository
) : BaseViewModel() {

    private val _uiState = MutableStateFlow(WalletUiState())
    val uiState: StateFlow<WalletUiState> = _uiState.asStateFlow()

    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery.asStateFlow()

    private val _selectedFilter = MutableStateFlow("All")
    val selectedFilter: StateFlow<String> = _selectedFilter.asStateFlow()

    private val _selectedTransaction = MutableStateFlow<RewardTransactionItem?>(null)
    val selectedTransaction: StateFlow<RewardTransactionItem?> = _selectedTransaction.asStateFlow()

    init {
        loadWallet()
    }

    fun loadWallet(isSwipeToRefresh: Boolean = false) {
        viewModelScope.launch {
            if (isSwipeToRefresh) {
                _uiState.value = _uiState.value.copy(isRefreshing = true)
            } else {
                _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            }

            when (val result = rewardRepository.loadWallet()) {
                is ApiResult.Success -> {
                    val walletData = result.data
                    _uiState.value = WalletUiState(
                        isLoading = false,
                        isRefreshing = false,
                        errorMessage = null,
                        wallet = walletData,
                        filteredTransactions = applyFilterAndSearch(walletData.recent_transactions, _selectedFilter.value, _searchQuery.value)
                    )
                }
                is ApiResult.Error -> {
                    _uiState.value = _uiState.value.copy(
                        isLoading = false,
                        isRefreshing = false,
                        errorMessage = result.message ?: "Failed to load wallet data."
                    )
                }
                else -> {}
            }
        }
    }

    fun setSearchQuery(query: String) {
        _searchQuery.value = query
        val currentWallet = _uiState.value.wallet ?: return
        _uiState.value = _uiState.value.copy(
            filteredTransactions = applyFilterAndSearch(currentWallet.recent_transactions, _selectedFilter.value, query)
        )
    }

    fun selectFilter(filter: String) {
        _selectedFilter.value = filter
        val currentWallet = _uiState.value.wallet ?: return
        _uiState.value = _uiState.value.copy(
            filteredTransactions = applyFilterAndSearch(currentWallet.recent_transactions, filter, _searchQuery.value)
        )
    }

    fun selectTransaction(transaction: RewardTransactionItem?) {
        _selectedTransaction.value = transaction
    }

    private fun applyFilterAndSearch(
        transactions: List<RewardTransactionItem>,
        filter: String,
        query: String
    ): List<RewardTransactionItem> {
        var filtered = transactions

        if (filter != "All") {
            filtered = when (filter.lowercase()) {
                "credits" -> filtered.filter { (it.amount ?: 0.0) > 0 || it.points > 0 }
                "debits", "redeemed" -> filtered.filter { (it.amount ?: 0.0) < 0 || it.points < 0 || it.type == "redemption" }
                "pending" -> filtered.filter { it.type.contains("pending", ignoreCase = true) || (it.description?.contains("pending", ignoreCase = true) == true) }
                "completed" -> filtered.filter { !it.type.contains("pending", ignoreCase = true) && (it.description?.contains("pending", ignoreCase = true) != true) }
                else -> filtered
            }
        }

        if (query.isNotBlank()) {
            val q = query.trim().lowercase()
            filtered = filtered.filter { tx ->
                (tx.description?.lowercase()?.contains(q) == true) ||
                (tx.type.lowercase().contains(q)) ||
                (tx.id.toString().contains(q))
            }
        }

        return filtered
    }
}
