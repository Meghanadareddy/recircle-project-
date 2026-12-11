package com.recircle.app.ui.components

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Shader
import android.util.AttributeSet
import android.view.animation.LinearInterpolator
import android.widget.FrameLayout
import androidx.core.content.ContextCompat
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCShimmer @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : FrameLayout(context, attrs, defStyleAttr) {

    private val shimmerPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val shaderMatrix = Matrix()
    private var animator: ValueAnimator? = null
    private var shimmerTranslate = 0f

    var shimmerDuration: Long = 1200L
    var shimmerAngle: Float = 20f
    private var isAutoStart: Boolean = true

    private var baseColor: Int = ReCDesignTokens.Colors.getColor(context, R.color.rec_surface_variant)
    private var highlightColor: Int = ContextCompat.getColor(context, android.R.color.white)

    init {
        setWillNotDraw(false)
        parseAttributes(attrs)
    }

    private fun parseAttributes(attrs: AttributeSet?) {
        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCShimmer)
            shimmerDuration = typedArray.getInt(R.styleable.ReCShimmer_recShimmerDuration, 1200).toLong()
            shimmerAngle = typedArray.getFloat(R.styleable.ReCShimmer_recShimmerAngle, 20f)
            isAutoStart = typedArray.getBoolean(R.styleable.ReCShimmer_recShimmerAutoStart, true)
            baseColor = typedArray.getColor(R.styleable.ReCShimmer_recShimmerBase, baseColor)
            highlightColor = typedArray.getColor(R.styleable.ReCShimmer_recShimmerHighlight, highlightColor)
            typedArray.recycle()
        }
    }

    override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
        super.onSizeChanged(w, h, oldw, oldh)
        if (w > 0 && h > 0) {
            setupShader(w)
            if (isAutoStart) startShimmer()
        }
    }

    private fun setupShader(width: Int) {
        val shader = LinearGradient(
            0f, 0f, width.toFloat(), 0f,
            intArrayOf(baseColor, highlightColor, baseColor),
            floatArrayOf(0f, 0.5f, 1f),
            Shader.TileMode.CLAMP
        )
        shimmerPaint.shader = shader
    }

    fun startShimmer() {
        if (isShimmerRunning()) return

        animator = ValueAnimator.ofFloat(-width.toFloat(), width.toFloat() * 2).apply {
            duration = shimmerDuration
            interpolator = LinearInterpolator()
            repeatCount = ValueAnimator.INFINITE
            addUpdateListener { anim ->
                shimmerTranslate = anim.animatedValue as Float
                shaderMatrix.reset()
                shaderMatrix.setRotate(shimmerAngle, width / 2f, height / 2f)
                shaderMatrix.postTranslate(shimmerTranslate, 0f)
                shimmerPaint.shader?.setLocalMatrix(shaderMatrix)
                invalidate()
            }
            start()
        }
    }

    fun stopShimmer() {
        animator?.cancel()
        animator = null
        invalidate()
    }

    fun pauseShimmer() {
        animator?.pause()
    }

    fun resumeShimmer() {
        animator?.resume()
    }

    fun isShimmerRunning(): Boolean = animator?.isRunning == true

    fun setColors(base: Int, highlight: Int) {
        baseColor = base
        highlightColor = highlight
        if (width > 0) setupShader(width)
    }

    override fun dispatchDraw(canvas: Canvas) {
        super.dispatchDraw(canvas)
        if (isShimmerRunning()) {
            canvas.drawRect(0f, 0f, width.toFloat(), height.toFloat(), shimmerPaint)
        }
    }

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        if (isAutoStart) startShimmer()
    }

    override fun onDetachedFromWindow() {
        stopShimmer()
        super.onDetachedFromWindow()
    }
}
