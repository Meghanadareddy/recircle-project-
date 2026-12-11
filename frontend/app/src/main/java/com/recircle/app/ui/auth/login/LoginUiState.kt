package com.recircle.app.ui.auth.login

import com.recircle.app.data.model.response.UserResponse

sealed class LoginUiState {
    object Idle : LoginUiState()
    object Loading : LoginUiState()
    data class Success(val user: UserResponse) : LoginUiState()
    data class Error(val message: String) : LoginUiState()
}

sealed class LoginEvent {
    data class NavigateToHome(val role: String) : LoginEvent()
    object NavigateToRegister : LoginEvent()
    object NavigateToForgot : LoginEvent()
    data class ShowSnackbar(val message: String, val isError: Boolean = true) : LoginEvent()
}
