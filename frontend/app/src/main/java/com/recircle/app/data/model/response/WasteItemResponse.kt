package com.recircle.app.data.model.response

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.intOrNull

@Serializable
data class WasteItemResponse(
    @SerialName("id")
    private val _id: JsonElement = JsonPrimitive(0),
    val title: String = "",
    val description: String? = null,
    val quantity_kg: Double = 0.0,
    val quantity_unit: String = "kg",
    val status: String = "draft",
    val pickup_address: String? = null,
    val pickup_city: String? = null,
    val pickup_state: String? = null,
    val pickup_pincode: String? = null,
    val pickup_latitude: Double? = null,
    val pickup_longitude: Double? = null,
    val distance_km: Double? = null,
    val preferred_pickup_date: String? = null,
    val preferred_time_slot: String? = null,
    val notes: String? = null,
    val images: List<String>? = null,
    val created_at: String? = null,
    val category_id: Int? = null,
    val category_name: String? = "Recyclable",
    val category: CategoryResponse? = null,
    val user_name: String? = null,
    val user_avatar: String? = null,
    val user_verified: Boolean? = null,
    val user_rating: Float? = null,
    @SerialName("user_id")
    private val _userId: JsonElement? = null,
    val estimated_quantity: String? = null,
    val availability: String? = null
) {
    val userIdStr: String?
        get() = when (_userId) {
            is JsonPrimitive -> (_userId as JsonPrimitive).intOrNull?.toString() ?: (_userId as JsonPrimitive).content
            null -> null
            else -> _userId.toString()
        }
    val id: String
        get() = when (_id) {
            is JsonPrimitive -> (_id as JsonPrimitive).intOrNull?.toString()
                ?: (_id as JsonPrimitive).content
            else -> _id.toString()
        }

    val idInt: Int
        get() = when (_id) {
            is JsonPrimitive -> (_id as JsonPrimitive).intOrNull ?: 0
            else -> 0
        }

    val fullImageUrls: List<String>
        get() {
            val list = images ?: return emptyList()
            val serverRoot = com.recircle.app.core.network.ApiConfig.BASE_URL.substringBefore("/api/v1").trimEnd('/')
            return list.mapNotNull { raw ->
                val clean = raw.trim().trim('"', '\'', '[', ']')
                if (clean.isBlank()) return@mapNotNull null

                when {
                    clean.startsWith("http://") || clean.startsWith("https://") -> clean
                    clean.startsWith("/static/") -> "$serverRoot$clean"
                    clean.startsWith("static/") -> "$serverRoot/$clean"
                    clean.startsWith("/uploads/") -> "$serverRoot/static$clean"
                    clean.startsWith("uploads/") -> "$serverRoot/static/$clean"
                    clean.startsWith("/") -> "$serverRoot$clean"
                    else -> "$serverRoot/static/uploads/$clean"
                }
            }
        }

    val firstImageUrl: String?
        get() = fullImageUrls.firstOrNull()
}
