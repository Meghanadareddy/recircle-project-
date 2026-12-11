package com.recircle.app.ui.factories

import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.core.storage.SessionManager
import com.recircle.app.data.model.response.FactoryAnalyticsResponse
import com.recircle.app.data.model.response.FactoryResponse
import com.recircle.app.data.model.response.PickupResponse
import com.recircle.app.data.repository.FactoryRepository
import com.recircle.app.data.repository.PickupRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class FactoryDashboardUiState(
    val isLoading: Boolean = true,
    val isRefreshing: Boolean = false,
    val analytics: FactoryAnalyticsResponse? = null,
    val factoryProfile: FactoryResponse? = null,
    val pickups: List<PickupResponse> = emptyList(),
    val filteredPickups: List<PickupResponse> = emptyList(),
    val selectedStatusFilter: String? = null,
    val searchQuery: String = "",
    val errorMessage: String? = null
)

@HiltViewModel
class FactoryDashboardViewModel @Inject constructor(
    private val factoryRepository: FactoryRepository,
    private val pickupRepository: PickupRepository,
    private val sessionManager: SessionManager
) : BaseViewModel() {

    private val _uiState = MutableStateFlow(FactoryDashboardUiState())
    val uiState: StateFlow<FactoryDashboardUiState> = _uiState.asStateFlow()

    init {
        loadDashboardData()
    }

    fun getUserName(): String? = sessionManager.getUserName()

    fun loadDashboardData(isSwipeToRefresh: Boolean = false) {
        viewModelScope.launch {
            if (isSwipeToRefresh) {
                _uiState.value = _uiState.value.copy(isRefreshing = true)
            } else {
                _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            }

            val analyticsResult = factoryRepository.getFactoryAnalytics()
            val profileResult = factoryRepository.getMyFactoryProfile()
            val pickupsResult = pickupRepository.getPickups(limit = 50)

            val analyticsData = (analyticsResult as? ApiResult.Success)?.data
            val profileData = (profileResult as? ApiResult.Success)?.data
            val pickupsData = (pickupsResult as? ApiResult.Success)?.data ?: emptyList()

            val err = (analyticsResult as? ApiResult.Error)?.message
                ?: (profileResult as? ApiResult.Error)?.message

            val updatedState = _uiState.value.copy(
                isLoading = false,
                isRefreshing = false,
                analytics = analyticsData,
                factoryProfile = profileData,
                pickups = pickupsData,
                errorMessage = err
            )

            _uiState.value = applyFilters(updatedState)
        }
    }

    fun setStatusFilter(status: String?) {
        val current = _uiState.value.copy(selectedStatusFilter = status)
        _uiState.value = applyFilters(current)
    }

    fun setSearchQuery(query: String) {
        val current = _uiState.value.copy(searchQuery = query)
        _uiState.value = applyFilters(current)
    }

    private fun applyFilters(state: FactoryDashboardUiState): FactoryDashboardUiState {
        var filtered = state.pickups

        if (!state.selectedStatusFilter.isNullOrBlank()) {
            val filterLower = state.selectedStatusFilter.lowercase()
            filtered = filtered.filter { p ->
                val pStatus = p.status.lowercase()
                when (filterLower) {
                    "pending" -> pStatus == "pending"
                    "scheduled" -> pStatus in listOf("scheduled", "accepted", "driver_assigned")
                    "in_transit" -> pStatus in listOf("in_transit", "driver_on_the_way", "arrived", "collecting")
                    "completed" -> pStatus in listOf("completed", "collected", "delivered")
                    "cancelled" -> pStatus in listOf("cancelled", "rejected")
                    else -> true
                }
            }
        }

        if (state.searchQuery.isNotBlank()) {
            val q = state.searchQuery.lowercase()
            filtered = filtered.filter { p ->
                p.id.contains(q, ignoreCase = true) ||
                (p.driver_name?.lowercase()?.contains(q) == true) ||
                (p.factory_name?.lowercase()?.contains(q) == true)
            }
        }

        return state.copy(filteredPickups = filtered)
    }
}
