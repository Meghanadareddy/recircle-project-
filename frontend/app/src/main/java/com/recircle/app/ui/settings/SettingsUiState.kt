package com.recircle.app.ui.settings

import com.recircle.app.data.model.response.UserResponse

data class SettingsUiState(
    val isLoading: Boolean = true,
    val user: UserResponse? = null,
    val cacheSizeMb: String = "0.0 MB",
    val isDarkMode: Boolean = true,
    val appVersion: String = "1.0.0 (Build 1)"
)
