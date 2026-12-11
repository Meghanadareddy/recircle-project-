package com.recircle.app.ui.splash

import android.animation.AnimatorSet
import android.animation.ObjectAnimator
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.view.animation.OvershootInterpolator
import androidx.fragment.app.viewModels
import androidx.lifecycle.lifecycleScope
import androidx.navigation.fragment.findNavController
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.core.navigation.NavigationManager
import com.recircle.app.databinding.FragmentSplashBinding
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import javax.inject.Inject

@AndroidEntryPoint
class SplashFragment : BaseFragment() {

    private var _binding: FragmentSplashBinding? = null
    private val binding get() = _binding!!

    private val viewModel: SplashViewModel by viewModels()

    @Inject
    lateinit var navigationManager: NavigationManager

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentSplashBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        runLogoAnimationSequence {
            lifecycleScope.launch {
                viewModel.checkSession()
            }
        }

        lifecycleScope.launchWhenStarted {
            viewModel.navigationEvent.collect { destination ->
                when (destination) {
                    is SplashViewModel.Destination.Authenticated -> {
                        navigationManager.navigateByRole(requireContext(), destination.role)
                    }
                    is SplashViewModel.Destination.Onboarding -> {
                        findNavController().navigate(R.id.action_splashFragment_to_onboardingFragment)
                    }
                }
            }
        }
    }

    private fun runLogoAnimationSequence(onComplete: () -> Unit) {
        binding.imgLogo.alpha = 0f
        binding.imgLogo.scaleX = 0.5f
        binding.imgLogo.scaleY = 0.5f

        binding.txtAppName.alpha = 0f
        binding.txtAppName.translationY = 20f

        binding.txtTagline.alpha = 0f

        val logoFade = ObjectAnimator.ofFloat(binding.imgLogo, "alpha", 0f, 1f).setDuration(600)
        val logoScaleX = ObjectAnimator.ofFloat(binding.imgLogo, "scaleX", 0.5f, 1f).apply {
            duration = 800
            interpolator = OvershootInterpolator(1.2f)
        }
        val logoScaleY = ObjectAnimator.ofFloat(binding.imgLogo, "scaleY", 0.5f, 1f).apply {
            duration = 800
            interpolator = OvershootInterpolator(1.2f)
        }

        val nameFade = ObjectAnimator.ofFloat(binding.txtAppName, "alpha", 0f, 1f).setDuration(400)
        val nameTranslate = ObjectAnimator.ofFloat(binding.txtAppName, "translationY", 20f, 0f).setDuration(400)
        val taglineFade = ObjectAnimator.ofFloat(binding.txtTagline, "alpha", 0f, 1f).setDuration(400)

        val set = AnimatorSet()
        set.play(logoFade).with(logoScaleX).with(logoScaleY)
        set.play(nameFade).with(nameTranslate).after(logoFade)
        set.play(taglineFade).after(nameFade)

        set.start()

        lifecycleScope.launch {
            delay(1800)
            onComplete()
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
