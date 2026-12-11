package com.recircle.app.data.model.response

import kotlinx.serialization.Serializable

@Serializable
data class CategoryResponse(
    val id: Int,
    val name: String,
    val slug: String,
    val icon_url: String? = null,
    val description: String? = null,
    val reward_rate: Float = 0f,
    val display_order: Int = 0,
    val is_active: Boolean = true
)
