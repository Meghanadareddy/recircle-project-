package com.recircle.app.ui.profile

import com.recircle.app.data.model.response.UserResponse
import com.recircle.app.data.model.response.UserStatsResponse

data class ProfileUiState(
    val isLoading: Boolean = true,
    val isRefreshing: Boolean = false,
    val errorMessage: String? = null,
    val user: UserResponse? = null,
    val stats: UserStatsResponse? = null
)
