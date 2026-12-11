package com.recircle.app.data.model.request

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class RegisterRequest(
    val name: String,
    val email: String,
    val phone: String,
    val password: String,
    val role: String,
    val address: String? = null,
    val city: String? = null,
    val state: String? = null,
    val pincode: String? = null,
    @SerialName("factory_name")
    val factoryName: String? = null,
    @SerialName("factory_description")
    val factoryDescription: String? = null,
    val categories: List<String>? = null
)

@Serializable
data class VerifyOtpRequest(
    val email: String,
    val otp_code: String,
    val otp: String = otp_code,
    val purpose: String = "register"
)

@Serializable
data class ResendOtpRequest(
    val email: String,
    val purpose: String = "register"
)

@Serializable
data class ForgotPasswordRequest(
    val email: String
)

@Serializable
data class ResetPasswordRequest(
    val email: String,
    val otp_code: String,
    val otp: String = otp_code,
    val new_password: String
)
