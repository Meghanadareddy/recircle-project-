package com.recircle.app.ui.rewards

import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.RewardDashboardResponse
import com.recircle.app.data.repository.RewardRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class RewardsDashboardUiState(
    val isLoading: Boolean = true,
    val isRefreshing: Boolean = false,
    val dashboard: RewardDashboardResponse? = null,
    val errorMessage: String? = null
)

@HiltViewModel
class RewardsDashboardViewModel @Inject constructor(
    private val rewardRepository: RewardRepository
) : BaseViewModel() {

    private val _uiState = MutableStateFlow(RewardsDashboardUiState())
    val uiState: StateFlow<RewardsDashboardUiState> = _uiState.asStateFlow()

    init {
        loadDashboard()
    }

    fun loadDashboard(isSwipeToRefresh: Boolean = false) {
        viewModelScope.launch {
            if (isSwipeToRefresh) {
                _uiState.value = _uiState.value.copy(isRefreshing = true)
            } else {
                _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            }

            val result = rewardRepository.loadDashboard()
            when (result) {
                is ApiResult.Success -> {
                    _uiState.value = RewardsDashboardUiState(
                        isLoading = false,
                        isRefreshing = false,
                        dashboard = result.data,
                        errorMessage = null
                    )
                }
                is ApiResult.Error -> {
                    _uiState.value = RewardsDashboardUiState(
                        isLoading = false,
                        isRefreshing = false,
                        dashboard = null,
                        errorMessage = result.message ?: "Failed to load reward dashboard analytics."
                    )
                }
                else -> {}
            }
        }
    }
}
