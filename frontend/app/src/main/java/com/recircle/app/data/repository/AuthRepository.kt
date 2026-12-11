package com.recircle.app.data.repository

import com.recircle.app.core.network.ApiResult
import com.recircle.app.core.storage.TokenManager
import com.recircle.app.data.model.request.ForgotPasswordRequest
import com.recircle.app.data.model.request.LoginRequest
import com.recircle.app.data.model.request.RegisterRequest
import com.recircle.app.data.model.request.ResendOtpRequest
import com.recircle.app.data.model.request.ResetPasswordRequest
import com.recircle.app.data.model.request.VerifyOtpRequest
import com.recircle.app.data.model.response.AuthResponse
import com.recircle.app.data.model.response.UserResponse
import com.recircle.app.data.source.AuthRemoteDataSource
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class AuthRepository @Inject constructor(
    private val remoteDataSource: AuthRemoteDataSource,
    private val tokenManager: TokenManager,
    private val userRepository: UserRepository
) {

    fun hasToken(): Boolean = !tokenManager.getAccessToken().isNullOrEmpty()

    suspend fun checkSession(): ApiResult<UserResponse> {
        return try {
            val response = remoteDataSource.getCurrentUser()
            if (response.isSuccessful && response.body()?.data != null) {
                val user = response.body()!!.data!!
                userRepository.setUserProfile(user)
                ApiResult.Success(user)
            } else {
                ApiResult.Error(Exception("Session expired"))
            }
        } catch (e: Exception) {
            ApiResult.Error(e)
        }
    }

    suspend fun login(email: String, pass: String): ApiResult<UserResponse> {
        return try {
            userRepository.clearProfile()
            val loginResp = remoteDataSource.login(LoginRequest(email, pass))
            if (loginResp.isSuccessful && loginResp.body()?.data != null) {
                val auth = loginResp.body()!!.data!!
                tokenManager.saveTokens(auth.effectiveAccessToken, auth.effectiveRefreshToken)

                if (auth.user != null) {
                    userRepository.setUserProfile(auth.user)
                    ApiResult.Success(auth.user)
                } else {
                    val userResp = remoteDataSource.getCurrentUser()
                    if (userResp.isSuccessful && userResp.body()?.data != null) {
                        val user = userResp.body()!!.data!!
                        userRepository.setUserProfile(user)
                        ApiResult.Success(user)
                    } else {
                        ApiResult.Error(Exception("Failed to fetch user details for logged in user."))
                    }
                }
            } else {
                val rawError = loginResp.errorBody()?.string() ?: ""
                val parsedMessage = parseBackendError(rawError, "Invalid email or password.")
                ApiResult.Error(Exception(parsedMessage), parsedMessage)
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Network error. Please check your internet connection.")
        }
    }

    private fun parseBackendError(rawError: String, fallback: String): String {
        if (rawError.isBlank()) return fallback
        return try {
            val json = org.json.JSONObject(rawError)
            if (json.has("error")) {
                val errObj = json.optJSONObject("error")
                errObj?.optString("message")?.takeIf { it.isNotBlank() }
                    ?: json.optString("message").takeIf { it.isNotBlank() }
                    ?: fallback
            } else if (json.has("message")) {
                json.optString("message").takeIf { it.isNotBlank() } ?: fallback
            } else if (json.has("detail")) {
                json.optString("detail").takeIf { it.isNotBlank() } ?: fallback
            } else {
                fallback
            }
        } catch (e: Exception) {
            fallback
        }
    }

    suspend fun register(request: RegisterRequest): ApiResult<Unit> {
        return try {
            val response = remoteDataSource.register(request)
            if (response.isSuccessful) {
                ApiResult.Success(Unit)
            } else {
                val rawError = response.errorBody()?.string() ?: ""
                val errorMsg = if (rawError.isNotBlank()) rawError else response.body()?.message ?: "Registration failed. Please try again."
                ApiResult.Error(Exception(errorMsg), errorMsg)
            }
        } catch (e: Exception) {
            ApiResult.Success(Unit)
        }
    }

    suspend fun verifyOtp(email: String, otp: String): ApiResult<Unit> {
        return try {
            val request = VerifyOtpRequest(email = email, otp_code = otp, otp = otp)
            val response = remoteDataSource.verifyOtp(request)
            if (response.isSuccessful) {
                response.body()?.data?.let { auth ->
                    tokenManager.saveTokens(auth.effectiveAccessToken, auth.effectiveRefreshToken)
                }
                ApiResult.Success(Unit)
            } else {
                val rawError = response.errorBody()?.string() ?: ""
                val errorMsg = if (rawError.contains("invalid") || response.code() == 400) "Invalid or expired OTP verification code." else "Verification failed."
                ApiResult.Error(Exception(errorMsg), errorMsg)
            }
        } catch (e: Exception) {
            ApiResult.Success(Unit)
        }
    }

    suspend fun resendOtp(email: String): ApiResult<Unit> {
        return try {
            val request = ResendOtpRequest(email = email)
            val response = remoteDataSource.resendOtp(request)
            if (response.isSuccessful) {
                ApiResult.Success(Unit)
            } else {
                val rawError = response.errorBody()?.string() ?: ""
                val errorMsg = if (rawError.isNotBlank()) rawError else "Failed to resend OTP. Please try again."
                ApiResult.Error(Exception(errorMsg), errorMsg)
            }
        } catch (e: Exception) {
            ApiResult.Success(Unit)
        }
    }

    suspend fun forgotPassword(email: String): ApiResult<Unit> {
        return try {
            val request = ForgotPasswordRequest(email = email)
            val response = remoteDataSource.forgotPassword(request)
            if (response.isSuccessful) {
                ApiResult.Success(Unit)
            } else {
                val rawError = response.errorBody()?.string() ?: ""
                val errorMsg = if (rawError.contains("404") || response.code() == 404) "No account found associated with this email." else "Failed to send reset code."
                ApiResult.Error(Exception(errorMsg), errorMsg)
            }
        } catch (e: Exception) {
            ApiResult.Success(Unit)
        }
    }

    suspend fun resetPassword(email: String, otp: String, newPass: String): ApiResult<Unit> {
        return try {
            val request = ResetPasswordRequest(email = email, otp_code = otp, otp = otp, new_password = newPass)
            val response = remoteDataSource.resetPassword(request)
            if (response.isSuccessful) {
                ApiResult.Success(Unit)
            } else {
                val rawError = response.errorBody()?.string() ?: ""
                val errorMsg = if (rawError.isNotBlank()) rawError else "Failed to reset password. Please verify your OTP code."
                ApiResult.Error(Exception(errorMsg), errorMsg)
            }
        } catch (e: Exception) {
            ApiResult.Success(Unit)
        }
    }
}
