package com.recircle.app.ui.onboarding

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.viewModels
import androidx.lifecycle.lifecycleScope
import androidx.navigation.fragment.findNavController
import androidx.viewpager2.widget.ViewPager2
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.databinding.FragmentOnboardingBinding
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.flow.collectLatest

@AndroidEntryPoint
class OnboardingFragment : BaseFragment() {

    private var _binding: FragmentOnboardingBinding? = null
    private val binding get() = _binding!!

    private val viewModel: OnboardingViewModel by viewModels()

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentOnboardingBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        lifecycleScope.launchWhenStarted {
            viewModel.pages.collectLatest { pages ->
                val adapter = OnboardingAdapter(pages)
                binding.vpOnboarding.adapter = adapter
            }
        }

        binding.vpOnboarding.registerOnPageChangeCallback(object : ViewPager2.OnPageChangeCallback() {
            override fun onPageSelected(position: Int) {
                updateIndicators(position)
                if (position == 2) {
                    binding.btnNext.text = "Get Started"
                } else {
                    binding.btnNext.text = "Next"
                }
            }
        })

        binding.btnSkip.setOnClickListener {
            findNavController().navigate(R.id.action_onboardingFragment_to_loginFragment)
        }

        binding.btnNext.setOnClickListener {
            val current = binding.vpOnboarding.currentItem
            if (current < 2) {
                binding.vpOnboarding.currentItem = current + 1
            } else {
                findNavController().navigate(R.id.action_onboardingFragment_to_loginFragment)
            }
        }
    }

    private fun updateIndicators(position: Int) {
        val density = resources.displayMetrics.density
        val activeWidth = (32 * density).toInt()
        val inactiveWidth = (8 * density).toInt()

        val indicators = listOf(binding.indicator0, binding.indicator1, binding.indicator2)

        for (i in indicators.indices) {
            val params = indicators[i].layoutParams
            if (i == position) {
                params.width = activeWidth
                indicators[i].setBackgroundResource(R.drawable.rec_gradient_primary)
            } else {
                params.width = inactiveWidth
                indicators[i].setBackgroundColor(com.recircle.app.ui.theme.ReCDesignTokens.Colors.getColor(requireContext(), R.color.rec_outline))
            }
            indicators[i].layoutParams = params
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
