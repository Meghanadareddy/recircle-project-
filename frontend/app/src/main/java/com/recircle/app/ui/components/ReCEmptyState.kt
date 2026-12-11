package com.recircle.app.ui.components

import android.content.Context
import android.util.AttributeSet
import android.view.Gravity
import android.view.View
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import com.airbnb.lottie.LottieAnimationView
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCEmptyState @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : LinearLayout(context, attrs, defStyleAttr) {

    private val lottieView = LottieAnimationView(context)
    private val iconView = ImageView(context)
    private val titleTextView = TextView(context)
    private val bodyTextView = TextView(context)
    val actionButton = ReCButton(context)

    var title: String = ""
        set(value) {
            field = value
            titleTextView.text = value
            titleTextView.visibility = if (value.isEmpty()) View.GONE else View.VISIBLE
        }

    var bodyText: String = ""
        set(value) {
            field = value
            bodyTextView.text = value
            bodyTextView.visibility = if (value.isEmpty()) View.GONE else View.VISIBLE
        }

    init {
        orientation = VERTICAL
        gravity = Gravity.CENTER
        val density = context.resources.displayMetrics.density

        layoutParams = LayoutParams(
            (320 * density).toInt(),
            LayoutParams.WRAP_CONTENT
        ).apply {
            gravity = Gravity.CENTER
        }

        val padding = (24 * density).toInt()
        setPadding(padding, padding, padding, padding)

        val lottieSize = (120 * density).toInt()
        lottieView.apply {
            layoutParams = LayoutParams(lottieSize, lottieSize).apply {
                bottomMargin = (16 * density).toInt()
            }
            visibility = View.GONE
            repeatCount = com.airbnb.lottie.LottieDrawable.INFINITE
        }

        val iconSize = (64 * density).toInt()
        iconView.apply {
            layoutParams = LayoutParams(iconSize, iconSize).apply {
                bottomMargin = (16 * density).toInt()
            }
            setImageResource(R.drawable.ic_empty_waste)
            setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_tertiary))
        }

        titleTextView.apply {
            gravity = Gravity.CENTER
            setTextAppearance(R.style.ReC_Typography_H2)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_primary))
        }

        bodyTextView.apply {
            gravity = Gravity.CENTER
            setTextAppearance(R.style.ReC_Typography_BodyMedium)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_secondary))
            setPadding(0, (4 * density).toInt(), 0, (16 * density).toInt())
        }

        actionButton.apply {
            visibility = View.GONE
        }

        addView(lottieView)
        addView(iconView)
        addView(titleTextView)
        addView(bodyTextView)
        addView(actionButton)

        parseAttributes(attrs)
    }

    private fun parseAttributes(attrs: AttributeSet?) {
        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCEmptyState)
            title = typedArray.getString(R.styleable.ReCEmptyState_recEmptyTitle) ?: ""
            bodyText = typedArray.getString(R.styleable.ReCEmptyState_recEmptyBody) ?: ""

            val lottieRes = typedArray.getResourceId(R.styleable.ReCEmptyState_recEmptyLottie, 0)
            if (lottieRes != 0) {
                setAnimation(lottieRes)
            } else {
                val iconRes = typedArray.getResourceId(R.styleable.ReCEmptyState_recEmptyIcon, R.drawable.ic_empty_waste)
                setIcon(iconRes)
            }

            val actionText = typedArray.getString(R.styleable.ReCEmptyState_recActionText)
            val showBtn = typedArray.getBoolean(R.styleable.ReCEmptyState_recShowButton, false)
            if (!actionText.isNullOrEmpty() || showBtn) {
                setAction(actionText ?: "Retry") {}
            }

            typedArray.recycle()
        }
    }

    fun setAnimation(rawRes: Int) {
        lottieView.setAnimation(rawRes)
        lottieView.visibility = View.VISIBLE
        iconView.visibility = View.GONE
        lottieView.playAnimation()
    }

    fun setIcon(iconRes: Int) {
        lottieView.visibility = View.GONE
        iconView.setImageResource(iconRes)
        iconView.visibility = View.VISIBLE
    }

    fun setAction(buttonText: String, onAction: () -> Unit) {
        actionButton.text = buttonText
        actionButton.visibility = View.VISIBLE
        actionButton.setOnClickListener { onAction() }
    }

    fun showEmpty() {
        visibility = View.VISIBLE
    }

    fun hide() {
        visibility = View.GONE
    }
}
