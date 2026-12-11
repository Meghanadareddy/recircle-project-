package com.recircle.app.ui.factories

import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.FactoryAnalyticsResponse
import com.recircle.app.data.model.response.FactoryResponse
import com.recircle.app.data.repository.FactoryRepository
import com.recircle.app.core.storage.SessionManager
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class FactoryAnalyticsUiState(
    val analytics: FactoryAnalyticsResponse? = null,
    val factoryProfile: FactoryResponse? = null,
    val selectedPeriod: String = "All-Time",
    val isLoading: Boolean = false,
    val errorMessage: String? = null
)

@HiltViewModel
class FactoryAnalyticsViewModel @Inject constructor(
    private val factoryRepository: FactoryRepository,
    private val sessionManager: SessionManager
) : BaseViewModel() {

    fun getUserName(): String? = sessionManager.getUserName()

    private val _uiState = MutableStateFlow(FactoryAnalyticsUiState())
    val uiState: StateFlow<FactoryAnalyticsUiState> = _uiState.asStateFlow()

    fun loadAnalytics(factoryId: Int? = null) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)

            val targetId = if (factoryId != null && factoryId > 0) factoryId else null
            val analyticsRes = factoryRepository.getFactoryAnalytics(targetId)
            val profileRes = if (targetId != null) {
                factoryRepository.getFactoryDetail(targetId)
            } else {
                factoryRepository.getMyFactoryProfile()
            }

            val analyticsData = if (analyticsRes is ApiResult.Success) analyticsRes.data else null
            val profileData = if (profileRes is ApiResult.Success) profileRes.data else null

            _uiState.value = _uiState.value.copy(
                analytics = analyticsData,
                factoryProfile = profileData,
                isLoading = false,
                errorMessage = if (analyticsRes is ApiResult.Error) analyticsRes.message else null
            )
        }
    }

    fun setSelectedPeriod(period: String) {
        _uiState.value = _uiState.value.copy(selectedPeriod = period)
    }

    fun clearMessages() {
        _uiState.value = _uiState.value.copy(errorMessage = null)
    }
}
