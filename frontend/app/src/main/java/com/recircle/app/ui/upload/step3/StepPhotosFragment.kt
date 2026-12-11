package com.recircle.app.ui.upload.step3

import android.net.Uri
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.FileProvider
import androidx.fragment.app.activityViewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.databinding.FragmentStepPhotosBinding
import com.recircle.app.ui.upload.UploadViewModel
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch
import java.io.File

@AndroidEntryPoint
class StepPhotosFragment : BaseFragment() {

    private var _binding: FragmentStepPhotosBinding? = null
    private val binding get() = _binding!!

    private val viewModel: UploadViewModel by activityViewModels()
    private var tempCameraUri: Uri? = null

    private val galleryLauncher = registerForActivityResult(ActivityResultContracts.GetMultipleContents()) { uris ->
        uris.forEach { uri ->
            viewModel.addPhotoUri(uri.toString())
        }
    }

    private val cameraLauncher = registerForActivityResult(ActivityResultContracts.TakePicture()) { success ->
        if (success && tempCameraUri != null) {
            viewModel.addPhotoUri(tempCameraUri.toString())
        }
    }

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentStepPhotosBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupListeners()
        observeViewModel()
    }

    private fun setupListeners() {
        binding.btnGallery.setOnClickListener {
            galleryLauncher.launch("image/*")
        }

        binding.btnCamera.setOnClickListener {
            launchCamera()
        }

        binding.imageGridStep.onAddPhotoClickListener = {
            galleryLauncher.launch("image/*")
        }

        binding.imageGridStep.onImageRemovedListener = { uriAny ->
            viewModel.removePhotoUri(uriAny.toString())
        }
    }

    private fun launchCamera() {
        try {
            val photoFile = File.createTempFile("camera_photo_", ".jpg", requireContext().cacheDir)
            tempCameraUri = FileProvider.getUriForFile(
                requireContext(),
                "${requireContext().packageName}.fileprovider",
                photoFile
            )
            cameraLauncher.launch(tempCameraUri)
        } catch (e: Exception) {
            galleryLauncher.launch("image/*")
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.draft.collect { draft ->
                    binding.imageGridStep.clear()
                    draft.localPhotoUris.forEach { uriStr ->
                        binding.imageGridStep.addImage(uriStr)
                    }
                    binding.txtPhotoCount.text = "${draft.localPhotoUris.size} of 5 photos added"
                }
            }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
