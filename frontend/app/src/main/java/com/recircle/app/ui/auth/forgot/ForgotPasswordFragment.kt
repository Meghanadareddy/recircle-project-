package com.recircle.app.ui.auth.forgot

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.core.os.bundleOf
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.databinding.FragmentForgotPasswordBinding
import com.recircle.app.ui.components.ReCSnackbar
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class ForgotPasswordFragment : BaseFragment() {

    private var _binding: FragmentForgotPasswordBinding? = null
    private val binding get() = _binding!!

    private val viewModel: ForgotViewModel by viewModels()

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentForgotPasswordBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupToolbar()
        setupListeners()
        observeViewModel()
    }

    private fun setupToolbar() {
        binding.forgotToolbar.onNavigationClickListener = {
            findNavController().navigateUp()
        }
    }

    private fun setupListeners() {
        binding.btnSendReset.setOnClickListener {
            val email = binding.inputForgotEmail.value
            viewModel.sendResetCode(email)
        }

        binding.btnBackToLogin.setOnClickListener {
            viewModel.onBackToLoginClicked()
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
                    viewModel.eventFlow.collect { event ->
                        handleEvent(event)
                    }
                }
            }
        }
    }

    private fun handleUiState(state: ForgotUiState) {
        when (state) {
            is ForgotUiState.Loading -> {
                binding.btnSendReset.isLoading = true
                binding.inputForgotEmail.isEnabled = false
            }
            is ForgotUiState.Success, is ForgotUiState.Error -> {
                binding.btnSendReset.isLoading = false
                binding.inputForgotEmail.isEnabled = true
            }
            else -> {
                binding.btnSendReset.isLoading = false
                binding.inputForgotEmail.isEnabled = true
            }
        }
    }

    private fun handleEvent(event: ForgotEvent) {
        when (event) {
            is ForgotEvent.NavigateToOtp -> {
                findNavController().navigate(
                    R.id.action_forgotPasswordFragment_to_otpFragment,
                    bundleOf("email" to event.email, "purpose" to "forgot_password")
                )
            }
            is ForgotEvent.NavigateToLogin -> {
                findNavController().navigate(R.id.action_forgotPasswordFragment_to_loginFragment)
            }
            is ForgotEvent.ShowSnackbar -> {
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
