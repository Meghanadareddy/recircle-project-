package com.recircle.app.ui.components

import android.content.Context
import android.graphics.drawable.GradientDrawable
import android.util.AttributeSet
import android.view.Gravity
import android.view.View
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCStatCard @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : LinearLayout(context, attrs, defStyleAttr) {

    private val iconView = ImageView(context)
    private val titleTextView = TextView(context)
    private val valueTextView = TextView(context)

    var title: String = ""
        set(value) {
            field = value
            titleTextView.text = value
        }

    var statValue: String = ""
        set(value) {
            field = value
            valueTextView.text = value
        }

    init {
        orientation = VERTICAL
        val padding = ReCDesignTokens.Spacing.getPx(context, R.dimen.space_lg)
        setPadding(padding, padding, padding, padding)

        val headerLayout = LinearLayout(context).apply {
            orientation = HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }

        val iconSize = ReCDesignTokens.Spacing.getPx(context, R.dimen.space_xl)
        iconView.apply {
            layoutParams = LayoutParams(iconSize, iconSize).apply {
                rightMargin = ReCDesignTokens.Spacing.getPx(context, R.dimen.space_sm)
            }
            visibility = View.GONE
        }

        titleTextView.apply {
            setTextAppearance(R.style.ReC_Typography_Caption)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_tertiary))
        }

        valueTextView.apply {
            setTextAppearance(R.style.ReC_Typography_H1)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
            setPadding(0, ReCDesignTokens.Spacing.getPx(context, R.dimen.space_xs), 0, 0)
        }

        headerLayout.addView(iconView)
        headerLayout.addView(titleTextView)

        addView(headerLayout)
        addView(valueTextView)

        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCStatCard)
            title = typedArray.getString(R.styleable.ReCStatCard_recTitle) ?: ""
            statValue = typedArray.getString(R.styleable.ReCStatCard_recValue) ?: ""
            val iconRes = typedArray.getResourceId(R.styleable.ReCStatCard_recIconStart, 0)
            if (iconRes != 0) {
                iconView.setImageResource(iconRes)
                iconView.setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
                iconView.visibility = View.VISIBLE
            }
            typedArray.recycle()
        }

        updateBackground()
    }

    private fun updateBackground() {
        val drawable = GradientDrawable().apply {
            cornerRadius = ReCDesignTokens.Radii.getPx(context, R.dimen.radius_lg)
            setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))
            setStroke(
                ReCDesignTokens.Spacing.getPx(context, R.dimen.space_xxs),
                ReCDesignTokens.Colors.getColor(context, R.color.rec_outline)
            )
        }
        background = drawable
    }
}
