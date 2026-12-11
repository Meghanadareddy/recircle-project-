package com.recircle.app.ui.profile

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import coil3.load
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.data.model.response.UserResponse
import com.recircle.app.data.model.response.UserStatsResponse
import com.recircle.app.databinding.FragmentProfileBinding
import com.recircle.app.ui.components.ReCSnackbar
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch
import javax.inject.Inject
import com.recircle.app.core.navigation.NavigationManager

@AndroidEntryPoint
class ProfileFragment : BaseFragment() {

    private var _binding: FragmentProfileBinding? = null
    private val binding get() = _binding!!

    private val viewModel: ProfileViewModel by viewModels()

    @Inject
    lateinit var navigationManager: NavigationManager

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentProfileBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupListeners()
        observeViewModel()
    }

    private fun setupListeners() {
        binding.toolbarProfile.setNavigationOnClickListener {
            findNavController().popBackStack()
        }

        binding.pullRefreshProfile.setOnRefreshListener {
            viewModel.loadProfile(isSwipeToRefresh = true)
        }

        binding.emptyStateProfile.setAction("Retry") {
            viewModel.loadProfile()
        }

        binding.cardProfileHero.setOnClickListener {
            viewModel.uiState.value.user?.let { user ->
                showProfileBottomSheet(user)
            }
        }

        binding.rowActionWallet.setOnClickListener {
            findNavController().navigate(R.id.walletFragment)
        }

        binding.rowActionTransactions.setOnClickListener {
            findNavController().navigate(R.id.transactionHistoryFragment)
        }

        binding.rowActionNotifications.setOnClickListener {
            findNavController().navigate(R.id.notificationsFragment)
        }

        binding.btnProfileLogout.setOnClickListener {
            viewModel.logout()
            navigationManager.logout(requireContext())
        }

        binding.btnSheetProfileClose.setOnClickListener {
            binding.cardProfileBottomSheet.visibility = View.GONE
        }

        binding.btnSheetProfileDone.setOnClickListener {
            binding.cardProfileBottomSheet.visibility = View.GONE
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.uiState.collect { state ->
                        binding.pullRefreshProfile.isRefreshing = state.isRefreshing
                        binding.shimmerProfile.visibility = if (state.isLoading && !state.isRefreshing) View.VISIBLE else View.GONE
                        binding.emptyStateProfile.visibility = if (state.errorMessage != null) View.VISIBLE else View.GONE
                        binding.containerProfileContent.visibility = if (state.isLoading || state.errorMessage != null) View.GONE else View.VISIBLE

                        if (state.errorMessage != null) {
                            binding.emptyStateProfile.bodyText = state.errorMessage
                        }

                        state.user?.let { user ->
                            bindUserData(user)
                        }

                        state.stats?.let { stats ->
                            bindStatsData(stats)
                        }
                    }
                }
            }
        }
    }

    private fun bindUserData(user: UserResponse) {
        binding.txtProfileName.text = user.name.ifBlank { "ReCircle Member" }
        binding.txtProfileEmail.text = user.email.ifBlank { "user@recircle.app" }
        binding.badgeProfileRole.text = user.role.ifBlank { "Recycler" }.replaceFirstChar { it.uppercase() }

        binding.imgVerifiedBadge.visibility = if (user.is_verified || user.email_verified) View.VISIBLE else View.GONE

        if (!user.avatar_url.isNullOrBlank()) {
            binding.imgProfileAvatar.load(user.avatar_url)
        }

        binding.txtInfoName.text = "Name: ${user.name}"
        binding.txtInfoPhone.text = "Phone: ${user.phone ?: "Not set"}"
        binding.txtInfoAddress.text = "Address: ${user.address ?: "Saved location"}"

        binding.txtProfileWalletBalance.text = "₹%.2f".format(user.wallet_balance)
        binding.txtProfileRewardPoints.text = "%,d pts".format(user.reward_points)
    }

    private fun bindStatsData(stats: UserStatsResponse) {
        binding.txtProfileWalletBalance.text = "₹%.2f".format(stats.wallet_balance)
        binding.txtProfileRewardPoints.text = "%,d pts".format(stats.reward_points)
        binding.txtProfilePickupsCount.text = "${stats.completed_pickups}"
    }

    private fun showProfileBottomSheet(user: UserResponse) {
        binding.cardProfileBottomSheet.visibility = View.VISIBLE

        binding.txtSheetProfileId.text = "User ID: #${user.id}"
        binding.txtSheetProfileTitle.text = user.name.ifBlank { "Account Overview" }
        binding.txtSheetProfileDetails.text = "Email: ${user.email}\nRole: ${user.role}\nPhone: ${user.phone ?: "Not set"}\nAddress: ${user.address ?: "Saved location"}"
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
