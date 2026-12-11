package com.recircle.app.ui.auth.login

import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.core.storage.SessionManager
import com.recircle.app.core.utils.ValidationUtils
import com.recircle.app.data.repository.AuthRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class LoginViewModel @Inject constructor(
    private val authRepository: AuthRepository,
    private val sessionManager: SessionManager
) : BaseViewModel() {

    private val _uiState = MutableStateFlow<LoginUiState>(LoginUiState.Idle)
    val uiState: StateFlow<LoginUiState> = _uiState

    private val _eventFlow = MutableSharedFlow<LoginEvent>()
    val eventFlow: SharedFlow<LoginEvent> = _eventFlow

    data class ValidationError(
        val emailError: String? = null,
        val passwordError: String? = null
    )

    private val _validationState = MutableStateFlow(ValidationError())
    val validationState: StateFlow<ValidationError> = _validationState

    fun onLoginClicked(email: String, pass: String) {
        val trimmedEmail = email.trim()
        val trimmedPass = pass.trim()

        var hasError = false
        var emailErr: String? = null
        var passErr: String? = null

        if (trimmedEmail.isEmpty()) {
            emailErr = "Email address is required"
            hasError = true
        } else if (!ValidationUtils.isValidEmail(trimmedEmail)) {
            emailErr = "Please enter a valid email address"
            hasError = true
        }

        if (trimmedPass.isEmpty()) {
            passErr = "Password is required"
            hasError = true
        } else if (!ValidationUtils.isValidPassword(trimmedPass)) {
            passErr = "Password must be at least 6 characters"
            hasError = true
        }

        _validationState.value = ValidationError(emailErr, passErr)

        if (hasError) return

        viewModelScope.launch {
            _uiState.value = LoginUiState.Loading

            when (val result = authRepository.login(trimmedEmail, trimmedPass)) {
                is ApiResult.Success -> {
                    val user = result.data
                    sessionManager.saveSession(
                        userId = user.id,
                        role = user.role,
                        name = user.name,
                        email = user.email
                    )
                    _uiState.value = LoginUiState.Success(user)
                    _eventFlow.emit(LoginEvent.NavigateToHome(user.role))
                }
                is ApiResult.Error -> {
                    val msg = result.message ?: "Authentication failed. Incorrect email or password."
                    _uiState.value = LoginUiState.Error(msg)
                    _eventFlow.emit(LoginEvent.ShowSnackbar(msg, isError = true))
                }
                else -> {
                    _uiState.value = LoginUiState.Idle
                }
            }
        }
    }

    fun onRegisterClicked() {
        viewModelScope.launch {
            _eventFlow.emit(LoginEvent.NavigateToRegister)
        }
    }

    fun onForgotPasswordClicked() {
        viewModelScope.launch {
            _eventFlow.emit(LoginEvent.NavigateToForgot)
        }
    }
}
