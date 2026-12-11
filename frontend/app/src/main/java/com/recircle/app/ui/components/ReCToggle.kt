package com.recircle.app.ui.components

import android.animation.ArgbEvaluator
import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RectF
import android.util.AttributeSet
import android.view.View
import android.view.animation.OvershootInterpolator
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCToggle @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : View(context, attrs, defStyleAttr) {

    private val trackPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val thumbPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val trackRect = RectF()

    var isCheckedState: Boolean = false
        set(value) {
            if (field != value) {
                field = value
                animateToggle(value)
                onCheckedChangeListener?.invoke(value)
            }
        }

    var onCheckedChangeListener: ((Boolean) -> Unit)? = null

    private var thumbPositionPx: Float = 0f
    private var currentTrackColor: Int = ReCDesignTokens.Colors.getColor(context, R.color.rec_outline)

    private val offTrackColor = ReCDesignTokens.Colors.getColor(context, R.color.rec_outline)
    private val onTrackColor = ReCDesignTokens.Colors.getColor(context, R.color.rec_primary)
    private val thumbColor = ReCDesignTokens.Colors.getColor(context, android.R.color.white)

    init {
        val density = context.resources.displayMetrics.density
        minimumWidth = (52 * density).toInt()
        minimumHeight = (28 * density).toInt()

        isClickable = true
        isFocusable = true

        trackPaint.style = Paint.Style.FILL
        thumbPaint.apply {
            style = Paint.Style.FILL
            color = thumbColor
        }

        thumbPositionPx = 4 * density

        parseAttributes(attrs)

        setOnClickListener {
            isCheckedState = !isCheckedState
        }
    }

    private fun parseAttributes(attrs: AttributeSet?) {
        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCToggle)
            isCheckedState = typedArray.getBoolean(R.styleable.ReCToggle_recChecked, false)
            isEnabled = typedArray.getBoolean(R.styleable.ReCToggle_recEnabled, true)

            val density = context.resources.displayMetrics.density
            thumbPositionPx = if (isCheckedState) 26 * density else 4 * density
            currentTrackColor = if (isCheckedState) onTrackColor else offTrackColor

            typedArray.recycle()
        }
    }

    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
        val density = context.resources.displayMetrics.density
        val desiredWidth = (52 * density).toInt()
        val desiredHeight = (28 * density).toInt()

        val width = resolveSize(desiredWidth, widthMeasureSpec)
        val height = resolveSize(desiredHeight, heightMeasureSpec)
        setMeasuredDimension(width, height)
    }

    private fun animateToggle(checked: Boolean) {
        val density = context.resources.displayMetrics.density
        val targetThumbX = if (checked) 26 * density else 4 * density

        val thumbAnim = ValueAnimator.ofFloat(thumbPositionPx, targetThumbX).apply {
            duration = 200
            interpolator = OvershootInterpolator(1.2f)
            addUpdateListener { anim ->
                thumbPositionPx = anim.animatedValue as Float
                invalidate()
            }
        }

        val colorAnim = ValueAnimator.ofObject(ArgbEvaluator(), currentTrackColor, if (checked) onTrackColor else offTrackColor).apply {
            duration = 200
            addUpdateListener { anim ->
                currentTrackColor = anim.animatedValue as Int
            }
        }

        thumbAnim.start()
        colorAnim.start()
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)

        val density = context.resources.displayMetrics.density
        val trackRadius = height / 2f
        trackRect.set(0f, 0f, width.toFloat(), height.toFloat())

        // Draw track
        trackPaint.color = currentTrackColor
        canvas.drawRoundRect(trackRect, trackRadius, trackRadius, trackPaint)

        // Draw thumb
        val thumbRadius = 10 * density
        val thumbCenterY = height / 2f
        val thumbCenterX = thumbPositionPx + thumbRadius
        canvas.drawCircle(thumbCenterX, thumbCenterY, thumbRadius, thumbPaint)
    }

    fun toggle() {
        isCheckedState = !isCheckedState
    }
}
