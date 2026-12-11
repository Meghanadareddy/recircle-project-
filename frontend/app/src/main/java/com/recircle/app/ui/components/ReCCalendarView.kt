package com.recircle.app.ui.components

import android.content.Context
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.util.AttributeSet
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.GridLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

class ReCCalendarView @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : LinearLayout(context, attrs, defStyleAttr) {

    private val headerLayout = LinearLayout(context)
    private val btnPrevMonth = ImageView(context)
    private val txtMonthYear = TextView(context)
    private val btnNextMonth = ImageView(context)

    private val weekDaysHeader = LinearLayout(context)
    private val daysGrid = GridLayout(context)

    private val displayCalendar = Calendar.getInstance()
    private val selectedCalendar = Calendar.getInstance()
    private val todayCalendar = Calendar.getInstance()

    private var minDateMs: Long? = System.currentTimeMillis() - 86400000L
    private var onDateSelectedListener: ((year: Int, month: Int, day: Int, dateString: String) -> Unit)? = null

    init {
        orientation = VERTICAL
        val paddingPx = ReCDesignTokens.Spacing.getPx(context, R.dimen.space_md)
        setPadding(paddingPx, paddingPx, paddingPx, paddingPx)

        setupHeader()
        setupWeekDaysHeader()
        setupDaysGrid()

        addView(headerLayout)
        addView(weekDaysHeader)
        addView(daysGrid)

        renderCalendar()
    }

    private fun setupHeader() {
        val density = context.resources.displayMetrics.density
        headerLayout.apply {
            orientation = HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT).apply {
                bottomMargin = (12 * density).toInt()
            }
        }

        val btnSize = (32 * density).toInt()
        val btnPadding = (6 * density).toInt()

        btnPrevMonth.apply {
            layoutParams = LayoutParams(btnSize, btnSize)
            setPadding(btnPadding, btnPadding, btnPadding, btnPadding)
            setImageResource(R.drawable.ic_back)
            setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
            setOnClickListener {
                displayCalendar.add(Calendar.MONTH, -1)
                renderCalendar()
            }
        }

        btnNextMonth.apply {
            layoutParams = LayoutParams(btnSize, btnSize)
            setPadding(btnPadding, btnPadding, btnPadding, btnPadding)
            setImageResource(R.drawable.ic_forward)
            setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
            setOnClickListener {
                displayCalendar.add(Calendar.MONTH, 1)
                renderCalendar()
            }
        }

        txtMonthYear.apply {
            layoutParams = LayoutParams(0, LayoutParams.WRAP_CONTENT, 1f)
            gravity = Gravity.CENTER
            setTextAppearance(R.style.ReC_Typography_H3)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
        }

        headerLayout.addView(btnPrevMonth)
        headerLayout.addView(txtMonthYear)
        headerLayout.addView(btnNextMonth)
    }

    private fun setupWeekDaysHeader() {
        val density = context.resources.displayMetrics.density
        weekDaysHeader.apply {
            orientation = HORIZONTAL
            layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT).apply {
                bottomMargin = (8 * density).toInt()
            }
        }

        val days = arrayOf("Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat")
        for (day in days) {
            val tv = TextView(context).apply {
                layoutParams = LayoutParams(0, LayoutParams.WRAP_CONTENT, 1f)
                gravity = Gravity.CENTER
                text = day
                setTextAppearance(R.style.ReC_Typography_Caption)
                setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_tertiary))
            }
            weekDaysHeader.addView(tv)
        }
    }

    private fun setupDaysGrid() {
        daysGrid.apply {
            columnCount = 7
            rowCount = 6
            layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT)
        }
    }

    fun setMinDate(timeInMillis: Long) {
        this.minDateMs = timeInMillis
        renderCalendar()
    }

    fun setSelectedDate(year: Int, month: Int, day: Int) {
        selectedCalendar.set(year, month, day)
        displayCalendar.set(year, month, 1)
        renderCalendar()
    }

    fun setOnDateSelectedListener(listener: (year: Int, month: Int, day: Int, dateString: String) -> Unit) {
        this.onDateSelectedListener = listener
    }

    private fun renderCalendar() {
        daysGrid.removeAllViews()

        val monthFormat = SimpleDateFormat("MMMM yyyy", Locale.getDefault())
        txtMonthYear.text = monthFormat.format(displayCalendar.time)

        val cal = displayCalendar.clone() as Calendar
        cal.set(Calendar.DAY_OF_MONTH, 1)
        val firstDayOfWeek = cal.get(Calendar.DAY_OF_WEEK) - 1 // 0-indexed
        val daysInMonth = cal.getActualMaximum(Calendar.DAY_OF_MONTH)

        val density = context.resources.displayMetrics.density
        val cellSize = (40 * density).toInt()

        // Empty cells before 1st day of month
        for (i in 0 until firstDayOfWeek) {
            val emptyView = View(context).apply {
                layoutParams = GridLayout.LayoutParams().apply {
                    width = 0
                    height = cellSize
                    columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f)
                }
            }
            daysGrid.addView(emptyView)
        }

        // Days of current month
        val sdfDate = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())

        for (day in 1..daysInMonth) {
            cal.set(Calendar.DAY_OF_MONTH, day)
            val dayMs = cal.timeInMillis

            val isPast = minDateMs != null && dayMs < (minDateMs!! - 86400000L)
            val isSelected = cal.get(Calendar.YEAR) == selectedCalendar.get(Calendar.YEAR) &&
                    cal.get(Calendar.MONTH) == selectedCalendar.get(Calendar.MONTH) &&
                    cal.get(Calendar.DAY_OF_MONTH) == selectedCalendar.get(Calendar.DAY_OF_MONTH)

            val isToday = cal.get(Calendar.YEAR) == todayCalendar.get(Calendar.YEAR) &&
                    cal.get(Calendar.MONTH) == todayCalendar.get(Calendar.MONTH) &&
                    cal.get(Calendar.DAY_OF_MONTH) == todayCalendar.get(Calendar.DAY_OF_MONTH)

            val tv = TextView(context).apply {
                layoutParams = GridLayout.LayoutParams().apply {
                    width = 0
                    height = cellSize
                    columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f)
                }
                gravity = Gravity.CENTER
                text = day.toString()
                setTextAppearance(R.style.ReC_Typography_BodyMedium)

                when {
                    isSelected -> {
                        setTextColor(Color.WHITE)
                        background = GradientDrawable().apply {
                            shape = GradientDrawable.OVAL
                            setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
                        }
                    }
                    isToday -> {
                        setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
                        background = GradientDrawable().apply {
                            shape = GradientDrawable.OVAL
                            setStroke((2 * density).toInt(), ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
                        }
                    }
                    isPast -> {
                        setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_tertiary))
                        alpha = 0.4f
                    }
                    else -> {
                        setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_primary))
                    }
                }

                if (!isPast) {
                    setOnClickListener {
                        selectedCalendar.set(cal.get(Calendar.YEAR), cal.get(Calendar.MONTH), day)
                        renderCalendar()
                        val formattedDate = sdfDate.format(selectedCalendar.time)
                        onDateSelectedListener?.invoke(
                            selectedCalendar.get(Calendar.YEAR),
                            selectedCalendar.get(Calendar.MONTH),
                            day,
                            formattedDate
                        )
                    }
                }
            }

            daysGrid.addView(tv)
        }
    }
}
