package com.recircle.app.ui.upload.step1

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.activityViewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.recyclerview.widget.GridLayoutManager
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.CategoryResponse
import com.recircle.app.databinding.FragmentStepCategoryBinding
import com.recircle.app.ui.categories.adapter.CategoryAdapter
import com.recircle.app.ui.upload.UploadViewModel
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class StepCategoryFragment : BaseFragment() {

    private var _binding: FragmentStepCategoryBinding? = null
    private val binding get() = _binding!!

    private val viewModel: UploadViewModel by activityViewModels()
    private lateinit var categoryAdapter: CategoryAdapter
    private var allCategories = listOf<CategoryResponse>()

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentStepCategoryBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupRecyclerView()
        setupListeners()
        observeViewModel()
    }

    private fun setupRecyclerView() {
        categoryAdapter = CategoryAdapter { selectedCategory ->
            viewModel.selectCategory(selectedCategory)
            viewModel.goToNextStep()
        }

        binding.rvStepCategories.layoutManager = GridLayoutManager(requireContext(), 2)
        binding.rvStepCategories.adapter = categoryAdapter
    }

    private fun setupListeners() {
        binding.inputCategorySearch.setOnTextChangedListener { query ->
            filterCategories(query)
        }

        binding.emptyCategoriesState.setOnClickListener {
            viewModel.loadCategories()
        }
    }

    private fun filterCategories(query: String) {
        val filtered = if (query.isBlank()) {
            allCategories
        } else {
            allCategories.filter {
                it.name.contains(query, ignoreCase = true) ||
                (it.description?.contains(query, ignoreCase = true) == true)
            }
        }
        categoryAdapter.submitList(filtered)
        binding.emptyCategoriesState.visibility = if (filtered.isEmpty()) View.VISIBLE else View.GONE
        binding.rvStepCategories.visibility = if (filtered.isEmpty()) View.GONE else View.VISIBLE
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.categoriesState.collect { state ->
                        when (state) {
                            is ApiResult.Loading -> {
                                binding.shimmerCategory.visibility = View.VISIBLE
                                binding.rvStepCategories.visibility = View.GONE
                                binding.emptyCategoriesState.visibility = View.GONE
                            }
                            is ApiResult.Success -> {
                                binding.shimmerCategory.visibility = View.GONE
                                allCategories = state.data
                                if (allCategories.isEmpty()) {
                                    binding.rvStepCategories.visibility = View.GONE
                                    binding.emptyCategoriesState.visibility = View.VISIBLE
                                } else {
                                    binding.emptyCategoriesState.visibility = View.GONE
                                    binding.rvStepCategories.visibility = View.VISIBLE
                                    categoryAdapter.submitList(allCategories)
                                }
                            }
                            is ApiResult.Error -> {
                                binding.shimmerCategory.visibility = View.GONE
                                binding.rvStepCategories.visibility = View.GONE
                                binding.emptyCategoriesState.visibility = View.VISIBLE
                            }
                        }
                    }
                }
            }
        }
    }

    override fun onDestroyView() {
        _binding?.rvStepCategories?.adapter = null
        super.onDestroyView()
        _binding = null
    }
}
