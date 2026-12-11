package com.recircle.app.ui.requests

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
import com.recircle.app.databinding.FragmentRequestStatusBinding
import com.recircle.app.ui.components.ReCChip
import com.recircle.app.ui.listings.adapter.ListingLoadStateAdapter
import com.recircle.app.ui.requests.adapter.RequestPagingAdapter
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch

@AndroidEntryPoint
class RequestStatusFragment : BaseFragment() {

    private var _binding: FragmentRequestStatusBinding? = null
    private val binding get() = _binding!!

    private val viewModel: RequestStatusViewModel by viewModels()
    private lateinit var pagingAdapter: RequestPagingAdapter

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentRequestStatusBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupRecyclerView()
        setupFilterChips()
        setupListeners()
        observeViewModel()
    }

    private fun setupRecyclerView() {
        pagingAdapter = RequestPagingAdapter(
            onDetailsClick = { request ->
                val listingId = request.waste_listing_id ?: request.idInt
                val bundle = Bundle().apply {
                    putInt("listingId", listingId)
                }
                findNavController().navigate(R.id.wasteDetailFragment, bundle)
            },
            onTrackClick = { request ->
                val pickupId = request.idInt
                val bundle = Bundle().apply {
                    putInt("pickupId", pickupId)
                }
                findNavController().navigate(R.id.liveTrackingFragment, bundle)
            }
        )

        binding.rvRequests.layoutManager = LinearLayoutManager(requireContext())
        binding.rvRequests.adapter = pagingAdapter.withLoadStateHeaderAndFooter(
            header = ListingLoadStateAdapter { pagingAdapter.retry() },
            footer = ListingLoadStateAdapter { pagingAdapter.retry() }
        )
    }

    private fun setupFilterChips() {
        binding.layoutStatusFilterChips.removeAllViews()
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
                isSelectedState = viewModel.statusFilter.value == statusValue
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
            binding.layoutStatusFilterChips.addView(chip)
        }
    }

    private fun setupListeners() {
        binding.pullRefreshRequests.setOnRefreshListener {
            pagingAdapter.refresh()
        }

        binding.inputSearchRequests.setOnTextChangedListener { query ->
            viewModel.setSearchQuery(query)
        }

        binding.emptyStateRequests.setAction("Create Listing") {
            findNavController().navigate(R.id.uploadWizardFragment)
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.requestsPagingFlow.collectLatest { pagingData ->
                        pagingAdapter.submitData(pagingData)
                    }
                }

                launch {
                    pagingAdapter.loadStateFlow.collectLatest { loadState ->
                        binding.pullRefreshRequests.isRefreshing = loadState.refresh is LoadState.Loading && pagingAdapter.itemCount > 0
                        binding.shimmerRequests.visibility = if (loadState.refresh is LoadState.Loading && pagingAdapter.itemCount == 0) View.VISIBLE else View.GONE

                        val isListEmpty = loadState.refresh is LoadState.NotLoading && pagingAdapter.itemCount == 0
                        binding.emptyStateRequests.visibility = if (isListEmpty) View.VISIBLE else View.GONE
                        binding.rvRequests.visibility = if (isListEmpty) View.GONE else View.VISIBLE
                    }
                }
            }
        }
    }

    override fun onDestroyView() {
        binding.rvRequests.adapter = null
        super.onDestroyView()
        _binding = null
    }
}
