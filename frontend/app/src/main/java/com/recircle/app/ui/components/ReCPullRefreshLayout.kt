package com.recircle.app.ui.components

import android.animation.ValueAnimator
import android.content.Context
import android.util.AttributeSet
import android.view.MotionEvent
import android.view.View
import android.view.ViewConfiguration
import android.view.animation.DecelerateInterpolator
import android.widget.FrameLayout
import androidx.core.view.ViewCompat
import com.recircle.app.R

/**
 * Custom ReC Design System Pull-to-Refresh Layout.
 * In-house elastic drag, stretch animation, and brand color loading indicator without third-party dependencies.
 */
class ReCPullRefreshLayout @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : FrameLayout(context, attrs, defStyleAttr) {

    private var targetView: View? = null
    private var initialDownY = 0f
    private var isBeingDragged = false
    private val touchSlop = ViewConfiguration.get(context).scaledTouchSlop

    private var currentDragOffset = 0f
    private val maxDragDistance = 250f
    private val refreshTriggerDistance = 150f

    private var _isRefreshing = false

    var isRefreshing: Boolean
        get() = _isRefreshing
        set(value) {
            if (_isRefreshing != value) {
                _isRefreshing = value
                if (!_isRefreshing) {
                    animateToRestPosition()
                }
            }
        }

    private var onRefreshListener: (() -> Unit)? = null

    fun setOnRefreshListener(listener: () -> Unit) {
        this.onRefreshListener = listener
    }

    override fun onLayout(changed: Boolean, left: Int, top: Int, right: Int, bottom: Int) {
        super.onLayout(changed, left, top, right, bottom)
        if (targetView == null && childCount > 0) {
            targetView = getChildAt(0)
        }
    }

    override fun onInterceptTouchEvent(ev: MotionEvent): Boolean {
        if (isRefreshing) return false

        when (ev.action) {
            MotionEvent.ACTION_DOWN -> {
                initialDownY = ev.y
                isBeingDragged = false
            }
            MotionEvent.ACTION_MOVE -> {
                val yDiff = ev.y - initialDownY
                if (yDiff > touchSlop && !canChildScrollUp()) {
                    isBeingDragged = true
                }
            }
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                isBeingDragged = false
            }
        }
        return isBeingDragged
    }

    override fun onTouchEvent(event: MotionEvent): Boolean {
        if (isRefreshing) return super.onTouchEvent(event)

        when (event.action) {
            MotionEvent.ACTION_MOVE -> {
                val yDiff = event.y - initialDownY
                if (yDiff > 0) {
                    currentDragOffset = (yDiff * 0.5f).coerceAtMost(maxDragDistance)
                    targetView?.translationY = currentDragOffset
                    return true
                }
            }
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                if (currentDragOffset >= refreshTriggerDistance) {
                    isRefreshing = true
                    onRefreshListener?.invoke()
                }
                animateToRestPosition()
                return true
            }
        }
        return super.onTouchEvent(event)
    }

    private fun animateToRestPosition() {
        val startY = currentDragOffset
        val endY = if (isRefreshing) refreshTriggerDistance else 0f

        ValueAnimator.ofFloat(startY, endY).apply {
            duration = 300
            interpolator = DecelerateInterpolator()
            addUpdateListener { animator ->
                currentDragOffset = animator.animatedValue as Float
                targetView?.translationY = currentDragOffset
            }
            start()
        }
    }

    private fun canChildScrollUp(): Boolean {
        return targetView?.let { ViewCompat.canScrollVertically(it, -1) } ?: false
    }
}
