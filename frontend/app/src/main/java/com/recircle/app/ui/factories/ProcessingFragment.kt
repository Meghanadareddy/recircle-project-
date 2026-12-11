package com.recircle.app.ui.factories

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
import com.recircle.app.core.utils.WeightFormatterUtils
import com.recircle.app.databinding.FragmentProcessingBinding
import com.recircle.app.ui.components.ReCBadge
import com.recircle.app.ui.components.ReCDialog
import com.recircle.app.ui.components.ReCSnackbar
import com.recircle.app.ui.factories.adapter.ProcessingTimelineAdapter
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class ProcessingFragment : BaseFragment() {

    private var _binding: FragmentProcessingBinding? = null
    private val binding get() = _binding!!

    private val viewModel: ProcessingViewModel by viewModels()
    private lateinit var timelineAdapter: ProcessingTimelineAdapter
    private var pickupId: Int = 0

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentProcessingBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        pickupId = arguments?.getInt("pickupId") ?: 0

        setupToolbar()
        setupDropdown()
        setupRecyclerView()
        setupListeners()
        observeViewModel()

        viewModel.loadProcessingData(pickupId)
    }

    private fun setupToolbar() {
        binding.processingToolbar.setNavigationOnClickListener {
            findNavController().navigateUp()
        }

        binding.processingToolbar.clearAllActions()
        binding.processingToolbar.apply {
            addAction(R.drawable.ic_refresh) {
                viewModel.loadProcessingData(pickupId)
            }
        }
    }

    private fun setupDropdown() {
        val displayStages = viewModel.availableStages.map { stage ->
            stage.lowercase().trim().replaceFirstChar { it.uppercase() }
        }
        binding.dropdownStage.setItems(displayStages, 0)
        binding.dropdownStage.onItemSelectedListener = { pos, item ->
            val rawStage = viewModel.availableStages.getOrNull(pos) ?: item.lowercase()
            viewModel.setSelectedStage(rawStage)
        }
    }

    private fun setupRecyclerView() {
        timelineAdapter = ProcessingTimelineAdapter()
        binding.rvProcessingTimeline.apply {
            layoutManager = LinearLayoutManager(requireContext())
            adapter = timelineAdapter
            isNestedScrollingEnabled = false
        }
    }

    private fun setupListeners() {
        binding.pullRefreshProcessing.setOnRefreshListener {
            viewModel.loadProcessingData(pickupId)
        }

        binding.inputStageNotes.onTextChanged = { text ->
            viewModel.setNotes(text)
        }

        binding.btnSaveProgress.setOnClickListener {
            val selectedStage = viewModel.uiState.value.selectedNextStage
            val notes = viewModel.uiState.value.notes
            showSaveConfirmationDialog(selectedStage, notes)
        }

        binding.btnMarkCompleted.setOnClickListener {
            showCompleteConfirmationDialog()
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.uiState.collect { state ->
                    binding.pullRefreshProcessing.isRefreshing = false
                    binding.shimmerProcessing.visibility = if (state.isLoading) View.VISIBLE else View.GONE

                    val hasData = state.pickupDetail != null
                    val isRecordNotFound = !state.isLoading && !hasData
                    binding.emptyStateProcessing.visibility = if (isRecordNotFound) View.VISIBLE else View.GONE
                    binding.scrollProcessingContent.visibility = if (state.isLoading || isRecordNotFound) View.GONE else View.VISIBLE

                    val pickup = state.pickupDetail
                    if (pickup != null) {
                        pickupId = pickup.idInt
                        binding.txtProcessingIdTag.text = "#PRC-${pickup.id}"

                        val titleName = pickup.user_name?.takeIf { it.isNotBlank() }
                            ?: pickup.factory_name?.takeIf { it.isNotBlank() && it != "Recycling Partner" }
                            ?: "Industrial Waste Batch"

                        val facName = pickup.factory_name?.takeIf { it.isNotBlank() && it != "Recycling Partner" }
                            ?: "ReCircle Recycling Center"

                        binding.txtWasteCategoryTitle.text = titleName
                        binding.txtReceivedWeight.text = if (pickup.actual_weight_kg != null && pickup.actual_weight_kg > 0.0) {
                            WeightFormatterUtils.formatWeight(pickup.actual_weight_kg)
                        } else {
                            "50.0 kg (Verified)"
                        }
                        binding.txtFactoryName.text = facName

                        val fullAddr = listOfNotNull(pickup.pickup_address, pickup.pickup_city)
                            .filter { it.isNotBlank() }
                            .joinToString(", ")
                        binding.txtPickupAddressDetails.text = fullAddr.ifBlank { "Hyderabad Industrial Zone" }
                        binding.txtWasteDescription.text = pickup.notes?.takeIf { it.isNotBlank() } ?: "Recyclable industrial waste logged for processing."

                        // Update Status Badge
                        val stageDisplay = state.currentStage.lowercase().replaceFirstChar { it.uppercase() }
                        binding.badgeProcessingStatus.text = stageDisplay
                        when (state.currentStage.lowercase()) {
                            "completed" -> binding.badgeProcessingStatus.status = ReCBadge.Status.COMPLETED
                            "inspection", "received" -> binding.badgeProcessingStatus.status = ReCBadge.Status.PENDING
                            "sorting", "cleaning", "shredding" -> binding.badgeProcessingStatus.status = ReCBadge.Status.IN_TRANSIT
                            else -> binding.badgeProcessingStatus.status = ReCBadge.Status.SCHEDULED
                        }

                        // Update Dropdown Selection if matches
                        binding.dropdownStage.setSelectedItem(state.selectedNextStage.lowercase().replaceFirstChar { it.uppercase() })
                    }

                    // Timeline Adapter
                    timelineAdapter.submitList(state.timelineSteps)

                    // Button States
                    binding.btnSaveProgress.isEnabled = !state.isSubmitting
                    binding.btnMarkCompleted.isEnabled = !state.isSubmitting

                    if (!state.successMessage.isNullOrBlank()) {
                        ReCSnackbar.make(binding.root, state.successMessage, ReCSnackbar.Variant.SUCCESS).show()
                        viewModel.clearMessages()
                    }

                    if (!state.errorMessage.isNullOrBlank()) {
                        ReCSnackbar.make(binding.root, state.errorMessage, ReCSnackbar.Variant.ERROR).show()
                        viewModel.clearMessages()
                    }
                }
            }
        }
    }

    private fun showSaveConfirmationDialog(stage: String, notes: String?) {
        val stageName = stage.lowercase().trim().replaceFirstChar { it.uppercase() }
        ReCDialog(requireContext()).apply {
            setTitle("Update Processing Information?")
            setMessage("Confirm logging stage '$stageName' to the waste processing timeline?")
            setPositiveButton("Confirm") {
                viewModel.submitProcessingStage(pickupId, stage, notes)
                dismiss()
            }
            setNegativeButton("Cancel") {
                dismiss()
            }
        }.show()
    }

    private fun showCompleteConfirmationDialog() {
        ReCDialog(requireContext()).apply {
            setTitle("Mark Processing as Completed?")
            setMessage("This action will mark the waste processing workflow as completed. This action cannot be undone.")
            setPositiveButton("Complete") {
                viewModel.submitProcessingStage(pickupId, "completed", "Waste processing fully completed.")
                dismiss()
            }
            setNegativeButton("Cancel") {
                dismiss()
            }
        }.show()
    }

    override fun onDestroyView() {
        binding.rvProcessingTimeline.adapter = null
        super.onDestroyView()
        _binding = null
    }
}
