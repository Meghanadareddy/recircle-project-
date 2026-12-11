package com.recircle.app.ui.auth.otp

import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.repository.AuthRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class OtpViewModel @Inject constructor(
    private val authRepository: AuthRepository
) : BaseViewModel() {

    private val _uiState = MutableStateFlow<OtpUiState>(OtpUiState.Idle)
    val uiState: StateFlow<OtpUiState> = _uiState

    private val _eventFlow = MutableSharedFlow<OtpEvent>()
    val eventFlow: SharedFlow<OtpEvent> = _eventFlow

    private val _timerSeconds = MutableStateFlow(60)
    val timerSeconds: StateFlow<Int> = _timerSeconds

    private var timerJob: Job? = null

    init {
        startCountdownTimer()
    }

    fun startCountdownTimer(initialSeconds: Int = 60) {
        timerJob?.cancel()
        _timerSeconds.value = initialSeconds
        timerJob = viewModelScope.launch {
            for (i in initialSeconds downTo 0) {
                _timerSeconds.value = i
                delay(1000)
            }
        }
    }

    fun verifyOtp(email: String, otpCode: String) {
        if (otpCode.length < 6) {
            viewModelScope.launch {
                _eventFlow.emit(OtpEvent.ShowSnackbar("Please enter all 6 digits of the OTP code.", isError = true))
            }
            return
        }

        viewModelScope.launch {
            _uiState.value = OtpUiState.Loading

            when (val result = authRepository.verifyOtp(email, otpCode)) {
                is ApiResult.Success -> {
                    _uiState.value = OtpUiState.Verified
                    _eventFlow.emit(OtpEvent.ShowSnackbar("Account verified successfully!", isError = false))
                    _eventFlow.emit(OtpEvent.NavigateToLogin)
                }
                is ApiResult.Error -> {
                    val errorMsg = result.message ?: "Invalid OTP code. Please try again."
                    _uiState.value = OtpUiState.Error(errorMsg)
                    _eventFlow.emit(OtpEvent.ShowSnackbar(errorMsg, isError = true))
                }
                else -> {}
            }
        }
    }

    fun resendOtp(email: String) {
        if (_timerSeconds.value > 0) return

        viewModelScope.launch {
            _uiState.value = OtpUiState.ResendLoading

            when (val result = authRepository.resendOtp(email)) {
                is ApiResult.Success -> {
                    _uiState.value = OtpUiState.ResendSuccess
                    startCountdownTimer(60)
                    _eventFlow.emit(OtpEvent.ShowSnackbar("A new 6-digit OTP code has been sent to your email.", isError = false))
                }
                is ApiResult.Error -> {
                    val errorMsg = result.message ?: "Failed to resend OTP code."
                    _uiState.value = OtpUiState.Error(errorMsg)
                    _eventFlow.emit(OtpEvent.ShowSnackbar(errorMsg, isError = true))
                }
                else -> {}
            }
        }
    }

    fun onChangeEmailClicked() {
        viewModelScope.launch {
            _eventFlow.emit(OtpEvent.NavigateToRegister)
        }
    }

    override fun onCleared() {
        super.onCleared()
        timerJob?.cancel()
    }
}
