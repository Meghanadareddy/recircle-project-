package com.recircle.app.data.model.response

import kotlinx.serialization.Serializable

@Serializable
data class AuthResponse(
    val access_token: String? = null,
    val refresh_token: String? = null,
    val accessToken: String? = null,
    val refreshToken: String? = null,
    val tokens: TokenData? = null,
    val user: UserResponse? = null
) {
    val effectiveAccessToken: String
        get() = access_token ?: accessToken ?: tokens?.access_token ?: tokens?.accessToken ?: ""

    val effectiveRefreshToken: String
        get() = refresh_token ?: refreshToken ?: tokens?.refresh_token ?: tokens?.refreshToken ?: ""
}

@Serializable
data class TokenData(
    val access_token: String? = null,
    val refresh_token: String? = null,
    val accessToken: String? = null,
    val refreshToken: String? = null
)
