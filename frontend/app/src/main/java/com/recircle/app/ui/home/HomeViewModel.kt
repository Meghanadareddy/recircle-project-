package com.recircle.app.ui.home

import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.NotificationItemResponse
import com.recircle.app.data.model.response.UserResponse
import com.recircle.app.data.model.response.UserStatsResponse
import com.recircle.app.data.model.response.WasteItemResponse
import com.recircle.app.data.repository.NotificationRepository
import com.recircle.app.data.repository.UserRepository
import com.recircle.app.data.repository.WasteRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.async
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

sealed class SectionState<out T> {
    object Loading : SectionState<Nothing>()
    data class Success<T>(val data: T) : SectionState<T>()
    data class Error(val message: String) : SectionState<Nothing>()
}

@HiltViewModel
class HomeViewModel @Inject constructor(
    private val userRepository: UserRepository,
    private val wasteRepository: WasteRepository,
    private val notificationRepository: NotificationRepository
) : BaseViewModel() {

    val currentUser: StateFlow<UserResponse?> = userRepository.currentUser

    private val _statsState = MutableStateFlow<SectionState<UserStatsResponse>>(SectionState.Loading)
    val statsState: StateFlow<SectionState<UserStatsResponse>> = _statsState

    private val _wasteState = MutableStateFlow<SectionState<List<WasteItemResponse>>>(SectionState.Loading)
    val wasteState: StateFlow<SectionState<List<WasteItemResponse>>> = _wasteState

    private val _notificationsState = MutableStateFlow<SectionState<List<NotificationItemResponse>>>(SectionState.Loading)
    val notificationsState: StateFlow<SectionState<List<NotificationItemResponse>>> = _notificationsState

    private val _isRefreshing = MutableStateFlow(false)
    val isRefreshing: StateFlow<Boolean> = _isRefreshing

    init {
        loadHomeData()
    }

    fun loadHomeData(isSwipeToRefresh: Boolean = false) {
        viewModelScope.launch {
            if (isSwipeToRefresh) {
                _isRefreshing.value = true
            } else {
                _statsState.value = SectionState.Loading
                _wasteState.value = SectionState.Loading
                _notificationsState.value = SectionState.Loading
            }

            // Run requests concurrently
            val userDeferred = async { userRepository.fetchCurrentUser() }
            val statsDeferred = async { userRepository.getUserStats() }
            val wasteDeferred = async { wasteRepository.getUserWasteListings(limit = 5) }
            val notifsDeferred = async { notificationRepository.getRecentNotifications(limit = 3) }

            userDeferred.await()
            val statsResult = statsDeferred.await()
            val wasteResult = wasteDeferred.await()
            val notifsResult = notifsDeferred.await()

            when (statsResult) {
                is ApiResult.Success -> _statsState.value = SectionState.Success(statsResult.data)
                is ApiResult.Error -> _statsState.value = SectionState.Error(statsResult.message ?: "Failed to load stats")
                else -> {}
            }

            when (wasteResult) {
                is ApiResult.Success -> _wasteState.value = SectionState.Success(wasteResult.data)
                is ApiResult.Error -> _wasteState.value = SectionState.Error(wasteResult.message ?: "Failed to load waste listings")
                else -> {}
            }

            when (notifsResult) {
                is ApiResult.Success -> _notificationsState.value = SectionState.Success(notifsResult.data)
                is ApiResult.Error -> _notificationsState.value = SectionState.Error(notifsResult.message ?: "Failed to load notifications")
                else -> {}
            }

            _isRefreshing.value = false
        }
    }
}
