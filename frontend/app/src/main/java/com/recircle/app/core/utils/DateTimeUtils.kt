package com.recircle.app.core.utils

import android.content.Context
import android.text.format.DateFormat
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.ZoneId
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter
import java.time.format.DateTimeParseException
import java.util.Locale

/**
 * Enterprise date & timestamp formatter using java.time APIs.
 * Supports relative human-friendly dates (Today, Yesterday, 3 days ago)
 * and locale-aware 12h/24h time formatting.
 */
object DateTimeUtils {

    private val ISO_FORMATTER = DateTimeFormatter.ISO_DATE_TIME
    private val DATE_TIME_ALT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")
    private val DATE_ONLY = DateTimeFormatter.ofPattern("yyyy-MM-dd")

    fun formatListingDate(context: Context, rawTimestamp: String?): String {
        if (rawTimestamp.isNullOrBlank()) return "Date not specified"

        val zonedDateTime = parseToZonedDateTime(rawTimestamp) ?: return rawTimestamp

        val now = ZonedDateTime.now(ZoneId.systemDefault())
        val is24Hour = DateFormat.is24HourFormat(context)
        val timePattern = if (is24Hour) "HH:mm" else "h:mm a"
        val timeFormatter = DateTimeFormatter.ofPattern(timePattern, Locale.getDefault())

        val targetDate = zonedDateTime.toLocalDate()
        val nowDate = now.toLocalDate()

        val timeStr = zonedDateTime.format(timeFormatter)

        return when {
            targetDate == nowDate -> "Today, $timeStr"
            targetDate == nowDate.minusDays(1) -> "Yesterday, $timeStr"
            targetDate == nowDate.plusDays(1) -> "Tomorrow, $timeStr"
            targetDate.year == nowDate.year -> {
                val duration = Duration.between(zonedDateTime, now)
                val days = duration.toDays()
                if (days in 2..6) {
                    "$days days ago"
                } else {
                    val pattern = "d MMM, $timePattern"
                    zonedDateTime.format(DateTimeFormatter.ofPattern(pattern, Locale.getDefault()))
                }
            }
            else -> {
                val pattern = "d MMM yyyy, $timePattern"
                zonedDateTime.format(DateTimeFormatter.ofPattern(pattern, Locale.getDefault()))
            }
        }
    }

    fun parseToZonedDateTime(rawTimestamp: String): ZonedDateTime? {
        val clean = rawTimestamp.trim()
        if (clean.isBlank()) return null

        return try {
            ZonedDateTime.parse(clean)
        } catch (e: DateTimeParseException) {
            try {
                val instant = Instant.parse(clean)
                instant.atZone(ZoneId.systemDefault())
            } catch (e2: DateTimeParseException) {
                try {
                    val ldt = LocalDateTime.parse(clean, DATE_TIME_ALT)
                    ldt.atZone(ZoneId.systemDefault())
                } catch (e3: DateTimeParseException) {
                    try {
                        val ld = LocalDate.parse(clean, DATE_ONLY)
                        ld.atStartOfDay(ZoneId.systemDefault())
                    } catch (e4: DateTimeParseException) {
                        null
                    }
                }
            }
        }
    }
}
