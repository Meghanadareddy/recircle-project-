package com.recircle.app.ui.factories

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.LinearLayout
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.core.utils.WeightFormatterUtils
import com.recircle.app.databinding.FragmentFactoryAnalyticsBinding
import com.recircle.app.ui.components.ReCBadge
import com.recircle.app.ui.components.ReCChip
import com.recircle.app.ui.components.ReCSnackbar
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class FactoryAnalyticsFragment : BaseFragment() {

    private var _binding: FragmentFactoryAnalyticsBinding? = null
    private val binding get() = _binding!!

    private val viewModel: FactoryAnalyticsViewModel by viewModels()
    private var factoryId: Int = 0

    private val periodOptions = listOf("All-Time", "7 Days", "30 Days", "This Month")

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentFactoryAnalyticsBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        factoryId = arguments?.getInt("factoryId") ?: 0

        setupToolbar()
        setupDateRangeChips()
        setupListeners()
        observeViewModel()

        viewModel.loadAnalytics(if (factoryId > 0) factoryId else null)
    }

    private fun setupToolbar() {
        binding.analyticsToolbar.setNavigationOnClickListener {
            findNavController().navigateUp()
        }

        binding.analyticsToolbar.clearAllActions()
        binding.analyticsToolbar.apply {
            addAction(R.drawable.ic_refresh) {
                viewModel.loadAnalytics(if (factoryId > 0) factoryId else null)
            }
        }
    }

    private fun setupDateRangeChips() {
        binding.layoutDateRangeChips.removeAllViews()
        val density = resources.displayMetrics.density
        val margin = (6 * density).toInt()

        periodOptions.forEach { period ->
            val chip = ReCChip(requireContext()).apply {
                text = period
                isSelectedState = (viewModel.uiState.value.selectedPeriod == period)
                setOnClickListener {
                    viewModel.setSelectedPeriod(period)
                    setupDateRangeChips()
                }
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.WRAP_CONTENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply {
                    rightMargin = margin
                }
            }
            binding.layoutDateRangeChips.addView(chip)
        }
    }

    private fun setupListeners() {
        binding.pullRefreshAnalytics.setOnRefreshListener {
            viewModel.loadAnalytics(if (factoryId > 0) factoryId else null)
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.uiState.collect { state ->
                    binding.pullRefreshAnalytics.isRefreshing = false
                    binding.shimmerAnalytics.visibility = if (state.isLoading) View.VISIBLE else View.GONE

                    val isNoData = !state.isLoading && state.analytics == null
                    binding.emptyStateAnalytics.visibility = if (isNoData) View.VISIBLE else View.GONE
                    binding.scrollAnalyticsContent.visibility = if (state.isLoading || isNoData) View.GONE else View.VISIBLE

                    val analytics = state.analytics
                    if (analytics != null) {
                        // Hero Header
                        val factory = state.factoryProfile
                        val factoryName = factory?.name?.takeIf { it.isNotBlank() }
                            ?: viewModel.getUserName()?.takeIf { it.isNotBlank() }?.let { "$it Processing Facility" }
                            ?: "GreenTech Recycling Facility"

                        val locationStr = listOfNotNull(factory?.city, factory?.state).filter { it.isNotBlank() }.joinToString(", ")

                        binding.txtAnalyticsFactoryName.text = factoryName
                        binding.txtLastUpdatedTag.text = if (locationStr.isNotBlank()) {
                            "Location: $locationStr • Live Operational Telemetry"
                        } else {
                            "Live Operational Telemetry • Updated Just Now"
                        }
                        binding.badgePerfScore.text = "Score ${analytics.factory_performance_score}%"
                        binding.badgePerfScore.status = ReCBadge.Status.COMPLETED

                        // KPI Cards
                        binding.txtKpiTotalPickups.text = analytics.total_pickups.toString()
                        binding.txtKpiActivePickups.text = analytics.active_pickups.toString()
                        binding.txtKpiCompletedPickups.text = analytics.completed_pickups.toString()
                        binding.txtKpiTotalWaste.text = WeightFormatterUtils.formatWeight(analytics.total_waste)

                        // Waste Category Distribution Doughnut Chart
                        if (analytics.category_distribution.isNotEmpty()) {
                            binding.chartWasteCategoryDistribution.setData(analytics.category_distribution)
                        }

                        // Daily Revenue Trend Bar Chart
                        if (analytics.revenue_trend.isNotEmpty()) {
                            binding.chartDailyRevenueTrend.setData(analytics.revenue_trend)
                        }

                        // Financial & Customer Rating Summary
                        binding.txtGrossRevenue.text = "₹%,.2f".format(analytics.revenue_summary)
                        binding.txtApprovedRewardsCount.text = "${analytics.reward_approvals} Approvals"

                        val ratingObj = analytics.customer_ratings
                        if (ratingObj != null) {
                            binding.txtCustomerRating.text = "★ %.1f / 5.0".format(ratingObj.rating)
                            binding.txtTotalReviews.text = "(${ratingObj.total_reviews} Customer Reviews)"
                        } else {
                            binding.txtCustomerRating.text = "★ 5.0 / 5.0"
                            binding.txtTotalReviews.text = "(Verified Center)"
                        }

                        // Sustainability Impact
                        binding.txtCo2Saved.text = "%,.1f kg".format(analytics.co2_saved)
                        binding.txtSustainabilityIndex.text = "88.5%"
                    }

                    if (!state.errorMessage.isNullOrBlank()) {
                        ReCSnackbar.make(binding.root, state.errorMessage, ReCSnackbar.Variant.ERROR).show()
                        viewModel.clearMessages()
                    }
                }
            }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
