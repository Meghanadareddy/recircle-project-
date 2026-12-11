package com.recircle.app.ui.upload

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.Fragment
import androidx.fragment.app.activityViewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.databinding.FragmentUploadWizardBinding
import com.recircle.app.ui.components.ReCSnackbar
import com.recircle.app.ui.upload.step1.StepCategoryFragment
import com.recircle.app.ui.upload.step2.StepDetailsFragment
import com.recircle.app.ui.upload.step3.StepPhotosFragment
import com.recircle.app.ui.upload.step4.StepLocationFragment
import com.recircle.app.ui.upload.step5.StepReviewFragment
import com.recircle.app.ui.upload.step6.StepSubmitFragment
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class UploadWizardFragment : BaseFragment() {

    private var _binding: FragmentUploadWizardBinding? = null
    private val binding get() = _binding!!

    private val viewModel: UploadViewModel by activityViewModels()
    private var activeStepIndex = 1

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentUploadWizardBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupListeners()
        observeViewModel()
    }

    private fun setupListeners() {
        binding.toolbarUpload.setNavigationOnClickListener {
            if (!viewModel.goToPreviousStep()) {
                findNavController().navigateUp()
            }
        }

        binding.btnPrevious.setOnClickListener {
            if (!viewModel.goToPreviousStep()) {
                findNavController().navigateUp()
            }
        }

        binding.btnNext.setOnClickListener {
            val step = viewModel.currentStep.value
            if (step == 6) {
                viewModel.submitListing(requireContext())
            } else {
                viewModel.goToNextStep()
            }
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.currentStep.collect { step ->
                        activeStepIndex = step
                        updateStepUi(step)
                        swapStepFragment(step)
                    }
                }

                launch {
                    viewModel.eventFlow.collect { event ->
                        when (event) {
                            is UploadViewModel.UploadEvent.ShowSnackbar -> {
                                val variant = if (event.isError) ReCSnackbar.Variant.ERROR else ReCSnackbar.Variant.INFORMATION
                                ReCSnackbar.make(binding.root, event.message, variant).show()
                            }
                            is UploadViewModel.UploadEvent.NavigateToSuccess -> {
                                binding.btnPrevious.visibility = View.GONE
                                binding.btnNext.visibility = View.GONE
                            }
                        }
                    }
                }

                launch {
                    viewModel.submissionState.collect { state ->
                        val isSubmitting = state is SubmissionState.Submitting
                        binding.btnNext.isLoading = isSubmitting
                        binding.btnPrevious.isEnabled = !isSubmitting
                    }
                }
            }
        }
    }

    private fun updateStepUi(step: Int) {
        val pct = ((step.toFloat() / 6) * 100).toInt()
        binding.toolbarUpload.subtitle = "Step $step of 6 — $pct% Complete"
        binding.uploadProgress.currentStep = step

        binding.btnPrevious.visibility = if (step == 1) View.GONE else View.VISIBLE
        binding.btnNext.text = if (step == 6) "Create Listing" else "Next"
    }

    private fun swapStepFragment(step: Int) {
        val fragment: Fragment = when (step) {
            1 -> StepCategoryFragment()
            2 -> StepDetailsFragment()
            3 -> StepPhotosFragment()
            4 -> StepLocationFragment()
            5 -> StepReviewFragment()
            6 -> StepSubmitFragment()
            else -> StepCategoryFragment()
        }

        childFragmentManager.beginTransaction()
            .setCustomAnimations(
                android.R.anim.fade_in,
                android.R.anim.fade_out
            )
            .replace(R.id.stepContainer, fragment)
            .commit()
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
