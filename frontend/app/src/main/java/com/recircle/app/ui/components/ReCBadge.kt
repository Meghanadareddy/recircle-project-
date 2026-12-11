package com.recircle.app.ui.components

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.util.AttributeSet
import android.view.Gravity
import android.view.View
import android.widget.FrameLayout
import android.widget.TextView
import androidx.core.content.ContextCompat
import androidx.core.graphics.ColorUtils
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCBadge @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : FrameLayout(context, attrs, defStyleAttr) {

    enum class Status(val value: Int) {
        PENDING(0),
        ACCEPTED(1),
        SCHEDULED(2),
        IN_TRANSIT(3),
        COMPLETED(4),
        REJECTED(5),
        CANCELLED(6),
        DRAFT(7),
        PROCESSING(8)
    }

    private val textView = TextView(context)

    var status: Status = Status.PENDING
        set(value) {
            field = value
            text = value.name.replace("_", " ").lowercase().replaceFirstChar { it.uppercase() }
            updateStatusAppearance()
        }

    var text: String = ""
        set(value) {
            field = value
            textView.text = value
        }

    var isBadgeVisible: Boolean = true
        set(value) {
            field = value
            animateVisibility(value)
        }

    init {
        val density = context.resources.displayMetrics.density
        minimumHeight = (28 * density).toInt()

        val paddingH = (12 * density).toInt()
        val paddingV = (6 * density).toInt()
        setPadding(paddingH, paddingV, paddingH, paddingV)

        textView.apply {
            setTextAppearance(R.style.ReC_Typography_Caption)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_primary))
            gravity = Gravity.CENTER
            layoutParams = LayoutParams(LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT, Gravity.CENTER)
        }

        addView(textView)
        parseAttributes(attrs)
        updateStatusAppearance()
    }

    private fun parseAttributes(attrs: AttributeSet?) {
        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCBadge)
            val xmlText = typedArray.getString(R.styleable.ReCBadge_recText)
            if (typedArray.hasValue(R.styleable.ReCBadge_recStatus)) {
                val statusOrdinal = typedArray.getInt(R.styleable.ReCBadge_recStatus, 0)
                status = Status.values().getOrElse(statusOrdinal) { Status.PENDING }
            }
            if (!xmlText.isNullOrEmpty()) {
                text = xmlText
            }

            val count = typedArray.getInt(R.styleable.ReCBadge_recBadgeCount, -1)
            if (count != -1) {
                text = count.toString()
            }

            isBadgeVisible = typedArray.getBoolean(R.styleable.ReCBadge_recVisible, true)
            typedArray.recycle()
        }
    }

    private fun updateStatusAppearance() {
        val baseColor = when (status) {
            Status.PENDING -> ReCDesignTokens.Colors.getColor(context, R.color.rec_warning)
            Status.ACCEPTED -> ReCDesignTokens.Colors.getColor(context, R.color.rec_info)
            Status.SCHEDULED, Status.IN_TRANSIT -> ReCDesignTokens.Colors.getColor(context, R.color.rec_primary)
            Status.COMPLETED -> ReCDesignTokens.Colors.getColor(context, R.color.rec_success)
            Status.REJECTED -> ReCDesignTokens.Colors.getColor(context, R.color.rec_error)
            Status.CANCELLED -> ReCDesignTokens.Colors.getColor(context, R.color.rec_secondary)
            Status.DRAFT -> ReCDesignTokens.Colors.getColor(context, R.color.rec_text_secondary)
            Status.PROCESSING -> ReCDesignTokens.Colors.getColor(context, R.color.rec_accent)
        }

        val bgColor = ColorUtils.setAlphaComponent(baseColor, 38) // ~15% opacity

        if (text.isEmpty()) {
            text = status.name.replace("_", " ").lowercase().capitalize()
        }

        textView.setTextColor(baseColor)

        val density = context.resources.displayMetrics.density
        val drawable = GradientDrawable().apply {
            cornerRadius = (20 * density)
            setColor(bgColor)
            setStroke(
                (1 * density).toInt(),
                ColorUtils.setAlphaComponent(baseColor, 76) // ~30% opacity border
            )
        }
        background = drawable
    }

    private fun animateVisibility(visible: Boolean) {
        val targetAlpha = if (visible) 1.0f else 0.0f
        val targetScale = if (visible) 1.0f else 0.8f

        if (visible) visibility = View.VISIBLE

        animate()
            .alpha(targetAlpha)
            .scaleX(targetScale)
            .scaleY(targetScale)
            .setDuration(180)
            .withEndAction {
                if (!visible) visibility = View.GONE
            }
            .start()
    }

    fun setCustomColors(backgroundColor: Int, textColor: Int) {
        textView.setTextColor(textColor)
        val density = context.resources.displayMetrics.density
        val drawable = GradientDrawable().apply {
            cornerRadius = (20 * density)
            setColor(backgroundColor)
        }
        background = drawable
    }
}
