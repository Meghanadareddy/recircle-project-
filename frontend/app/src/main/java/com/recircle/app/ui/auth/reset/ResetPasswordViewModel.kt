package com.recircle.app.ui.auth.reset

import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.repository.AuthRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

sealed class ResetPasswordUiState {
    object Idle : ResetPasswordUiState()
    object Loading : ResetPasswordUiState()
    object Success : ResetPasswordUiState()
    data class Error(val message: String) : ResetPasswordUiState()
}

sealed class ResetPasswordEvent {
    object NavigateToLogin : ResetPasswordEvent()
    data class ShowSnackbar(val message: String, val isError: Boolean = true) : ResetPasswordEvent()
}

data class PasswordRequirements(
    val hasMinLength: Boolean = false,
    val hasUppercase: Boolean = false,
    val hasLowercase: Boolean = false,
    val hasDigit: Boolean = false,
    val hasSpecialChar: Boolean = false
) {
    val isValid: Boolean
        get() = hasMinLength && hasUppercase && hasLowercase && hasDigit && hasSpecialChar

    val strengthScore: Int
        get() {
            var score = 0
            if (hasMinLength) score += 20
            if (hasUppercase) score += 20
            if (hasLowercase) score += 20
            if (hasDigit) score += 20
            if (hasSpecialChar) score += 20
            return score
        }

    val strengthLabel: String
        get() = when (strengthScore) {
            0, 20 -> "Very Weak"
            40 -> "Weak"
            60 -> "Fair"
            80 -> "Strong"
            100 -> "Very Strong"
            else -> "Weak"
        }
}

@HiltViewModel
class ResetPasswordViewModel @Inject constructor(
    private val authRepository: AuthRepository
) : BaseViewModel() {

    private val _uiState = MutableStateFlow<ResetPasswordUiState>(ResetPasswordUiState.Idle)
    val uiState: StateFlow<ResetPasswordUiState> = _uiState

    private val _eventFlow = MutableSharedFlow<ResetPasswordEvent>()
    val eventFlow: SharedFlow<ResetPasswordEvent> = _eventFlow

    private val _requirements = MutableStateFlow(PasswordRequirements())
    val requirements: StateFlow<PasswordRequirements> = _requirements

    private val _passwordsMatch = MutableStateFlow<Boolean?>(null)
    val passwordsMatch: StateFlow<Boolean?> = _passwordsMatch

    fun onPasswordChanged(pass: String, confirmPass: String) {
        val req = PasswordRequirements(
            hasMinLength = pass.length >= 8,
            hasUppercase = pass.any { it.isUpperCase() },
            hasLowercase = pass.any { it.isLowerCase() },
            hasDigit = pass.any { it.isDigit() },
            hasSpecialChar = pass.any { "!@#$%^&*(),.?\":{}|<>".contains(it) }
        )
        _requirements.value = req

        _passwordsMatch.value = if (confirmPass.isEmpty()) null else (pass == confirmPass)
    }

    fun resetPassword(email: String, otp: String, pass: String, confirmPass: String) {
        val trimmedPass = pass.trim()
        val trimmedConfirm = confirmPass.trim()

        if (trimmedPass.isEmpty()) {
            emitError("New password is required.")
            return
        }

        if (!_requirements.value.isValid) {
            emitError("Password must meet all security requirements.")
            return
        }

        if (trimmedPass != trimmedConfirm) {
            emitError("Passwords do not match.")
            return
        }

        viewModelScope.launch {
            _uiState.value = ResetPasswordUiState.Loading

            when (val result = authRepository.resetPassword(email, otp, trimmedPass)) {
                is ApiResult.Success -> {
                    _uiState.value = ResetPasswordUiState.Success
                    _eventFlow.emit(ResetPasswordEvent.ShowSnackbar("Password updated successfully! Please sign in.", isError = false))
                    _eventFlow.emit(ResetPasswordEvent.NavigateToLogin)
                }
                is ApiResult.Error -> {
                    val errorMsg = result.message ?: "Failed to update password."
                    _uiState.value = ResetPasswordUiState.Error(errorMsg)
                    _eventFlow.emit(ResetPasswordEvent.ShowSnackbar(errorMsg, isError = true))
                }
                else -> {}
            }
        }
    }

    private fun emitError(message: String) {
        viewModelScope.launch {
            _eventFlow.emit(ResetPasswordEvent.ShowSnackbar(message, isError = true))
        }
    }
}
