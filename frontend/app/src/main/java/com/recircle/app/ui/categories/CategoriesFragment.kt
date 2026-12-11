package com.recircle.app.ui.categories

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import androidx.recyclerview.widget.GridLayoutManager
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.databinding.DialogCategoryFilterBinding
import com.recircle.app.databinding.FragmentCategoriesBinding
import com.recircle.app.ui.categories.adapter.CategoryAdapter
import com.recircle.app.ui.components.ReCBottomSheet
import com.recircle.app.ui.components.ReCSnackbar
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class CategoriesFragment : BaseFragment() {

    private var _binding: FragmentCategoriesBinding? = null
    private val binding get() = _binding!!

    private val viewModel: CategoriesViewModel by viewModels()
    private lateinit var categoryAdapter: CategoryAdapter
    private var filterBottomSheet: ReCBottomSheet? = null
    private var filterBinding: DialogCategoryFilterBinding? = null

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentCategoriesBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupToolbar()
        setupRecyclerView()
        setupFilterDrawer()
        setupListeners()
        observeViewModel()
    }

    private fun setupToolbar() {
        binding.categoriesToolbar.onNavigationClickListener = {
            findNavController().navigateUp()
        }
    }

    private fun setupRecyclerView() {
        categoryAdapter = CategoryAdapter { category ->
            viewModel.onCategorySelected(category)
        }
        val isTablet = resources.configuration.smallestScreenWidthDp >= 600
        val spanCount = if (isTablet) 3 else 2
        binding.rvCategories.layoutManager = GridLayoutManager(requireContext(), spanCount)
        binding.rvCategories.adapter = categoryAdapter
    }

    private fun setupFilterDrawer() {
        filterBinding = DialogCategoryFilterBinding.inflate(layoutInflater)
        filterBottomSheet = ReCBottomSheet(requireContext()).apply {
            setContent(filterBinding!!.root)
        }

        filterBinding?.let { fBinding ->
            fBinding.chipSortAZ.setOnClickListener { selectSortOption(SortOption.A_TO_Z) }
            fBinding.chipSortZA.setOnClickListener { selectSortOption(SortOption.Z_TO_A) }
            fBinding.chipSortHighReward.setOnClickListener { selectSortOption(SortOption.HIGHEST_REWARD) }
            fBinding.chipSortLowReward.setOnClickListener { selectSortOption(SortOption.LOWEST_REWARD) }

            fBinding.btnResetFilter.setOnClickListener {
                selectSortOption(SortOption.A_TO_Z)
                viewModel.clearSearch()
                filterBottomSheet?.dismiss()
            }

            fBinding.btnApplyFilter.setOnClickListener {
                filterBottomSheet?.dismiss()
            }
        }

        binding.btnOpenFilter.setOnClickListener {
            filterBottomSheet?.show()
        }
    }

    private fun selectSortOption(option: SortOption) {
        viewModel.setSort(option)

        filterBinding?.let { fBinding ->
            fBinding.chipSortAZ.isSelected = (option == SortOption.A_TO_Z)
            fBinding.chipSortZA.isSelected = (option == SortOption.Z_TO_A)
            fBinding.chipSortHighReward.isSelected = (option == SortOption.HIGHEST_REWARD)
            fBinding.chipSortLowReward.isSelected = (option == SortOption.LOWEST_REWARD)
        }

        binding.layoutActiveFilter.visibility = View.VISIBLE
        binding.chipActiveSort.text = when (option) {
            SortOption.A_TO_Z -> "A → Z"
            SortOption.Z_TO_A -> "Z → A"
            SortOption.HIGHEST_REWARD -> "Highest Reward"
            SortOption.LOWEST_REWARD -> "Lowest Reward"
        }
    }

    private fun setupListeners() {
        binding.categoriesPullRefresh.setOnRefreshListener {
            viewModel.loadCategories(isRefresh = true)
        }

        binding.inputCategorySearch.setOnTextChangedListener { text ->
            viewModel.searchQuery.value = text
        }

        binding.emptyCategoriesState.setOnClickListener {
            viewModel.loadCategories()
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.uiState.collect { state ->
                        handleUiState(state)
                    }
                }

                launch {
                    viewModel.isRefreshing.collect { isRefreshing ->
                        binding.categoriesPullRefresh.isRefreshing = isRefreshing
                    }
                }

                launch {
                    viewModel.eventFlow.collect { event ->
                        handleEvent(event)
                    }
                }
            }
        }
    }

    private fun handleUiState(state: CategoriesUiState) {
        when (state) {
            is CategoriesUiState.Loading -> {
                binding.shimmerCategories.visibility = View.VISIBLE
                binding.rvCategories.visibility = View.GONE
                binding.emptyCategoriesState.visibility = View.GONE
            }
            is CategoriesUiState.Success -> {
                binding.shimmerCategories.visibility = View.GONE
                binding.emptyCategoriesState.visibility = View.GONE
                binding.rvCategories.visibility = View.VISIBLE
                categoryAdapter.submitList(state.categories)
            }
            is CategoriesUiState.Empty -> {
                binding.shimmerCategories.visibility = View.GONE
                binding.rvCategories.visibility = View.GONE
                binding.emptyCategoriesState.visibility = View.VISIBLE
            }
            is CategoriesUiState.Error -> {
                binding.shimmerCategories.visibility = View.GONE
                binding.rvCategories.visibility = View.GONE
                binding.emptyCategoriesState.visibility = View.VISIBLE
            }
        }
    }

    private fun handleEvent(event: CategoriesEvent) {
        when (event) {
            is CategoriesEvent.NavigateToUpload -> {
                ReCSnackbar.make(
                    binding.root,
                    "Selected category: ${event.categoryName}",
                    ReCSnackbar.Variant.SUCCESS
                ).show()
            }
            is CategoriesEvent.ShowSnackbar -> {
                val variant = if (event.isError) ReCSnackbar.Variant.ERROR else ReCSnackbar.Variant.SUCCESS
                ReCSnackbar.make(binding.root, event.message, variant).show()
            }
        }
    }

    override fun onDestroyView() {
        _binding?.rvCategories?.adapter = null
        super.onDestroyView()
        filterBottomSheet?.dismiss()
        filterBottomSheet = null
        filterBinding = null
        _binding = null
    }
}
