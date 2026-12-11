package com.recircle.app.ui.auth.login

import android.animation.AnimatorSet
import android.animation.ObjectAnimator
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.view.animation.DecelerateInterpolator
import android.view.animation.OvershootInterpolator
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.core.navigation.NavigationManager
import com.recircle.app.databinding.FragmentLoginBinding
import com.recircle.app.ui.components.ReCSnackbar
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch
import javax.inject.Inject

@AndroidEntryPoint
class LoginFragment : BaseFragment() {

    private var _binding: FragmentLoginBinding? = null
    private val binding get() = _binding!!

    private val viewModel: LoginViewModel by viewModels()

    @Inject
    lateinit var navigationManager: NavigationManager

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentLoginBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupEntranceAnimations()
        setupListeners()
        observeViewModel()
    }

    private fun setupEntranceAnimations() {
        binding.imgLogo.alpha = 0f
        binding.imgLogo.scaleX = 0.6f
        binding.imgLogo.scaleY = 0.6f

        binding.txtWelcomeTitle.alpha = 0f
        binding.txtWelcomeTitle.translationY = 20f

        binding.txtWelcomeSubtitle.alpha = 0f
        binding.txtWelcomeSubtitle.translationY = 20f

        binding.cardLoginForm.alpha = 0f
        binding.cardLoginForm.translationY = 40f

        val logoAlpha = ObjectAnimator.ofFloat(binding.imgLogo, "alpha", 0f, 1f).setDuration(500)
        val logoScaleX = ObjectAnimator.ofFloat(binding.imgLogo, "scaleX", 0.6f, 1f).apply {
            duration = 600
            interpolator = OvershootInterpolator(1.2f)
        }
        val logoScaleY = ObjectAnimator.ofFloat(binding.imgLogo, "scaleY", 0.6f, 1f).apply {
            duration = 600
            interpolator = OvershootInterpolator(1.2f)
        }

        val titleAlpha = ObjectAnimator.ofFloat(binding.txtWelcomeTitle, "alpha", 0f, 1f).setDuration(400)
        val titleTranslate = ObjectAnimator.ofFloat(binding.txtWelcomeTitle, "translationY", 20f, 0f).setDuration(400)

        val cardAlpha = ObjectAnimator.ofFloat(binding.cardLoginForm, "alpha", 0f, 1f).setDuration(500)
        val cardTranslate = ObjectAnimator.ofFloat(binding.cardLoginForm, "translationY", 40f, 0f).apply {
            duration = 500
            interpolator = DecelerateInterpolator()
        }

        val set = AnimatorSet()
        set.play(logoAlpha).with(logoScaleX).with(logoScaleY)
        set.play(titleAlpha).with(titleTranslate).after(logoAlpha)
        set.play(cardAlpha).with(cardTranslate).after(titleAlpha)
        set.start()
    }

    private fun setupListeners() {
        binding.btnLogin.setOnClickListener {
            val email = binding.inputEmail.value
            val password = binding.inputPassword.value
            viewModel.onLoginClicked(email, password)
        }

        binding.txtRegister.setOnClickListener {
            viewModel.onRegisterClicked()
        }

        binding.txtForgotPassword.setOnClickListener {
            viewModel.onForgotPasswordClicked()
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
                    viewModel.validationState.collect { validation ->
                        handleValidationState(validation)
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

    private fun handleUiState(state: LoginUiState) {
        when (state) {
            is LoginUiState.Loading -> {
                binding.btnLogin.isLoading = true
                binding.inputEmail.isEnabled = false
                binding.inputPassword.isEnabled = false
            }
            is LoginUiState.Success -> {
                binding.btnLogin.isLoading = false
                binding.inputEmail.isEnabled = true
                binding.inputPassword.isEnabled = true
            }
            is LoginUiState.Error -> {
                binding.btnLogin.isLoading = false
                binding.inputEmail.isEnabled = true
                binding.inputPassword.isEnabled = true
            }
            is LoginUiState.Idle -> {
                binding.btnLogin.isLoading = false
                binding.inputEmail.isEnabled = true
                binding.inputPassword.isEnabled = true
            }
        }
    }

    private fun handleValidationState(validation: LoginViewModel.ValidationError) {
        binding.inputEmail.error = validation.emailError
        binding.inputPassword.error = validation.passwordError
    }

    private fun handleEvent(event: LoginEvent) {
        when (event) {
            is LoginEvent.NavigateToHome -> {
                ReCSnackbar.make(binding.root, "Login successful! Welcome back.", ReCSnackbar.Variant.SUCCESS).show()
                navigationManager.navigateByRole(requireContext(), event.role)
            }
            is LoginEvent.NavigateToRegister -> {
                findNavController().navigate(R.id.action_loginFragment_to_registerFragment)
            }
            is LoginEvent.NavigateToForgot -> {
                findNavController().navigate(R.id.action_loginFragment_to_forgotPasswordFragment)
            }
            is LoginEvent.ShowSnackbar -> {
                val variant = if (event.isError) ReCSnackbar.Variant.ERROR else ReCSnackbar.Variant.INFORMATION
                ReCSnackbar.make(binding.root, event.message, variant).show()
            }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
