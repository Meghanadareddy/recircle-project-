package com.recircle.app.ui.profile

import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.core.storage.TokenManager
import com.recircle.app.data.repository.UserRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class ProfileViewModel @Inject constructor(
    private val userRepository: UserRepository,
    private val tokenManager: TokenManager
) : BaseViewModel() {

    private val _uiState = MutableStateFlow(ProfileUiState())
    val uiState: StateFlow<ProfileUiState> = _uiState.asStateFlow()

    init {
        loadProfile()
    }

    fun loadProfile(isSwipeToRefresh: Boolean = false) {
        viewModelScope.launch {
            if (isSwipeToRefresh) {
                _uiState.value = _uiState.value.copy(isRefreshing = true)
            } else {
                _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            }

            val userResult = userRepository.loadProfile()
            val statsResult = userRepository.getUserStats()

            if (userResult is ApiResult.Success) {
                val user = userResult.data
                val stats = (statsResult as? ApiResult.Success)?.data
                _uiState.value = ProfileUiState(
                    isLoading = false,
                    isRefreshing = false,
                    errorMessage = null,
                    user = user,
                    stats = stats
                )
            } else if (userResult is ApiResult.Error) {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    isRefreshing = false,
                    errorMessage = userResult.message ?: "Failed to load user profile."
                )
            }
        }
    }

    fun logout() {
        tokenManager.clear()
        userRepository.clearProfile()
    }
}
