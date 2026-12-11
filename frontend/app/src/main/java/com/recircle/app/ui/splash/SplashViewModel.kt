package com.recircle.app.ui.splash

import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.core.storage.SessionManager
import com.recircle.app.data.repository.AuthRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.SharedFlow
import javax.inject.Inject

@HiltViewModel
class SplashViewModel @Inject constructor(
    private val authRepository: AuthRepository,
    private val sessionManager: SessionManager
) : BaseViewModel() {

    sealed class Destination {
        data class Authenticated(val role: String) : Destination()
        object Onboarding : Destination()
    }

    private val _navigationEvent = MutableSharedFlow<Destination>()
    val navigationEvent: SharedFlow<Destination> = _navigationEvent

    suspend fun checkSession() {
        if (authRepository.hasToken()) {
            val result = authRepository.checkSession()
            if (result is ApiResult.Success) {
                val user = result.data
                sessionManager.saveSession(
                    userId = user.id,
                    role = user.role,
                    name = user.name,
                    email = user.email
                )
                _navigationEvent.emit(Destination.Authenticated(user.role))
            } else {
                _navigationEvent.emit(Destination.Onboarding)
            }
        } else {
            _navigationEvent.emit(Destination.Onboarding)
        }
    }
}
