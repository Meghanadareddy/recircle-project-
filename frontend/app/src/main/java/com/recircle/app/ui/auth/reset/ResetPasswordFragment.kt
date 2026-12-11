package com.recircle.app.ui.auth.reset

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.core.content.ContextCompat
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.databinding.FragmentResetPasswordBinding
import com.recircle.app.ui.components.ReCSnackbar
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class ResetPasswordFragment : BaseFragment() {

    private var _binding: FragmentResetPasswordBinding? = null
    private val binding get() = _binding!!

    private val viewModel: ResetPasswordViewModel by viewModels()

    private var email: String = "user@recircle.com"
    private var otpCode: String = "123456"

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentResetPasswordBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        email = arguments?.getString("email") ?: "alex@recircle.com"
        otpCode = arguments?.getString("otp_code") ?: "123456"

        setupToolbar()
        setupListeners()
        observeViewModel()
    }

    private fun setupToolbar() {
        binding.resetToolbar.onNavigationClickListener = {
            findNavController().navigateUp()
        }
    }

    private fun setupListeners() {
        val listener = {
            val pass = binding.inputNewPassword.value
            val confirmPass = binding.inputConfirmPassword.value
            viewModel.onPasswordChanged(pass, confirmPass)
        }

        binding.inputNewPassword.setOnTextChangedListener { listener() }
        binding.inputConfirmPassword.setOnTextChangedListener { listener() }

        binding.btnUpdatePassword.setOnClickListener {
            val pass = binding.inputNewPassword.value
            val confirmPass = binding.inputConfirmPassword.value
            viewModel.resetPassword(email, otpCode, pass, confirmPass)
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.uiState.collect { state ->
                        handleUiState(state)
                    }
                }

                launch {
                    viewModel.requirements.collect { req ->
                        updateRequirementsUi(req)
                    }
                }

                launch {
                    viewModel.passwordsMatch.collect { isMatch ->
                        updateMatchUi(isMatch)
                    }
                }

                launch {
                    viewModel.eventFlow.collect { event ->
                        handleEvent(event)
                    }
                }
            }
        }
    }

    private fun updateRequirementsUi(req: PasswordRequirements) {
        val primaryColor = ContextCompat.getColor(requireContext(), R.color.rec_primary)
        val secondaryColor = ContextCompat.getColor(requireContext(), R.color.rec_text_secondary)

        binding.txtReqLength.text = if (req.hasMinLength) "✓ Minimum 8 characters" else "○ Minimum 8 characters"
        binding.txtReqLength.setTextColor(if (req.hasMinLength) primaryColor else secondaryColor)

        binding.txtReqUpper.text = if (req.hasUppercase) "✓ One uppercase letter (A-Z)" else "○ One uppercase letter (A-Z)"
        binding.txtReqUpper.setTextColor(if (req.hasUppercase) primaryColor else secondaryColor)

        binding.txtReqLower.text = if (req.hasLowercase) "✓ One lowercase letter (a-z)" else "○ One lowercase letter (a-z)"
        binding.txtReqLower.setTextColor(if (req.hasLowercase) primaryColor else secondaryColor)

        binding.txtReqDigit.text = if (req.hasDigit) "✓ One number (0-9)" else "○ One number (0-9)"
        binding.txtReqDigit.setTextColor(if (req.hasDigit) primaryColor else secondaryColor)

        binding.txtReqSpecial.text = if (req.hasSpecialChar) "✓ One special character (!@#$%^&*)" else "○ One special character (!@#$%^&*)"
        binding.txtReqSpecial.setTextColor(if (req.hasSpecialChar) primaryColor else secondaryColor)

        binding.pbStrength.progress = req.strengthScore
        binding.txtStrengthLabel.text = req.strengthLabel

        val strengthColor = when (req.strengthScore) {
            0, 20 -> ContextCompat.getColor(requireContext(), R.color.rec_error)
            40, 60 -> ContextCompat.getColor(requireContext(), R.color.rec_warning)
            else -> primaryColor
        }
        binding.txtStrengthLabel.setTextColor(strengthColor)
    }

    private fun updateMatchUi(isMatch: Boolean?) {
        if (isMatch == null) {
            binding.txtMatchStatus.visibility = View.GONE
        } else if (isMatch) {
            binding.txtMatchStatus.text = "✓ Passwords Match"
            binding.txtMatchStatus.setTextColor(ContextCompat.getColor(requireContext(), R.color.rec_primary))
            binding.txtMatchStatus.visibility = View.VISIBLE
        } else {
            binding.txtMatchStatus.text = "✕ Passwords Do Not Match"
            binding.txtMatchStatus.setTextColor(ContextCompat.getColor(requireContext(), R.color.rec_error))
            binding.txtMatchStatus.visibility = View.VISIBLE
        }
    }

    private fun handleUiState(state: ResetPasswordUiState) {
        when (state) {
            is ResetPasswordUiState.Loading -> {
                binding.btnUpdatePassword.isLoading = true
                binding.inputNewPassword.isEnabled = false
                binding.inputConfirmPassword.isEnabled = false
            }
            is ResetPasswordUiState.Success, is ResetPasswordUiState.Error -> {
                binding.btnUpdatePassword.isLoading = false
                binding.inputNewPassword.isEnabled = true
                binding.inputConfirmPassword.isEnabled = true
            }
            else -> {
                binding.btnUpdatePassword.isLoading = false
                binding.inputNewPassword.isEnabled = true
                binding.inputConfirmPassword.isEnabled = true
            }
        }
    }

    private fun handleEvent(event: ResetPasswordEvent) {
        when (event) {
            is ResetPasswordEvent.NavigateToLogin -> {
                ReCSnackbar.make(binding.root, "Password updated successfully! Please sign in.", ReCSnackbar.Variant.SUCCESS).show()
                findNavController().navigate(R.id.action_resetPasswordFragment_to_loginFragment)
            }
            is ResetPasswordEvent.ShowSnackbar -> {
                val variant = if (event.isError) ReCSnackbar.Variant.ERROR else ReCSnackbar.Variant.SUCCESS
                ReCSnackbar.make(binding.root, event.message, variant).show()
            }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
