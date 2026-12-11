package com.recircle.app.data.model.response

import kotlinx.serialization.Serializable

@Serializable
data class ChatMessageResponse(
    val id: Int = 0,
    val pickup_request_id: Int = 0,
    val sender_id: Int = 0,
    val receiver_id: Int = 0,
    val message: String = "",
    val is_read: Boolean = false,
    val created_at: String = ""
)
