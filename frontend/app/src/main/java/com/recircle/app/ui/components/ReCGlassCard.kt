package com.recircle.app.ui.components

import android.content.Context
import android.graphics.drawable.GradientDrawable
import android.util.AttributeSet
import android.widget.FrameLayout
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCGlassCard @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : FrameLayout(context, attrs, defStyleAttr) {

    var isGlow: Boolean = false
        set(value) {
            field = value
            updateCardAppearance()
        }

    init {
        val padding = ReCDesignTokens.Spacing.getPx(context, R.dimen.space_lg)
        setPadding(padding, padding, padding, padding)

        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCGlassCard)
            isGlow = typedArray.getBoolean(R.styleable.ReCGlassCard_recGlow, false)
            typedArray.recycle()
        }

        updateCardAppearance()
    }

    private fun updateCardAppearance() {
        val drawable = GradientDrawable().apply {
            cornerRadius = ReCDesignTokens.Radii.getPx(context, R.dimen.radius_lg)
            setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))

            val strokeColor = if (isGlow) {
                ReCDesignTokens.Colors.getColor(context, R.color.rec_primary)
            } else {
                ReCDesignTokens.Colors.getColor(context, R.color.rec_outline)
            }

            val strokeWidth = if (isGlow) {
                ReCDesignTokens.Spacing.getPx(context, R.dimen.space_xxs) * 2
            } else {
                ReCDesignTokens.Spacing.getPx(context, R.dimen.space_xxs)
            }

            setStroke(strokeWidth, strokeColor)
        }
        background = drawable
    }
}
