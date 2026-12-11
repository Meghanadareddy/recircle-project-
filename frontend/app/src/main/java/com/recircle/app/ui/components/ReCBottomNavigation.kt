package com.recircle.app.ui.components

import android.animation.AnimatorSet
import android.animation.ObjectAnimator
import android.content.Context
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.os.Parcelable
import android.util.AttributeSet
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.animation.DecelerateInterpolator
import android.view.animation.OvershootInterpolator
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.navigation.NavController
import androidx.navigation.NavOptions
import com.recircle.app.R
import com.recircle.app.ui.theme.ReCDesignTokens

/**
 * Enterprise Apple-Inspired Floating Glass Bottom Navigation Bar.
 * Completely custom component built with pure Android Views, Clean Architecture,
 * Spring Motion Animations, and zero Material Components dependency.
 */
class ReCBottomNavigation @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : FrameLayout(context, attrs, defStyleAttr) {

    data class NavTab(
        val id: Int,
        val destinationId: Int,
        val title: String,
        val iconRes: Int
    )

    private val recyclerNavTabs = listOf(
        NavTab(0, R.id.homeFragment, "Home", R.drawable.ic_home),
        NavTab(1, R.id.myListingsFragment, "Listings", R.drawable.ic_recycle),
        NavTab(2, R.id.factoriesFragment, "Factories", R.drawable.ic_factory),
        NavTab(3, R.id.rewardsFragment, "Rewards", R.drawable.ic_gift),
        NavTab(4, R.id.settingsFragment, "Settings", R.drawable.ic_settings)
    )

    private val factoryNavTabs = listOf(
        NavTab(0, R.id.factoryDashboardFragment, "Dashboard", R.drawable.ic_factory),
        NavTab(1, R.id.availableWasteFragment, "Available", R.drawable.ic_recycle),
        NavTab(2, R.id.pickupManagementFragment, "Pickups", R.drawable.ic_truck),
        NavTab(3, R.id.factoryProfileFragment, "Profile", R.drawable.ic_profile),
        NavTab(4, R.id.factoryAnalyticsFragment, "Analytics", R.drawable.ic_chart)
    )

    private var currentRole: String = "recycler"
    private var navTabs = recyclerNavTabs

    private val glassContainer = FrameLayout(context)
    private val tabItemsLayout = LinearLayout(context)
    private val indicatorView = View(context)

    private val itemViews = mutableListOf<TabItemHolder>()
    private var selectedIndex = 0
    private var isAnimatingIndicator = false

    var onItemSelectedListener: ((index: Int, tab: NavTab) -> Unit)? = null
    private var attachedNavController: NavController? = null

    fun setRole(role: String) {
        val normalizedRole = role.lowercase().trim()
        if (normalizedRole == currentRole) return

        currentRole = normalizedRole
        navTabs = if (normalizedRole == "factory") factoryNavTabs else recyclerNavTabs

        rebuildTabViews()
    }

    private fun rebuildTabViews() {
        tabItemsLayout.removeAllViews()
        itemViews.clear()

        tabItemsLayout.weightSum = navTabs.size.toFloat()

        navTabs.forEachIndexed { index, tab ->
            val itemHolder = createTabItemView(index, tab)
            itemViews.add(itemHolder)
            tabItemsLayout.addView(itemHolder.container)
        }

        selectedIndex = 0
        setSelectedTab(0, animate = false)
    }

    private inner class TabItemHolder(
        val container: LinearLayout,
        val iconCircleContainer: FrameLayout,
        val iconView: ImageView,
        val labelView: TextView,
        val badgeView: TextView,
        val tab: NavTab
    )

    init {
        val density = context.resources.displayMetrics.density
        minimumHeight = (78 * density).toInt()

        // Apply WindowInsets for gesture bar and bottom cutout edge-to-edge padding
        ViewCompat.setOnApplyWindowInsetsListener(this) { _, insets ->
            val bottomInset = insets.getInsets(WindowInsetsCompat.Type.systemBars()).bottom
            setPadding(0, 0, 0, bottomInset)
            insets
        }

        setupGlassContainer()
        setupIndicatorView()
        setupTabItems()
        parseAttributes(attrs)

        post {
            setSelectedTab(0, animate = false)
        }
    }

