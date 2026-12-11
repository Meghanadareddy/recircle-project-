package com.recircle.app.data.model.request

import kotlinx.serialization.Serializable

@Serializable
data class ChatMessageSendRequest(
    val message: String
)
