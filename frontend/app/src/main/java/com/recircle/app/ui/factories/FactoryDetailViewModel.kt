package com.recircle.app.ui.factories

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.FactoryResponse
import com.recircle.app.data.model.response.FactoryReviewResponse
import com.recircle.app.data.repository.FactoryRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.async
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class FactoryDetailUiState(
    val isLoading: Boolean = true,
    val isRefreshing: Boolean = false,
    val factory: FactoryResponse? = null,
    val reviews: List<FactoryReviewResponse> = emptyList(),
    val errorMessage: String? = null
)

@HiltViewModel
class FactoryDetailViewModel @Inject constructor(
    private val factoryRepository: FactoryRepository,
    savedStateHandle: SavedStateHandle
) : BaseViewModel() {

    val factoryId: Int = savedStateHandle["factoryId"] ?: 0

    private val _uiState = MutableStateFlow(FactoryDetailUiState())
    val uiState: StateFlow<FactoryDetailUiState> = _uiState.asStateFlow()

    init {
        if (factoryId != 0) {
            loadFactoryDetail()
        } else {
            _uiState.value = FactoryDetailUiState(
                isLoading = false,
                errorMessage = "Invalid Factory ID"
            )
        }
    }

    fun loadFactoryDetail(isSwipeToRefresh: Boolean = false) {
        viewModelScope.launch {
            if (isSwipeToRefresh) {
                _uiState.value = _uiState.value.copy(isRefreshing = true)
            } else {
                _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            }

            val detailDeferred = async { factoryRepository.getFactoryDetail(factoryId) }
            val reviewsDeferred = async { factoryRepository.getFactoryReviews(factoryId) }

            val detailResult = detailDeferred.await()
            val reviewsResult = reviewsDeferred.await()

            var factoryData: FactoryResponse? = null
            var errorMsg: String? = null
            var reviewsList: List<FactoryReviewResponse> = emptyList()

            when (detailResult) {
                is ApiResult.Success -> {
                    factoryData = detailResult.data
                }
                is ApiResult.Error -> {
                    errorMsg = detailResult.message ?: "Failed to load factory details."
                }
                else -> {}
            }

            if (reviewsResult is ApiResult.Success) {
                reviewsList = reviewsResult.data
            }

            _uiState.value = FactoryDetailUiState(
                isLoading = false,
                isRefreshing = false,
                factory = factoryData,
                reviews = reviewsList,
                errorMessage = errorMsg
            )
        }
    }
}
