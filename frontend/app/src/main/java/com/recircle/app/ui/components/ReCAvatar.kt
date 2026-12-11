package com.recircle.app.ui.components

import android.content.Context
import android.graphics.drawable.GradientDrawable
import android.util.AttributeSet
import android.view.Gravity
import android.view.View
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.TextView
import coil3.load
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCAvatar @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : FrameLayout(context, attrs, defStyleAttr) {

    enum class Size(val dp: Int) {
        XS(32), SM(40), MD(56), LG(80), XL(120)
    }

    private val imageView = ImageView(context)
    private val initialsTextView = TextView(context)
    private val iconFallbackView = ImageView(context)
    private val onlineDotView = View(context)
    private val verifiedBadgeView = ImageView(context)

    var avatarSize: Size = Size.MD
        set(value) {
            field = value
            updateSize()
        }

    init {
        setupViews()
        parseAttributes(attrs)
        updateSize()
    }

    private fun setupViews() {
        imageView.apply {
            layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT)
            scaleType = ImageView.ScaleType.CENTER_CROP
        }

        initialsTextView.apply {
            layoutParams = LayoutParams(LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT, Gravity.CENTER)
            setTextAppearance(R.style.ReC_Typography_Button)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
            visibility = View.GONE
        }

        iconFallbackView.apply {
            layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT)
            setImageResource(R.drawable.ic_user)
            setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_secondary))
        }

        val density = context.resources.displayMetrics.density
        onlineDotView.apply {
            val dotSize = (10 * density).toInt()
            layoutParams = LayoutParams(dotSize, dotSize, Gravity.BOTTOM or Gravity.END).apply {
                rightMargin = (2 * density).toInt()
                bottomMargin = (2 * density).toInt()
            }
            val dotDrawable = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_success))
                setStroke((1 * density).toInt(), ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))
            }
            background = dotDrawable
            visibility = View.GONE
        }

        verifiedBadgeView.apply {
            val badgeSize = (14 * density).toInt()
            layoutParams = LayoutParams(badgeSize, badgeSize, Gravity.TOP or Gravity.END)
            setImageResource(R.drawable.ic_check)
            setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
            visibility = View.GONE
        }

        addView(imageView)
        addView(initialsTextView)
        addView(iconFallbackView)
        addView(onlineDotView)
        addView(verifiedBadgeView)
    }

    private fun parseAttributes(attrs: AttributeSet?) {
        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCAvatar)
            val sizeOrdinal = typedArray.getInt(R.styleable.ReCAvatar_recAvatarSize, 2)
            avatarSize = Size.values().getOrElse(sizeOrdinal) { Size.MD }

            val name = typedArray.getString(R.styleable.ReCAvatar_recAvatarName)
            if (!name.isNullOrEmpty()) {
                setInitials(name)
            }

            val isOnline = typedArray.getBoolean(R.styleable.ReCAvatar_recOnline, false)
            setOnline(isOnline)

            val isVerified = typedArray.getBoolean(R.styleable.ReCAvatar_recVerified, false)
            setVerified(isVerified)

            val imageRes = typedArray.getResourceId(R.styleable.ReCAvatar_recAvatarImage, 0)
            if (imageRes != 0) {
                loadImage(imageRes)
            }

            typedArray.recycle()
        }
    }

    private fun updateSize() {
        val density = context.resources.displayMetrics.density
        val sizePx = (avatarSize.dp * density).toInt()
        layoutParams = LayoutParams(sizePx, sizePx)

        val borderDrawable = GradientDrawable().apply {
            shape = GradientDrawable.OVAL
            setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))
            setStroke((1 * density).toInt(), ReCDesignTokens.Colors.getColor(context, R.color.rec_outline))
        }
        background = borderDrawable
        clipToOutline = true
    }

    fun loadImage(urlOrRes: Any?): ReCAvatar {
        if (urlOrRes != null) {
            imageView.visibility = View.VISIBLE
            initialsTextView.visibility = View.GONE
            iconFallbackView.visibility = View.GONE
            imageView.load(urlOrRes)
        }
        return this
    }

    fun setInitials(displayName: String): ReCAvatar {
        val words = displayName.trim().split("\\s+".toRegex())
        val initials = when {
            words.size >= 2 -> "${words[0].firstOrNull() ?: ""}${words[1].firstOrNull() ?: ""}"
            words.isNotEmpty() -> words[0].take(2)
            else -> ""
        }.uppercase()

        if (initials.isNotEmpty()) {
            initialsTextView.text = initials
            initialsTextView.visibility = View.VISIBLE
            imageView.visibility = View.GONE
            iconFallbackView.visibility = View.GONE
        }
        return this
    }

    fun setName(name: String): ReCAvatar = setInitials(name)

    fun setOnline(online: Boolean): ReCAvatar {
        onlineDotView.visibility = if (online) View.VISIBLE else View.GONE
        return this
    }

    fun setVerified(verified: Boolean): ReCAvatar {
        verifiedBadgeView.visibility = if (verified) View.VISIBLE else View.GONE
        return this
    }

    fun clear(): ReCAvatar {
        imageView.visibility = View.GONE
        initialsTextView.visibility = View.GONE
        iconFallbackView.visibility = View.VISIBLE
        return this
    }
}
