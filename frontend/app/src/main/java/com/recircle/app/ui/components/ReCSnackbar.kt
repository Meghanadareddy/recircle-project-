package com.recircle.app.ui.components

import android.animation.Animator
import android.animation.AnimatorListenerAdapter
import android.content.Context
import android.graphics.drawable.GradientDrawable
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.animation.OvershootInterpolator
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCSnackbar private constructor(
    private val parentView: ViewGroup,
    private var messageText: String,
    private var variant: Variant
) {
    enum class Variant {
        SUCCESS, WARNING, INFORMATION, ERROR
    }

    private val context: Context = parentView.context
    private val snackbarView = LinearLayout(context)
    private var durationMs: Long = 3000L
    private var onDismissListener: (() -> Unit)? = null
    private var actionButton: ReCButton? = null

    fun setMessage(message: String): ReCSnackbar {
        this.messageText = message
        return this
    }

    fun setVariant(variant: Variant): ReCSnackbar {
        this.variant = variant
        return this
    }

    fun setDuration(ms: Long): ReCSnackbar {
        this.durationMs = ms
        return this
    }

    fun setAction(text: String, onClick: () -> Unit): ReCSnackbar {
        actionButton = ReCButton(context).apply {
            this.text = text
            this.variant = 1
            setOnClickListener {
                onClick()
                dismiss()
            }
        }
        return this
    }

    fun setOnDismissListener(listener: () -> Unit): ReCSnackbar {
        this.onDismissListener = listener
        return this
    }

    fun show() {
        setupView()
        parentView.addView(snackbarView)

        val density = context.resources.displayMetrics.density
        snackbarView.translationY = 150 * density
        snackbarView.alpha = 0f
        snackbarView.scaleX = 0.96f
        snackbarView.scaleY = 0.96f

        snackbarView.animate()
            .translationY(0f)
            .alpha(1.0f)
            .scaleX(1.0f)
            .scaleY(1.0f)
            .setDuration(250)
            .setInterpolator(OvershootInterpolator(1.1f))
            .start()

        if (durationMs > 0) {
            snackbarView.postDelayed({
                dismiss()
            }, durationMs)
        }
    }

    fun dismiss() {
        val density = context.resources.displayMetrics.density
        snackbarView.animate()
            .translationY(150 * density)
            .alpha(0f)
            .setDuration(200)
            .setListener(object : AnimatorListenerAdapter() {
                override fun onAnimationEnd(animation: Animator) {
                    parentView.removeView(snackbarView)
                    onDismissListener?.invoke()
                }
            })
            .start()
    }

    private fun setupView() {
        val density = context.resources.displayMetrics.density
        val margin = (16 * density).toInt()
        val paddingH = (18 * density).toInt()
        val paddingV = (16 * density).toInt()

        snackbarView.apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            minimumHeight = (56 * density).toInt()
            setPadding(paddingH, paddingV, paddingH, paddingV)

            layoutParams = FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
            ).apply {
                gravity = Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL
                setMargins(margin, margin, margin, margin)
            }
        }

        val iconSize = (24 * density).toInt()
        val iconView = ImageView(context).apply {
            layoutParams = LinearLayout.LayoutParams(iconSize, iconSize).apply {
                rightMargin = (12 * density).toInt()
            }
        }

        val (iconRes, accentColorRes) = when (variant) {
            Variant.SUCCESS -> Pair(R.drawable.ic_success, R.color.rec_success)
            Variant.WARNING -> Pair(R.drawable.ic_warning, R.color.rec_warning)
            Variant.INFORMATION -> Pair(R.drawable.ic_info, R.color.rec_primary)
            Variant.ERROR -> Pair(R.drawable.ic_error, R.color.rec_error)
        }

        val accentColor = ReCDesignTokens.Colors.getColor(context, accentColorRes)

        iconView.setImageResource(iconRes)
        iconView.setColorFilter(accentColor)

        val messageTextView = TextView(context).apply {
            layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1.0f)
            text = messageText
            setTextAppearance(R.style.ReC_Typography_BodyMedium)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_primary))
        }

        snackbarView.addView(iconView)
        snackbarView.addView(messageTextView)

        actionButton?.let {
            it.layoutParams = LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
            ).apply {
                leftMargin = (12 * density).toInt()
            }
            snackbarView.addView(it)
        }

        val drawable = GradientDrawable().apply {
            cornerRadius = (16 * density)
            setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))
            setStroke((1 * density).toInt(), accentColor)
        }
        snackbarView.background = drawable
        snackbarView.elevation = (8 * density)
    }

    companion object {
        fun make(
            parent: ViewGroup,
            message: String,
            variant: Variant = Variant.INFORMATION
        ): ReCSnackbar {
            return ReCSnackbar(parent, message, variant)
        }
    }
}
