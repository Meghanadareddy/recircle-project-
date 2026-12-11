package com.recircle.app.ui.components

import android.content.Context
import android.graphics.drawable.GradientDrawable
import android.util.AttributeSet
import android.view.MotionEvent
import android.view.View
import android.view.animation.OvershootInterpolator
import android.widget.FrameLayout
import androidx.core.content.ContextCompat
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCCard @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : FrameLayout(context, attrs, defStyleAttr) {

    var variant: Int = 2 // 0: Filled, 1: Outlined, 2: Glass, 3: Elevated, 4: Gradient, 5: Tonal
        set(value) {
            field = value
            updateCardAppearance()
        }

    var cornerRadius: Float = 20 * context.resources.displayMetrics.density
        set(value) {
            field = value
            updateCardAppearance()
        }

    var isGlow: Boolean = false
        set(value) {
            field = value
            updateCardAppearance()
        }

    var isCardClickable: Boolean = true
        set(value) {
            field = value
            isClickable = value
            isFocusable = value
        }

    var strokeWidthPx: Int = (1 * context.resources.displayMetrics.density).toInt()
        set(value) {
            field = value
            updateCardAppearance()
        }

    var strokeColorInt: Int = ReCDesignTokens.Colors.getColor(context, R.color.rec_outline)
        set(value) {
            field = value
            updateCardAppearance()
        }

    private var isExpanded: Boolean = true

    init {
        isCardClickable = true
        val defaultPadding = (16 * context.resources.displayMetrics.density).toInt()
        setPadding(defaultPadding, defaultPadding, defaultPadding, defaultPadding)

        parseAttributes(attrs)
        updateCardAppearance()
    }

    private fun parseAttributes(attrs: AttributeSet?) {
        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCCard)
            variant = typedArray.getInt(R.styleable.ReCCard_recVariant, 2)
            cornerRadius = typedArray.getDimension(R.styleable.ReCCard_recCardCorner, 20 * context.resources.displayMetrics.density)
            isGlow = typedArray.getBoolean(R.styleable.ReCCard_recCardGlow, false)
            isCardClickable = typedArray.getBoolean(R.styleable.ReCCard_recClickable, true)
            strokeWidthPx = typedArray.getDimensionPixelSize(R.styleable.ReCCard_recStrokeWidth, (1 * context.resources.displayMetrics.density).toInt())
            strokeColorInt = typedArray.getColor(R.styleable.ReCCard_recStrokeColor, ReCDesignTokens.Colors.getColor(context, R.color.rec_outline))

            val padding = typedArray.getDimensionPixelSize(R.styleable.ReCCard_recPadding, -1)
            if (padding != -1) {
                setPadding(padding, padding, padding, padding)
            }

            val elevation = typedArray.getDimension(R.styleable.ReCCard_recCardElevation, 0f)
            if (elevation > 0) {
                this.elevation = elevation
            }

            typedArray.recycle()
        }
    }

    private fun updateCardAppearance() {
        val drawable = GradientDrawable().apply {
            cornerRadius = this@ReCCard.cornerRadius

            when (variant) {
                0 -> { // Filled
                    setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface_variant))
                    setStroke(0, 0)
                }
                1 -> { // Outlined
                    setColor(ContextCompat.getColor(context, android.R.color.transparent))
                    setStroke(strokeWidthPx * 2, ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
                }
                2 -> { // Glass
                    setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))
                    val currentStroke = if (isGlow) {
                        ReCDesignTokens.Colors.getColor(context, R.color.rec_primary)
                    } else {
                        strokeColorInt
                    }
                    setStroke(if (isGlow) strokeWidthPx * 2 else strokeWidthPx, currentStroke)
                }
                3 -> { // Elevated
                    setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))
                    setStroke(strokeWidthPx, ReCDesignTokens.Colors.getColor(context, R.color.rec_outline))
                    elevation = (8 * context.resources.displayMetrics.density)
                }
                4 -> { // Gradient
                    orientation = GradientDrawable.Orientation.TL_BR
                    colors = intArrayOf(
                        ReCDesignTokens.Colors.getColor(context, R.color.rec_primary),
                        ReCDesignTokens.Colors.getColor(context, R.color.rec_accent)
                    )
                }
                5 -> { // Tonal
                    setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary_container))
                    setStroke(strokeWidthPx, ReCDesignTokens.Colors.getColor(context, R.color.rec_outline))
                }
            }
        }
        background = drawable
    }

    override fun onTouchEvent(event: MotionEvent): Boolean {
        if (!isCardClickable) return super.onTouchEvent(event)

        when (event.action) {
            MotionEvent.ACTION_DOWN -> {
                animate()
                    .scaleX(0.98f)
                    .scaleY(0.98f)
                    .setDuration(120)
                    .start()
            }
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                animate()
                    .scaleX(1.0f)
                    .scaleY(1.0f)
                    .setDuration(220)
                    .setInterpolator(OvershootInterpolator(1.2f))
                    .start()
            }
        }
        return super.onTouchEvent(event)
    }

    fun toggleExpand() {
        isExpanded = !isExpanded
        for (i in 1 until childCount) {
            getChildAt(i).visibility = if (isExpanded) View.VISIBLE else View.GONE
        }
    }
}
