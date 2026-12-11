package com.recircle.app.ui.components

import android.app.Dialog
import android.content.Context
import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.graphics.drawable.GradientDrawable
import android.view.Gravity
import android.view.ViewGroup
import android.view.Window
import android.widget.LinearLayout
import android.widget.TextView
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

open class ReCDialog(context: Context) : Dialog(context) {

    private val container = LinearLayout(context)
    private val titleTextView = TextView(context)
    private val messageTextView = TextView(context)
    private val customContentContainer = LinearLayout(context)
    private val buttonContainer = LinearLayout(context)

    init {
        requestWindowFeature(Window.FEATURE_NO_TITLE)
        window?.setBackgroundDrawable(ColorDrawable(Color.TRANSPARENT))

        val padding = ReCDesignTokens.Spacing.getPx(context, R.dimen.space_xl)

        container.apply {
            orientation = LinearLayout.VERTICAL
            setPadding(padding, padding, padding, padding)
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
            )
        }

        titleTextView.apply {
            setTextAppearance(R.style.ReC_Typography_H2)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_primary))
        }

        messageTextView.apply {
            setTextAppearance(R.style.ReC_Typography_BodyLarge)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_secondary))
            setPadding(0, ReCDesignTokens.Spacing.getPx(context, R.dimen.space_sm), 0, ReCDesignTokens.Spacing.getPx(context, R.dimen.space_md))
        }

        customContentContainer.apply {
            orientation = LinearLayout.VERTICAL
            layoutParams = LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
            ).apply {
                bottomMargin = ReCDesignTokens.Spacing.getPx(context, R.dimen.space_md)
            }
        }

        buttonContainer.apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.END
        }

        container.addView(titleTextView)
        container.addView(messageTextView)
        container.addView(customContentContainer)
        container.addView(buttonContainer)

        setContentView(container)
        updateBackground()
    }

    fun setCustomView(view: android.view.View): ReCDialog {
        customContentContainer.removeAllViews()
        customContentContainer.addView(view)
        return this
    }

    fun setView(view: android.view.View): ReCDialog = setCustomView(view)

    fun setTitleText(title: String): ReCDialog {
        titleTextView.text = title
        return this
    }

    fun setTitle(title: String): ReCDialog = setTitleText(title)

    fun setMessageText(message: String): ReCDialog {
        messageTextView.text = message
        return this
    }

    fun setMessage(message: String): ReCDialog = setMessageText(message)

    fun setPositiveButton(text: String, onClick: () -> Unit): ReCDialog {
        val button = ReCButton(context).apply {
            this.text = text
            this.variant = 0
            setOnClickListener {
                onClick()
                dismiss()
            }
        }
        buttonContainer.addView(button)
        return this
    }

    fun setNegativeButton(text: String, onClick: (() -> Unit)? = null): ReCDialog {
        val button = ReCButton(context).apply {
            this.text = text
            this.variant = 1
            layoutParams = LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
            ).apply {
                rightMargin = ReCDesignTokens.Spacing.getPx(context, R.dimen.space_sm)
            }
            setOnClickListener {
                onClick?.invoke()
                dismiss()
            }
        }
        buttonContainer.addView(button, 0)
        return this
    }

    override fun onStart() {
        super.onStart()
        window?.let { win ->
            val displayMetrics = context.resources.displayMetrics
            val widthPx = (displayMetrics.widthPixels * customWidthPercent).toInt()
            win.setLayout(widthPx, ViewGroup.LayoutParams.WRAP_CONTENT)
            win.setGravity(Gravity.CENTER)
        }
    }

    private var customWidthPercent: Float = 0.92f

    fun setWidthPercentage(percent: Float): ReCDialog {
        this.customWidthPercent = percent.coerceIn(0.5f, 1.0f)
        return this
    }

    private fun updateBackground() {
        val drawable = GradientDrawable().apply {
            cornerRadius = ReCDesignTokens.Radii.getPx(context, R.dimen.radius_xl)
            setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))
            setStroke(
                ReCDesignTokens.Spacing.getPx(context, R.dimen.space_xxs),
                ReCDesignTokens.Colors.getColor(context, R.color.rec_outline)
            )
        }
        container.background = drawable
    }
}
