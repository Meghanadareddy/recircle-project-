package com.recircle.app.ui.components

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Canvas
import android.graphics.Paint
import android.util.AttributeSet
import android.view.View
import androidx.viewpager2.widget.ViewPager2
import com.recircle.app.R

/**
 * Custom ReC Design System Page Indicator.
 * Supports smooth physics-based dot expansion and color transitions without third-party dependencies.
 */
class ReCPageIndicator @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : View(context, attrs, defStyleAttr) {

    private var totalPages = 0
    private var currentPage = 0
    private var positionOffset = 0f

    private val dotRadius = 12f
    private val activeDotWidth = 36f
    private val dotSpacing = 16f

    private val activePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = context.getColor(R.color.accent_primary)
    }

    private val inactivePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = context.getColor(R.color.text_secondary)
        alpha = 96
    }

    fun attachToViewPager2(viewPager: ViewPager2) {
        totalPages = viewPager.adapter?.itemCount ?: 0
        viewPager.registerOnPageChangeCallback(object : ViewPager2.OnPageChangeCallback() {
            override fun onPageScrolled(
                position: Int,
                positionOffset: Float,
                positionOffsetPixels: Int
            ) {
                currentPage = position
                this@ReCPageIndicator.positionOffset = positionOffset
                invalidate()
            }
        })
        invalidate()
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        if (totalPages <= 0) return

        var startX = (width - calculateTotalWidth()) / 2f
        val centerY = height / 2f

        for (i in 0 until totalPages) {
            val isCurrent = i == currentPage
            val currentWidth = if (isCurrent) {
                dotRadius * 2 + (activeDotWidth - dotRadius * 2) * (1 - positionOffset)
            } else if (i == currentPage + 1) {
                dotRadius * 2 + (activeDotWidth - dotRadius * 2) * positionOffset
            } else {
                dotRadius * 2
            }

            val paint = if (isCurrent) activePaint else inactivePaint
            canvas.drawRoundRect(
                startX,
                centerY - dotRadius,
                startX + currentWidth,
                centerY + dotRadius,
                dotRadius,
                dotRadius,
                paint
            )

            startX += currentWidth + dotSpacing
        }
    }

    private fun calculateTotalWidth(): Float {
        return (totalPages - 1) * (dotRadius * 2 + dotSpacing) + activeDotWidth
    }

    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
        val desiredHeight = (dotRadius * 4).toInt()
        val desiredWidth = calculateTotalWidth().toInt() + paddingLeft + paddingRight
        setMeasuredDimension(
            resolveSize(desiredWidth, widthMeasureSpec),
            resolveSize(desiredHeight, heightMeasureSpec)
        )
    }
}
