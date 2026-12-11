package com.recircle.app.ui.tracking

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.TrackingResponse
import com.recircle.app.data.repository.PickupRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class LiveTrackingUiState(
    val isLoading: Boolean = true,
    val isRefreshing: Boolean = false,
    val trackingData: TrackingResponse? = null,
    val isTrackingAvailable: Boolean = true,
    val errorMessage: String? = null
)

@HiltViewModel
class LiveTrackingViewModel @Inject constructor(
    private val pickupRepository: PickupRepository,
    savedStateHandle: SavedStateHandle
) : BaseViewModel() {

    val pickupId: Int = savedStateHandle["pickupId"] ?: 0

    private val _uiState = MutableStateFlow(LiveTrackingUiState())
    val uiState: StateFlow<LiveTrackingUiState> = _uiState.asStateFlow()

    private var isPollingActive = true

    init {
        if (pickupId != 0) {
            loadTrackingData()
            startLivePolling()
        } else {
            _uiState.value = LiveTrackingUiState(
                isLoading = false,
                isTrackingAvailable = false,
                errorMessage = "Invalid Pickup ID for Live Tracking."
            )
        }
    }

    fun loadTrackingData(isSwipeToRefresh: Boolean = false) {
        viewModelScope.launch {
            if (isSwipeToRefresh) {
                _uiState.value = _uiState.value.copy(isRefreshing = true)
            }

            val result = pickupRepository.getTrackingInfo(pickupId)
            when (result) {
                is ApiResult.Success -> {
                    val status = result.data.status.lowercase()
                    val available = status in listOf(
                        "pending", "requested", "accepted", "scheduled", "driver_assigned", "driver_on_the_way",
                        "arrived", "collecting", "collected", "delivered"
                    )

                    _uiState.value = LiveTrackingUiState(
                        isLoading = false,
                        isRefreshing = false,
                        trackingData = result.data,
                        isTrackingAvailable = available,
                        errorMessage = if (!available) "Live tracking is unavailable for status '$status'." else null
                    )
                }
                is ApiResult.Error -> {
                    _uiState.value = LiveTrackingUiState(
                        isLoading = false,
                        isRefreshing = false,
                        trackingData = null,
                        isTrackingAvailable = false,
                        errorMessage = result.message ?: "Failed to load live tracking telemetry."
                    )
                }
                else -> {}
            }
        }
    }

    private fun startLivePolling() {
        viewModelScope.launch {
            while (isPollingActive) {
                delay(5000)
                if (_uiState.value.isTrackingAvailable && !_uiState.value.isLoading) {
                    val result = pickupRepository.getTrackingInfo(pickupId)
                    if (result is ApiResult.Success) {
                        _uiState.value = _uiState.value.copy(trackingData = result.data)
                    }
                }
            }
        }
    }

    override fun onCleared() {
        isPollingActive = false
        super.onCleared()
    }
}
