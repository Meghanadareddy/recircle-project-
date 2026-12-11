package com.recircle.app.data.model.response

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class FactoryReviewResponse(
    val id: Int = 0,
    val factory_id: Int = 0,
    val user_id: Int = 0,
    val user_name: String? = null,
    val reviewer_name: String? = null,
    val user_full_name: String? = null,
    val user_avatar: String? = null,
    val rating: Float = 5.0f,
    val title: String? = null,
    val comment: String? = null,
    val created_at: String? = null
) {
    val displayName: String
        get() {
            val name = user_name?.ifBlank { null }
                ?: reviewer_name?.ifBlank { null }
                ?: user_full_name?.ifBlank { null }
            return name ?: "Verified Recycler"
        }
}
