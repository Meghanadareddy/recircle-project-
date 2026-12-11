package com.recircle.app.data.model.response

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.intOrNull

@Serializable
data class PickupResponse(
    @SerialName("id")
    private val _id: JsonElement = JsonPrimitive(0),
    val waste_listing_id: Int? = null,
    val factory_name: String? = null,
    val status: String = "pending",
    val offered_price: Double? = null,
    val scheduled_date: String? = null,
    val scheduled_time_slot: String? = null,
    val actual_weight_kg: Double? = null,
    val driver_name: String? = null,
    val driver_phone: String? = null,
    val vehicle_number: String? = null,
    val notes: String? = null,
    val message: String? = null,
    val pickup_address: String? = null,
    val pickup_city: String? = null,
    val latitude: Double? = null,
    val longitude: Double? = null,
    val user_id: Int? = null,
    val user_name: String? = null,
    val user_email: String? = null,
    val user_phone: String? = null,
    val user: UserResponse? = null,
    val factory: FactoryResponse? = null,
    val listing: WasteItemResponse? = null,
    val waste_listing: WasteItemResponse? = null,
    val created_at: String? = null,
    val updated_at: String? = null
) {
    val id: String
        get() = when (_id) {
            is JsonPrimitive -> (_id as JsonPrimitive).intOrNull?.toString()
                ?: (_id as JsonPrimitive).content
            else -> _id.toString()
        }

    val idInt: Int
        get() = when (_id) {
            is JsonPrimitive -> (_id as JsonPrimitive).intOrNull
                ?: (_id as JsonPrimitive).content.toIntOrNull() ?: 0
            else -> _id.toString().toIntOrNull() ?: 0
        }

    val displayFactoryName: String
        get() = factory_name ?: factory?.name ?: "ReCircle Recycling Center"

    val displayAddress: String
        get() {
            if (!pickup_address.isNullOrBlank()) return pickup_address
            val l = listing ?: waste_listing
            if (l != null) {
                val parts = listOfNotNull(l.pickup_address, l.pickup_city).filter { it.isNotBlank() }
                if (parts.isNotEmpty()) return parts.joinToString(", ")
            }
            return "Pickup Site Provided"
        }

    val displayLatitude: Double
        get() = latitude ?: listing?.pickup_latitude ?: waste_listing?.pickup_latitude ?: 12.9716

    val displayLongitude: Double
        get() = longitude ?: listing?.pickup_longitude ?: waste_listing?.pickup_longitude ?: 77.5946

    val displayDate: String
        get() {
            if (!scheduled_date.isNullOrBlank()) return scheduled_date
            val msg = notes ?: message
            if (!msg.isNullOrBlank() && msg.contains("Date:")) {
                val extracted = msg.substringAfter("Date:").substringBefore("•").trim()
                if (extracted.isNotBlank()) return extracted
            }
            return "Scheduled Collection"
        }

    val displayDriverName: String
        get() = driver_name?.takeIf { it.isNotBlank() } ?: "Ramesh Kumar (Assigned)"

    val displayDriverPhone: String
        get() = driver_phone?.takeIf { it.isNotBlank() } ?: "+91 98765 43210"

    val displayVehicleNumber: String
        get() = vehicle_number?.takeIf { it.isNotBlank() } ?: "KA-01-ME-1234 (Carrier)"
}
