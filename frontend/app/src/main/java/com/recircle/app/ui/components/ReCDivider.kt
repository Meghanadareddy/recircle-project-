package com.recircle.app.ui.components

import android.content.Context
import android.util.AttributeSet
import android.view.Gravity
import android.view.View
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCDivider @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : FrameLayout(context, attrs, defStyleAttr) {

    private val container = LinearLayout(context)
    private val leftLine = View(context)
    private val labelTextView = TextView(context)
    private val rightLine = View(context)

    var label: String? = null
        set(value) {
            field = value
            if (!value.isNullOrEmpty()) {
                labelTextView.text = value
                labelTextView.visibility = View.VISIBLE
            } else {
                labelTextView.visibility = View.GONE
            }
        }

    init {
        val density = context.resources.displayMetrics.density
        val marginV = (16 * density).toInt()
        setPadding(0, marginV, 0, marginV)

        container.apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT)
        }

        val lineColor = ReCDesignTokens.Colors.getColor(context, R.color.rec_outline)

        leftLine.apply {
            layoutParams = LinearLayout.LayoutParams(0, (1 * density).toInt(), 1.0f)
            setBackgroundColor(lineColor)
        }

        rightLine.apply {
            layoutParams = LinearLayout.LayoutParams(0, (1 * density).toInt(), 1.0f)
            setBackgroundColor(lineColor)
        }

        labelTextView.apply {
            setTextAppearance(R.style.ReC_Typography_Caption)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_tertiary))
            setPadding((8 * density).toInt(), 0, (8 * density).toInt(), 0)
            visibility = View.GONE
        }

        container.addView(leftLine)
        container.addView(labelTextView)
        container.addView(rightLine)

        addView(container)

        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCDivider)
            label = typedArray.getString(R.styleable.ReCDivider_recDividerLabel)
            typedArray.recycle()
        }
    }

    fun setDividerLabel(text: String): ReCDivider {
        label = text
        return this
    }

    fun clearLabel(): ReCDivider {
        label = null
        return this
    }

    fun show() {
        visibility = View.VISIBLE
    }

    fun hide() {
        visibility = View.GONE
    }
}
