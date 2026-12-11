package com.recircle.app.ui.history

import androidx.lifecycle.viewModelScope
import androidx.paging.Pager
import androidx.paging.PagingConfig
import androidx.paging.PagingData
import androidx.paging.cachedIn
import androidx.paging.filter
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.RewardTransactionItem
import com.recircle.app.data.repository.RewardRepository
import com.recircle.app.ui.history.paging.TransactionPagingSource
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class TransactionHistoryViewModel @Inject constructor(
    private val rewardRepository: RewardRepository
) : BaseViewModel() {

    private val _uiState = MutableStateFlow(TransactionHistoryUiState())
    val uiState: StateFlow<TransactionHistoryUiState> = _uiState.asStateFlow()

    private val rawTransactionsFlow: Flow<PagingData<RewardTransactionItem>> = Pager(
        config = PagingConfig(pageSize = 20, enablePlaceholders = false)
    ) {
        TransactionPagingSource(rewardRepository)
    }.flow.cachedIn(viewModelScope)

    val transactionsPagingFlow: Flow<PagingData<RewardTransactionItem>> = combine(
        rawTransactionsFlow,
        _uiState.map { it.selectedFilter to it.searchQuery }.distinctUntilChanged()
    ) { pagingData, (filter, query) ->
        pagingData.filter { item -> matchesFilterAndQuery(item, filter, query) }
    }

    private fun matchesFilterAndQuery(
        item: RewardTransactionItem,
        filter: String,
        query: String
    ): Boolean {
        val matchesFilter = when (filter.lowercase()) {
            "all" -> true
            "credits" -> (item.amount ?: 0.0) > 0 || item.points > 0
            "debits" -> (item.amount ?: 0.0) < 0 || item.points < 0 || item.type.equals("redemption", true)
            "rewards" -> item.points > 0 || item.type.contains("reward", true) || item.type.contains("earned", true)
            "pending" -> item.type.contains("pending", true) || (item.description?.contains("pending", true) == true)
            "completed" -> !item.type.contains("pending", true) && (item.description?.contains("pending", true) != true)
            else -> true
        }
        if (!matchesFilter) return false

        val trimmed = query.trim()
        if (trimmed.isEmpty()) return true
        return item.id.toString().contains(trimmed, ignoreCase = true) ||
            (item.description ?: "").contains(trimmed, ignoreCase = true) ||
            (item.category ?: "").contains(trimmed, ignoreCase = true) ||
            item.type.contains(trimmed, ignoreCase = true)
    }

    init {
        loadWalletSummary()
    }

    fun loadWalletSummary() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoadingSummary = true, summaryError = null)
            when (val result = rewardRepository.loadWallet()) {
                is ApiResult.Success -> {
                    _uiState.value = _uiState.value.copy(
                        isLoadingSummary = false,
                        walletSummary = result.data
                    )
                }
                is ApiResult.Error -> {
                    _uiState.value = _uiState.value.copy(
                        isLoadingSummary = false,
                        summaryError = result.message
                    )
                }
                else -> {}
            }
        }
    }

    fun selectFilter(filter: String) {
        _uiState.value = _uiState.value.copy(selectedFilter = filter)
    }

    fun setSearchQuery(query: String) {
        _uiState.value = _uiState.value.copy(searchQuery = query)
    }

    fun selectTransaction(transaction: RewardTransactionItem?) {
        _uiState.value = _uiState.value.copy(selectedTransaction = transaction)
    }
}
