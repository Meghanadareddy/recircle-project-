package com.recircle.app.ui.components

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.*
import android.util.AttributeSet
import android.view.View
import android.view.animation.DecelerateInterpolator
import androidx.core.content.ContextCompat
import com.recircle.app.R

class ReCPieChart @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : View(context, attrs, defStyleAttr) {

    private var categoryMap: Map<String, Double> = emptyMap()
    private var animationProgress = 0f
    private var animator: ValueAnimator? = null

    private val sliceColors = intArrayOf(
        Color.parseColor("#00E676"), // Emerald
        Color.parseColor("#29B6F6"), // Light Blue
        Color.parseColor("#AB47BC"), // Purple
        Color.parseColor("#FFA726"), // Amber/Orange
        Color.parseColor("#26A69A"), // Teal
        Color.parseColor("#EC407A")  // Pink
    )

    private val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
    }

    private val centerTextPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        textSize = 38f
        textAlign = Paint.Align.CENTER
        isFakeBoldText = true
        color = ContextCompat.getColor(context, R.color.rec_text_primary)
    }

    private val subTextPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        textSize = 24f
        textAlign = Paint.Align.CENTER
        color = ContextCompat.getColor(context, R.color.rec_text_secondary)
    }

    fun setData(data: Map<String, Double>) {
        this.categoryMap = data.filterValues { it > 0 }
        startAnimation()
    }

    private fun startAnimation() {
        animator?.cancel()
        animator = ValueAnimator.ofFloat(0f, 1f).apply {
            duration = 900
            interpolator = DecelerateInterpolator()
            addUpdateListener {
                animationProgress = it.animatedValue as Float
                invalidate()
            }
            start()
        }
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)

        if (categoryMap.isEmpty()) return

        val total = categoryMap.values.sum()
        if (total <= 0) return

        val density = resources.displayMetrics.density
        val strokeW = 28f * density
        paint.strokeWidth = strokeW

        val size = width.coerceAtMost(height) - (strokeW * 2f)
        val cx = width / 2f
        val cy = height / 2f

        val rectF = RectF(cx - size / 2f, cy - size / 2f, cx + size / 2f, cy + size / 2f)

        var startAngle = -90f

        categoryMap.entries.forEachIndexed { i, entry ->
            val sweep = ((entry.value / total) * 360f).toFloat() * animationProgress
            paint.color = sliceColors[i % sliceColors.size]

            canvas.drawArc(rectF, startAngle, sweep - 3f, false, paint)
            startAngle += sweep
        }

        // Center Total KG Label
        val formattedTotal = "%.0f".format(total)
        canvas.drawText("${formattedTotal} kg", cx, cy + 4f * density, centerTextPaint)
        canvas.drawText("Total Waste", cx, cy + 24f * density, subTextPaint)
    }
}
