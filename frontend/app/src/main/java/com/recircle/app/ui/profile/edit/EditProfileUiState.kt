package com.recircle.app.ui.profile.edit

import com.recircle.app.data.model.response.UserResponse

data class EditProfileUiState(
    val isLoading: Boolean = true,
    val isSaving: Boolean = false,
    val isUploadingAvatar: Boolean = false,
    val errorMessage: String? = null,
    val successMessage: String? = null,
    val user: UserResponse? = null,
    val isSaveSuccess: Boolean = false
)
