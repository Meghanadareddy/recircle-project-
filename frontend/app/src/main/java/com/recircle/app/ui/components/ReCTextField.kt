package com.recircle.app.ui.components

import android.animation.ObjectAnimator
import android.content.Context
import android.graphics.drawable.GradientDrawable
import android.text.Editable
import android.text.InputFilter
import android.text.InputType
import android.text.TextWatcher
import android.text.method.HideReturnsTransformationMethod
import android.text.method.PasswordTransformationMethod
import android.util.AttributeSet
import android.view.Gravity
import android.view.View
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

class ReCTextField @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : LinearLayout(context, attrs, defStyleAttr) {

    private val titleTextView = TextView(context)
    private val inputContainer = FrameLayout(context)
    val editText = EditText(context)
    private val prefixIconView = ImageView(context)
    private val suffixIconView = ImageView(context)
    private val passwordToggleView = ImageView(context)
    private val clearButtonView = ImageView(context)
    private val progressBar = ProgressBar(context, null, android.R.attr.progressBarStyleSmall)

    private val helperTextView = TextView(context)
    private val counterTextView = TextView(context)
    private val footerLayout = LinearLayout(context)

    private var isPasswordVisible = false
    private var isPasswordToggleEnabled = false
    private var isClearButtonEnabled = false

    var maxLength: Int = 0
        set(value) {
            field = value
            if (value > 0) {
                editText.filters = arrayOf(InputFilter.LengthFilter(value))
                counterTextView.visibility = View.VISIBLE
                updateCounter(editText.text?.length ?: 0)
            } else {
                counterTextView.visibility = View.GONE
            }
        }

    var label: String = ""
        set(value) {
            field = value
            titleTextView.text = value
            titleTextView.visibility = if (value.isNotEmpty()) View.VISIBLE else View.GONE
        }

    var helperText: String? = null
        set(value) {
            field = value
            helperTextView.text = value ?: ""
            helperTextView.visibility = if (value.isNullOrEmpty()) View.GONE else View.VISIBLE
        }

