package com.recircle.app.ui.notifications

import com.recircle.app.data.model.response.NotificationItemResponse

data class NotificationsUiState(
    val isLoading: Boolean = true,
    val isRefreshing: Boolean = false,
    val errorMessage: String? = null,
    val notifications: List<NotificationItemResponse> = emptyList(),
    val filteredNotifications: List<NotificationItemResponse> = emptyList(),
    val selectedFilter: String = "All",
    val searchQuery: String = "",
    val unreadCount: Int = 0,
    val selectedNotification: NotificationItemResponse? = null
)
