package com.recircle.app.ui.settings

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
import com.recircle.app.databinding.FragmentSettingsBinding
import com.recircle.app.ui.components.ReCDialog
import com.recircle.app.ui.components.ReCSnackbar
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch
import javax.inject.Inject

@AndroidEntryPoint
class SettingsFragment : BaseFragment() {

    private var _binding: FragmentSettingsBinding? = null
    private val binding get() = _binding!!

    private val viewModel: SettingsViewModel by viewModels()

    @Inject
    lateinit var navigationManager: com.recircle.app.core.navigation.NavigationManager

    @Inject
    lateinit var sessionManager: com.recircle.app.core.storage.SessionManager

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentSettingsBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupListeners()
        bindAccountAndRole(null)
        observeViewModel()
    }

    override fun onResume() {
        super.onResume()
        viewModel.loadSettingsData()
    }

    private fun setupListeners() {
        binding.toolbarSettings.setNavigationOnClickListener {
            if (!findNavController().popBackStack()) {
                requireActivity().onBackPressedDispatcher.onBackPressed()
            }
        }

        binding.rowActionFactoryProfile.setOnClickListener {
            safeNavigate(R.id.factoryProfileFragment)
        }

        binding.rowActionRewardApprovals.setOnClickListener {
            safeNavigate(R.id.rewardApprovalFragment)
        }

        binding.rowActionProcessing.setOnClickListener {
            safeNavigate(R.id.processingFragment)
        }

        binding.rowActionFactoryAnalytics.setOnClickListener {
            safeNavigate(R.id.factoryAnalyticsFragment)
        }

        binding.rowActionEditProfile.setOnClickListener {
            safeNavigate(R.id.editProfileFragment)
        }

        binding.rowActionWallet.setOnClickListener {
            safeNavigate(R.id.walletFragment)
        }

        binding.rowActionTransactions.setOnClickListener {
            safeNavigate(R.id.transactionHistoryFragment)
        }

        binding.rowActionNotifications.setOnClickListener {
            safeNavigate(R.id.notificationsFragment)
        }

        binding.btnSwitchRecyclerRole.setOnClickListener {
            val activeRole = sessionManager.getRole().lowercase()
            if (!activeRole.contains("factory")) {
                ReCSnackbar.make(binding.root, "Already in Recycler User mode.", ReCSnackbar.Variant.INFORMATION).show()
            } else {
                navigationManager.navigateByRole(requireContext(), "recycler")
            }
        }

        binding.btnSwitchFactoryRole.setOnClickListener {
            val activeRole = sessionManager.getRole().lowercase()
            if (activeRole.contains("factory")) {
                ReCSnackbar.make(binding.root, "Already in Factory Operations mode.", ReCSnackbar.Variant.INFORMATION).show()
            } else {
                navigationManager.navigateByRole(requireContext(), "factory")
            }
        }

        binding.toggleDarkMode.isCheckedState = sessionManager.isDarkThemeEnabled()
        binding.toggleDarkMode.onCheckedChangeListener = { isChecked ->
            sessionManager.setDarkThemeEnabled(true)
            if (!isChecked) {
                binding.toggleDarkMode.post {
                    _binding?.toggleDarkMode?.isCheckedState = true
                }
                ReCSnackbar.make(
                    binding.root,
                    "Dark Emerald Glassmorphism is permanently enabled on ReCircle.",
                    ReCSnackbar.Variant.INFORMATION
                ).show()
            }
        }

        binding.btnClearCache.setOnClickListener {
            binding.btnClearCache.isLoading = true
            viewModel.clearCache { _ ->
                _binding?.let { b ->
                    b.btnClearCache.isLoading = false
                    ReCSnackbar.make(b.root, "App cache cleared successfully", ReCSnackbar.Variant.SUCCESS).show()
                }
            }
        }

        binding.btnSettingsLogout.setOnClickListener {
            ReCDialog(requireContext())
                .setTitle("Sign Out")
                .setMessage("Are you sure you want to sign out of ReCircle?")
                .setNegativeButton("Cancel")
                .setPositiveButton("Sign Out") {
                    viewModel.logout()
                    navigationManager.logout(requireContext())
                }
                .show()
        }
    }

    private fun safeNavigate(resId: Int) {
        try {
            findNavController().navigate(resId)
        } catch (e: Exception) {
            ReCSnackbar.make(binding.root, "Unable to open requested screen.", ReCSnackbar.Variant.ERROR).show()
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.uiState.collect { state ->
                        binding.txtCacheSize.text = state.cacheSizeMb
                        binding.txtAppVersion.text = state.appVersion
                        bindAccountAndRole(state.user)
                    }
                }
            }
        }
    }

    private fun bindAccountAndRole(user: UserResponse?) {
        val b = _binding ?: return
        val savedRole = sessionManager.getRole().lowercase()
        val isFactory = savedRole.contains("factory")

        val displayName = user?.name?.takeIf { it.isNotBlank() }
            ?: sessionManager.getUserName()?.takeIf { it.isNotBlank() }
            ?: "ReCircle Member"
        val displayEmail = user?.email?.takeIf { it.isNotBlank() }
            ?: sessionManager.getUserEmail()?.takeIf { it.isNotBlank() }
            ?: "user@recircle.app"

        if (isFactory) {
            val facName = user?.factory_name?.takeIf { it.isNotBlank() } ?: "$displayName Processing Hub"
            b.txtSettingsUserName.text = facName
            b.txtSettingsUserEmail.text = "Factory Owner: $displayName ($displayEmail)"
            b.txtCurrentRoleLabel.text = "Active Role: Factory Operations Hub"
            b.btnSwitchRecyclerRole.variant = 1
            b.btnSwitchFactoryRole.variant = 0
        } else {
            b.txtSettingsUserName.text = displayName
            b.txtSettingsUserEmail.text = displayEmail
            b.txtCurrentRoleLabel.text = "Active Role: Recycler User"
            b.btnSwitchRecyclerRole.variant = 0
            b.btnSwitchFactoryRole.variant = 1
        }

        // Factory Specific Rows
        b.rowActionFactoryProfile.visibility = if (isFactory) View.VISIBLE else View.GONE
        b.rowActionRewardApprovals.visibility = if (isFactory) View.VISIBLE else View.GONE
        b.rowActionProcessing.visibility = if (isFactory) View.VISIBLE else View.GONE
        b.rowActionFactoryAnalytics.visibility = if (isFactory) View.VISIBLE else View.GONE

        // Recycler Specific Rows
        b.rowActionEditProfile.visibility = if (!isFactory) View.VISIBLE else View.GONE
        b.rowActionWallet.visibility = if (!isFactory) View.VISIBLE else View.GONE
        b.rowActionTransactions.visibility = if (!isFactory) View.VISIBLE else View.GONE

        // Common Rows
        b.rowActionNotifications.visibility = View.VISIBLE

        val avatarUrl = user?.avatar_url
        if (!avatarUrl.isNullOrBlank()) {
            b.imgSettingsAvatar.load(avatarUrl)
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
