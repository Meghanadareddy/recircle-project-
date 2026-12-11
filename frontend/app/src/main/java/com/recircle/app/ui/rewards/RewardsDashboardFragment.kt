package com.recircle.app.ui.rewards

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import androidx.recyclerview.widget.LinearLayoutManager
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.data.model.response.RewardDashboardResponse
import com.recircle.app.databinding.FragmentRewardsDashboardBinding
import com.recircle.app.ui.rewards.adapter.RewardTransactionAdapter
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
open class RewardsDashboardFragment : BaseFragment() {

    private var _binding: FragmentRewardsDashboardBinding? = null
    private val binding get() = _binding!!

    private val viewModel: RewardsDashboardViewModel by viewModels()
    private lateinit var transactionAdapter: RewardTransactionAdapter

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentRewardsDashboardBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupRecyclerView()
        setupListeners()
        observeViewModel()
    }

    private fun setupRecyclerView() {
        transactionAdapter = RewardTransactionAdapter()
        binding.rvRecentRewardTransactions.layoutManager = LinearLayoutManager(requireContext())
        binding.rvRecentRewardTransactions.adapter = transactionAdapter
    }

    private fun setupListeners() {
        binding.toolbarRewardsDashboard.setNavigationOnClickListener {
            findNavController().popBackStack()
        }

        binding.pullRefreshRewardsDashboard.setOnRefreshListener {
            viewModel.loadDashboard(isSwipeToRefresh = true)
        }

        binding.emptyStateRewardsDashboard.setAction("Retry") {
            viewModel.loadDashboard()
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.uiState.collect { state ->
                        binding.pullRefreshRewardsDashboard.isRefreshing = state.isRefreshing
                        binding.shimmerRewardsDashboard.visibility = if (state.isLoading && !state.isRefreshing) View.VISIBLE else View.GONE
                        binding.emptyStateRewardsDashboard.visibility = if (state.errorMessage != null) View.VISIBLE else View.GONE
                        binding.containerRewardsContent.visibility = if (state.isLoading || state.errorMessage != null) View.GONE else View.VISIBLE

                        if (state.errorMessage != null) {
                            binding.emptyStateRewardsDashboard.bodyText = state.errorMessage
                        }

                        state.dashboard?.let { dashboard ->
                            bindDashboardData(dashboard)
                        }
                    }
                }
            }
        }
    }

    private fun bindDashboardData(dashboard: RewardDashboardResponse) {
        binding.txtHeroRewardPoints.text = "%,d".format(dashboard.reward_points)
        binding.txtHeroWalletBalance.text = "₹%.2f".format(dashboard.wallet_balance)

        binding.badgeHeroTier.text = "${dashboard.current_tier} Member"
        binding.txtLifetimePoints.text = "%,d".format(dashboard.lifetime_points_earned)
        binding.txtMonthlyRewards.text = "+${dashboard.monthly_rewards}"
        binding.txtCompletedPickups.text = "${dashboard.completed_pickups}"
        binding.txtLeaderboardRank.text = "#${dashboard.leaderboard_rank}"

        transactionAdapter.submitList(dashboard.recent_transactions)
        binding.emptyStateTransactions.visibility = if (dashboard.recent_transactions.isEmpty()) View.VISIBLE else View.GONE
    }

    override fun onDestroyView() {
        binding.rvRecentRewardTransactions.adapter = null
        super.onDestroyView()
        _binding = null
    }
}
