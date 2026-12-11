package com.recircle.app.ui.components

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Shader
import android.util.AttributeSet
import android.view.View
import android.view.animation.DecelerateInterpolator
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCProgressBar @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : View(context, attrs, defStyleAttr) {

    private val basePaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val segmentRect = RectF()

    var stepCount: Int = 4
        set(value) {
            field = value.coerceAtLeast(1)
            invalidate()
        }

    var currentStep: Int = 1
        set(value) {
            field = value.coerceIn(0, stepCount)
            animateProgress()
        }

    var progress: Int
        get() = if (stepCount > 0) ((currentStep.toFloat() / stepCount) * 100).toInt() else 0
        set(value) {
            val step = ((value.coerceIn(0, 100) / 100f) * stepCount).toInt()
            currentStep = step
        }

    private var animatedProgress: Float = 1f
    private var segmentGapPx: Float = 4 * context.resources.displayMetrics.density

    init {
        val density = context.resources.displayMetrics.density
        minimumHeight = (8 * density).toInt()

        basePaint.apply {
            color = ReCDesignTokens.Colors.getColor(context, R.color.rec_surface_variant)
            style = Paint.Style.FILL
        }

        fillPaint.apply {
            color = ReCDesignTokens.Colors.getColor(context, R.color.rec_primary)
            style = Paint.Style.FILL
        }

        parseAttributes(attrs)
    }

    private fun parseAttributes(attrs: AttributeSet?) {
        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCProgressBar)
            stepCount = typedArray.getInt(R.styleable.ReCProgressBar_recStepCount, 4)
            currentStep = typedArray.getInt(R.styleable.ReCProgressBar_recCurrentStep, 1)
            segmentGapPx = typedArray.getDimension(R.styleable.ReCProgressBar_recSegmentGap, 4 * context.resources.displayMetrics.density)
            typedArray.recycle()
        }
    }

    override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
        super.onSizeChanged(w, h, oldw, oldh)
        if (w > 0 && h > 0) {
            val shader = LinearGradient(
                0f, 0f, w.toFloat(), 0f,
                ReCDesignTokens.Colors.getColor(context, R.color.rec_primary),
                ReCDesignTokens.Colors.getColor(context, R.color.rec_accent),
                Shader.TileMode.CLAMP
            )
            fillPaint.shader = shader
        }
    }

    private fun animateProgress() {
        val animator = ValueAnimator.ofFloat(animatedProgress, currentStep.toFloat()).apply {
            duration = 300
            interpolator = DecelerateInterpolator()
            addUpdateListener { anim ->
                animatedProgress = anim.animatedValue as Float
                invalidate()
            }
        }
        animator.start()
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        if (stepCount <= 0) return

        val totalGapsWidth = (stepCount - 1) * segmentGapPx
        val segmentWidth = (width - totalGapsWidth) / stepCount.toFloat()
        val cornerRadius = height / 2f

        for (i in 0 until stepCount) {
            val startX = i * (segmentWidth + segmentGapPx)
            val endX = startX + segmentWidth

            segmentRect.set(startX, 0f, endX, height.toFloat())

            // Draw base unfilled segment
            canvas.drawRoundRect(segmentRect, cornerRadius, cornerRadius, basePaint)

            // Draw filled progress
            if (i < animatedProgress.toInt()) {
                canvas.drawRoundRect(segmentRect, cornerRadius, cornerRadius, fillPaint)
            } else if (i == animatedProgress.toInt()) {
                val partialFill = (animatedProgress - i) * segmentWidth
                val fillRect = RectF(startX, 0f, startX + partialFill, height.toFloat())
                canvas.drawRoundRect(fillRect, cornerRadius, cornerRadius, fillPaint)
            }
        }
    }

    fun next() {
        if (currentStep < stepCount) {
            currentStep++
        }
    }

    fun previous() {
        if (currentStep > 0) {
            currentStep--
        }
    }

    fun reset() {
        currentStep = 0
    }
}