    private fun setupGlassContainer() {
        val density = context.resources.displayMetrics.density
        val marginH = (16 * density).toInt()
        val marginB = (12 * density).toInt()
        val heightPx = (78 * density).toInt()

        glassContainer.apply {
            layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, heightPx).apply {
                leftMargin = marginH
                rightMargin = marginH
                bottomMargin = marginB
                gravity = Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL
            }
            background = ContextCompat.getDrawable(context, R.drawable.rec_bottom_navigation_glass)
                ?: createFallbackGlassBackground()
            elevation = (12 * density)
        }

        addView(glassContainer)
    }

    private fun createFallbackGlassBackground(): GradientDrawable {
        val density = context.resources.displayMetrics.density
        return GradientDrawable().apply {
            cornerRadius = 28 * density
            setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_surface))
            setStroke(
                (1 * density).toInt(),
                ReCDesignTokens.Colors.getColor(context, R.color.rec_outline)
            )
        }
    }

    private fun setupIndicatorView() {
        val density = context.resources.displayMetrics.density
        val indicatorHeight = (58 * density).toInt()

        indicatorView.apply {
            layoutParams = LayoutParams((56 * density).toInt(), indicatorHeight).apply {
                gravity = Gravity.CENTER_VERTICAL
            }
            background = ContextCompat.getDrawable(context, R.drawable.rec_bottom_nav_indicator)
            alpha = 0.95f
        }
        glassContainer.addView(indicatorView)
    }

    private fun setupTabItems() {
        tabItemsLayout.apply {
            orientation = LinearLayout.HORIZONTAL
            layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT)
            weightSum = navTabs.size.toFloat()
        }

        navTabs.forEachIndexed { index, tab ->
            val itemHolder = createTabItemView(index, tab)
            itemViews.add(itemHolder)
            tabItemsLayout.addView(itemHolder.container)
        }

        glassContainer.addView(tabItemsLayout)
    }

    private fun createTabItemView(index: Int, tab: NavTab): TabItemHolder {
        val density = context.resources.displayMetrics.density
        val circleSize = (42 * density).toInt()
        val iconSize = (22 * density).toInt()
        val badgeSize = (18 * density).toInt()

        val itemContainer = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            layoutParams = LinearLayout.LayoutParams(0, LayoutParams.MATCH_PARENT, 1f)
            setPadding(0, (6 * density).toInt(), 0, (6 * density).toInt())
            isClickable = true
            isFocusable = true
        }

        val iconCircleContainer = FrameLayout(context).apply {
            layoutParams = LinearLayout.LayoutParams(circleSize, circleSize).apply {
                gravity = Gravity.CENTER_HORIZONTAL
            }
        }

        val iconView = ImageView(context).apply {
            layoutParams = LayoutParams(iconSize, iconSize, Gravity.CENTER)
            setImageResource(tab.iconRes)
            setColorFilter(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_secondary))
        }

        val badgeView = TextView(context).apply {
            layoutParams = LayoutParams(badgeSize, badgeSize, Gravity.END or Gravity.TOP).apply {
                topMargin = (2 * density).toInt()
                rightMargin = (2 * density).toInt()
            }
            setTextAppearance(R.style.ReC_Typography_Caption)
            textSize = 10f
            gravity = Gravity.CENTER
            setTextColor(ContextCompat.getColor(context, android.R.color.white))
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_primary))
            }
            visibility = View.GONE
        }

        iconCircleContainer.addView(iconView)
        iconCircleContainer.addView(badgeView)

        val labelView = TextView(context).apply {
            layoutParams = LinearLayout.LayoutParams(LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT).apply {
                topMargin = (2 * density).toInt()
                bottomMargin = (2 * density).toInt()
                gravity = Gravity.CENTER_HORIZONTAL
            }
            text = tab.title
            setTextAppearance(R.style.ReC_Typography_Caption)
            setTextColor(ReCDesignTokens.Colors.getColor(context, R.color.rec_text_secondary))
            typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)
            textSize = 11f
        }

        itemContainer.addView(iconCircleContainer)
        itemContainer.addView(labelView)

        itemContainer.setOnClickListener {
            onTabClicked(index)
        }

        itemContainer.setOnTouchListener { view, event ->
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    iconCircleContainer.animate().scaleX(0.92f).scaleY(0.92f).setDuration(80).start()
                }
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                    iconCircleContainer.animate().scaleX(1.0f).scaleY(1.0f).setDuration(120).start()
                }
            }
            false
        }

        return TabItemHolder(itemContainer, iconCircleContainer, iconView, labelView, badgeView, tab)
    }

    private fun parseAttributes(attrs: AttributeSet?) {
        attrs?.let {
            val typedArray = context.obtainStyledAttributes(it, R.styleable.ReCBottomNavigation)
            val isGlass = typedArray.getBoolean(R.styleable.ReCBottomNavigation_recGlass, true)
            if (!isGlass) {
                glassContainer.background = createFallbackGlassBackground()
            }
            typedArray.recycle()
        }
    }

    private fun onTabClicked(index: Int) {
        if (index == selectedIndex) return

        val targetTab = navTabs[index]
        setSelectedTab(index, animate = true)
        onItemSelectedListener?.invoke(index, targetTab)

        attachedNavController?.let { navController ->
            val navOptions = NavOptions.Builder()
                .setLaunchSingleTop(true)
                .setRestoreState(true)
                .setPopUpTo(
                    navController.graph.startDestinationId,
                    inclusive = false,
                    saveState = true
                )
                .setEnterAnim(android.R.anim.fade_in)
                .setExitAnim(android.R.anim.fade_out)
                .build()

            try {
                navController.navigate(targetTab.destinationId, null, navOptions)
            } catch (e: Exception) {
                // Ignore navigation errors if destination cannot be found
            }
        }
    }

    fun setSelectedTab(index: Int, animate: Boolean = true) {
        if (index !in navTabs.indices) return
        val previousIndex = selectedIndex
        selectedIndex = index

        itemViews.forEachIndexed { i, holder ->
            val isSelected = i == index
            updateItemState(holder, isSelected, animate)
        }

        moveIndicatorTo(index, animate)
    }

    private fun updateItemState(holder: TabItemHolder, isSelected: Boolean, animate: Boolean) {
        val primaryColor = ReCDesignTokens.Colors.getColor(context, R.color.rec_primary)
        val secondaryColor = ReCDesignTokens.Colors.getColor(context, R.color.rec_text_secondary)
        val density = context.resources.displayMetrics.density

        if (isSelected) {
            holder.iconView.setColorFilter(primaryColor)
            holder.labelView.setTextColor(primaryColor)
            holder.labelView.typeface = Typeface.create("sans-serif-semibold", Typeface.BOLD)

            if (animate) {
                val scaleX = ObjectAnimator.ofFloat(holder.iconCircleContainer, "scaleX", 1.0f, 1.15f, 1.0f).apply {
                    duration = 280
                    interpolator = OvershootInterpolator(1.2f)
                }
                val scaleY = ObjectAnimator.ofFloat(holder.iconCircleContainer, "scaleY", 1.0f, 1.15f, 1.0f).apply {
                    duration = 280
                    interpolator = OvershootInterpolator(1.2f)
                }
                val translateY = ObjectAnimator.ofFloat(holder.iconCircleContainer, "translationY", 0f, -3 * density, -1 * density).apply {
                    duration = 240
                    interpolator = DecelerateInterpolator()
                }

                AnimatorSet().apply {
                    playTogether(scaleX, scaleY, translateY)
                    start()
                }
            } else {
                holder.iconCircleContainer.translationY = -1 * density
            }
        } else {
            holder.iconView.setColorFilter(secondaryColor)
            holder.labelView.setTextColor(secondaryColor)
            holder.labelView.typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)

            if (animate) {
                holder.iconCircleContainer.animate()
                    .translationY(0f)
                    .scaleX(1.0f)
                    .scaleY(1.0f)
                    .setDuration(180)
                    .start()
            } else {
                holder.iconCircleContainer.translationY = 0f
                holder.iconCircleContainer.scaleX = 1.0f
                holder.iconCircleContainer.scaleY = 1.0f
            }
        }
    }

    private fun moveIndicatorTo(index: Int, animate: Boolean) {
        glassContainer.post {
            val containerWidth = glassContainer.width
            if (containerWidth == 0) return@post

            val tabWidth = containerWidth.toFloat() / navTabs.size
            val targetIndicatorWidth = (tabWidth * 0.85f).toInt()
            val targetX = (index * tabWidth) + (tabWidth - targetIndicatorWidth) / 2f

            indicatorView.layoutParams = (indicatorView.layoutParams as LayoutParams).apply {
                width = targetIndicatorWidth
            }

            if (animate && !isAnimatingIndicator) {
                isAnimatingIndicator = true
                indicatorView.animate()
                    .x(targetX)
                    .setDuration(280)
                    .setInterpolator(OvershootInterpolator(1.1f))
                    .withEndAction { isAnimatingIndicator = false }
                    .start()
            } else {
                indicatorView.x = targetX
            }
        }
    }

    /**
     * Set a notification badge count on a tab by index.
     * Pass count > 0 to show badge, or 0 / negative to hide.
     */
    fun setTabBadge(tabIndex: Int, count: Int) {
        if (tabIndex in itemViews.indices) {
            val holder = itemViews[tabIndex]
            if (count > 0) {
                holder.badgeView.text = if (count > 99) "99+" else count.toString()
                holder.badgeView.visibility = View.VISIBLE
            } else {
                holder.badgeView.visibility = View.GONE
            }
        }
    }

    /**
     * Connect this BottomNavigation bar to an AndroidX NavController.
     * Keeps destination selection synchronized and handles screen visibility automatically.
     */
    fun setupWithNavController(navController: NavController) {
        this.attachedNavController = navController

        navController.addOnDestinationChangedListener { _, destination, _ ->
            val matchingIndex = navTabs.indexOfFirst { it.destinationId == destination.id }
            if (matchingIndex != -1) {
                setSelectedTab(matchingIndex, animate = true)
                showNavigation(animate = true)
            } else {
                hideNavigation(animate = true)
            }
        }
    }

    fun showNavigation(animate: Boolean = true) {
        if (visibility == View.VISIBLE && alpha == 1.0f) return

        visibility = View.VISIBLE
        if (animate) {
            animate().cancel()
            translationY = 100f
            alpha = 0f
            animate()
                .translationY(0f)
                .alpha(1.0f)
                .setDuration(280)
                .setInterpolator(DecelerateInterpolator())
                .start()
        } else {
            translationY = 0f
            alpha = 1.0f
        }
    }

    fun hideNavigation(animate: Boolean = true) {
        if (visibility == View.GONE) return

        if (animate) {
            animate().cancel()
            animate()
                .translationY(100f)
                .alpha(0f)
                .setDuration(200)
                .withEndAction {
                    visibility = View.GONE
                }
                .start()
        } else {
            visibility = View.GONE
        }
    }

    override fun onSaveInstanceState(): Parcelable {
        val superState = super.onSaveInstanceState()
        val bundle = Bundle()
        bundle.putParcelable("superState", superState)
        bundle.putInt("selectedIndex", selectedIndex)
        return bundle
    }

    override fun onRestoreInstanceState(state: Parcelable?) {
        if (state is Bundle) {
            val superState: Parcelable? = state.getParcelable("superState")
            super.onRestoreInstanceState(superState)
            val index = state.getInt("selectedIndex", 0)
            setSelectedTab(index, animate = false)
        } else {
            super.onRestoreInstanceState(state)
        }
    }
}
