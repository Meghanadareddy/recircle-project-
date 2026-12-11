package com.recircle.app.ui.profile.edit

import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.request.UpdateProfileRequest
import com.recircle.app.data.model.response.UserResponse
import com.recircle.app.data.repository.UserRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.MultipartBody
import okhttp3.RequestBody.Companion.toRequestBody
import javax.inject.Inject

@HiltViewModel
class EditProfileViewModel @Inject constructor(
    private val userRepository: UserRepository
) : BaseViewModel() {

    private val _uiState = MutableStateFlow(EditProfileUiState())
    val uiState: StateFlow<EditProfileUiState> = _uiState.asStateFlow()

    init {
        loadProfile()
    }

    fun loadProfile() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            when (val result = userRepository.loadProfile()) {
                is ApiResult.Success -> {
                    _uiState.value = EditProfileUiState(
                        isLoading = false,
                        user = result.data
                    )
                }
                is ApiResult.Error -> {
                    _uiState.value = _uiState.value.copy(
                        isLoading = false,
                        errorMessage = result.message ?: "Failed to load profile."
                    )
                }
                else -> {}
            }
        }
    }

    fun updateProfile(
        name: String,
        phone: String?,
        address: String?,
        city: String?,
        state: String?,
        pincode: String?,
        latitude: Double?,
        longitude: Double?
    ) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isSaving = true, errorMessage = null, successMessage = null)

            val req = UpdateProfileRequest(
                name = name.ifBlank { null },
                phone = phone?.ifBlank { null },
                address = address?.ifBlank { null },
                city = city?.ifBlank { null },
                state = state?.ifBlank { null },
                pincode = pincode?.ifBlank { null },
                latitude = latitude,
                longitude = longitude
            )

            when (val result = userRepository.updateProfile(req)) {
                is ApiResult.Success -> {
                    _uiState.value = _uiState.value.copy(
                        isSaving = false,
                        user = result.data,
                        successMessage = "Profile updated successfully!",
                        isSaveSuccess = true
                    )
                }
                is ApiResult.Error -> {
                    _uiState.value = _uiState.value.copy(
                        isSaving = false,
                        errorMessage = result.message ?: "Failed to update profile."
                    )
                }
                else -> {}
            }
        }
    }

    fun uploadAvatar(imageBytes: ByteArray, fileName: String = "avatar.jpg", mimeType: String = "image/jpeg") {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isUploadingAvatar = true, errorMessage = null)

            val requestFile = imageBytes.toRequestBody(mimeType.toMediaTypeOrNull())
            val body = MultipartBody.Part.createFormData("file", fileName, requestFile)

            when (val result = userRepository.uploadAvatar(body)) {
                is ApiResult.Success -> {
                    _uiState.value = _uiState.value.copy(
                        isUploadingAvatar = false,
                        user = result.data,
                        successMessage = "Avatar updated successfully!"
                    )
                }
                is ApiResult.Error -> {
                    _uiState.value = _uiState.value.copy(
                        isUploadingAvatar = false,
                        errorMessage = result.message ?: "Failed to upload avatar."
                    )
                }
                else -> {}
            }
        }
    }
}
