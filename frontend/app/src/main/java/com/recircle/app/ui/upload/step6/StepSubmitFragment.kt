package com.recircle.app.ui.upload.step6

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.activityViewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.databinding.FragmentStepSubmitBinding
import com.recircle.app.ui.upload.SubmissionState
import com.recircle.app.ui.upload.UploadViewModel
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class StepSubmitFragment : BaseFragment() {

    private var _binding: FragmentStepSubmitBinding? = null
    private val binding get() = _binding!!

    private val viewModel: UploadViewModel by activityViewModels()

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentStepSubmitBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        binding.btnViewListings.setOnClickListener {
            findNavController().navigate(R.id.myListingsFragment)
        }

        observeViewModel()
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.draft.collect { d ->
                        val ratePerKg = if (d.rewardRate in 1.0..50.0) d.rewardRate else 10.0
                        val estRewardPts = (d.weight * ratePerKg).toInt()
                        val estCash = d.weight * 6.0
                        binding.txtEstimatedReward.text = "₹%.2f  (+%d Pts)".format(estCash, estRewardPts)
                        binding.txtFinalCategory.text = "Category: ${d.categoryName.ifBlank { "Recyclable Material" }}"
                        binding.txtFinalTitle.text = "Title: ${d.title.ifBlank { "Untitled Listing" }}"
                        binding.txtFinalWeight.text = "Weight: %.1f %s".format(d.weight, d.quantityUnit)
                        binding.txtFinalPhotos.text = "Photos: ${d.localPhotoUris.size} images attached"
                        binding.txtFinalAddress.text = "Pickup: ${d.pickupAddress.ifBlank { "Default Location" }}"
                    }
                }

                launch {
                    viewModel.submissionState.collect { state ->
                        when (state) {
                            is SubmissionState.Idle -> {
                                binding.layoutSubmitting.visibility = View.GONE
                                binding.cardSuccess.visibility = View.GONE
                            }
                            is SubmissionState.Submitting -> {
                                binding.layoutSubmitting.visibility = View.VISIBLE
                                binding.cardSuccess.visibility = View.GONE
                                binding.txtSubmitStatus.text = state.message
                                binding.progressSubmit.progress = state.progress
                            }
                            is SubmissionState.Success -> {
                                binding.layoutSubmitting.visibility = View.GONE
                                binding.cardSuccess.visibility = View.VISIBLE
                            }
                            is SubmissionState.Error -> {
                                binding.layoutSubmitting.visibility = View.GONE
                                binding.cardSuccess.visibility = View.GONE
                            }
                        }
                    }
                }
            }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
