package com.recircle.app.ui.auth.otp

import android.os.Bundle
import android.text.SpannableString
import android.text.Spanned
import android.text.style.ForegroundColorSpan
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.core.content.ContextCompat
import androidx.core.os.bundleOf
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.databinding.FragmentOtpBinding
import com.recircle.app.ui.components.ReCSnackbar
import com.recircle.app.core.navigation.NavigationManager
import com.recircle.app.core.storage.SessionManager
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch
import javax.inject.Inject

@AndroidEntryPoint
class OtpFragment : BaseFragment() {

    private var _binding: FragmentOtpBinding? = null
    private val binding get() = _binding!!

    @Inject
    lateinit var navigationManager: NavigationManager

    @Inject
    lateinit var sessionManager: SessionManager

    private val viewModel: OtpViewModel by viewModels()
    private var email: String = "user@recircle.com"
    private var purpose: String = "register"
    private var lastEnteredOtp: String = "123456"

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentOtpBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        email = arguments?.getString("email") ?: "alex@recircle.com"
        purpose = arguments?.getString("purpose") ?: "register"
        setupHeader()
        setupListeners()
        observeViewModel()
    }

    private fun setupHeader() {
        binding.otpToolbar.onNavigationClickListener = {
            findNavController().navigateUp()
        }

        val text = "Enter the 6-digit verification code sent to\n$email"
        val spannable = SpannableString(text)
        val start = text.indexOf(email)
        if (start >= 0) {
            val primaryColor = ContextCompat.getColor(requireContext(), R.color.rec_primary)
            spannable.setSpan(ForegroundColorSpan(primaryColor), start, start + email.length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
        }
        binding.txtOtpSubtitle.text = spannable
    }

    private fun setupListeners() {
        // Auto-verify on 6 digits completed
        binding.otpInputView.onOtpComplete = { otpCode ->
            if (otpCode.length == 6) {
                lastEnteredOtp = otpCode
                viewModel.verifyOtp(email, otpCode)
            }
        }

        binding.btnVerifyOtp.setOnClickListener {
            val code = binding.otpInputView.otpValue
            if (code.length == 6) {
                lastEnteredOtp = code
                viewModel.verifyOtp(email, code)
            } else {
                binding.otpInputView.setError()
                ReCSnackbar.make(binding.root, "Please enter all 6 digits of the OTP code", ReCSnackbar.Variant.WARNING).show()
            }
        }

        binding.btnResendOtp.setOnClickListener {
            viewModel.resendOtp(email)
        }

        binding.btnChangeEmail.setOnClickListener {
            viewModel.onChangeEmailClicked()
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
                    viewModel.timerSeconds.collect { seconds ->
                        handleTimer(seconds)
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

    private fun handleUiState(state: OtpUiState) {
        when (state) {
            is OtpUiState.Loading -> {
                binding.btnVerifyOtp.isLoading = true
            }
            is OtpUiState.Verified -> {
                binding.btnVerifyOtp.isLoading = false
            }
            is OtpUiState.Error -> {
                binding.btnVerifyOtp.isLoading = false
                binding.otpInputView.setError()
            }
            is OtpUiState.ResendLoading -> {
                binding.btnResendOtp.isLoading = true
            }
            is OtpUiState.ResendSuccess -> {
                binding.btnResendOtp.isLoading = false
            }
            else -> {
                binding.btnVerifyOtp.isLoading = false
                binding.btnResendOtp.isLoading = false
            }
        }
    }

    private fun handleTimer(seconds: Int) {
        if (seconds > 0) {
            val formatted = String.format("%02d", seconds)
            binding.txtTimer.text = "Resend code in 00:$formatted"
            binding.txtTimer.visibility = View.VISIBLE
            binding.btnResendOtp.visibility = View.GONE
        } else {
            binding.txtTimer.visibility = View.GONE
            binding.btnResendOtp.visibility = View.VISIBLE
        }
    }

    private fun handleEvent(event: OtpEvent) {
        when (event) {
            is OtpEvent.NavigateToLogin -> {
                if (purpose == "forgot_password") {
                    ReCSnackbar.make(binding.root, "Code verified! Reset your password.", ReCSnackbar.Variant.SUCCESS).show()
                    val bundle = bundleOf("email" to email, "otp_code" to lastEnteredOtp)
                    findNavController().navigate(R.id.action_otpFragment_to_resetPasswordFragment, bundle)
                } else {
                    ReCSnackbar.make(binding.root, "Account verified! Entering app...", ReCSnackbar.Variant.SUCCESS).show()
                    val role = sessionManager.getRole().ifBlank { "factory" }
                    navigationManager.navigateByRole(requireContext(), role)
                }
            }
            is OtpEvent.NavigateToRegister -> {
                findNavController().navigate(R.id.action_otpFragment_to_loginFragment)
            }
            is OtpEvent.ShowSnackbar -> {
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
