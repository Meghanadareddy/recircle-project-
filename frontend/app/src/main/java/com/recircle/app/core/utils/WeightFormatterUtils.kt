package com.recircle.app.core.utils

import java.text.DecimalFormat
import java.util.Locale

/**
 * Enterprise weight formatting utility.
 * Formats numerical weight values into readable units (g, kg, Ton) automatically.
 */
object WeightFormatterUtils {

    private val singleDecFormat = DecimalFormat("#.#")
    private val doubleDecFormat = DecimalFormat("#.##")

    fun formatWeight(amountKg: Double, unitHint: String? = "kg"): String {
        if (amountKg <= 0.0) return "Weight unspecified"

        val normalizedUnit = unitHint?.lowercase(Locale.getDefault())?.trim() ?: "kg"

        return when {
            normalizedUnit == "g" || (amountKg < 1.0 && amountKg > 0.0) -> {
                val grams = if (normalizedUnit == "g") amountKg else amountKg * 1000.0
                if (grams >= 1000.0) {
                    val kg = grams / 1000.0
                    "${singleDecFormat.format(kg)} kg"
                } else {
                    "${grams.toInt()} g"
                }
            }
            amountKg >= 1000.0 || normalizedUnit == "ton" || normalizedUnit == "tons" -> {
                val tons = if (normalizedUnit.contains("ton")) amountKg else amountKg / 1000.0
                if (tons % 1.0 == 0.0) {
                    "${tons.toInt()} Ton"
                } else {
                    "${doubleDecFormat.format(tons)} Ton"
                }
            }
            else -> {
                if (amountKg % 1.0 == 0.0) {
                    "${amountKg.toInt()} kg"
                } else {
                    "${singleDecFormat.format(amountKg)} kg"
                }
            }
        }
    }
}
