package com.recircle.app.ui.factories

import android.content.Intent
import android.net.Uri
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
import com.recircle.app.data.model.response.DriverResponse
import com.recircle.app.data.model.response.PickupResponse
import com.recircle.app.databinding.FragmentPickupManagementBinding
import com.recircle.app.ui.components.ReCChip
import com.recircle.app.ui.components.ReCSnackbar
import com.recircle.app.ui.factories.adapter.PickupManagementAdapter
import com.recircle.app.ui.factories.dialog.AssignDriverBottomSheet
import com.recircle.app.ui.factories.dialog.DriverDetailsBottomSheet
import com.recircle.app.ui.listings.adapter.ListingLoadStateAdapter
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch

@AndroidEntryPoint
class PickupManagementFragment : BaseFragment() {

    private var _binding: FragmentPickupManagementBinding? = null
    private val binding get() = _binding!!

    private val viewModel: PickupManagementViewModel by viewModels()
    private lateinit var pickupAdapter: PickupManagementAdapter

    private val statusChipOptions = listOf(
        "All" to null,
        "Pending" to "pending",
        "Accepted" to "accepted",
        "Scheduled" to "scheduled",
        "Assigned" to "assigned",
        "In Transit" to "in_transit",
        "Completed" to "completed",
        "Cancelled" to "cancelled"
    )

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentPickupManagementBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupToolbar()
        setupStatusFilterChips()
        setupRecyclerView()
        setupListeners()
        observeViewModel()
    }

    private fun setupToolbar() {
        binding.pickupToolbar.clearAllActions()
        binding.pickupToolbar.setNavigationOnClickListener {
            findNavController().navigateUp()
        }

        binding.pickupToolbar.apply {
            addAction(R.drawable.ic_notification) {
                findNavController().navigate(R.id.notificationsFragment)
            }
            addAction(R.drawable.ic_refresh) {
                viewModel.refreshAll()
                pickupAdapter.refresh()
            }
        }
    }

    private fun setupStatusFilterChips() {
        binding.layoutPickupStatusChips.removeAllViews()
        val density = resources.displayMetrics.density
        val margin = (6 * density).toInt()

        statusChipOptions.forEach { (label, statusValue) ->
            val chip = ReCChip(requireContext()).apply {
                text = label
                isSelectedState = (viewModel.uiState.value.selectedStatus == statusValue)
                setOnClickListener {
                    viewModel.setStatusFilter(statusValue)
                    setupStatusFilterChips()
                }
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.WRAP_CONTENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply {
                    rightMargin = margin
                }
            }
            binding.layoutPickupStatusChips.addView(chip)
        }
    }

    private fun setupRecyclerView() {
        pickupAdapter = PickupManagementAdapter(
            onDetailsClick = { pickup ->
                val bundle = Bundle().apply {
                    putInt("pickupId", pickup.idInt)
                }
                findNavController().navigate(R.id.pickupScheduleFragment, bundle)
            },
            onAssignDriverClick = { pickup ->
                openAssignDriverBottomSheet(pickup.idInt)
            },
            onStatusUpdateClick = { pickup ->
                openStatusUpdateDialog(pickup)
            },
            onTrackClick = { pickup ->
                val bundle = Bundle().apply {
                    putInt("pickupId", pickup.idInt)
                }
                findNavController().navigate(R.id.liveTrackingFragment, bundle)
            },
            onChatClick = { pickup ->
                val bundle = Bundle().apply {
                    putInt("pickupId", pickup.idInt)
                }
                findNavController().navigate(R.id.chatFragment, bundle)
            },
            onCallClick = { pickup ->
                if (!pickup.driver_phone.isNullOrBlank()) {
                    val intent = Intent(Intent.ACTION_DIAL, Uri.parse("tel:${pickup.driver_phone}"))
                    startActivity(intent)
                }
            },
            onDriverClick = { pickup ->
                val driver = DriverResponse(
                    name = pickup.displayDriverName,
                    phone = pickup.displayDriverPhone,
                    vehicle_number = pickup.displayVehicleNumber,
                    completed_pickups = 3
                )
                DriverDetailsBottomSheet(requireContext(), driver).show()
            }
        )

        binding.rvPickups.apply {
            layoutManager = LinearLayoutManager(requireContext())
            adapter = pickupAdapter.withLoadStateHeaderAndFooter(
                header = ListingLoadStateAdapter { pickupAdapter.retry() },
                footer = ListingLoadStateAdapter { pickupAdapter.retry() }
            )
            isNestedScrollingEnabled = false
        }
    }

    private fun openStatusUpdateDialog(pickup: PickupResponse) {
        val options = listOf(
            "🚚 En Route (In Transit)" to "in_transit",
            "📦 Waste Collected" to "collected",
            "⚙️ Processing at Factory" to "processing",
            "✅ Pickup Completed" to "completed",
            "❌ Cancel Pickup" to "cancelled"
        )

        com.recircle.app.ui.components.ReCDialog(requireContext()).apply {
            setTitle("Update Pickup #${pickup.id}")
            setMessage("Select new operational status:")
            val container = LinearLayout(context).apply {
                orientation = LinearLayout.VERTICAL
            }
            options.forEach { (label, statusVal) ->
                val btn = com.recircle.app.ui.components.ReCButton(context).apply {
                    text = label
                    variant = 1
                    layoutParams = LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    ).apply { topMargin = 12 }
                    setOnClickListener {
                        viewModel.updatePickupStatus(pickup.idInt, statusVal)
                        pickupAdapter.refresh()
                        dismiss()
                    }
                }
                container.addView(btn)
            }
            setCustomView(container)
            setNegativeButton("Close") { dismiss() }
        }.show()
    }

    private fun setupListeners() {
        binding.pullRefreshPickups.setOnRefreshListener {
            viewModel.refreshAll()
            pickupAdapter.refresh()
        }

        binding.inputSearchPickups.onSearchQueryChanged = { query ->
            viewModel.setSearchQuery(query)
        }

        binding.fabFilterPickups.setOnClickListener {
            binding.inputSearchPickups.requestFocus()
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.uiState.collect { state ->
                        // Update Animated Dashboard Metrics
                        val metrics = state.dashboardMetrics
                        binding.txtCountTotal.text = metrics.total_pickups.toString()
                        binding.txtCountPending.text = metrics.pending_count.toString()
                        binding.txtCountScheduled.text = metrics.scheduled_count.toString()
                        binding.txtCountAssigned.text = metrics.assigned_count.toString()
                        binding.txtCountInTransit.text = metrics.in_transit_count.toString()
                        binding.txtCountCompleted.text = metrics.completed_count.toString()
                        binding.txtCountCancelled.text = metrics.cancelled_count.toString()

                        if (!state.assignSuccessMessage.isNullOrBlank()) {
                            ReCSnackbar.make(binding.root, state.assignSuccessMessage, ReCSnackbar.Variant.SUCCESS).show()
                            viewModel.clearMessages()
                            pickupAdapter.refresh()
                        }

                        if (!state.errorMessage.isNullOrBlank()) {
                            ReCSnackbar.make(binding.root, state.errorMessage, ReCSnackbar.Variant.ERROR).show()
                            viewModel.clearMessages()
                        }
                    }
                }

                launch {
                    viewModel.pickupPagingFlow.collectLatest { pagingData ->
                        pickupAdapter.submitData(pagingData)
                    }
                }

                launch {
                    pickupAdapter.loadStateFlow.collectLatest { loadState ->
                        binding.pullRefreshPickups.isRefreshing = (
                            loadState.refresh is LoadState.Loading && pickupAdapter.itemCount > 0
                        )

                        val isInitialLoading = loadState.refresh is LoadState.Loading && pickupAdapter.itemCount == 0
                        binding.shimmerPickups.visibility = if (isInitialLoading) View.VISIBLE else View.GONE

                        val isListEmpty = loadState.refresh is LoadState.NotLoading && pickupAdapter.itemCount == 0
                        binding.emptyStatePickups.visibility = if (isListEmpty) View.VISIBLE else View.GONE
                        binding.rvPickups.visibility = if (isListEmpty) View.GONE else View.VISIBLE

                        if (loadState.refresh is LoadState.Error) {
                            val errorState = loadState.refresh as LoadState.Error
                            ReCSnackbar.make(
                                binding.root,
                                errorState.error.message ?: "Failed to load pickup requests. Tap to retry.",
                                ReCSnackbar.Variant.ERROR
                            ).apply {
                                setAction("Retry") { pickupAdapter.retry() }
                            }.show()
                        }
                    }
                }
            }
        }
    }

    private fun openAssignDriverBottomSheet(pickupId: Int) {
        val driversList = viewModel.uiState.value.drivers
        AssignDriverBottomSheet(
            context = requireContext(),
            drivers = driversList,
            onConfirmAssignment = { driver ->
                viewModel.assignDriverToPickup(pickupId, driver)
            },
            onAddNewDriver = {
                // Show simple quick add driver popup
                ReCSnackbar.make(binding.root, "Driver addition available via Factory Settings", ReCSnackbar.Variant.INFORMATION).show()
            }
        ).show()
    }

    override fun onDestroyView() {
        binding.rvPickups.adapter = null
        super.onDestroyView()
        _binding = null
    }
}