    var error: String? = null
        set(value) {
            field = value
            if (!value.isNullOrEmpty()) {
                helperTextView.text = value
                helperTextView.setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_error))
                helperTextView.visibility = View.VISIBLE
                triggerShakeAnimation()
            } else {
                helperTextView.text = helperText ?: ""
                helperTextView.setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_secondary))
                helperTextView.visibility = if (helperText.isNullOrEmpty()) View.GONE else View.VISIBLE
            }
            updateAppearance(editText.hasFocus())
        }

    var isLoading: Boolean = false
        set(value) {
            field = value
            progressBar.visibility = if (value) View.VISIBLE else View.GONE
            suffixIconView.visibility = if (value) View.GONE else View.VISIBLE
            editText.isEnabled = !value
        }

    var value: String
        get() = editText.text.toString()
        set(v) {
            editText.setText(v)
        }

    var text: String
        get() = editText.text.toString()
        set(v) {
            editText.setText(v)
        }

    var onTextChanged: ((String) -> Unit)? = null

    fun setOnTextChangedListener(listener: (String) -> Unit) {
        onTextChanged = listener
    }

    init {
        orientation = VERTICAL
        setupLayout()
        parseAttributes(attrs)
    }

    private fun setupLayout() {
        val density = context.resources.displayMetrics.density
        val containerHeight = (52 * density).toInt()
        val paddingHorizontal = (16 * density).toInt()

        titleTextView.apply {
            setTextAppearance(R.style.ReC_Typography_Caption)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_secondary))
            visibility = View.GONE
            layoutParams = LayoutParams(LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT).apply {
                bottomMargin = (6 * density).toInt()
            }
        }

        inputContainer.apply {
            minimumHeight = containerHeight
            setPadding(paddingHorizontal, 0, paddingHorizontal, 0)
            layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT)
        }

        val rowLayout = LinearLayout(context).apply {
            orientation = HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            isBaselineAligned = false
            layoutParams = FrameLayout.LayoutParams(LayoutParams.MATCH_PARENT, containerHeight)
        }

        val iconSize = (20 * density).toInt()

        prefixIconView.apply {
            layoutParams = LayoutParams(iconSize, iconSize).apply {
                gravity = Gravity.CENTER_VERTICAL
                rightMargin = (12 * density).toInt()
            }
            visibility = View.GONE
        }

        suffixIconView.apply {
            layoutParams = LayoutParams(iconSize, iconSize).apply {
                gravity = Gravity.CENTER_VERTICAL
                leftMargin = (10 * density).toInt()
            }
            visibility = View.GONE
        }

        passwordToggleView.apply {
            layoutParams = LayoutParams(iconSize, iconSize).apply {
                gravity = Gravity.CENTER_VERTICAL
                leftMargin = (10 * density).toInt()
            }
            setImageResource(R.drawable.ic_eye)
            setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_secondary))
            visibility = View.GONE
            setOnClickListener {
                togglePasswordVisibility()
            }
        }

        clearButtonView.apply {
            layoutParams = LayoutParams(iconSize, iconSize).apply {
                gravity = Gravity.CENTER_VERTICAL
                leftMargin = (10 * density).toInt()
            }
            setImageResource(R.drawable.ic_close)
            setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_tertiary))
            visibility = View.GONE
            setOnClickListener {
                editText.text.clear()
            }
        }

        progressBar.apply {
            layoutParams = LayoutParams(iconSize, iconSize).apply {
                gravity = Gravity.CENTER_VERTICAL
                leftMargin = (10 * density).toInt()
            }
            visibility = View.GONE
            indeterminateDrawable?.setTint(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
        }

        editText.apply {
            layoutParams = LayoutParams(0, LayoutParams.WRAP_CONTENT, 1.0f).apply {
                gravity = Gravity.CENTER_VERTICAL
            }
            background = null
            setPadding(0, 0, 0, 0)
            includeFontPadding = false
            setTextAppearance(R.style.ReC_Typography_BodyLarge)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_primary))
            setHintTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_tertiary))

            setOnFocusChangeListener { _, hasFocus ->
                updateAppearance(hasFocus)
            }

            addTextChangedListener(object : TextWatcher {
                override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
                override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                    val currentText = s?.toString() ?: ""
                    if (isClearButtonEnabled) {
                        clearButtonView.visibility = if (currentText.isNotEmpty()) View.VISIBLE else View.GONE
                    }
                    if (maxLength > 0) {
                        updateCounter(currentText.length)
                    }
                    onTextChanged?.invoke(currentText)
                }
                override fun afterTextChanged(s: Editable?) {}
            })
        }

        rowLayout.addView(prefixIconView)
        rowLayout.addView(editText)
        rowLayout.addView(clearButtonView)
        rowLayout.addView(passwordToggleView)
        rowLayout.addView(suffixIconView)
        rowLayout.addView(progressBar)

        inputContainer.addView(rowLayout)

        footerLayout.apply {
            orientation = HORIZONTAL
            setPadding(0, (4 * density).toInt(), 0, 0)
        }

        helperTextView.apply {
            layoutParams = LayoutParams(0, LayoutParams.WRAP_CONTENT, 1.0f)
            setTextAppearance(R.style.ReC_Typography_Caption)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_secondary))
            visibility = View.GONE
        }

        counterTextView.apply {
            setTextAppearance(R.style.ReC_Typography_Caption)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_tertiary))
            visibility = View.GONE
        }

        footerLayout.addView(helperTextView)
        footerLayout.addView(counterTextView)

        addView(titleTextView)
        addView(inputContainer)
        addView(footerLayout)

        updateAppearance(false)
    }

    private fun parseAttributes(attrs: AttributeSet?) {
        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCTextField)
            label = typedArray.getString(R.styleable.ReCTextField_recLabel)
                ?: typedArray.getString(R.styleable.ReCTextField_recTitle) ?: ""
            editText.hint = typedArray.getString(R.styleable.ReCTextField_recHint)
                ?: typedArray.getString(R.styleable.ReCTextField_recPlaceholder) ?: ""
            helperText = typedArray.getString(R.styleable.ReCTextField_recHelperText)
            error = typedArray.getString(R.styleable.ReCTextField_recError)
            maxLength = typedArray.getInt(R.styleable.ReCTextField_recMaxLength, 0)
            isPasswordToggleEnabled = typedArray.getBoolean(R.styleable.ReCTextField_recPasswordToggle, false)
            isClearButtonEnabled = typedArray.getBoolean(R.styleable.ReCTextField_recClearButton, false)
            isLoading = typedArray.getBoolean(R.styleable.ReCTextField_recLoading, false)

            val inputTypeEnum = typedArray.getInt(R.styleable.ReCTextField_recInputType, 0)
            configureInputType(inputTypeEnum)

            val prefixRes = typedArray.getResourceId(R.styleable.ReCTextField_recPrefixIcon, 0)
            if (prefixRes != 0) {
                prefixIconView.setImageResource(prefixRes)
                prefixIconView.setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_secondary))
                prefixIconView.visibility = View.VISIBLE
            }

            val suffixRes = typedArray.getResourceId(R.styleable.ReCTextField_recSuffixIcon, 0)
            if (suffixRes != 0) {
                suffixIconView.setImageResource(suffixRes)
                suffixIconView.setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_secondary))
                suffixIconView.visibility = View.VISIBLE
            }

            typedArray.recycle()
        }
    }

    private fun configureInputType(type: Int) {
        when (type) {
            1 -> { // Name
                editText.inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_CAP_WORDS
                setPrefixIfNotSet(R.drawable.ic_user)
            }
            2 -> { // Email
                editText.inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS
                setPrefixIfNotSet(R.drawable.ic_mail)
            }
            3 -> { // Password
                editText.inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
                setPrefixIfNotSet(R.drawable.ic_password)
                isPasswordToggleEnabled = true
                passwordToggleView.visibility = View.VISIBLE
            }
            4 -> { // Phone
                editText.inputType = InputType.TYPE_CLASS_PHONE
                setPrefixIfNotSet(R.drawable.ic_phone)
            }
            5 -> { // Search
                editText.inputType = InputType.TYPE_CLASS_TEXT
                setPrefixIfNotSet(R.drawable.ic_search)
                isClearButtonEnabled = true
            }
            6 -> editText.inputType = InputType.TYPE_CLASS_NUMBER
            7 -> editText.inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_MULTI_LINE
            8 -> editText.inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_URI
            else -> editText.inputType = InputType.TYPE_CLASS_TEXT
        }
    }

    private fun setPrefixIfNotSet(iconRes: Int) {
        if (prefixIconView.visibility != View.VISIBLE) {
            prefixIconView.setImageResource(iconRes)
            prefixIconView.setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_secondary))
            prefixIconView.visibility = View.VISIBLE
        }
    }

    private fun togglePasswordVisibility() {
        isPasswordVisible = !isPasswordVisible
        if (isPasswordVisible) {
            editText.transformationMethod = HideReturnsTransformationMethod.getInstance()
            passwordToggleView.setImageResource(R.drawable.ic_eye_off)
        } else {
            editText.transformationMethod = PasswordTransformationMethod.getInstance()
            passwordToggleView.setImageResource(R.drawable.ic_eye)
        }
        editText.setSelection(editText.text.length)
    }

    private fun updateCounter(currentLength: Int) {
        counterTextView.text = "$currentLength / $maxLength"
    }

    private fun triggerShakeAnimation() {
        val anim = ObjectAnimator.ofFloat(inputContainer, "translationX", 0f, -12f, 12f, -8f, 8f, -4f, 4f, 0f)
        anim.duration = 350
        anim.start()
    }

    private fun updateAppearance(hasFocus: Boolean) {
        val drawable = GradientDrawable().apply {
            cornerRadius = (16 * context.resources.displayMetrics.density)
            setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))

            val strokeColor = when {
                !error.isNullOrEmpty() -> ReCDesignTokens.Colors.getColor(context, R.color.rec_error)
                hasFocus -> ReCDesignTokens.Colors.getColor(context, R.color.rec_primary)
                else -> ReCDesignTokens.Colors.getColor(context, R.color.rec_outline)
            }

            val strokeWidth = if (hasFocus || !error.isNullOrEmpty()) {
                (2 * context.resources.displayMetrics.density).toInt()
            } else {
                (1 * context.resources.displayMetrics.density).toInt()
            }

            setStroke(strokeWidth, strokeColor)
        }

        inputContainer.background = drawable
    }
}
