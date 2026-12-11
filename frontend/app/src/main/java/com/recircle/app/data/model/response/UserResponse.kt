package com.recircle.app.data.model.response

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.intOrNull

/**
 * User profile response matching the backend UserResponseData schema.
 */
@Serializable
data class UserResponse(
    @SerialName("id")
    private val _id: JsonElement = JsonPrimitive(0),
    val name: String = "",
    val email: String = "",
    val role: String = "",
    val phone: String? = null,
    val address: String? = null,
    val latitude: Double? = null,
    val longitude: Double? = null,
    val factory_name: String? = null,
    val is_active: Boolean = true,
    val email_verified: Boolean = false,
    val is_verified: Boolean = false,
    val avatar_url: String? = null,
    val reward_points: Int = 0,
    val wallet_balance: Double = 0.0
) {
    val id: String
        get() = when (_id) {
            is JsonPrimitive -> (_id as JsonPrimitive).intOrNull?.toString()
                ?: (_id as JsonPrimitive).content
            else -> _id.toString()
        }
}
