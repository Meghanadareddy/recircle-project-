package com.recircle.app.ui.components

import android.content.Context
import android.graphics.drawable.GradientDrawable
import android.util.AttributeSet
import android.view.Gravity
import android.view.View
import android.view.animation.DecelerateInterpolator
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCChip @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : FrameLayout(context, attrs, defStyleAttr) {

    private val container = LinearLayout(context)
    private val startIconView = ImageView(context)
    private val endIconView = ImageView(context)
    private val textView = TextView(context)
    private val badgeTextView = TextView(context)
    private val progressBar = ProgressBar(context)

    var text: String? = null
        set(value) {
            field = value
            textView.text = value
            invalidate()
        }

    var isSelectedState: Boolean = false
        set(value) {
            field = value
            updateVisualState()
        }

    var isCheckedState: Boolean = false
        set(value) {
            field = value
            updateVisualState()
        }

    var variant: Variant = Variant.FILLED
        set(value) {
            field = value
            updateVisualState()
        }

    var isLoading: Boolean = false
        set(value) {
            field = value
            progressBar.visibility = if (value) View.VISIBLE else View.GONE
            startIconView.visibility = if (value) View.GONE else if (startIconRes != 0) View.VISIBLE else View.GONE
        }

    var startIconRes: Int = 0
        set(value) {
            field = value
            if (value != 0) {
                startIconView.setImageResource(value)
                startIconView.visibility = View.VISIBLE
            } else {
                startIconView.visibility = View.GONE
            }
        }

    var endIconRes: Int = 0
        set(value) {
            field = value
            if (value != 0) {
                endIconView.setImageResource(value)
                endIconView.visibility = View.VISIBLE
            } else {
                endIconView.visibility = View.GONE
            }
        }

    var badgeText: String? = null
        set(value) {
            field = value
            if (!value.isNullOrEmpty()) {
                badgeTextView.text = value
                badgeTextView.visibility = View.VISIBLE
            } else {
                badgeTextView.visibility = View.GONE
            }
        }

    enum class Variant {
        FILLED, OUTLINE, GLASS, ELEVATED, TONAL, FILTER, CHOICE, SUGGESTION, CATEGORY
    }

    init {
        val density = context.resources.displayMetrics.density
        minimumHeight = (40 * density).toInt()

        container.apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER
            setPadding((16 * density).toInt(), (8 * density).toInt(), (16 * density).toInt(), (8 * density).toInt())
            layoutParams = LayoutParams(LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT, Gravity.CENTER)
        }

        val iconSize = (18 * density).toInt()
        val iconMargin = (6 * density).toInt()

        startIconView.apply {
            layoutParams = LinearLayout.LayoutParams(iconSize, iconSize).apply {
                rightMargin = iconMargin
            }
            visibility = View.GONE
        }

        endIconView.apply {
            layoutParams = LinearLayout.LayoutParams(iconSize, iconSize).apply {
                leftMargin = iconMargin
            }
            visibility = View.GONE
        }

        progressBar.apply {
            layoutParams = LinearLayout.LayoutParams(iconSize, iconSize).apply {
                rightMargin = iconMargin
            }
            visibility = View.GONE
            indeterminateDrawable?.setTint(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
        }

        textView.apply {
            setTextAppearance(R.style.ReC_Typography_BodySmall)
        }

        badgeTextView.apply {
            setTextAppearance(R.style.ReC_Typography_Caption)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
            setBackgroundResource(R.drawable.rec_gradient_primary)
            setPadding((6 * density).toInt(), (2 * density).toInt(), (6 * density).toInt(), (2 * density).toInt())
            visibility = View.GONE
            layoutParams = LinearLayout.LayoutParams(LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT).apply {
                leftMargin = (6 * density).toInt()
            }
        }

        container.isClickable = false
        container.isFocusable = false
        container.addView(progressBar)
        container.addView(startIconView)
        container.addView(textView)
        container.addView(badgeTextView)
        container.addView(endIconView)

        addView(container)
        parseAttributes(attrs)
        updateVisualState()
    }

    override fun setSelected(selected: Boolean) {
        super.setSelected(selected)
        isSelectedState = selected
    }

    override fun setOnClickListener(l: OnClickListener?) {
        super.setOnClickListener(l)
        container.setOnClickListener(l)
    }

    private fun parseAttributes(attrs: AttributeSet?) {
        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCChip)
            text = typedArray.getString(R.styleable.ReCChip_recText)
            isSelectedState = typedArray.getBoolean(R.styleable.ReCChip_recSelected, false)
            isCheckedState = typedArray.getBoolean(R.styleable.ReCChip_recChecked, false)
            badgeText = typedArray.getString(R.styleable.ReCChip_recBadge)
            typedArray.recycle()
        }
    }

    private fun updateVisualState() {
        val density = context.resources.displayMetrics.density
        val drawable = GradientDrawable().apply {
            cornerRadius = 20 * density
            if (isSelectedState || isCheckedState) {
                setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
                textView.setTextColor(ReCDesignTokens.Colors.getColor(context, android.R.color.white))
            } else {
                setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))
                setStroke((1 * density).toInt(), ReCDesignTokens.Colors.getColor(context, R.color.rec_outline))
                textView.setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_primary))
            }
        }
        container.background = drawable
    }

    fun animateSelection(selected: Boolean) {
        isSelectedState = selected
        animate()
            .scaleX(if (selected) 1.05f else 1.0f)
            .scaleY(if (selected) 1.05f else 1.0f)
            .setDuration(200)
            .setInterpolator(DecelerateInterpolator())
            .start()
    }
}
