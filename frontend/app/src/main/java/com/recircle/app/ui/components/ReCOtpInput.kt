package com.recircle.app.ui.components

import android.animation.ObjectAnimator
import android.content.ClipboardManager
import android.content.Context
import android.graphics.drawable.GradientDrawable
import android.text.Editable
import android.text.InputFilter
import android.text.InputType
import android.text.TextWatcher
import android.util.AttributeSet
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.widget.EditText
import android.widget.LinearLayout
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCOtpInput @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : LinearLayout(context, attrs, defStyleAttr) {

    private var otpLength: Int = 6
    private val editTexts = mutableListOf<EditText>()

    var onOtpCompleteListener: ((String) -> Unit)? = null
    var onOtpChangedListener: ((String) -> Unit)? = null

    var onOtpComplete: ((String) -> Unit)?
        get() = onOtpCompleteListener
        set(value) { onOtpCompleteListener = value }

    var otpValue: String
        get() = getOtp()
        set(value) = setOtp(value)

    init {
        orientation = HORIZONTAL
        gravity = Gravity.CENTER
        parseAttributes(attrs)
        buildOtpBoxes()
    }

    private fun parseAttributes(attrs: AttributeSet?) {
        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCOtpInput)
            otpLength = typedArray.getInt(R.styleable.ReCOtpInput_recOtpLength, 6)
            typedArray.recycle()
        }
    }

    private fun buildOtpBoxes() {
        removeAllViews()
        editTexts.clear()

        val density = context.resources.displayMetrics.density
        val boxWidth = (48 * density).toInt()
        val boxHeight = (56 * density).toInt()
        val spacing = (8 * density).toInt()

        for (i in 0 until otpLength) {
            val editText = EditText(context).apply {
                layoutParams = LayoutParams(boxWidth, boxHeight).apply {
                    if (i > 0) leftMargin = spacing
                }
                gravity = Gravity.CENTER
                inputType = InputType.TYPE_CLASS_NUMBER
                filters = arrayOf(InputFilter.LengthFilter(1))
                setTextAppearance(R.style.ReC_Typography_H1)
                setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_primary))
                background = createBoxBackground(false, false)

                setOnFocusChangeListener { _, hasFocus ->
                    background = createBoxBackground(hasFocus, false)
                }

                addTextChangedListener(object : TextWatcher {
                    override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
                    override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                        val input = s?.toString() ?: ""
                        if (input.length == 1 && i < otpLength - 1) {
                            editTexts[i + 1].requestFocus()
                        }
                        val currentOtp = getOtp()
                        onOtpChangedListener?.invoke(currentOtp)
                        if (currentOtp.length == otpLength) {
                            onOtpCompleteListener?.invoke(currentOtp)
                        }
                    }
                    override fun afterTextChanged(s: Editable?) {}
                })

                setOnKeyListener { _, keyCode, event ->
                    if (keyCode == KeyEvent.KEYCODE_DEL && event.action == KeyEvent.ACTION_DOWN) {
                        if (text.isEmpty() && i > 0) {
                            editTexts[i - 1].text.clear()
                            editTexts[i - 1].requestFocus()
                            return@setOnKeyListener true
                        }
                    }
                    false
                }
            }

            editTexts.add(editText)
            addView(editText)
        }
    }

    private fun createBoxBackground(hasFocus: Boolean, isError: Boolean): GradientDrawable {
        val density = context.resources.displayMetrics.density
        return GradientDrawable().apply {
            cornerRadius = 12 * density
            setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))

            val strokeColor = when {
                isError -> ReCDesignTokens.Colors.getColor(context, R.color.rec_error)
                hasFocus -> ReCDesignTokens.Colors.getColor(context, R.color.rec_primary)
                else -> ReCDesignTokens.Colors.getColor(context, R.color.rec_outline)
            }
            val strokeWidth = if (hasFocus || isError) (2 * density).toInt() else (1 * density).toInt()
            setStroke(strokeWidth, strokeColor)
        }
    }

    fun getOtp(): String {
        return editTexts.joinToString("") { it.text.toString() }
    }

    fun setOtp(otp: String) {
        val digits = otp.take(otpLength)
        for (i in editTexts.indices) {
            if (i < digits.length) {
                editTexts[i].setText(digits[i].toString())
            } else {
                editTexts[i].text.clear()
            }
        }
    }

    fun clear() {
        for (et in editTexts) {
            et.text.clear()
        }
        if (editTexts.isNotEmpty()) {
            editTexts[0].requestFocus()
        }
    }

    fun setError() {
        for (et in editTexts) {
            et.background = createBoxBackground(false, true)
        }
        val anim = ObjectAnimator.ofFloat(this, "translationX", 0f, -12f, 12f, -8f, 8f, -4f, 4f, 0f)
        anim.duration = 350
        anim.start()
    }
}
