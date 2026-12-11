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
import androidx.paging.LoadState
import androidx.recyclerview.widget.LinearLayoutManager
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.databinding.FragmentAvailableWasteBinding
import com.recircle.app.ui.components.ReCChip
import com.recircle.app.ui.components.ReCSnackbar
import com.recircle.app.ui.factories.adapter.AvailableWasteAdapter
import com.recircle.app.ui.factories.dialog.AvailableWasteFilterBottomSheet
import com.recircle.app.ui.factories.dialog.AvailableWasteSortBottomSheet
import com.recircle.app.ui.listings.adapter.ListingLoadStateAdapter
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch

@AndroidEntryPoint
class AvailableWasteFragment : BaseFragment() {

    private var _binding: FragmentAvailableWasteBinding? = null
    private val binding get() = _binding!!

    private val viewModel: AvailableWasteViewModel by viewModels()
    private lateinit var wasteAdapter: AvailableWasteAdapter

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentAvailableWasteBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupToolbar()
        setupRecyclerView()
        setupListeners()
        observeViewModel()
    }

    private fun setupToolbar() {
        binding.availableWasteToolbar.setNavigationOnClickListener {
            findNavController().navigateUp()
        }

        binding.availableWasteToolbar.clearAllActions()
        binding.availableWasteToolbar.apply {
            addAction(R.drawable.ic_filter) {
                openFilterBottomSheet()
            }
            addAction(R.drawable.ic_sort) {
                openSortBottomSheet()
            }
        }
    }

    private fun safeNavigate(resId: Int, bundle: Bundle? = null) {
        try {
            findNavController().navigate(resId, bundle)
        } catch (e: Exception) {
            ReCSnackbar.make(binding.root, "Unable to open requested screen.", ReCSnackbar.Variant.ERROR).show()
        }
    }

    private fun setupRecyclerView() {
        wasteAdapter = AvailableWasteAdapter(
            onDetailsClick = { listing ->
                val bundle = Bundle().apply {
                    putInt("listingId", listing.idInt)
                }
                safeNavigate(R.id.wasteDetailFragment, bundle)
            },
            onRequestPickupClick = { listing ->
                val bundle = Bundle().apply {
                    putInt("listingId", listing.idInt)
                }
                safeNavigate(R.id.wasteDetailFragment, bundle)
            },
            onLocationClick = { listing ->
                val lat = listing.pickup_latitude ?: 17.3850
                val lng = listing.pickup_longitude ?: 78.4867
                val label = listing.title.ifBlank { "Waste Collection Point" }
                com.recircle.app.core.utils.NavigationUtils.launchGoogleMapsNavigation(requireContext(), lat, lng, label)
            },
            onChatClick = { listing ->
                val bundle = Bundle().apply {
                    putInt("pickupId", listing.idInt)
                }
                safeNavigate(R.id.chatFragment, bundle)
            }
        )

        binding.rvAvailableWaste.apply {
            layoutManager = LinearLayoutManager(requireContext())
            adapter = wasteAdapter.withLoadStateHeaderAndFooter(
                header = ListingLoadStateAdapter { wasteAdapter.retry() },
                footer = ListingLoadStateAdapter { wasteAdapter.retry() }
            )
            setHasFixedSize(true)
        }
    }

    private fun setupCategoryChips(categories: List<com.recircle.app.data.model.response.CategoryResponse>) {
        binding.layoutAvailableCategoryChips.removeAllViews()

        val density = resources.displayMetrics.density
        val margin = (6 * density).toInt()

        val allChip = ReCChip(requireContext()).apply {
            text = "All Categories"
            isSelectedState = (viewModel.uiState.value.selectedCategoryId == null)
            setOnClickListener {
                viewModel.selectCategory(null)
            }
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply {
                rightMargin = margin
            }
        }
        binding.layoutAvailableCategoryChips.addView(allChip)

        categories.forEach { category ->
            val chip = ReCChip(requireContext()).apply {
                text = category.name
                isSelectedState = (viewModel.uiState.value.selectedCategoryId == category.id)
                setOnClickListener {
                    viewModel.selectCategory(category.id)
                }
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.WRAP_CONTENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply {
                    rightMargin = margin
                }
            }
            binding.layoutAvailableCategoryChips.addView(chip)
        }
    }

    private fun setupListeners() {
        binding.pullRefreshAvailableWaste.setOnRefreshListener {
            wasteAdapter.refresh()
        }

        binding.inputSearchAvailableWaste.onSearchQueryChanged = { query ->
            viewModel.setSearchQuery(query)
        }

        binding.fabFilterAvailableWaste.setOnClickListener {
            openFilterBottomSheet()
        }

        binding.btnClearFilterSummary.setOnClickListener {
            viewModel.resetAllFilters()
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.uiState.collect { state ->
                        setupCategoryChips(state.categories)

                        // Update Active Filter Summary Bar
                        if (state.hasActiveFilters && state.filterSummaryText.isNotBlank()) {
                            binding.layoutActiveFilterSummary.visibility = View.VISIBLE
                            binding.txtActiveFilterSummary.text = state.filterSummaryText
                        } else {
                            binding.layoutActiveFilterSummary.visibility = View.GONE
                        }
                    }
                }

                launch {
                    viewModel.availableWastePagingFlow.collectLatest { pagingData ->
                        wasteAdapter.submitData(pagingData)
                    }
                }

                launch {
                    wasteAdapter.loadStateFlow.collectLatest { loadState ->
                        binding.pullRefreshAvailableWaste.isRefreshing = (
                            loadState.refresh is LoadState.Loading && wasteAdapter.itemCount > 0
                        )

                        val isInitialLoading = loadState.refresh is LoadState.Loading && wasteAdapter.itemCount == 0
                        binding.shimmerAvailableWaste.visibility = if (isInitialLoading) View.VISIBLE else View.GONE

                        val isListEmpty = loadState.refresh is LoadState.NotLoading && wasteAdapter.itemCount == 0
                        binding.emptyStateAvailableWaste.visibility = if (isListEmpty) View.VISIBLE else View.GONE
                        binding.rvAvailableWaste.visibility = if (isListEmpty) View.GONE else View.VISIBLE

                        if (loadState.refresh is LoadState.Error) {
                            val errorState = loadState.refresh as LoadState.Error
                            ReCSnackbar.make(
                                binding.root,
                                errorState.error.message ?: "Failed to load waste listings. Tap to retry.",
                                ReCSnackbar.Variant.ERROR
                            ).apply {
                                setAction("Retry") { wasteAdapter.retry() }
                            }.show()
                        }
                    }
                }
            }
        }
    }

    private fun openFilterBottomSheet() {
        val currentState = viewModel.uiState.value
        AvailableWasteFilterBottomSheet(
            context = requireContext(),
            currentStatus = currentState.statusFilter,
            currentMinWeight = currentState.minWeightKg,
            currentMaxWeight = currentState.maxWeightKg,
            currentMaxDistance = currentState.maxDistanceKm,
            onApplyFilters = { status, minW, maxW, maxDist ->
                viewModel.setFilters(status, minW, maxW, maxDist)
            },
            onResetFilters = {
                viewModel.resetAllFilters()
            }
        ).show()
    }

    private fun openSortBottomSheet() {
        val currentState = viewModel.uiState.value
        AvailableWasteSortBottomSheet(
            context = requireContext(),
            currentSort = currentState.sortOption,
            onSortSelected = { sortOption ->
                viewModel.setSortOption(sortOption)
            }
        ).show()
    }

    override fun onDestroyView() {
        binding.rvAvailableWaste.adapter = null
        super.onDestroyView()
        _binding = null
    }
}
