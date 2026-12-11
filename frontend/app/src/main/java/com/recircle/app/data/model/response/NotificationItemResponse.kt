package com.recircle.app.data.model.response

import kotlinx.serialization.Serializable

@Serializable
data class NotificationItemResponse(
    val id: Int = 0,
    val user_id: Int = 0,
    val title: String = "",
    val body: String = "",
    val message: String? = null,
    val type: String = "system",
    val reference_id: Int? = null,
    val reference_type: String? = null,
    val is_read: Boolean = false,
    val created_at: String? = null
) {
    val displayBody: String
        get() = body.ifBlank { message ?: "" }
}
