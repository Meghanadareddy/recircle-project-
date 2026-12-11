package com.recircle.app.data.model

import java.io.Serializable

data class ListingDraft(
    var categoryId: Int = 0,
    var categoryName: String = "",
    var rewardRate: Double = 0.0,
    var rewardUnit: String = "kg",
    var title: String = "",
    var description: String = "",
    var weight: Double = 0.0,
    var quantityUnit: String = "kg",
    var quantity: Int = 1,
    var notes: String = "",
    var localPhotoUris: List<String> = emptyList(),
    var pickupAddress: String = "",
    var area: String = "",
    var city: String = "",
    var state: String = "",
    var postalCode: String = "",
    var latitude: Double = 0.0,
    var longitude: Double = 0.0,
    var pickupInstructions: String = ""
) : Serializable
