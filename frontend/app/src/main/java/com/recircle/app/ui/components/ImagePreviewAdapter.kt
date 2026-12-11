package com.recircle.app.ui.components

import android.net.Uri
import android.view.LayoutInflater
import android.view.ScaleGestureDetector
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.widget.ImageView
import androidx.recyclerview.widget.RecyclerView
import coil3.load
import coil3.request.crossfade
import com.recircle.app.R

class ImagePreviewAdapter(
    private val images: List<Any>
) : RecyclerView.Adapter<ImagePreviewAdapter.PreviewViewHolder>() {

    inner class PreviewViewHolder(itemView: View) : RecyclerView.ViewHolder(itemView) {
        val imageView: ImageView = itemView.findViewById(R.id.imgPreviewPage)

        private var scaleFactor = 1.0f
        private var translateX = 0f
        private var translateY = 0f
        private var lastTouchX = 0f
        private var lastTouchY = 0f
        private var activePointerId = MotionEvent.INVALID_POINTER_ID

        private val scaleGestureDetector = ScaleGestureDetector(
            itemView.context,
            object : ScaleGestureDetector.SimpleOnScaleGestureListener() {
                override fun onScale(detector: ScaleGestureDetector): Boolean {
                    scaleFactor *= detector.scaleFactor
                    scaleFactor = scaleFactor.coerceIn(1.0f, 5.0f)
                    imageView.scaleX = scaleFactor
                    imageView.scaleY = scaleFactor
                    return true
                }
            }
        )

        init {
            imageView.setOnTouchListener { v, event ->
                scaleGestureDetector.onTouchEvent(event)

                when (event.actionMasked) {
                    MotionEvent.ACTION_DOWN -> {
                        activePointerId = event.getPointerId(0)
                        lastTouchX = event.x
                        lastTouchY = event.y
                    }
                    MotionEvent.ACTION_MOVE -> {
                        if (scaleFactor > 1.0f) {
                            val pointerIndex = event.findPointerIndex(activePointerId)
                            if (pointerIndex >= 0) {
                                val dx = event.getX(pointerIndex) - lastTouchX
                                val dy = event.getY(pointerIndex) - lastTouchY
                                translateX += dx
                                translateY += dy
                                imageView.translationX = translateX
                                imageView.translationY = translateY
                                lastTouchX = event.getX(pointerIndex)
                                lastTouchY = event.getY(pointerIndex)
                            }
                        }
                    }
                    MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                        activePointerId = MotionEvent.INVALID_POINTER_ID
                    }
                }

                v.parent?.requestDisallowInterceptTouchEvent(scaleFactor > 1.0f)
                true
            }

            imageView.setOnClickListener {
                if (scaleFactor != 1.0f) {
                    scaleFactor = 1.0f
                    translateX = 0f
                    translateY = 0f
                    imageView.animate()
                        .scaleX(1.0f)
                        .scaleY(1.0f)
                        .translationX(0f)
                        .translationY(0f)
                        .setDuration(200)
                        .start()
                }
            }
        }

        fun bind(imageSource: Any) {
            scaleFactor = 1.0f
            translateX = 0f
            translateY = 0f
            imageView.scaleX = 1.0f
            imageView.scaleY = 1.0f
            imageView.translationX = 0f
            imageView.translationY = 0f

            when (imageSource) {
                is String -> {
                    imageView.load(imageSource) {
                        crossfade(true)
                    }
                }
                is Uri -> {
                    imageView.load(imageSource) {
                        crossfade(true)
                    }
                }
                is Int -> {
                    imageView.setImageResource(imageSource)
                }
                else -> {
                    imageView.setImageResource(R.drawable.ic_image)
                }
            }
        }
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): PreviewViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_image_preview_page, parent, false)
        return PreviewViewHolder(view)
    }

    override fun onBindViewHolder(holder: PreviewViewHolder, position: Int) {
        holder.bind(images[position])
    }

    override fun getItemCount(): Int = images.size
}
