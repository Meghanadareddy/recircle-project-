package com.recircle.app.ui.components

import android.animation.ObjectAnimator
import android.content.Context
import android.graphics.drawable.GradientDrawable
import android.util.AttributeSet
import android.view.Gravity
import android.view.View
import android.view.animation.OvershootInterpolator
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCToolbar @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : FrameLayout(context, attrs, defStyleAttr) {

    private val navContainer = FrameLayout(context)
    private val navIconView = ImageView(context)

    private val titleContainer = LinearLayout(context)
    private val titleTextView = TextView(context)
    private val subtitleTextView = TextView(context)

    private val actionContainer = LinearLayout(context)

    var onNavigationClickListener: (() -> Unit)? = null

    init {
        val density = context.resources.displayMetrics.density
        minimumHeight = (72 * density).toInt()

        val paddingH = (16 * density).toInt()
        val containerSize = (40 * density).toInt()
        val iconSize = (22 * density).toInt()

        // Handle WindowInsets for edge-to-edge status bar cutouts
        ViewCompat.setOnApplyWindowInsetsListener(this) { _, insets ->
            val statusBarHeight = insets.getInsets(WindowInsetsCompat.Type.statusBars()).top
            setPadding(paddingH, statusBarHeight + (8 * density).toInt(), paddingH, (8 * density).toInt())
            insets
        }

        // Navigation Glass Container (40dp x 40dp)
        navContainer.apply {
            layoutParams = LayoutParams(containerSize, containerSize, Gravity.START or Gravity.CENTER_VERTICAL)
            background = createGlassContainerDrawable()
            isClickable = true
            isFocusable = true
            setOnClickListener {
                animatePress(this)
                onNavigationClickListener?.invoke()
            }
        }

        navIconView.apply {
            layoutParams = LayoutParams(iconSize, iconSize, Gravity.CENTER)
            setImageResource(R.drawable.ic_back)
            setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_primary))
        }

        navContainer.addView(navIconView)

        // Left-Aligned Title & Subtitle Container
        titleContainer.apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_VERTICAL
            layoutParams = LayoutParams(LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT, Gravity.START or Gravity.CENTER_VERTICAL).apply {
                leftMargin = (56 * density).toInt()
            }
        }

        titleTextView.apply {
            setTextAppearance(R.style.ReC_Typography_H2)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_primary))
        }

        subtitleTextView.apply {
            setTextAppearance(R.style.ReC_Typography_BodySmall)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_secondary))
            visibility = View.GONE
        }

        titleContainer.addView(titleTextView)
        titleContainer.addView(subtitleTextView)

        // Action Container Row
        actionContainer.apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            layoutParams = LayoutParams(LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT, Gravity.END or Gravity.CENTER_VERTICAL)
        }

        addView(navContainer)
        addView(titleContainer)
        addView(actionContainer)

        parseAttributes(attrs)
        updateGlassAppearance(0f)
    }

    private fun parseAttributes(attrs: AttributeSet?) {
        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCToolbar)
            titleTextView.text = typedArray.getString(R.styleable.ReCToolbar_recTitle) ?: ""
            val subtitle = typedArray.getString(R.styleable.ReCToolbar_recSubtitle)
            if (!subtitle.isNullOrEmpty()) {
                subtitleTextView.text = subtitle
                subtitleTextView.visibility = View.VISIBLE
            }

            val showLogo = typedArray.getBoolean(R.styleable.ReCToolbar_recShowLogo, false)
            if (showLogo) {
                navIconView.setImageResource(R.drawable.ic_logo)
            } else {
                val navIconRes = typedArray.getResourceId(R.styleable.ReCToolbar_recNavigationIcon, 0)
                if (navIconRes != 0) {
                    navIconView.setImageResource(navIconRes)
                }
            }

            val showNav = typedArray.getBoolean(R.styleable.ReCToolbar_recShowNavigation, true)
            navContainer.visibility = if (showNav) View.VISIBLE else View.GONE

            if (!showNav) {
                val density = context.resources.displayMetrics.density
                (titleContainer.layoutParams as LayoutParams).leftMargin = 0
            }

            val count = typedArray.getInt(R.styleable.ReCToolbar_recNotificationCount, 0)
            if (count > 0) {
                addNotificationAction(count) {}
            }

            typedArray.recycle()
        }
    }

    var subtitle: String
        get() = subtitleTextView.text.toString()
        set(value) {
            subtitleTextView.text = value
            subtitleTextView.visibility = if (value.isNotEmpty()) View.VISIBLE else View.GONE
        }

    fun setNavigationOnClickListener(listener: () -> Unit) {
        onNavigationClickListener = listener
    }

    fun setNavigationIcon(iconRes: Int): ReCToolbar {
        val density = context.resources.displayMetrics.density
        navIconView.setImageResource(iconRes)
        navContainer.visibility = View.VISIBLE
        (titleContainer.layoutParams as LayoutParams).leftMargin = (56 * density).toInt()
        titleContainer.requestLayout()
        return this
    }

    fun setTitle(title: String): ReCToolbar {
        titleTextView.text = title
        return this
    }

    fun setSubtitle(subtitle: String?): ReCToolbar {
        subtitleTextView.text = subtitle ?: ""
        subtitleTextView.visibility = if (subtitle.isNullOrEmpty()) View.GONE else View.VISIBLE
        return this
    }

    fun setNavigationVisible(visible: Boolean): ReCToolbar {
        val density = context.resources.displayMetrics.density
        navContainer.visibility = if (visible) View.VISIBLE else View.GONE
        (titleContainer.layoutParams as LayoutParams).leftMargin = if (visible) (56 * density).toInt() else 0
        titleContainer.requestLayout()
        return this
    }

    fun addAction(iconRes: Int, onClick: () -> Unit): ReCToolbar {
        val density = context.resources.displayMetrics.density
        val containerSize = (40 * density).toInt()
        val iconSize = (22 * density).toInt()

        val actionGlassContainer = FrameLayout(context).apply {
            layoutParams = LinearLayout.LayoutParams(containerSize, containerSize).apply {
                leftMargin = (12 * density).toInt()
            }
            background = createGlassContainerDrawable()
            isClickable = true
            isFocusable = true
            setOnClickListener {
                animatePress(this)
                onClick()
            }
        }

        val iconView = ImageView(context).apply {
            layoutParams = LayoutParams(iconSize, iconSize, Gravity.CENTER)
            setImageResource(iconRes)
            setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_primary))
        }

        actionGlassContainer.addView(iconView)
        actionContainer.addView(actionGlassContainer)
        return this
    }

    fun clearProfileActions(): ReCToolbar {
        for (i in actionContainer.childCount - 1 downTo 0) {
            val child = actionContainer.getChildAt(i)
            if (child.tag == "PROFILE_ACTION") {
                actionContainer.removeViewAt(i)
            }
        }
        return this
    }

    fun addProfileAction(onClick: () -> Unit): ReCToolbar {
        clearProfileActions()
        val density = context.resources.displayMetrics.density
        val containerSize = (40 * density).toInt()
        val iconSize = (22 * density).toInt()

        val actionGlassContainer = FrameLayout(context).apply {
            tag = "PROFILE_ACTION"
            layoutParams = LinearLayout.LayoutParams(containerSize, containerSize).apply {
                leftMargin = (8 * density).toInt()
            }
            background = createGlassContainerDrawable()
            isClickable = true
            isFocusable = true
            setOnClickListener {
                animatePress(this)
                onClick()
            }
        }

        val iconView = ImageView(context).apply {
            layoutParams = LayoutParams(iconSize, iconSize, Gravity.CENTER)
            setImageResource(R.drawable.ic_profile)
            setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
        }

        actionGlassContainer.addView(iconView)
        actionContainer.addView(actionGlassContainer, 0)
        return this
    }

    fun clearAllActions(): ReCToolbar {
        actionContainer.removeAllViews()
        return this
    }

    fun clearNotificationActions(): ReCToolbar {
        for (i in actionContainer.childCount - 1 downTo 0) {
            val child = actionContainer.getChildAt(i)
            if (child.tag == "NOTIFICATION_ACTION") {
                actionContainer.removeViewAt(i)
            }
        }
        return this
    }

    fun addNotificationAction(unreadCount: Int = 0, onClick: () -> Unit): ReCToolbar {
        clearNotificationActions()
        val density = context.resources.displayMetrics.density
        val containerSize = (40 * density).toInt()
        val iconSize = (22 * density).toInt()

        val actionGlassContainer = FrameLayout(context).apply {
            tag = "NOTIFICATION_ACTION"
            layoutParams = LinearLayout.LayoutParams(containerSize, containerSize).apply {
                leftMargin = (12 * density).toInt()
            }
            background = createGlassContainerDrawable()
            isClickable = true
            isFocusable = true
            setOnClickListener {
                animatePress(this)
                onClick()
            }
        }

        val iconView = ImageView(context).apply {
            layoutParams = LayoutParams(iconSize, iconSize, Gravity.CENTER)
            setImageResource(R.drawable.ic_notification)
            setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_primary))
        }

        actionGlassContainer.addView(iconView)

        if (unreadCount > 0) {
            val badgeDot = View(context).apply {
                val dotSize = (8 * density).toInt()
                layoutParams = LayoutParams(dotSize, dotSize, Gravity.END or Gravity.TOP).apply {
                    topMargin = (6 * density).toInt()
                    rightMargin = (6 * density).toInt()
                }
                background = GradientDrawable().apply {
                    shape = GradientDrawable.OVAL
                    setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
                }
            }
            actionGlassContainer.addView(badgeDot)
        }

        actionContainer.addView(actionGlassContainer)
        return this
    }

    fun setScrollProgress(progress: Float): ReCToolbar {
        updateGlassAppearance(progress.coerceIn(0f, 1f))
        return this
    }

    private fun createGlassContainerDrawable(): GradientDrawable {
        val density = context.resources.displayMetrics.density
        return GradientDrawable().apply {
            cornerRadius = 20 * density
            setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))
            setStroke(
                (1 * density).toInt(),
                ReCDesignTokens.Colors.getColor(context, R.color.rec_outline)
            )
        }
    }

    private fun updateGlassAppearance(progress: Float) {
        val density = context.resources.displayMetrics.density
        val drawable = GradientDrawable().apply {
            setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))
            setStroke(
                (1 * density).toInt(),
                ReCDesignTokens.Colors.getColor(context, R.color.rec_outline)
            )
        }
        background = drawable
        alpha = 0.9f + (progress * 0.1f)
        elevation = progress * (6 * density)
    }

    private fun animatePress(view: View) {
        view.animate()
            .scaleX(0.94f)
            .scaleY(0.94f)
            .setDuration(100)
            .withEndAction {
                view.animate()
                    .scaleX(1.0f)
                    .scaleY(1.0f)
                    .setDuration(150)
                    .setInterpolator(OvershootInterpolator(1.2f))
                    .start()
            }
            .start()
    }
}
