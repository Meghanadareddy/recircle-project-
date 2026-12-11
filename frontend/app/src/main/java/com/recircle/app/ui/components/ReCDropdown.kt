package com.recircle.app.ui.components

import android.content.Context
import android.graphics.drawable.GradientDrawable
import android.util.AttributeSet
import android.view.Gravity
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.PopupWindow
import android.widget.TextView
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCDropdown @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : FrameLayout(context, attrs, defStyleAttr) {

    private val container = LinearLayout(context)
    private val selectedTextView = TextView(context)
    private val arrowImageView = ImageView(context)

    private var options: List<String> = emptyList()
    private var selectedIndex: Int = -1
    private var popupWindow: PopupWindow? = null

    var onItemSelectedListener: ((position: Int, item: String) -> Unit)? = null

    init {
        setupView()
        parseAttributes(attrs)
    }

    private fun setupView() {
        val density = context.resources.displayMetrics.density

        container.apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding((16 * density).toInt(), (12 * density).toInt(), (16 * density).toInt(), (12 * density).toInt())
            background = GradientDrawable().apply {
                cornerRadius = 14 * density
                setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))
                setStroke((1 * density).toInt(), ReCDesignTokens.Colors.getColor(context, R.color.rec_outline))
            }
        }

        selectedTextView.apply {
            layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1.0f)
            text = "Select Stage"
            setTextAppearance(R.style.ReC_Typography_BodyMedium)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_primary))
        }

        val iconSize = (20 * density).toInt()
        arrowImageView.apply {
            layoutParams = LinearLayout.LayoutParams(iconSize, iconSize)
            setImageResource(R.drawable.ic_chevron_down)
            setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_secondary))
        }

        container.addView(selectedTextView)
        container.addView(arrowImageView)
        addView(container)

        container.setOnClickListener {
            if (options.isNotEmpty()) {
                showPopup()
            }
        }
    }

    private fun parseAttributes(attrs: AttributeSet?) {
        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCTextField)
            val hint = typedArray.getString(R.styleable.ReCTextField_recHint)
            if (!hint.isNullOrBlank()) {
                selectedTextView.text = hint
            }
            typedArray.recycle()
        }
    }

    fun setItems(items: List<String>, defaultIndex: Int = 0) {
        this.options = items
        if (items.isNotEmpty()) {
            selectedIndex = defaultIndex.coerceIn(0, items.size - 1)
            selectedTextView.text = items[selectedIndex]
        }
    }

    fun getSelectedItem(): String? {
        return if (selectedIndex in options.indices) options[selectedIndex] else null
    }

    fun setSelectedItem(item: String) {
        val index = options.indexOfFirst { it.equals(item, ignoreCase = true) }
        if (index >= 0) {
            selectedIndex = index
            selectedTextView.text = options[index]
        }
    }

    private fun showPopup() {
        val density = context.resources.displayMetrics.density

        val recyclerView = RecyclerView(context).apply {
            layoutManager = LinearLayoutManager(context)
            adapter = DropdownAdapter(options) { pos, item ->
                selectedIndex = pos
                selectedTextView.text = item
                onItemSelectedListener?.invoke(pos, item)
                popupWindow?.dismiss()
            }
        }

        val popupCard = FrameLayout(context).apply {
            setPadding((4 * density).toInt(), (4 * density).toInt(), (4 * density).toInt(), (4 * density).toInt())
            background = GradientDrawable().apply {
                cornerRadius = 16 * density
                setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))
                setStroke((1 * density).toInt(), ReCDesignTokens.Colors.getColor(context, R.color.rec_outline))
            }
            elevation = 12 * density
            addView(recyclerView)
        }

        popupWindow = PopupWindow(
            popupCard,
            width,
            ViewGroup.LayoutParams.WRAP_CONTENT,
            true
        ).apply {
            elevation = 12 * density
            showAsDropDown(container, 0, (4 * density).toInt())
        }
    }

    private inner class DropdownAdapter(
        private val list: List<String>,
        private val onItemClick: (Int, String) -> Unit
    ) : RecyclerView.Adapter<DropdownAdapter.ViewHolder>() {

        override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
            val view = LayoutInflater.from(parent.context).inflate(R.layout.item_dropdown_option, parent, false)
            return ViewHolder(view)
        }

        override fun onBindViewHolder(holder: ViewHolder, position: Int) {
            val text = list[position]
            (holder.itemView as TextView).text = text
            holder.itemView.setOnClickListener { onItemClick(position, text) }
        }

        override fun getItemCount(): Int = list.size

        inner class ViewHolder(view: View) : RecyclerView.ViewHolder(view)
    }
}
