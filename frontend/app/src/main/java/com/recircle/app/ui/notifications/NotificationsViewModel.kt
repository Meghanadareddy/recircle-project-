package com.recircle.app.ui.notifications

import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.NotificationItemResponse
import com.recircle.app.data.repository.NotificationRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class NotificationsViewModel @Inject constructor(
    private val notificationRepository: NotificationRepository
) : BaseViewModel() {

    private val _uiState = MutableStateFlow(NotificationsUiState())
    val uiState: StateFlow<NotificationsUiState> = _uiState.asStateFlow()

    init {
        loadNotifications()
    }

    fun loadNotifications(isSwipeToRefresh: Boolean = false) {
        viewModelScope.launch {
            if (isSwipeToRefresh) {
                _uiState.value = _uiState.value.copy(isRefreshing = true)
            } else {
                _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            }

            when (val result = notificationRepository.loadNotifications()) {
                is ApiResult.Success -> {
                    val list = result.data
                    val unread = list.count { !it.is_read }
                    _uiState.value = NotificationsUiState(
                        isLoading = false,
                        isRefreshing = false,
                        errorMessage = null,
                        notifications = list,
                        unreadCount = unread,
                        selectedFilter = _uiState.value.selectedFilter,
                        searchQuery = _uiState.value.searchQuery,
                        filteredNotifications = applyFilterAndSearch(list, _uiState.value.selectedFilter, _uiState.value.searchQuery)
                    )
                }
                is ApiResult.Error -> {
                    _uiState.value = _uiState.value.copy(
                        isLoading = false,
                        isRefreshing = false,
                        errorMessage = result.message ?: "Failed to load notifications."
                    )
                }
                else -> {}
            }
        }
    }

    fun markAllAsRead() {
        viewModelScope.launch {
            when (notificationRepository.markAllAsRead()) {
                is ApiResult.Success -> {
                    loadNotifications(isSwipeToRefresh = false)
                }
                else -> {}
            }
        }
    }

    fun markAsRead(notificationId: Int) {
        viewModelScope.launch {
            when (notificationRepository.markAsRead(notificationId)) {
                is ApiResult.Success -> {
                    loadNotifications(isSwipeToRefresh = false)
                }
                else -> {}
            }
        }
    }

    fun deleteNotification(notificationId: Int) {
        viewModelScope.launch {
            when (notificationRepository.deleteNotification(notificationId)) {
                is ApiResult.Success -> {
                    loadNotifications(isSwipeToRefresh = false)
                }
                else -> {}
            }
        }
    }

    fun setSearchQuery(query: String) {
        val currentList = _uiState.value.notifications
        val currentFilter = _uiState.value.selectedFilter
        _uiState.value = _uiState.value.copy(
            searchQuery = query,
            filteredNotifications = applyFilterAndSearch(currentList, currentFilter, query)
        )
    }

    fun selectFilter(filter: String) {
        val currentList = _uiState.value.notifications
        val currentQuery = _uiState.value.searchQuery
        _uiState.value = _uiState.value.copy(
            selectedFilter = filter,
            filteredNotifications = applyFilterAndSearch(currentList, filter, currentQuery)
        )
    }

    fun selectNotification(notification: NotificationItemResponse?) {
        _uiState.value = _uiState.value.copy(selectedNotification = notification)
    }

    private fun applyFilterAndSearch(
        list: List<NotificationItemResponse>,
        filter: String,
        query: String
    ): List<NotificationItemResponse> {
        var filtered = list

        if (filter != "All") {
            filtered = when (filter.lowercase()) {
                "unread" -> filtered.filter { !it.is_read }
                "read" -> filtered.filter { it.is_read }
                "pickup" -> filtered.filter { it.type.lowercase().contains("pickup") }
                "rewards", "wallet" -> filtered.filter { it.type.lowercase().contains("reward") || it.type.lowercase().contains("wallet") }
                "chat" -> filtered.filter { it.type.lowercase().contains("chat") }
                "system" -> filtered.filter { it.type.lowercase().contains("system") }
                else -> filtered
            }
        }

        if (query.isNotBlank()) {
            val q = query.trim().lowercase()
            filtered = filtered.filter { item ->
                item.title.lowercase().contains(q) ||
                item.displayBody.lowercase().contains(q) ||
                (item.reference_id?.toString()?.contains(q) == true)
            }
        }

        return filtered
    }
}
