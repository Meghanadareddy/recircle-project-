package com.recircle.app.ui.components

import android.content.Context
import android.graphics.drawable.GradientDrawable
import android.util.AttributeSet
import android.view.Gravity
import android.view.MotionEvent
import android.widget.FrameLayout
import android.widget.ImageView
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCFloatingButton @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : FrameLayout(context, attrs, defStyleAttr) {

    private val iconView = ImageView(context)

    init {
        isClickable = true
        isFocusable = true

        val buttonSize = ReCDesignTokens.Spacing.getPx(context, R.dimen.space_display)
        layoutParams = LayoutParams(buttonSize, buttonSize)

        val iconSize = ReCDesignTokens.Spacing.getPx(context, R.dimen.space_lg)
        iconView.layoutParams = LayoutParams(iconSize, iconSize, Gravity.CENTER)
        iconView.setColorFilter(ReCDesignTokens.Colors.getColor(context, android.R.color.white))
        iconView.setImageResource(R.drawable.ic_add)

        addView(iconView)

        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCButton)
            val iconRes = typedArray.getResourceId(R.styleable.ReCButton_recIconStart, R.drawable.ic_add)
            iconView.setImageResource(iconRes)
            typedArray.recycle()
        }

        updateAppearance()
    }

    private fun updateAppearance() {
        val drawable = GradientDrawable().apply {
            shape = GradientDrawable.OVAL
            setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
            setStroke(
                ReCDesignTokens.Spacing.getPx(context, R.dimen.space_xxs) * 2,
                ReCDesignTokens.Colors.getColor(context, R.color.rec_accent)
            )
        }
        background = drawable
        elevation = ReCDesignTokens.Spacing.getPx(context, R.dimen.space_sm).toFloat()
    }

    override fun onTouchEvent(event: MotionEvent): Boolean {
        when (event.action) {
            MotionEvent.ACTION_DOWN -> {
                animate().scaleX(0.9f).scaleY(0.9f).setDuration(ReCDesignTokens.Motion.getDurationMs(context, R.integer.motion_fast)).start()
            }
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                animate().scaleX(1.0f).scaleY(1.0f).setDuration(ReCDesignTokens.Motion.getDurationMs(context, R.integer.motion_fast)).start()
            }
        }
        return super.onTouchEvent(event)
    }
}
