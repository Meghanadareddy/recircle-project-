package com.recircle.app.data.model.response

import kotlinx.serialization.Serializable

@Serializable
data class NotificationResponse(
    val id: String = "",
    val title: String = ""
)
