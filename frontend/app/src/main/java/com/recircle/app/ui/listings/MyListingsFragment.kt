package com.recircle.app.ui.listings

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import androidx.paging.LoadState
import androidx.recyclerview.widget.LinearLayoutManager
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.data.model.response.UserStatsResponse
import com.recircle.app.databinding.FragmentMyListingsBinding
import com.recircle.app.ui.components.ReCSnackbar
import com.recircle.app.ui.listings.adapter.HorizontalStatItem
import com.recircle.app.ui.listings.adapter.HorizontalStatsAdapter
import com.recircle.app.ui.listings.adapter.ListingLoadStateAdapter
import com.recircle.app.ui.listings.adapter.ListingPagingAdapter
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch

@AndroidEntryPoint
class MyListingsFragment : BaseFragment() {

    private var _binding: FragmentMyListingsBinding? = null
    private val binding get() = _binding!!

    private val viewModel: MyListingsViewModel by viewModels()

    private lateinit var pagingAdapter: ListingPagingAdapter
    private lateinit var statsAdapter: HorizontalStatsAdapter

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentMyListingsBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupRecyclerViews()
        setupFilterChips()
        setupListeners()
        observeViewModel()
    }

    private fun setupRecyclerViews() {
        statsAdapter = HorizontalStatsAdapter()
        binding.rvHorizontalStats.layoutManager = LinearLayoutManager(requireContext(), LinearLayoutManager.HORIZONTAL, false)
        binding.rvHorizontalStats.adapter = statsAdapter

        pagingAdapter = ListingPagingAdapter(
            onDetailsClick = { item ->
                val bundle = Bundle().apply {
                    putInt("listingId", item.idInt)
                }
                findNavController().navigate(R.id.wasteDetailFragment, bundle)
            },
            onEditClick = { item ->
                ReCSnackbar.make(binding.root, "Editing ${item.title}", ReCSnackbar.Variant.INFORMATION).show()
            },
            onTrackClick = { item ->
                val bundle = Bundle().apply {
                    putInt("listingId", item.idInt)
                }
                findNavController().navigate(R.id.wasteDetailFragment, bundle)
            },
            onDeleteClick = { item ->
                viewModel.deleteListing(item.idInt)
            }
        )

        binding.rvMyListings.layoutManager = LinearLayoutManager(requireContext())
        binding.rvMyListings.adapter = pagingAdapter.withLoadStateFooter(
            footer = ListingLoadStateAdapter { pagingAdapter.retry() }
        )

        pagingAdapter.addLoadStateListener { loadState ->
            val isInitialLoading = loadState.refresh is LoadState.Loading
            val isInitialError = loadState.refresh is LoadState.Error
            val isEmpty = loadState.refresh is LoadState.NotLoading && pagingAdapter.itemCount == 0

            binding.shimmerListings.visibility = if (isInitialLoading) View.VISIBLE else View.GONE
            binding.emptyStateListings.visibility = if (isEmpty) View.VISIBLE else View.GONE
            binding.rvMyListings.visibility = if (isInitialLoading || isEmpty) View.GONE else View.VISIBLE

            if (isInitialError) {
                val err = (loadState.refresh as LoadState.Error).error
                ReCSnackbar.make(binding.root, err.localizedMessage ?: "Failed to load listings.", ReCSnackbar.Variant.ERROR).show()
            }
        }
    }

    private fun setupFilterChips() {
        val statusList = listOf(
            "All" to "All",
            "Draft" to "draft",
            "Requested" to "requested",
            "Scheduled" to "scheduled",
            "In Transit" to "in_transit",
            "Completed" to "completed",
            "Cancelled" to "cancelled"
        )

        renderFilterChips(statusList, "All")
    }

    private fun renderFilterChips(statusList: List<Pair<String, String>>, currentStatus: String) {
        binding.layoutFilterChips.removeAllViews()

        val density = resources.displayMetrics.density
        val margin = (6 * density).toInt()

        statusList.forEach { (label, statusVal) ->
            val isSelected = (currentStatus == statusVal || (currentStatus == "All" && label == "All"))
            val chip = com.recircle.app.ui.components.ReCChip(requireContext()).apply {
                text = label
                isSelectedState = isSelected
                setOnClickListener {
                    viewModel.setStatusFilter(statusVal)
                    renderFilterChips(statusList, statusVal)
                }
                layoutParams = android.widget.LinearLayout.LayoutParams(
                    android.widget.LinearLayout.LayoutParams.WRAP_CONTENT,
                    android.widget.LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply {
                    rightMargin = margin
                }
            }
            binding.layoutFilterChips.addView(chip)
        }
    }

    private fun setupListeners() {
        binding.pullRefreshListings.setOnRefreshListener {
            pagingAdapter.refresh()
            viewModel.loadUserStats()
            binding.pullRefreshListings.isRefreshing = false
        }

        binding.inputSearchListings.setOnTextChangedListener { query ->
            viewModel.setSearchQuery(query)
        }

        binding.emptyStateListings.setAction("Create Listing") {
            findNavController().navigate(R.id.uploadWizardFragment)
        }

        binding.fabCreateListing.setOnClickListener {
            findNavController().navigate(R.id.uploadWizardFragment)
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.listingsPagingFlow.collectLatest { pagingData ->
                        pagingAdapter.submitData(pagingData)
                    }
                }

                launch {
                    viewModel.statsState.collect { stats ->
                        updateStatsCards(stats)
                    }
                }

                launch {
                    viewModel.eventFlow.collect { event ->
                        when (event) {
                            is MyListingsViewModel.ListingsEvent.ShowSnackbar -> {
                                val variant = if (event.isError) ReCSnackbar.Variant.ERROR else ReCSnackbar.Variant.SUCCESS
                                ReCSnackbar.make(binding.root, event.message, variant).show()
                            }
                            is MyListingsViewModel.ListingsEvent.RefreshListings -> {
                                pagingAdapter.refresh()
                            }
                        }
                    }
                }
            }
        }
    }

    private fun updateStatsCards(stats: UserStatsResponse?) {
        val total = stats?.total_listings ?: 0
        val pending = stats?.pending_pickups ?: 0
        val completed = stats?.completed_pickups ?: 0
        val rewards = stats?.reward_points ?: 0
        val carbon = "${stats?.environmental_impact?.carbon_offset_saved_kg?.toInt() ?: 0} kg"

        val statItems = listOf(
            HorizontalStatItem("Total Listings", total.toString(), R.drawable.ic_recycle),
            HorizontalStatItem("Pending", pending.toString(), R.drawable.ic_clock),
            HorizontalStatItem("Completed", completed.toString(), R.drawable.ic_check),
            HorizontalStatItem("Rewards", rewards.toString(), R.drawable.ic_leaf),
            HorizontalStatItem("Carbon Saved", carbon, R.drawable.ic_leaf)
        )
        statsAdapter.submitList(statItems)
    }

    override fun onDestroyView() {
        binding.rvMyListings.adapter = null
        binding.rvHorizontalStats.adapter = null
        super.onDestroyView()
        _binding = null
    }
}
