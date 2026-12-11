package com.recircle.app.ui.wallet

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
import androidx.recyclerview.widget.LinearLayoutManager
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.data.model.response.RewardDashboardResponse
import com.recircle.app.data.model.response.RewardTransactionItem
import com.recircle.app.databinding.FragmentWalletBinding
import com.recircle.app.ui.components.ReCChip
import com.recircle.app.ui.wallet.adapter.WalletTransactionAdapter
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class WalletFragment : BaseFragment() {

    private var _binding: FragmentWalletBinding? = null
    private val binding get() = _binding!!

    private val viewModel: WalletViewModel by viewModels()
    private lateinit var transactionAdapter: WalletTransactionAdapter

    private val filterList = listOf("All", "Credits", "Debits", "Redeemed", "Pending", "Completed")

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentWalletBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupRecyclerView()
        setupListeners()
        observeViewModel()
    }

    private fun setupRecyclerView() {
        transactionAdapter = WalletTransactionAdapter { transaction ->
            viewModel.selectTransaction(transaction)
            showTransactionBottomSheet(transaction)
        }
        binding.rvWalletTransactions.layoutManager = LinearLayoutManager(requireContext())
        binding.rvWalletTransactions.adapter = transactionAdapter
    }

    private fun setupListeners() {
        binding.toolbarWallet.setNavigationOnClickListener {
            findNavController().popBackStack()
        }

        binding.pullRefreshWallet.setOnRefreshListener {
            viewModel.loadWallet(isSwipeToRefresh = true)
        }

        binding.emptyStateWallet.setAction("Retry") {
            viewModel.loadWallet()
        }

        binding.inputSearchTransactions.setOnTextChangedListener { query ->
            viewModel.setSearchQuery(query)
        }

        binding.btnSheetClose.setOnClickListener {
            binding.cardTransactionBottomSheet.visibility = View.GONE
        }

        binding.btnSheetDone.setOnClickListener {
            binding.cardTransactionBottomSheet.visibility = View.GONE
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.uiState.collect { state ->
                        binding.pullRefreshWallet.isRefreshing = state.isRefreshing
                        binding.shimmerWallet.visibility = if (state.isLoading && !state.isRefreshing) View.VISIBLE else View.GONE
                        binding.emptyStateWallet.visibility = if (state.errorMessage != null) View.VISIBLE else View.GONE
                        binding.containerWalletContent.visibility = if (state.isLoading || state.errorMessage != null) View.GONE else View.VISIBLE

                        if (state.errorMessage != null) {
                            binding.emptyStateWallet.bodyText = state.errorMessage
                        }

                        state.wallet?.let { wallet ->
                            bindWalletData(wallet)
                        }

                        transactionAdapter.submitList(state.filteredTransactions)
                        binding.emptyStateTransactions.visibility = if (!state.isLoading && state.filteredTransactions.isEmpty()) View.VISIBLE else View.GONE
                    }
                }

                launch {
                    viewModel.selectedFilter.collect { filter ->
                        renderFilterChips(filter)
                    }
                }
            }
        }
    }

    private fun bindWalletData(wallet: RewardDashboardResponse) {
        binding.txtWalletBalance.text = "₹%.2f".format(wallet.wallet_balance)
        binding.txtRewardPoints.text = "%,d pts".format(wallet.reward_points)
        binding.txtMonthlyRewards.text = "+${wallet.monthly_rewards}"
        binding.txtLifetimeEarnings.text = "%,d pts".format(wallet.lifetime_points_earned)
        binding.badgeWalletTier.text = "${wallet.current_tier} Member"

        binding.txtCompletedPickups.text = "${wallet.completed_pickups}"
        binding.txtLeaderboardRank.text = "#${wallet.leaderboard_rank}"
    }

    private fun renderFilterChips(currentFilter: String) {
        binding.layoutWalletFilterChips.removeAllViews()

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
            binding.layoutWalletFilterChips.addView(chip)
        }
    }

    private fun showTransactionBottomSheet(tx: RewardTransactionItem) {
        binding.cardTransactionBottomSheet.visibility = View.VISIBLE

        binding.txtSheetTxId.text = "Transaction ID: #${tx.id}"
        binding.txtSheetTxTitle.text = tx.description ?: "Pickup Reward #${tx.id}"
        binding.txtSheetTxDate.text = "Date: ${tx.created_at?.take(10) ?: "Recent"}"
        binding.txtSheetTxDescription.text = "Ledger type: ${tx.type}. Category: ${tx.category ?: "Recycling Reward"}."

        val amt = tx.amount
        if (amt != null && amt != 0.0) {
            val prefix = if (amt > 0) "+" else ""
            binding.txtSheetTxAmount.text = "$prefix₹%.2f".format(amt)
            binding.txtSheetTxAmount.setTextColor(if (amt > 0) Color.parseColor("#00E676") else Color.parseColor("#EF4444"))
        } else {
            binding.txtSheetTxAmount.text = "₹0.00"
            binding.txtSheetTxAmount.setTextColor(Color.parseColor("#A1A1AA"))
        }

        val pts = tx.points
        if (pts != 0) {
            val prefix = if (pts > 0) "+" else ""
            binding.txtSheetTxPoints.text = "$prefix$pts pts"
            binding.txtSheetTxPoints.visibility = View.VISIBLE
        } else {
            binding.txtSheetTxPoints.visibility = View.GONE
        }
    }

    override fun onDestroyView() {
        binding.rvWalletTransactions.adapter = null
        super.onDestroyView()
        _binding = null
    }
}
