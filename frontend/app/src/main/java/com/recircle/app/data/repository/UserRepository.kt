package com.recircle.app.data.repository

import com.recircle.app.core.network.ApiService
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.request.UpdateProfileRequest
import com.recircle.app.data.model.response.UserResponse
import com.recircle.app.data.model.response.UserStatsResponse
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import okhttp3.MultipartBody
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class UserRepository @Inject constructor(
    private val apiService: ApiService
) {

    private val _currentUser = MutableStateFlow<UserResponse?>(null)
    val currentUser: StateFlow<UserResponse?> = _currentUser

    fun setUserProfile(user: UserResponse) {
        _currentUser.value = user
    }

    fun clearProfile() {
        _currentUser.value = null
    }

    suspend fun fetchCurrentUser(): ApiResult<UserResponse> {
        return try {
            val response = apiService.getCurrentUser()
            if (response.isSuccessful && response.body()?.data != null) {
                val user = response.body()!!.data!!
                _currentUser.value = user
                ApiResult.Success(user)
            } else {
                ApiResult.Error(Exception("Failed to fetch user profile."))
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Error fetching user profile.")
        }
    }

    suspend fun loadProfile(): ApiResult<UserResponse> = fetchCurrentUser()

    suspend fun updateProfile(request: UpdateProfileRequest): ApiResult<UserResponse> {
        return try {
            val response = apiService.updateProfile(request)
            if (response.isSuccessful && response.body()?.data != null) {
                val updatedUser = response.body()!!.data!!
                _currentUser.value = updatedUser
                ApiResult.Success(updatedUser)
            } else {
                val msg = response.body()?.message ?: "Failed to update profile."
                ApiResult.Error(Exception(msg), msg)
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Error updating user profile.")
        }
    }

    suspend fun uploadAvatar(part: MultipartBody.Part): ApiResult<UserResponse> {
        return try {
            val response = apiService.uploadAvatar(part)
            if (response.isSuccessful && response.body()?.data != null) {
                val updatedUser = response.body()!!.data!!
                _currentUser.value = updatedUser
                ApiResult.Success(updatedUser)
            } else {
                val msg = response.body()?.message ?: "Failed to upload avatar."
                ApiResult.Error(Exception(msg), msg)
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Error uploading profile avatar.")
        }
    }

    suspend fun getUserStats(): ApiResult<UserStatsResponse> {
        return try {
            val response = apiService.getUserStats()
            if (response.isSuccessful && response.body()?.data != null) {
                ApiResult.Success(response.body()!!.data!!)
            } else {
                val errorMsg = response.body()?.message ?: "Failed to load user statistics."
                android.util.Log.e("UserRepository", "getUserStats error: $errorMsg, code: ${response.code()}")
                ApiResult.Error(Exception(errorMsg), errorMsg)
            }
        } catch (e: Exception) {
            android.util.Log.e("UserRepository", "getUserStats exception", e)
            ApiResult.Error(e, "Error fetching user statistics.")
        }
    }
}
