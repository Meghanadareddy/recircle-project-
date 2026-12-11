package com.recircle.app.data.source

import com.recircle.app.core.network.ApiService
import com.recircle.app.data.model.request.ForgotPasswordRequest
import com.recircle.app.data.model.request.LoginRequest
import com.recircle.app.data.model.request.RegisterRequest
import com.recircle.app.data.model.request.ResendOtpRequest
import com.recircle.app.data.model.request.ResetPasswordRequest
import com.recircle.app.data.model.request.VerifyOtpRequest
import com.recircle.app.data.model.response.ApiEnvelope
import com.recircle.app.data.model.response.AuthResponse
import com.recircle.app.data.model.response.UserResponse
import retrofit2.Response
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class AuthRemoteDataSource @Inject constructor(
    private val apiService: ApiService
) {
    suspend fun login(request: LoginRequest): Response<ApiEnvelope<AuthResponse>> {
        return apiService.login(request)
    }

    suspend fun register(request: RegisterRequest): Response<ApiEnvelope<AuthResponse>> {
        return apiService.register(request)
    }

    suspend fun verifyOtp(request: VerifyOtpRequest): Response<ApiEnvelope<AuthResponse>> {
        return apiService.verifyOtp(request)
    }

    suspend fun resendOtp(request: ResendOtpRequest): Response<ApiEnvelope<Unit>> {
        return apiService.resendOtp(request)
    }

    suspend fun forgotPassword(request: ForgotPasswordRequest): Response<ApiEnvelope<Unit>> {
        return apiService.forgotPassword(request)
    }

    suspend fun resetPassword(request: ResetPasswordRequest): Response<ApiEnvelope<Unit>> {
        return apiService.resetPassword(request)
    }

    suspend fun getCurrentUser(): Response<ApiEnvelope<UserResponse>> {
        return apiService.getCurrentUser()
    }
}
