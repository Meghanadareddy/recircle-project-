package com.recircle.app.ui.components

import android.content.Context
import android.graphics.Color
import android.graphics.DashPathEffect
import android.graphics.drawable.GradientDrawable
import android.util.AttributeSet
import android.view.Gravity
import android.view.View
import android.widget.GridLayout
import android.widget.ImageView
import coil3.load
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCImageGrid @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : GridLayout(context, attrs, defStyleAttr) {

    private var maxFiles: Int = 6
    private var gridColumnsCount: Int = 3
    private val imageUris = mutableListOf<Any>()

    var onAddPhotoClickListener: (() -> Unit)? = null
    var onImageRemovedListener: ((Any) -> Unit)? = null

    init {
        columnCount = gridColumnsCount
        alignmentMode = ALIGN_MARGINS
        useDefaultMargins = true
        parseAttributes(attrs)
        renderGrid()
    }

    private fun parseAttributes(attrs: AttributeSet?) {
        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCImageGrid)
            maxFiles = typedArray.getInt(R.styleable.ReCImageGrid_recMaxFiles, 6)
            gridColumnsCount = typedArray.getInt(R.styleable.ReCImageGrid_recGridColumns, 3)
            columnCount = gridColumnsCount
            typedArray.recycle()
        }
    }

    private fun renderGrid() {
        removeAllViews()

        val density = context.resources.displayMetrics.density
        val cellSize = (96 * density).toInt()
        val margin = (4 * density).toInt()

        // Render existing images
        for (uri in imageUris) {
            val itemContainer = androidx.cardview.widget.CardView(context).apply {
                radius = 12 * density
                cardElevation = 0f
                setCardBackgroundColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))

                val params = LayoutParams().apply {
                    width = cellSize
                    height = cellSize
                    setMargins(margin, margin, margin, margin)
                }
                layoutParams = params
            }

            val imageView = ImageView(context).apply {
                layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT)
                scaleType = ImageView.ScaleType.CENTER_CROP
                load(uri)
            }

            val deleteButton = ImageView(context).apply {
                val btnSize = (20 * density).toInt()
                layoutParams = android.widget.FrameLayout.LayoutParams(btnSize, btnSize).apply {
                    setMargins((4 * density).toInt(), (4 * density).toInt(), (4 * density).toInt(), (4 * density).toInt())
                }
                setImageResource(R.drawable.ic_close)
                setColorFilter(Color.WHITE)
                background = GradientDrawable().apply {
                    shape = GradientDrawable.OVAL
                    setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_error))
                }
                setOnClickListener {
                    removeImage(uri)
                }
            }

            val frame = android.widget.FrameLayout(context)
            frame.addView(imageView)
            frame.addView(deleteButton)

            itemContainer.addView(frame)
            addView(itemContainer)
        }

        // Render Add Photo Card if below maxFiles
        if (imageUris.size < maxFiles) {
            val addCard = androidx.cardview.widget.CardView(context).apply {
                radius = 12 * density
                cardElevation = 0f
                setCardBackgroundColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))

                val params = LayoutParams().apply {
                    width = cellSize
                    height = cellSize
                    setMargins(margin, margin, margin, margin)
                }
                layoutParams = params

                val iconSize = (24 * density).toInt()
                val iconView = ImageView(context).apply {
                    layoutParams = android.widget.FrameLayout.LayoutParams(iconSize, iconSize, Gravity.CENTER)
                    setImageResource(R.drawable.ic_add)
                    setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_tertiary))
                }

                addView(iconView)
                setOnClickListener {
                    onAddPhotoClickListener?.invoke()
                }
            }
            addView(addCard)
        }
    }

    fun addImage(uri: Any) {
        if (imageUris.size < maxFiles) {
            imageUris.add(uri)
            renderGrid()
        }
    }

    fun removeImage(uri: Any) {
        if (imageUris.remove(uri)) {
            onImageRemovedListener?.invoke(uri)
            renderGrid()
        }
    }

    fun clear() {
        imageUris.clear()
        renderGrid()
    }

    fun getImages(): List<Any> = imageUris.toList()

    fun setMaxFiles(max: Int) {
        this.maxFiles = max
        renderGrid()
    }
}
