package com.recircle.app.ui.upload.step5

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.activityViewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.databinding.FragmentStepReviewBinding
import com.recircle.app.ui.upload.UploadViewModel
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class StepReviewFragment : BaseFragment() {

    private var _binding: FragmentStepReviewBinding? = null
    private val binding get() = _binding!!

    private val viewModel: UploadViewModel by activityViewModels()

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentStepReviewBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupListeners()
        observeViewModel()
    }

    private fun setupListeners() {
        binding.btnEditCategory.setOnClickListener { viewModel.goToStep(1) }
        binding.btnEditDetails.setOnClickListener { viewModel.goToStep(2) }
        binding.btnEditPhotos.setOnClickListener { viewModel.goToStep(3) }
        binding.btnEditLocation.setOnClickListener { viewModel.goToStep(4) }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.draft.collect { d ->
                    binding.txtReviewCategory.text = d.categoryName.ifBlank { "Unassigned Category" }
                    binding.txtReviewRate.text = "Reward Rate: ₹%.2f / %s".format(d.rewardRate, d.rewardUnit)
                    binding.txtReviewTitle.text = d.title.ifBlank { "Untitled Listing" }
                    binding.txtReviewWeight.text = "Weight: %.1f %s (%d bundle)".format(d.weight, d.quantityUnit, d.quantity)
                    binding.txtReviewDesc.text = d.description.ifBlank { "No description provided." }
                    binding.txtReviewPhotosCount.text = "${d.localPhotoUris.size} Photos Attached"

                    val fullAddr = listOf(d.pickupAddress, d.area, d.city, d.state, d.postalCode)
                        .filter { it.isNotBlank() }
                        .joinToString(", ")
                    binding.txtReviewAddress.text = fullAddr.ifBlank { "No address specified." }
                }
            }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
