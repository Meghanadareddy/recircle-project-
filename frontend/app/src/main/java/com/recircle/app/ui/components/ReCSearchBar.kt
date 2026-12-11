package com.recircle.app.ui.components

import android.content.Context
import android.graphics.drawable.GradientDrawable
import android.text.Editable
import android.text.TextWatcher
import android.util.AttributeSet
import android.view.Gravity
import android.view.View
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCSearchBar @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : FrameLayout(context, attrs, defStyleAttr) {

    private val container = LinearLayout(context)
    val editText = EditText(context)
    private val searchIconView = ImageView(context)
    private val clearIconView = ImageView(context)

    var onSearchQueryChanged: ((String) -> Unit)? = null

    init {
        minimumHeight = ReCDesignTokens.Spacing.getPx(context, R.dimen.min_touch_target)

        container.apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(
                ReCDesignTokens.Spacing.getPx(context, R.dimen.space_md),
                ReCDesignTokens.Spacing.getPx(context, R.dimen.space_sm),
                ReCDesignTokens.Spacing.getPx(context, R.dimen.space_md),
                ReCDesignTokens.Spacing.getPx(context, R.dimen.space_sm)
            )
        }

        val iconSize = ReCDesignTokens.Spacing.getPx(context, R.dimen.space_lg)
        searchIconView.apply {
            layoutParams = LinearLayout.LayoutParams(iconSize, iconSize).apply {
                rightMargin = ReCDesignTokens.Spacing.getPx(context, R.dimen.space_sm)
            }
            setImageResource(R.drawable.ic_search)
            setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_secondary))
        }

        clearIconView.apply {
            layoutParams = LinearLayout.LayoutParams(iconSize, iconSize).apply {
                leftMargin = ReCDesignTokens.Spacing.getPx(context, R.dimen.space_sm)
            }
            setImageResource(R.drawable.ic_close)
            setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_tertiary))
            visibility = View.GONE
            setOnClickListener {
                editText.text.clear()
            }
        }

        editText.apply {
            layoutParams = LinearLayout.LayoutParams(0, LayoutParams.WRAP_CONTENT, 1.0f)
            background = null
            setTextAppearance(R.style.ReC_Typography_BodyLarge)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_primary))
            setHintTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_tertiary))
            hint = context.getString(R.string.app_name)

            addTextChangedListener(object : TextWatcher {
                override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
                override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                    val query = s?.toString() ?: ""
                    clearIconView.visibility = if (query.isNotEmpty()) View.VISIBLE else View.GONE
                    onSearchQueryChanged?.invoke(query)
                }
                override fun afterTextChanged(s: Editable?) {}
            })
        }

        container.addView(searchIconView)
        container.addView(editText)
        container.addView(clearIconView)

        addView(container)
        updateBackground()
    }

    private fun updateBackground() {
        val drawable = GradientDrawable().apply {
            cornerRadius = ReCDesignTokens.Radii.getPx(context, R.dimen.radius_pill)
            setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))
            setStroke(
                ReCDesignTokens.Spacing.getPx(context, R.dimen.space_xxs),
                ReCDesignTokens.Colors.getColor(context, R.color.rec_outline)
            )
        }
        container.background = drawable
    }
}
