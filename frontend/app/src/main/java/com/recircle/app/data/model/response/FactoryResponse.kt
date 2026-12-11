package com.recircle.app.data.model.response

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.intOrNull

@Serializable
data class FactoryResponse(
    @SerialName("id")
    private val _id: JsonElement = JsonPrimitive(0),
    val name: String = "",
    val logo_url: String? = null,
    val address: String? = null,
    val city: String? = null,
    val state: String? = null,
    val latitude: Double? = null,
    val longitude: Double? = null,
    val rating: Double = 0.0,
    val total_reviews: Int = 0,
    val is_verified: Boolean = false,
    val distance_km: Double? = null,
    val accepted_categories: List<CategoryResponse>? = null,
    val phone: String? = null,
    val email: String? = null,
    @SerialName("contact_phone")
    val contact_phone: String? = null,
    @SerialName("contact_email")
    val contact_email: String? = null
) {
    val displayPhone: String?
        get() = contact_phone?.takeIf { it.isNotBlank() } ?: phone?.takeIf { it.isNotBlank() }

    val displayEmail: String?
        get() = contact_email?.takeIf { it.isNotBlank() } ?: email?.takeIf { it.isNotBlank() }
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

    val fullLogoUrl: String?
        get() {
            val raw = logo_url ?: return null
            val serverRoot = com.recircle.app.core.network.ApiConfig.BASE_URL.substringBefore("/api/v1")
            return if (raw.startsWith("http://") || raw.startsWith("https://")) {
                raw
            } else if (raw.startsWith("/")) {
                "$serverRoot$raw"
            } else {
                "$serverRoot/$raw"
            }
        }
}
