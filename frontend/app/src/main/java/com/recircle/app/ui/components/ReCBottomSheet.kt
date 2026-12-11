package com.recircle.app.ui.components

import android.content.Context
import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.graphics.drawable.GradientDrawable
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.Window
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import com.google.android.material.bottomsheet.BottomSheetBehavior
import com.google.android.material.bottomsheet.BottomSheetDialog
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

open class ReCBottomSheet(context: Context) : BottomSheetDialog(context, R.style.Theme_ReCircle_BottomSheetDialog) {

    private val rootContainer = LinearLayout(context)
    private val dragHandleView = ImageView(context)
    private val contentHost = FrameLayout(context)

    private var onStateChangedListener: ((Int) -> Unit)? = null

    init {
        requestWindowFeature(Window.FEATURE_NO_TITLE)
        window?.setBackgroundDrawable(ColorDrawable(Color.TRANSPARENT))

        val density = context.resources.displayMetrics.density

        rootContainer.apply {
            orientation = LinearLayout.VERTICAL
            setPadding(0, (12 * density).toInt(), 0, 0)
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
            )
        }

        val handleSize = (24 * density).toInt()
        dragHandleView.apply {
            layoutParams = LinearLayout.LayoutParams(handleSize, handleSize).apply {
                gravity = Gravity.CENTER_HORIZONTAL
                bottomMargin = (8 * density).toInt()
            }
            setImageResource(R.drawable.ic_menu)
            setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_tertiary))
        }

        contentHost.apply {
            layoutParams = LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT
            )
        }

        rootContainer.addView(dragHandleView)
        rootContainer.addView(contentHost)

        setContentView(rootContainer)
        updateGlassAppearance()
        setupBehavior()

        setOnShowListener {
            window?.setBackgroundDrawable(ColorDrawable(Color.TRANSPARENT))
            findViewById<View>(com.google.android.material.R.id.design_bottom_sheet)?.let { sheet ->
                sheet.background = ColorDrawable(Color.TRANSPARENT)
            }
        }
    }

    override fun onStart() {
        super.onStart()
        window?.setBackgroundDrawable(ColorDrawable(Color.TRANSPARENT))
        findViewById<View>(com.google.android.material.R.id.design_bottom_sheet)?.let { sheet ->
            sheet.background = ColorDrawable(Color.TRANSPARENT)
        }
    }

    private fun updateGlassAppearance() {
        val density = context.resources.displayMetrics.density
        val drawable = GradientDrawable().apply {
            cornerRadii = floatArrayOf(
                28 * density, 28 * density,
                28 * density, 28 * density,
                0f, 0f,
                0f, 0f
            )
            setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))
            setStroke(
                (1 * density).toInt(),
                ReCDesignTokens.Colors.getColor(context, R.color.rec_outline)
            )
        }
        rootContainer.background = drawable
    }

    private fun setupBehavior() {
        behavior.addBottomSheetCallback(object : BottomSheetBehavior.BottomSheetCallback() {
            override fun onStateChanged(bottomSheet: View, newState: Int) {
                onStateChangedListener?.invoke(newState)
            }
            override fun onSlide(bottomSheet: View, slideOffset: Float) {}
        })
    }

    fun setContent(view: View): ReCBottomSheet {
        contentHost.removeAllViews()
        contentHost.addView(view)
        setupContent(view)
        return this
    }

    fun setContentLayout(layoutRes: Int): ReCBottomSheet {
        val inflated = layoutInflater.inflate(layoutRes, contentHost, false)
        return setContent(inflated)
    }

    open fun setupContent(view: View) {}

    fun expand(): ReCBottomSheet {
        behavior.state = BottomSheetBehavior.STATE_EXPANDED
        return this
    }

    fun collapse(): ReCBottomSheet {
        behavior.state = BottomSheetBehavior.STATE_COLLAPSED
        return this
    }

    fun halfExpand(): ReCBottomSheet {
        behavior.state = BottomSheetBehavior.STATE_HALF_EXPANDED
        return this
    }

    fun setPeekHeightPx(heightPx: Int): ReCBottomSheet {
        behavior.peekHeight = heightPx
        return this
    }

    fun setDraggableState(draggable: Boolean): ReCBottomSheet {
        behavior.isDraggable = draggable
        dragHandleView.visibility = if (draggable) View.VISIBLE else View.GONE
        return this
    }

    fun setOnStateChangedListener(listener: (Int) -> Unit): ReCBottomSheet {
        this.onStateChangedListener = listener
        return this
    }
}
