package com.recircle.app.ui.notifications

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
import com.recircle.app.data.model.response.NotificationItemResponse
import com.recircle.app.databinding.FragmentNotificationsBinding
import com.recircle.app.ui.components.ReCChip
import com.recircle.app.ui.components.ReCSnackbar
import com.recircle.app.ui.notifications.adapter.NotificationAdapter
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class NotificationsFragment : BaseFragment() {

    private var _binding: FragmentNotificationsBinding? = null
    private val binding get() = _binding!!

    private val viewModel: NotificationsViewModel by viewModels()
    private lateinit var notificationAdapter: NotificationAdapter

    private val filterList = listOf("All", "Unread", "Read", "Pickup", "Rewards", "Chat", "System")

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentNotificationsBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupRecyclerView()
        setupListeners()
        observeViewModel()
    }

    private fun setupRecyclerView() {
        notificationAdapter = NotificationAdapter { notification ->
            viewModel.selectNotification(notification)
            if (!notification.is_read) {
                viewModel.markAsRead(notification.id)
            }
            showNotificationBottomSheet(notification)
        }
        binding.rvNotifications.layoutManager = LinearLayoutManager(requireContext())
        binding.rvNotifications.adapter = notificationAdapter
    }

    private fun setupListeners() {
        binding.toolbarNotifications.setNavigationOnClickListener {
            findNavController().popBackStack()
        }

        binding.pullRefreshNotifications.setOnRefreshListener {
            viewModel.loadNotifications(isSwipeToRefresh = true)
        }

        binding.emptyStateNotifications.setAction("Refresh") {
            viewModel.loadNotifications()
        }

        binding.inputSearchNotifications.setOnTextChangedListener { query ->
            viewModel.setSearchQuery(query)
        }

        binding.btnMarkAllRead.setOnClickListener {
            viewModel.markAllAsRead()
            ReCSnackbar.make(binding.root, "All notifications marked as read", ReCSnackbar.Variant.SUCCESS).show()
        }

        binding.btnNotifSheetClose.setOnClickListener {
            binding.cardNotifBottomSheet.visibility = View.GONE
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.uiState.collect { state ->
                        binding.pullRefreshNotifications.isRefreshing = state.isRefreshing
                        binding.shimmerNotifications.visibility = if (state.isLoading && !state.isRefreshing) View.VISIBLE else View.GONE
                        binding.emptyStateNotifications.visibility = if (state.errorMessage != null) View.VISIBLE else View.GONE
                        binding.containerNotifContent.visibility = if (state.isLoading || state.errorMessage != null) View.GONE else View.VISIBLE

                        if (state.errorMessage != null) {
                            binding.emptyStateNotifications.bodyText = state.errorMessage
                        }

                        binding.txtSummaryUnread.text = "${state.unreadCount}"
                        notificationAdapter.submitList(state.filteredNotifications)
                        renderFilterChips(state.selectedFilter)
                    }
                }
            }
        }
    }

    private fun renderFilterChips(currentFilter: String) {
        binding.layoutNotifFilterChips.removeAllViews()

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
            binding.layoutNotifFilterChips.addView(chip)
        }
    }

    private fun showNotificationBottomSheet(notif: NotificationItemResponse) {
        binding.cardNotifBottomSheet.visibility = View.VISIBLE

        binding.txtNotifSheetTitle.text = notif.title.ifBlank { "Notification Details" }
        binding.txtNotifSheetDate.text = "Received: ${notif.created_at?.take(16)?.replace("T", " ") ?: "Recent"}"
        binding.txtNotifSheetBody.text = notif.displayBody
        binding.badgeNotifSheetType.text = notif.type.replaceFirstChar { it.uppercase() }

        // Smart Contextual Navigation Action Button
        val refId = notif.reference_id
        val type = notif.type.lowercase()

        when {
            type.contains("pickup") || type.contains("request") -> {
                binding.btnNotifAction.text = "View Pickup Details"
                binding.btnNotifAction.visibility = View.VISIBLE
                binding.btnNotifAction.setOnClickListener {
                    binding.cardNotifBottomSheet.visibility = View.GONE
                    val bundle = Bundle()
                    if (refId != null) bundle.putInt("pickupId", refId)
                    findNavController().navigate(R.id.requestStatusFragment, bundle)
                }
            }
            type.contains("reward") || type.contains("wallet") -> {
                binding.btnNotifAction.text = "View Wallet & Rewards"
                binding.btnNotifAction.visibility = View.VISIBLE
                binding.btnNotifAction.setOnClickListener {
                    binding.cardNotifBottomSheet.visibility = View.GONE
                    findNavController().navigate(R.id.walletFragment)
                }
            }
            type.contains("factory") -> {
                binding.btnNotifAction.text = "View Recycling Factories"
                binding.btnNotifAction.visibility = View.VISIBLE
                binding.btnNotifAction.setOnClickListener {
                    binding.cardNotifBottomSheet.visibility = View.GONE
                    findNavController().navigate(R.id.factoryMapFragment)
                }
            }
            else -> {
                binding.btnNotifAction.text = "Dismiss"
                binding.btnNotifAction.visibility = View.VISIBLE
                binding.btnNotifAction.setOnClickListener {
                    binding.cardNotifBottomSheet.visibility = View.GONE
                }
            }
        }
    }

    override fun onDestroyView() {
        binding.rvNotifications.adapter = null
        super.onDestroyView()
        _binding = null
    }
}
