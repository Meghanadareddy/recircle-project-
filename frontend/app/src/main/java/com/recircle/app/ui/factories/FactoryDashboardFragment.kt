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
import androidx.recyclerview.widget.LinearLayoutManager
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.databinding.FragmentFactoryDashboardBinding
import com.recircle.app.ui.components.ReCBadge
import com.recircle.app.ui.components.ReCChip
import com.recircle.app.ui.components.ReCSnackbar
import com.recircle.app.ui.requests.adapter.RequestPagingAdapter
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class FactoryDashboardFragment : BaseFragment() {

    private var _binding: FragmentFactoryDashboardBinding? = null
    private val binding get() = _binding!!

    private val viewModel: FactoryDashboardViewModel by viewModels()
    private lateinit var pickupAdapter: RequestPagingAdapter

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentFactoryDashboardBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupToolbar()
        setupRecyclerView()
        setupFilterChips()
        setupListeners()
        observeViewModel()
    }

    override fun onResume() {
        super.onResume()
        viewModel.loadDashboardData(isSwipeToRefresh = true)
    }

    private fun setupToolbar() {
        binding.factoryToolbar.setNavigationVisible(false)
        binding.factoryToolbar.clearAllActions()
        binding.factoryToolbar.addAction(R.drawable.ic_settings) {
            findNavController().navigate(R.id.settingsFragment)
        }
        binding.factoryToolbar.addNotificationAction {
            findNavController().navigate(R.id.notificationsFragment)
        }
    }

    private fun setupRecyclerView() {
        pickupAdapter = RequestPagingAdapter(
            onDetailsClick = { pickup ->
                val listingId = pickup.waste_listing_id ?: pickup.idInt
                val bundle = Bundle().apply {
                    putInt("listingId", listingId)
                }
                findNavController().navigate(R.id.wasteDetailFragment, bundle)
            },
            onTrackClick = { pickup ->
                val pickupId = pickup.idInt
                val bundle = Bundle().apply {
                    putInt("pickupId", pickupId)
                }
                findNavController().navigate(R.id.liveTrackingFragment, bundle)
            }
        )

        binding.rvFactoryPickups.layoutManager = LinearLayoutManager(requireContext())
        binding.rvFactoryPickups.adapter = pickupAdapter
    }

    private fun setupFilterChips() {
        binding.layoutFilterChips.removeAllViews()
        val filters = listOf(
            "All" to null,
            "Pending" to "pending",
            "Scheduled" to "scheduled",
            "In Transit" to "in_transit",
            "Completed" to "completed",
            "Cancelled" to "cancelled"
        )

        val density = resources.displayMetrics.density
        val margin = (6 * density).toInt()

        filters.forEach { (label, statusValue) ->
            val chip = ReCChip(requireContext()).apply {
                text = label
                isSelectedState = viewModel.uiState.value.selectedStatusFilter == statusValue
                setOnClickListener {
                    viewModel.setStatusFilter(statusValue)
                    setupFilterChips()
                }
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.WRAP_CONTENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply {
                    rightMargin = margin
                }
            }
            binding.layoutFilterChips.addView(chip)
        }
    }

    private fun setupListeners() {
        binding.pullRefreshFactory.setOnRefreshListener {
            viewModel.loadDashboardData(isSwipeToRefresh = true)
        }

        binding.inputSearchPickups.onSearchQueryChanged = { query ->
            viewModel.setSearchQuery(query)
        }

        binding.txtFactoryName.setOnClickListener {
            findNavController().navigate(R.id.factoryProfileFragment)
        }

        binding.btnFactoryBrowseListings.setOnClickListener {
            findNavController().navigate(R.id.availableWasteFragment)
        }

        binding.btnFactoryLiveMap.setOnClickListener {
            val bundle = Bundle().apply { putInt("pickupId", 1) }
            findNavController().navigate(R.id.liveTrackingFragment, bundle)
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.uiState.collect { state ->
                    binding.pullRefreshFactory.isRefreshing = state.isRefreshing
                    binding.shimmerPickups.visibility = if (state.isLoading) View.VISIBLE else View.GONE

                    // Bind Factory Profile (Name, Address / Location, Verification Status)
                    val profile = state.factoryProfile
                    val factoryName = profile?.name?.takeIf { it.isNotBlank() }
                        ?: viewModel.getUserName()?.takeIf { it.isNotBlank() }?.let { "$it Recycling Center" }
                        ?: "Recycling Processing Plant"
                    binding.txtFactoryName.text = factoryName

                    val locationParts = listOfNotNull(
                        profile?.address?.takeIf { it.isNotBlank() },
                        profile?.city?.takeIf { it.isNotBlank() },
                        profile?.state?.takeIf { it.isNotBlank() }
                    )
                    binding.txtFactoryShift.text = if (locationParts.isNotEmpty()) {
                        locationParts.joinToString(" • ")
                    } else {
                        "Industrial Processing Center"
                    }

                    if (profile != null) {
                        if (profile.is_verified) {
                            binding.badgeFactoryStatus.text = "Verified"
                            binding.badgeFactoryStatus.status = ReCBadge.Status.COMPLETED
                        } else {
                            binding.badgeFactoryStatus.text = "Pending Verification"
                            binding.badgeFactoryStatus.status = ReCBadge.Status.PENDING
                        }
                    } else {
                        binding.badgeFactoryStatus.text = "Operational"
                        binding.badgeFactoryStatus.status = ReCBadge.Status.SCHEDULED
                    }

                    // Bind Analytics Metrics
                    state.analytics?.let { analytics ->
                        binding.txtHeroVolume.text = "%.0f kg".format(analytics.monthly_recycling_volume)
                        binding.txtHeroRevenue.text = "₹%.2f".format(analytics.revenue_summary)
                        binding.txtHeroCompleted.text = "${analytics.completed_pickups} Pickups"
                        
                        val ratingVal = analytics.customer_ratings?.rating ?: 4.8
                        val reviewCount = analytics.customer_ratings?.total_reviews ?: 0
                        binding.txtFactoryRating.text = "⭐ %.1f (%d Reviews)".format(ratingVal, reviewCount)

                        binding.cardKpiActive.statValue = analytics.active_pickups.toString()
                        binding.cardKpiInTransit.statValue = (analytics.active_pickups / 2).coerceAtLeast(1).toString()
                        binding.cardKpiCompleted.statValue = analytics.completed_pickups.toString()
                        binding.cardKpiPerformance.statValue = "${analytics.factory_performance_score}%"

                        binding.txtFactoryCo2Saved.text = "%.0f kg".format(analytics.co2_saved)
                        val treesVal = roundVal(analytics.co2_saved * 0.02)
                        binding.txtFactoryTreesSaved.text = "%.1f".format(treesVal)

                        if (analytics.revenue_trend.isNotEmpty()) {
                            binding.barChartRevenue.setData(analytics.revenue_trend)
                        }

                        if (analytics.category_distribution.isNotEmpty()) {
                            binding.pieChartCategories.setData(analytics.category_distribution)
                        }
                    }

                    // Bind Pickups List
                    val isListEmpty = !state.isLoading && state.filteredPickups.isEmpty()
                    binding.emptyStatePickups.visibility = if (isListEmpty) View.VISIBLE else View.GONE
                    binding.rvFactoryPickups.visibility = if (isListEmpty) View.GONE else View.VISIBLE
                    binding.txtQueueCount.text = "${state.filteredPickups.size} Pickups"

                    state.errorMessage?.let { msg ->
                        ReCSnackbar.make(binding.root, msg, ReCSnackbar.Variant.ERROR).show()
                    }
                }
            }
        }
    }

    private fun roundVal(valIn: Double): Double = Math.round(valIn * 10.0) / 10.0

    override fun onDestroyView() {
        binding.rvFactoryPickups.adapter = null
        super.onDestroyView()
        _binding = null
    }
}
