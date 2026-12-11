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
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.core.utils.DateTimeUtils
import com.recircle.app.core.utils.WeightFormatterUtils
import com.recircle.app.databinding.FragmentRewardApprovalBinding
import com.recircle.app.ui.components.ReCBadge
import com.recircle.app.ui.components.ReCDialog
import com.recircle.app.ui.components.ReCSnackbar
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class RewardApprovalFragment : BaseFragment() {

    private var _binding: FragmentRewardApprovalBinding? = null
    private val binding get() = _binding!!

    private val viewModel: RewardApprovalViewModel by viewModels()
    private var pickupId: Int = 0

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentRewardApprovalBinding.inflate(inflater, container, false)
        return binding.root
    }

    private var currentTargetPickupId: Int = 0

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        pickupId = arguments?.getInt("pickupId") ?: 0
        currentTargetPickupId = pickupId

        setupToolbar()
        setupListeners()
        setupHistoryRecyclerView()
        observeViewModel()

        viewModel.loadPickupDetails(pickupId)
    }

    private fun setupHistoryRecyclerView() {
        binding.rvRewardHistory.layoutManager = androidx.recyclerview.widget.LinearLayoutManager(requireContext())
    }

    private fun setupToolbar() {
        binding.rewardToolbar.setNavigationOnClickListener {
            findNavController().navigateUp()
        }

        binding.rewardToolbar.clearAllActions()
        binding.rewardToolbar.apply {
            addAction(R.drawable.ic_refresh) {
                viewModel.loadPickupDetails(pickupId)
            }
        }
    }

    private fun setupListeners() {
        binding.pullRefreshReward.setOnRefreshListener {
            viewModel.loadPickupDetails(pickupId)
        }

        binding.inputRewardPoints.onTextChanged = { text ->
            viewModel.setRewardPointsInput(text)
        }

        binding.inputWalletAmount.onTextChanged = { text ->
            viewModel.setWalletAmountInput(text)
        }

        binding.btnCancelApproval.setOnClickListener {
            findNavController().navigateUp()
        }

        binding.btnConfirmApprove.setOnClickListener {
            showApprovalConfirmationDialog()
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.uiState.collect { state ->
                    binding.pullRefreshReward.isRefreshing = false
                    binding.shimmerReward.visibility = if (state.isLoading) View.VISIBLE else View.GONE

                    val hasData = state.pickupDetail != null || state.transactionHistory.isNotEmpty()
                    binding.emptyStateReward.visibility = if (!state.isLoading && !hasData) View.VISIBLE else View.GONE
                    binding.scrollRewardContent.visibility = if (state.isLoading || !hasData) View.GONE else View.VISIBLE

                    val pickup = state.pickupDetail
                    if (pickup != null) {
                        currentTargetPickupId = pickup.idInt

                        // 1. Recycler User Details (Header Card)
                        val recName = (pickup.user?.name ?: pickup.user_name)?.takeIf { it.isNotBlank() }
                            ?: pickup.driver_name?.takeIf { it.isNotBlank() }
                            ?: "Green Recycler"

                        val userEmail = (pickup.user?.email ?: pickup.user_email)?.takeIf { it.isNotBlank() }
                            ?: "user#${pickup.id}@recircle.app"

                        val userPhone = (pickup.user?.phone ?: pickup.user_phone ?: pickup.driver_phone)?.takeIf { it.isNotBlank() }
                            ?: "Contact Verified"

                        val userIdVal = pickup.user_id ?: pickup.user?.id ?: pickup.id

                        binding.avatarRecyclerUser.setInitials(recName)
                        binding.txtFactoryNameHeader.text = recName
                        binding.txtFactoryIdTag.text = "#USR-$userIdVal"
                        binding.txtFactoryEmailHeader.text = userEmail
                        binding.txtFactoryPhoneHeader.text = userPhone

                        // 2. Waste & Collection Details
                        binding.txtPickupId.text = "#PKP-${pickup.id}"
                        binding.txtWasteWeight.text = if (pickup.actual_weight_kg != null && pickup.actual_weight_kg > 0.0) {
                            WeightFormatterUtils.formatWeight(pickup.actual_weight_kg)
                        } else {
                            "Verified Collection"
                        }
                        binding.txtCompletionDate.text = DateTimeUtils.formatListingDate(
                            requireContext(),
                            pickup.created_at ?: pickup.scheduled_date
                        )

                        // 3. Processing Summary
                        binding.badgeProcessingState.text = pickup.status.lowercase().replaceFirstChar { it.uppercase() }
                        binding.badgeProcessingState.status = ReCBadge.Status.COMPLETED
                        binding.txtProcessingNotesSummary.text = pickup.notes?.takeIf { it.isNotBlank() }
                            ?: "Waste collection and processing verified successfully."

                        // 4. Live Preview Card
                        binding.txtPreviewPoints.text = "+${state.calculatedPoints} Points"
                        binding.txtPreviewWallet.text = "₹%.2f".format(state.calculatedAmount)
                        binding.txtPreviewRecipient.text = recName
                    }

                    // Transaction History List Binding
                    if (state.transactionHistory.isNotEmpty()) {
                        binding.cardRewardHistory.visibility = View.VISIBLE
                        bindHistoryList(state.transactionHistory)
                    } else {
                        binding.cardRewardHistory.visibility = View.GONE
                    }

                    // Form Button Enablement & Duplicate Approval Protection
                    val isAlreadyCredited = state.transactionHistory.any { item ->
                        val desc = item.description ?: ""
                        desc.contains("#$currentTargetPickupId") || desc.contains("PKP-$currentTargetPickupId")
                    }
                    if (isAlreadyCredited) {
                        binding.btnConfirmApprove.text = "Reward Credited"
                        binding.btnConfirmApprove.isEnabled = false
                    } else {
                        binding.btnConfirmApprove.text = "Approve Reward"
                        binding.btnConfirmApprove.isEnabled = state.isFormValid && !state.isSubmitting
                    }

                    if (!state.successMessage.isNullOrBlank()) {
                        ReCSnackbar.make(binding.root, state.successMessage, ReCSnackbar.Variant.SUCCESS).show()
                        viewModel.clearMessages()
                        // Auto-navigate back after success
                        binding.root.postDelayed({
                            if (isAdded) {
                                findNavController().navigateUp()
                            }
                        }, 1200)
                    }

                    if (!state.errorMessage.isNullOrBlank()) {
                        ReCSnackbar.make(binding.root, state.errorMessage, ReCSnackbar.Variant.ERROR).show()
                        viewModel.clearMessages()
                    }
                }
            }
        }
    }

    private fun bindHistoryList(history: List<com.recircle.app.data.model.response.RewardTransactionItem>) {
        binding.rvRewardHistory.adapter = object : androidx.recyclerview.widget.RecyclerView.Adapter<RewardHistoryViewHolder>() {
            override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): RewardHistoryViewHolder {
                val view = LayoutInflater.from(parent.context).inflate(R.layout.item_reward_transaction, parent, false)
                return RewardHistoryViewHolder(view)
            }

            override fun onBindViewHolder(holder: RewardHistoryViewHolder, position: Int) {
                holder.bind(history[position])
            }

            override fun getItemCount(): Int = history.size
        }
    }

    class RewardHistoryViewHolder(itemView: View) : androidx.recyclerview.widget.RecyclerView.ViewHolder(itemView) {
        private val txtTitle: android.widget.TextView = itemView.findViewById(R.id.txtRewardTxTitle)
        private val txtDate: android.widget.TextView = itemView.findViewById(R.id.txtRewardTxDate)
        private val txtPoints: android.widget.TextView = itemView.findViewById(R.id.txtRewardTxPoints)

        fun bind(item: com.recircle.app.data.model.response.RewardTransactionItem) {
            txtTitle.text = item.description?.takeIf { it.isNotBlank() } ?: "Reward Credit Approved"
            txtDate.text = item.created_at?.take(10)?.takeIf { it.isNotBlank() } ?: "Recent"
            txtPoints.text = "+${item.points} pts"
        }
    }

    private fun showApprovalConfirmationDialog() {
        val targetId = if (currentTargetPickupId > 0) currentTargetPickupId else pickupId
        ReCDialog(requireContext()).apply {
            setTitle("Approve this reward?")
            setMessage("The reward points and wallet amount will be credited to the user's account immediately. This action cannot be undone.")
            setPositiveButton("Approve") {
                viewModel.approveReward(targetId)
                dismiss()
            }
            setNegativeButton("Cancel") {
                dismiss()
            }
        }.show()
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
