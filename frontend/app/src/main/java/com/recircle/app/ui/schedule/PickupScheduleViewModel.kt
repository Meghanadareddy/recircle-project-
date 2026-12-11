package com.recircle.app.ui.schedule

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.PickupResponse
import com.recircle.app.data.repository.PickupRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class PickupScheduleUiState(
    val isLoading: Boolean = true,
    val isRefreshing: Boolean = false,
    val pickup: PickupResponse? = null,
    val errorMessage: String? = null
)

@HiltViewModel
class PickupScheduleViewModel @Inject constructor(
    private val pickupRepository: PickupRepository,
    savedStateHandle: SavedStateHandle
) : BaseViewModel() {

    val pickupId: Int = savedStateHandle.get<Int>("pickupId") ?: 0
    val listingId: Int = savedStateHandle.get<Int>("listingId") ?: 0

    private val _uiState = MutableStateFlow(PickupScheduleUiState())
    val uiState: StateFlow<PickupScheduleUiState> = _uiState.asStateFlow()

    init {
        loadPickupDetail()
    }

    fun loadPickupDetail(isSwipeToRefresh: Boolean = false) {
        viewModelScope.launch {
            if (isSwipeToRefresh) {
                _uiState.value = _uiState.value.copy(isRefreshing = true)
            } else {
                _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            }

            val targetId = if (pickupId != 0) pickupId else listingId
            if (targetId <= 0) {
                _uiState.value = PickupScheduleUiState(
                    isLoading = false,
                    isRefreshing = false,
                    errorMessage = "No pickup or listing ID reference found."
                )
                return@launch
            }

            var result = pickupRepository.getPickupDetail(targetId)
            if (result is ApiResult.Error) {
                val listingResult = pickupRepository.getPickupByListing(targetId)
                if (listingResult is ApiResult.Success && listingResult.data != null) {
                    result = ApiResult.Success(listingResult.data!!)
                }
            }

            when (result) {
                is ApiResult.Success -> {
                    _uiState.value = PickupScheduleUiState(
                        isLoading = false,
                        isRefreshing = false,
                        pickup = result.data,
                        errorMessage = null
                    )
                }
                is ApiResult.Error -> {
                    _uiState.value = PickupScheduleUiState(
                        isLoading = false,
                        isRefreshing = false,
                        pickup = null,
                        errorMessage = result.message ?: "Failed to load pickup details."
                    )
                }
                else -> {}
            }
        }
    }

    fun markPickupCollected() {
        val targetId = _uiState.value.pickup?.idInt ?: if (pickupId != 0) pickupId else listingId
        if (targetId <= 0) return
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true)
            val result = pickupRepository.markCollected(targetId)
            if (result is ApiResult.Success) {
                loadPickupDetail()
            } else if (result is ApiResult.Error) {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    errorMessage = result.message ?: "Failed to mark as collected."
                )
            }
        }
    }
}
