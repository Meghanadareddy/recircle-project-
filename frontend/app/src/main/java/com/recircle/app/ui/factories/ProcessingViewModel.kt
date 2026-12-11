package com.recircle.app.ui.factories

import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.PickupResponse
import com.recircle.app.data.model.response.ProcessingStatusResponse
import com.recircle.app.data.repository.PickupRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class ProcessingUiState(
    val pickupDetail: PickupResponse? = null,
    val timelineSteps: List<ProcessingStatusResponse> = emptyList(),
    val currentStage: String = "received",
    val selectedNextStage: String = "received",
    val notes: String = "",
    val isLoading: Boolean = false,
    val isSubmitting: Boolean = false,
    val errorMessage: String? = null,
    val successMessage: String? = null
)

@HiltViewModel
class ProcessingViewModel @Inject constructor(
    private val pickupRepository: PickupRepository
) : BaseViewModel() {

    private val _uiState = MutableStateFlow(ProcessingUiState())
    val uiState: StateFlow<ProcessingUiState> = _uiState.asStateFlow()

    val availableStages = listOf(
        "received",
        "inspection",
        "sorting",
        "washing",
        "cleaning",
        "shredding",
        "melting",
        "recycling",
        "completed"
    )

    fun loadProcessingData(pickupId: Int = 0) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)

            var targetPickupId = pickupId
            var detail: PickupResponse? = null

            if (targetPickupId > 0) {
                val detailDeferred = pickupRepository.getPickupDetail(targetPickupId)
                if (detailDeferred is ApiResult.Success) {
                    detail = detailDeferred.data
                }
            }

            // Fallback: If no pickupId or detail failed, query latest factory pickups
            if (detail == null) {
                val listDeferred = pickupRepository.getPickups(limit = 10)
                if (listDeferred is ApiResult.Success && listDeferred.data.isNotEmpty()) {
                    detail = listDeferred.data.firstOrNull()
                    targetPickupId = detail?.idInt ?: 0
                }
            }

            var timeline: List<ProcessingStatusResponse> = emptyList()
            if (targetPickupId > 0) {
                val timelineDeferred = pickupRepository.getProcessingTimeline(targetPickupId)
                if (timelineDeferred is ApiResult.Success) {
                    timeline = timelineDeferred.data
                }
            }

            val latestStage = timeline.lastOrNull()?.stage ?: detail?.status ?: "received"

            _uiState.value = _uiState.value.copy(
                pickupDetail = detail,
                timelineSteps = timeline,
                currentStage = latestStage,
                selectedNextStage = latestStage,
                isLoading = false
            )
        }
    }

    fun setSelectedStage(stage: String) {
        _uiState.value = _uiState.value.copy(selectedNextStage = stage)
    }

    fun setNotes(notesText: String) {
        _uiState.value = _uiState.value.copy(notes = notesText)
    }

    fun submitProcessingStage(pickupId: Int, stage: String, note: String?) {
        val targetId = if (pickupId > 0) pickupId else (_uiState.value.pickupDetail?.idInt ?: 0)
        if (targetId <= 0) return

        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isSubmitting = true, errorMessage = null)

            val result = pickupRepository.createProcessingStage(targetId, stage, note)
            if (result is ApiResult.Success) {
                _uiState.value = _uiState.value.copy(
                    isSubmitting = false,
                    successMessage = "Processing Stage Logged Successfully",
                    notes = ""
                )
                // Refresh timeline immediately after update
                loadProcessingData(targetId)
            } else if (result is ApiResult.Error) {
                _uiState.value = _uiState.value.copy(
                    isSubmitting = false,
                    errorMessage = result.message ?: "Failed to update processing stage."
                )
            }
        }
    }

    fun clearMessages() {
        _uiState.value = _uiState.value.copy(
            errorMessage = null,
            successMessage = null
        )
    }
}
