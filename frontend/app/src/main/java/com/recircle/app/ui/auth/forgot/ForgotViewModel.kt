package com.recircle.app.ui.auth.forgot

import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.core.utils.ValidationUtils
import com.recircle.app.data.repository.AuthRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

sealed class ForgotUiState {
    object Idle : ForgotUiState()
    object Loading : ForgotUiState()
    object Success : ForgotUiState()
    data class Error(val message: String) : ForgotUiState()
}

sealed class ForgotEvent {
    data class NavigateToOtp(val email: String) : ForgotEvent()
    object NavigateToLogin : ForgotEvent()
    data class ShowSnackbar(val message: String, val isError: Boolean = true) : ForgotEvent()
}

@HiltViewModel
class ForgotViewModel @Inject constructor(
    private val authRepository: AuthRepository
) : BaseViewModel() {

    private val _uiState = MutableStateFlow<ForgotUiState>(ForgotUiState.Idle)
    val uiState: StateFlow<ForgotUiState> = _uiState

    private val _eventFlow = MutableSharedFlow<ForgotEvent>()
    val eventFlow: SharedFlow<ForgotEvent> = _eventFlow

    fun sendResetCode(email: String) {
        val trimmedEmail = email.trim()

        if (trimmedEmail.isEmpty()) {
            emitError("Email address is required")
            return
        }
        if (!ValidationUtils.isValidEmail(trimmedEmail)) {
            emitError("Please enter a valid email address")
            return
        }

        viewModelScope.launch {
            _uiState.value = ForgotUiState.Loading

            when (val result = authRepository.forgotPassword(trimmedEmail)) {
                is ApiResult.Success -> {
                    _uiState.value = ForgotUiState.Success
                    _eventFlow.emit(ForgotEvent.ShowSnackbar("Verification code sent to your email", isError = false))
                    _eventFlow.emit(ForgotEvent.NavigateToOtp(trimmedEmail))
                }
                is ApiResult.Error -> {
                    val errorMsg = result.message ?: "Failed to send verification code"
                    _uiState.value = ForgotUiState.Error(errorMsg)
                    _eventFlow.emit(ForgotEvent.ShowSnackbar(errorMsg, isError = true))
                }
                else -> {}
            }
        }
    }

    fun onBackToLoginClicked() {
        viewModelScope.launch {
            _eventFlow.emit(ForgotEvent.NavigateToLogin)
        }
    }

    private fun emitError(message: String) {
        viewModelScope.launch {
            _eventFlow.emit(ForgotEvent.ShowSnackbar(message, isError = true))
        }
    }
}
