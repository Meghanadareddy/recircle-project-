package com.recircle.app.ui.components

import android.content.Context
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

class ReCDatePickerDialog(context: Context) : ReCDialog(context) {

    private val calendarView = ReCCalendarView(context)
    private var selectedDateString: String = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Calendar.getInstance().time)
    private var onDatePickedListener: ((dateString: String) -> Unit)? = null

    init {
        setTitle("Select Pickup Date 📅")
        setMessage("Choose your preferred date for waste collection.")
        setCustomView(calendarView)

        calendarView.setOnDateSelectedListener { _, _, _, dateString ->
            selectedDateString = dateString
        }

        setPositiveButton("Confirm") {
            onDatePickedListener?.invoke(selectedDateString)
            dismiss()
        }

        setNegativeButton("Cancel") {
            dismiss()
        }
    }

    fun setMinDate(minDateMs: Long): ReCDatePickerDialog {
        calendarView.setMinDate(minDateMs)
        return this
    }

    fun setOnDatePickedListener(listener: (dateString: String) -> Unit): ReCDatePickerDialog {
        this.onDatePickedListener = listener
        return this
    }
}
