package com.recircle.app.ui.components

import android.content.Context
import android.graphics.drawable.GradientDrawable
import android.util.AttributeSet
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.ProgressBar
import android.widget.TextView
import androidx.core.content.ContextCompat
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCButton @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : FrameLayout(context, attrs, defStyleAttr) {

    private val textView = TextView(context)
    private val iconStartView = ImageView(context)
    private val iconEndView = ImageView(context)
    private val progressBar = ProgressBar(context, null, android.R.attr.progressBarStyleSmall)

    var variant = 0 // 0: Filled, 1: Outline, 2: Glass
        set(value) {
            field = value
            updateAppearance()
        }

    var isGlass = false
        set(value) {
            field = value
            updateAppearance()
        }

    var isLoading = false
        set(value) {
            field = value
            progressBar.visibility = if (value) View.VISIBLE else View.GONE
            textView.visibility = if (value) View.INVISIBLE else View.VISIBLE
            iconStartView.visibility = if (value || iconStartRes == 0) View.GONE else View.VISIBLE
            iconEndView.visibility = if (value || iconEndRes == 0) View.GONE else View.VISIBLE
            isEnabled = !value
        }

    var text: String = ""
        set(value) {
            field = value
            textView.text = value
        }

    private var iconStartRes: Int = 0
    private var iconEndRes: Int = 0

    init {
        val density = context.resources.displayMetrics.density
        minimumHeight = (36 * density).toInt()

        val paddingHorizontal = (12 * density).toInt()
        val paddingVertical = (6 * density).toInt()
        setPadding(paddingHorizontal, paddingVertical, paddingHorizontal, paddingVertical)

        setupChildViews()
        parseAttributes(attrs)
        updateAppearance()
    }

    private fun setupChildViews() {
        val density = context.resources.displayMetrics.density
        val iconSize = ReCDesignTokens.Spacing.getPx(context, R.dimen.space_lg)

        val container = android.widget.LinearLayout(context).apply {
            orientation = android.widget.LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER
            isClickable = false
            isFocusable = false
            layoutParams = LayoutParams(LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT, Gravity.CENTER)
        }

        iconStartView.apply {
            layoutParams = android.widget.LinearLayout.LayoutParams(iconSize, iconSize).apply {
                rightMargin = (8 * density).toInt()
                gravity = Gravity.CENTER_VERTICAL
            }
            visibility = View.GONE
        }

        textView.apply {
            layoutParams = android.widget.LinearLayout.LayoutParams(
                android.widget.LinearLayout.LayoutParams.WRAP_CONTENT,
                android.widget.LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply {
                gravity = Gravity.CENTER_VERTICAL
            }
            setTextAppearance(R.style.ReC_Typography_Button)
            maxLines = 1
            ellipsize = android.text.TextUtils.TruncateAt.END
        }

        iconEndView.apply {
            layoutParams = android.widget.LinearLayout.LayoutParams(iconSize, iconSize).apply {
                leftMargin = (8 * density).toInt()
                gravity = Gravity.CENTER_VERTICAL
            }
            visibility = View.GONE
        }

        progressBar.apply {
            layoutParams = android.widget.LinearLayout.LayoutParams(iconSize, iconSize).apply {
                gravity = Gravity.CENTER_VERTICAL
            }
            visibility = View.GONE
            indeterminateDrawable?.setTint(ContextCompat.getColor(context, R.color.rec_primary))
        }

        container.addView(iconStartView)
        container.addView(textView)
        container.addView(iconEndView)
        container.addView(progressBar)

        addView(container, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT, Gravity.CENTER))
    }


    private fun parseAttributes(attrs: AttributeSet?) {
        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCButton)
            variant = typedArray.getInt(R.styleable.ReCButton_recVariant, 0)
            isGlass = typedArray.getBoolean(R.styleable.ReCButton_recGlass, false)
            text = typedArray.getString(R.styleable.ReCButton_recText) ?: ""
            isLoading = typedArray.getBoolean(R.styleable.ReCButton_recLoading, false)
            iconStartRes = typedArray.getResourceId(R.styleable.ReCButton_recIconStart, 0)
            iconEndRes = typedArray.getResourceId(R.styleable.ReCButton_recIconEnd, 0)

            if (iconStartRes != 0) {
                iconStartView.setImageResource(iconStartRes)
                iconStartView.visibility = View.VISIBLE
            }
            if (iconEndRes != 0) {
                iconEndView.setImageResource(iconEndRes)
                iconEndView.visibility = View.VISIBLE
            }

            typedArray.recycle()
        }
    }

    private fun updateAppearance() {
        val radius = ReCDesignTokens.Radii.getPx(context, R.dimen.radius_md)
        val drawable = GradientDrawable()
        drawable.cornerRadius = radius

        when {
            isGlass || variant == 2 -> {
                drawable.setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))
                drawable.setStroke(
                    ReCDesignTokens.Spacing.getPx(context, R.dimen.space_xxs),
                    ReCDesignTokens.Colors.getColor(context, R.color.rec_outline)
                )
                textView.setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_primary))
                iconStartView.setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_primary))
                iconEndView.setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_primary))
            }
            variant == 1 -> {
                drawable.setColor(ContextCompat.getColor(context, android.R.color.transparent))
                drawable.setStroke(
                    ReCDesignTokens.Spacing.getPx(context, R.dimen.space_xxs),
                    ReCDesignTokens.Colors.getColor(context, R.color.rec_primary)
                )
                textView.setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
                iconStartView.setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
                iconEndView.setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
            }
            else -> {
                drawable.setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
                textView.setTextColor(ContextCompat.getColor(context, android.R.color.white))
                iconStartView.setColorFilter(ContextCompat.getColor(context, android.R.color.white))
                iconEndView.setColorFilter(ContextCompat.getColor(context, android.R.color.white))
            }
        }
        background = drawable
    }

    override fun onTouchEvent(event: MotionEvent): Boolean {
        when (event.action) {
            MotionEvent.ACTION_DOWN -> {
                animate().scaleX(0.96f).scaleY(0.96f).setDuration(ReCDesignTokens.Motion.getDurationMs(context, R.integer.motion_fast)).start()
            }
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                animate().scaleX(1.0f).scaleY(1.0f).setDuration(ReCDesignTokens.Motion.getDurationMs(context, R.integer.motion_fast)).start()
            }
        }
        return super.onTouchEvent(event)
    }
}
