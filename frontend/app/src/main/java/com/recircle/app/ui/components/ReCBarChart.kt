package com.recircle.app.ui.components

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.*
import android.util.AttributeSet
import android.view.View
import android.view.animation.DecelerateInterpolator
import androidx.core.content.ContextCompat
import com.recircle.app.R
import com.recircle.app.data.model.response.DailyRevenueTrend

class ReCBarChart @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : View(context, attrs, defStyleAttr) {

    private var dataPoints: List<DailyRevenueTrend> = emptyList()
    private var animationProgress = 0f
    private var animator: ValueAnimator? = null

    private val barPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.FILL
    }

    private val gridPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeWidth = 2f
        pathEffect = DashPathEffect(floatArrayOf(8f, 8f), 0f)
    }

    private val labelPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        textSize = 28f
        textAlign = Paint.Align.CENTER
    }

    private val valuePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        textSize = 24f
        textAlign = Paint.Align.CENTER
        isFakeBoldText = true
    }

    private var primaryColor = ContextCompat.getColor(context, R.color.rec_primary)
    private var outlineColor = ContextCompat.getColor(context, R.color.rec_outline)
    private var textSecondaryColor = ContextCompat.getColor(context, R.color.rec_text_secondary)
    private var textPrimaryColor = ContextCompat.getColor(context, R.color.rec_text_primary)

    init {
        gridPaint.color = Color.argb(40, 255, 255, 255)
        labelPaint.color = textSecondaryColor
        valuePaint.color = primaryColor
    }

    fun setData(items: List<DailyRevenueTrend>) {
        this.dataPoints = items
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

        if (dataPoints.isEmpty()) return

        val density = resources.displayMetrics.density
        val paddingLeft = 32f * density
        val paddingRight = 32f * density
        val paddingTop = 40f * density
        val paddingBottom = 40f * density

        val chartWidth = width - paddingLeft - paddingRight
        val chartHeight = height - paddingTop - paddingBottom

        val maxVal = (dataPoints.maxOfOrNull { it.revenue } ?: 100.0).coerceAtLeast(100.0)

        val count = dataPoints.size
        val barWidth = (chartWidth / count) * 0.45f
        val stepX = chartWidth / count

        // Draw horizontal grid lines
        for (i in 0..3) {
            val y = paddingTop + (chartHeight / 3f) * i
            canvas.drawLine(paddingLeft, y, width - paddingRight, y, gridPaint)
        }

        // Draw Bars
        dataPoints.forEachIndexed { i, item ->
            val centerX = paddingLeft + (stepX * i) + (stepX / 2f)
            val left = centerX - (barWidth / 2f)
            val right = centerX + (barWidth / 2f)

            val valRatio = (item.revenue / maxVal).toFloat()
            val targetBarHeight = chartHeight * valRatio
            val currentBarHeight = targetBarHeight * animationProgress

            val top = paddingTop + chartHeight - currentBarHeight
            val bottom = paddingTop + chartHeight

            val rectF = RectF(left, top, right, bottom)
            val rx = 12f * density

            // Glass bar gradient
            val gradient = LinearGradient(
                centerX, top, centerX, bottom,
                intArrayOf(
                    Color.argb(220, Color.red(primaryColor), Color.green(primaryColor), Color.blue(primaryColor)),
                    Color.argb(70, Color.red(primaryColor), Color.green(primaryColor), Color.blue(primaryColor))
                ),
                null,
                Shader.TileMode.CLAMP
            )
            barPaint.shader = gradient
            canvas.drawRoundRect(rectF, rx, rx, barPaint)

            // Label (Day)
            labelPaint.color = textSecondaryColor
            canvas.drawText(item.day, centerX, height - 10f * density, labelPaint)

            // Value text above bar
            if (item.revenue > 0) {
                valuePaint.color = textPrimaryColor
                val formattedVal = "₹${item.revenue.toInt()}"
                canvas.drawText(formattedVal, centerX, (top - 8f * density).coerceAtLeast(paddingTop / 2f), valuePaint)
            }
        }
    }
}
