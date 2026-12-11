package com.recircle.app.ui.history

import android.graphics.Color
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
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.data.model.response.RewardDashboardResponse
import com.recircle.app.data.model.response.RewardTransactionItem
import com.recircle.app.databinding.FragmentTransactionHistoryBinding
import com.recircle.app.ui.components.ReCChip
import com.recircle.app.ui.history.adapter.TransactionPagingAdapter
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch

@AndroidEntryPoint
class TransactionHistoryFragment : BaseFragment() {

    private var _binding: FragmentTransactionHistoryBinding? = null
    private val binding get() = _binding!!

    private val viewModel: TransactionHistoryViewModel by viewModels()
    private lateinit var pagingAdapter: TransactionPagingAdapter

    private val filterList = listOf("All", "Credits", "Debits", "Rewards", "Pending", "Completed")

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentTransactionHistoryBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupRecyclerView()
        setupListeners()
        observeViewModel()
    }

    private fun setupRecyclerView() {
        pagingAdapter = TransactionPagingAdapter { transaction ->
            viewModel.selectTransaction(transaction)
            showTransactionBottomSheet(transaction)
        }
        binding.rvTransactionHistory.layoutManager = LinearLayoutManager(requireContext())
        binding.rvTransactionHistory.adapter = pagingAdapter

        pagingAdapter.addLoadStateListener { loadState ->
            val b = _binding ?: return@addLoadStateListener
            val isLoading = loadState.refresh is LoadState.Loading
            val isError = loadState.refresh is LoadState.Error
            val isEmpty = loadState.refresh is LoadState.NotLoading && pagingAdapter.itemCount == 0

            if (!isLoading) {
                b.pullRefreshHistory.isRefreshing = false
            }

            b.shimmerHistory.visibility = if (isLoading && pagingAdapter.itemCount == 0) View.VISIBLE else View.GONE
            b.rvTransactionHistory.visibility = if (pagingAdapter.itemCount > 0) View.VISIBLE else View.GONE
            b.emptyStateHistory.visibility = if ((isEmpty || isError) && !isLoading) View.VISIBLE else View.GONE
            if (isError) {
                b.emptyStateHistory.title = "Unable to Load Ledger"
                b.emptyStateHistory.bodyText = (loadState.refresh as LoadState.Error).error.localizedMessage
                    ?: "Please check your connection and tap Refresh."
            } else if (isEmpty) {
                b.emptyStateHistory.title = "No Transactions Yet"
                b.emptyStateHistory.bodyText = "Your completed pickups and reward activity will appear here."
            }
        }
    }

    private fun setupListeners() {
        binding.toolbarHistory.setNavigationOnClickListener {
            findNavController().popBackStack()
        }

        binding.pullRefreshHistory.setOnRefreshListener {
            pagingAdapter.refresh()
            viewModel.loadWalletSummary()
        }

        binding.emptyStateHistory.setAction("Retry") {
            pagingAdapter.retry()
            viewModel.loadWalletSummary()
        }

        binding.inputSearchHistory.setOnTextChangedListener { query ->
            viewModel.setSearchQuery(query)
        }

        binding.scrollHistory.setOnScrollChangeListener { _, _, scrollY, _, _ ->
            binding.btnScrollToTop.visibility = if (scrollY > 400) View.VISIBLE else View.GONE
        }

        binding.btnScrollToTop.setOnClickListener {
            binding.scrollHistory.smoothScrollTo(0, 0)
        }

        binding.btnHistorySheetClose.setOnClickListener {
            binding.cardHistoryBottomSheet.visibility = View.GONE
        }

        binding.btnHistorySheetDone.setOnClickListener {
            binding.cardHistoryBottomSheet.visibility = View.GONE
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.uiState.collect { state ->
                        state.walletSummary?.let { summary ->
                            bindSummaryData(summary)
                        }
                        renderFilterChips(state.selectedFilter)
                    }
                }

                launch {
                    viewModel.transactionsPagingFlow.collectLatest { pagingData ->
                        pagingAdapter.submitData(pagingData)
                    }
                }
            }
        }
    }

    private fun bindSummaryData(summary: RewardDashboardResponse) {
        binding.txtSummaryBalance.text = "₹%.2f".format(summary.wallet_balance)
        binding.txtSummaryPoints.text = "%,d pts".format(summary.reward_points)
        binding.txtSummaryLifetime.text = "%,d pts".format(summary.lifetime_points_earned)
    }

    private fun renderFilterChips(currentFilter: String) {
        binding.layoutHistoryFilterChips.removeAllViews()

        val density = resources.displayMetrics.density
        val margin = (6 * density).toInt()

        filterList.forEach { filterName ->
            val isSelected = (currentFilter == filterName)
            val chip = ReCChip(requireContext()).apply {
                text = filterName
                isSelectedState = isSelected
                setOnClickListener {
                    viewModel.selectFilter(filterName)
                }
                layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
                    rightMargin = margin
                }
            }
            binding.layoutHistoryFilterChips.addView(chip)
        }
    }

    private fun showTransactionBottomSheet(tx: RewardTransactionItem) {
        binding.cardHistoryBottomSheet.visibility = View.VISIBLE

        binding.txtHistorySheetId.text = "Transaction ID: #${tx.id}"
        binding.txtHistorySheetTitle.text = tx.description ?: "Pickup Reward #${tx.id}"
        binding.txtHistorySheetDate.text = "Date: ${tx.created_at?.take(10) ?: "Recent"}"
        binding.txtHistorySheetDescription.text = "Ledger type: ${tx.type}. Category: ${tx.category ?: "Recycling Reward"}."

        val amt = tx.amount
        if (amt != null && amt != 0.0) {
            val prefix = if (amt > 0) "+" else ""
            binding.txtHistorySheetAmount.text = "$prefix₹%.2f".format(amt)
            binding.txtHistorySheetAmount.setTextColor(if (amt > 0) Color.parseColor("#00E676") else Color.parseColor("#EF4444"))
        } else {
            binding.txtHistorySheetAmount.text = "₹0.00"
            binding.txtHistorySheetAmount.setTextColor(Color.parseColor("#A1A1AA"))
        }

        val pts = tx.points
        if (pts != 0) {
            val prefix = if (pts > 0) "+" else ""
            binding.txtHistorySheetPoints.text = "$prefix$pts pts"
            binding.txtHistorySheetPoints.visibility = View.VISIBLE
        } else {
            binding.txtHistorySheetPoints.visibility = View.GONE
        }
    }

    override fun onDestroyView() {
        binding.rvTransactionHistory.adapter = null
        super.onDestroyView()
        _binding = null
    }
}
