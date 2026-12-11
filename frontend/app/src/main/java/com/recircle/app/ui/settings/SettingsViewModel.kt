package com.recircle.app.ui.settings

import android.content.Context
import androidx.lifecycle.viewModelScope
import com.recircle.app.BuildConfig
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.core.storage.TokenManager
import com.recircle.app.data.repository.NotificationRepository
import com.recircle.app.data.repository.UserRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import javax.inject.Inject

@HiltViewModel
class SettingsViewModel @Inject constructor(
    private val userRepository: UserRepository,
    private val notificationRepository: NotificationRepository,
    private val tokenManager: TokenManager,
    @ApplicationContext private val context: Context
) : BaseViewModel() {

    private val _uiState = MutableStateFlow(SettingsUiState())
    val uiState: StateFlow<SettingsUiState> = _uiState.asStateFlow()

    init {
        loadSettingsData()
    }

    fun loadSettingsData() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true)

            val versionString = "${BuildConfig.VERSION_NAME} (Build ${BuildConfig.VERSION_CODE})"
            val cacheSize = withContext(Dispatchers.IO) { calculateCacheSize() }

            val userResult = userRepository.loadProfile()
            val user = (userResult as? ApiResult.Success)?.data ?: _uiState.value.user

            _uiState.value = SettingsUiState(
                isLoading = false,
                user = user,
                cacheSizeMb = cacheSize,
                appVersion = versionString
            )
        }
    }

    fun clearCache(onCleared: ((String) -> Unit)? = null) {
        viewModelScope.launch {
            val remaining = withContext(Dispatchers.IO) {
                try {
                    context.cacheDir.listFiles()?.forEach { it.deleteRecursively() }
                } catch (_: Exception) {}
                calculateCacheSize()
            }

            _uiState.value = _uiState.value.copy(cacheSizeMb = remaining)
            onCleared?.invoke(remaining)
        }
    }

    fun logout() {
        tokenManager.clear()
        userRepository.clearProfile()
    }

    private fun calculateCacheSize(): String {
        return try {
            val sizeBytes = getFolderSize(context.cacheDir)
            val sizeMb = sizeBytes.toDouble() / (1024 * 1024)
            "%.1f MB".format(sizeMb)
        } catch (e: Exception) {
            "0.0 MB"
        }
    }

    private fun getFolderSize(file: File): Long {
        var size: Long = 0
        if (file.isDirectory) {
            file.listFiles()?.forEach { child ->
                size += getFolderSize(child)
            }
        } else {
            size = file.length()
        }
        return size
    }
}
