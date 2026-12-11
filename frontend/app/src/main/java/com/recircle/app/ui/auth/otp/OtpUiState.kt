package com.recircle.app.ui.auth.otp

sealed class OtpUiState {
    object Idle : OtpUiState()
    object Typing : OtpUiState()
    object Loading : OtpUiState()
    object Verified : OtpUiState()
    data class Error(val message: String) : OtpUiState()
    object ResendLoading : OtpUiState()
    object ResendSuccess : OtpUiState()
}

sealed class OtpEvent {
    object NavigateToLogin : OtpEvent()
    object NavigateToRegister : OtpEvent()
    data class ShowSnackbar(val message: String, val isError: Boolean = false) : OtpEvent()
}
