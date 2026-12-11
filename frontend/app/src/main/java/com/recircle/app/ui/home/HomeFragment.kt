package com.recircle.app.ui.home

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
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.data.model.response.NotificationItemResponse
import com.recircle.app.data.model.response.UserStatsResponse
import com.recircle.app.data.model.response.WasteItemResponse
import com.recircle.app.databinding.FragmentHomeBinding
import com.recircle.app.ui.components.ReCSnackbar
import com.recircle.app.ui.home.adapter.RecentNotificationAdapter
import com.recircle.app.ui.home.adapter.RecentWasteAdapter
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class HomeFragment : BaseFragment() {

    private var _binding: FragmentHomeBinding? = null
    private val binding get() = _binding!!

    private val viewModel: HomeViewModel by viewModels()

    private lateinit var wasteAdapter: RecentWasteAdapter
    private lateinit var notificationAdapter: RecentNotificationAdapter

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentHomeBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupRecyclerViews()
        setupListeners()
        observeViewModel()
    }

    override fun onResume() {
        super.onResume()
        viewModel.loadHomeData(isSwipeToRefresh = true)
    }

    private fun setupRecyclerViews() {
        wasteAdapter = RecentWasteAdapter { waste ->
            val bundle = Bundle().apply {
                putInt("listingId", waste.idInt)
            }
            findNavController().navigate(R.id.wasteDetailFragment, bundle)
        }
        binding.rvRecentWaste.layoutManager = LinearLayoutManager(requireContext())
        binding.rvRecentWaste.adapter = wasteAdapter

        notificationAdapter = RecentNotificationAdapter { notif ->
            findNavController().navigate(R.id.notificationsFragment)
        }
        binding.rvRecentNotifications.layoutManager = LinearLayoutManager(requireContext())
        binding.rvRecentNotifications.adapter = notificationAdapter
    }

    private fun setupListeners() {
        binding.homeToolbar.clearAllActions()
        binding.homeToolbar.addNotificationAction {
            findNavController().navigate(R.id.notificationsFragment)
        }

        binding.homePullRefresh.setOnRefreshListener {
            viewModel.loadHomeData(isSwipeToRefresh = true)
        }

        binding.emptyWasteState.setAction("Upload Waste") {
            findNavController().navigate(R.id.createListingFragment)
        }

        binding.btnQuickUpload.setOnClickListener {
            findNavController().navigate(R.id.createListingFragment)
        }

        binding.btnQuickRequests.setOnClickListener {
            findNavController().navigate(R.id.requestStatusFragment)
        }

        binding.btnQuickFactories.setOnClickListener {
            findNavController().navigate(R.id.factoryMapFragment)
        }

        binding.btnQuickRewards.setOnClickListener {
            findNavController().navigate(R.id.walletFragment)
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.currentUser.collect { user ->
                        val name = user?.name ?: "User"
                        binding.txtWelcomeGreeting.text = "Good Morning,\n$name"
                        binding.homeToolbar.setSubtitle("Welcome back, $name")
                        binding.avatarHomeProfile.setName(name)
                    }
                }

                launch {
                    viewModel.isRefreshing.collect { isRefreshing ->
                        binding.homePullRefresh.isRefreshing = isRefreshing
                    }
                }

                launch {
                    viewModel.statsState.collect { state ->
                        handleStatsState(state)
                    }
                }

                launch {
                    viewModel.wasteState.collect { state ->
                        handleWasteState(state)
                    }
                }

                launch {
                    viewModel.notificationsState.collect { state ->
                        handleNotificationsState(state)
                    }
                }
            }
        }
    }

    private fun handleStatsState(state: SectionState<UserStatsResponse>) {
        when (state) {
            is SectionState.Success -> {
                val stats = state.data
                val recycledKg = stats.environmental_impact?.total_weight_recycled_kg ?: 0.0
                binding.txtStatTotalWaste.text = if (recycledKg > 0) "%.1f KG".format(recycledKg) else "${stats.total_listings}"
                binding.txtStatPending.text = stats.completed_pickups.toString()
                binding.txtStatRewards.text = stats.reward_points.toString()
                binding.txtStatWallet.text = "₹%.2f".format(stats.wallet_balance)

                val co2 = stats.environmental_impact?.carbon_offset_saved_kg ?: (recycledKg * 1.5)
                val trees = stats.environmental_impact?.trees_saved ?: (recycledKg * 0.05)

                binding.txtCo2Saved.text = "%.1f kg".format(co2)
                binding.txtTreesSaved.text = "%.1f".format(trees)
            }
            else -> {}
        }
    }

    private fun handleWasteState(state: SectionState<List<WasteItemResponse>>) {
        when (state) {
            is SectionState.Loading -> {
                binding.shimmerWaste.visibility = View.VISIBLE
                binding.rvRecentWaste.visibility = View.GONE
                binding.emptyWasteState.visibility = View.GONE
            }
            is SectionState.Success -> {
                binding.shimmerWaste.visibility = View.GONE
                val list = state.data
                if (list.isEmpty()) {
                    binding.rvRecentWaste.visibility = View.GONE
                    binding.emptyWasteState.visibility = View.VISIBLE
                } else {
                    binding.emptyWasteState.visibility = View.GONE
                    binding.rvRecentWaste.visibility = View.VISIBLE
                    wasteAdapter.submitList(list)
                }
            }
            is SectionState.Error -> {
                binding.shimmerWaste.visibility = View.GONE
                binding.rvRecentWaste.visibility = View.GONE
                binding.emptyWasteState.visibility = View.VISIBLE
            }
        }
    }

    private fun handleNotificationsState(state: SectionState<List<NotificationItemResponse>>) {
        when (state) {
            is SectionState.Loading -> {
                binding.shimmerNotifications.visibility = View.VISIBLE
                binding.rvRecentNotifications.visibility = View.GONE
                binding.emptyNotificationsState.visibility = View.GONE
            }
            is SectionState.Success -> {
                binding.shimmerNotifications.visibility = View.GONE
                val list = state.data
                if (list.isEmpty()) {
                    binding.rvRecentNotifications.visibility = View.GONE
                    binding.emptyNotificationsState.visibility = View.VISIBLE
                } else {
                    binding.emptyNotificationsState.visibility = View.GONE
                    binding.rvRecentNotifications.visibility = View.VISIBLE
                    notificationAdapter.submitList(list)
                }
            }
            is SectionState.Error -> {
                binding.shimmerNotifications.visibility = View.GONE
                binding.rvRecentNotifications.visibility = View.GONE
                binding.emptyNotificationsState.visibility = View.VISIBLE
            }
        }
    }

    override fun onDestroyView() {
        _binding?.rvRecentWaste?.adapter = null
        _binding?.rvRecentNotifications?.adapter = null
        super.onDestroyView()
        _binding = null
    }
}
