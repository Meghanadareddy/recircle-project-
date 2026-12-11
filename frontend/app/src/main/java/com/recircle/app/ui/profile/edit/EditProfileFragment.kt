package com.recircle.app.ui.profile.edit

import android.Manifest
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import coil3.load
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.core.location.LocationController
import com.recircle.app.core.map.OsmMapConfig
import com.recircle.app.data.model.response.UserResponse
import com.recircle.app.databinding.FragmentEditProfileBinding
import com.recircle.app.ui.components.ReCSnackbar
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch
import java.util.Locale

@AndroidEntryPoint
class EditProfileFragment : BaseFragment() {

    private var _binding: FragmentEditProfileBinding? = null
    private val binding get() = _binding!!

    private val viewModel: EditProfileViewModel by viewModels()
    private var detectedLat: Double? = null
    private var detectedLng: Double? = null

    private val locationPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { permissions ->
        val granted = permissions[Manifest.permission.ACCESS_FINE_LOCATION] == true ||
            permissions[Manifest.permission.ACCESS_COARSE_LOCATION] == true
        if (granted) {
            detectGpsLocation()
        } else {
            _binding?.root?.let {
                ReCSnackbar.make(it, "Location permission is required to detect address", ReCSnackbar.Variant.WARNING).show()
            }
        }
    }

    private val photoPickerLauncher = registerForActivityResult(ActivityResultContracts.GetContent()) { uri: Uri? ->
        uri?.let { handleSelectedImage(it) }
    }

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentEditProfileBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupListeners()
        observeViewModel()
    }

    private fun setupListeners() {
        binding.toolbarEditProfile.setNavigationOnClickListener {
            findNavController().popBackStack()
        }

        binding.pullRefreshEditProfile.setOnRefreshListener {
            viewModel.loadProfile()
        }

        binding.emptyStateEditProfile.setAction("Retry") {
            viewModel.loadProfile()
        }

        binding.btnChangeAvatar.setOnClickListener {
            photoPickerLauncher.launch("image/*")
        }

        binding.btnDetectLocation.setOnClickListener {
            detectGpsLocation()
        }

        binding.btnSaveProfile.setOnClickListener {
            saveProfileChanges()
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.uiState.collect { state ->
                        binding.pullRefreshEditProfile.isRefreshing = false
                        binding.shimmerEditProfile.visibility = if (state.isLoading) View.VISIBLE else View.GONE
                        binding.emptyStateEditProfile.visibility = if (state.errorMessage != null && state.user == null) View.VISIBLE else View.GONE
                        binding.containerEditProfileContent.visibility = if (state.isLoading || (state.errorMessage != null && state.user == null)) View.GONE else View.VISIBLE

                        if (state.errorMessage != null && state.user != null) {
                            ReCSnackbar.make(binding.root, state.errorMessage, ReCSnackbar.Variant.ERROR).show()
                        }

                        if (state.successMessage != null) {
                            ReCSnackbar.make(binding.root, state.successMessage, ReCSnackbar.Variant.SUCCESS).show()
                        }

                        if (state.isSaveSuccess) {
                            findNavController().popBackStack()
                        }

                        state.user?.let { user ->
                            bindUserData(user)
                        }
                    }
                }
            }
        }
    }

    private fun bindUserData(user: UserResponse) {
        if (binding.inputEditName.text.isEmpty()) {
            binding.inputEditName.text = user.name
        }
        if (binding.inputEditPhone.text.isEmpty()) {
            binding.inputEditPhone.text = user.phone ?: ""
        }
        if (binding.inputEditAddress.text.isEmpty()) {
            binding.inputEditAddress.text = user.address ?: ""
        }

        if (!user.avatar_url.isNullOrBlank()) {
            binding.imgEditAvatar.load(user.avatar_url)
        }

        detectedLat = user.latitude
        detectedLng = user.longitude
    }

    private fun saveProfileChanges() {
        val name = binding.inputEditName.text.trim()
        val phone = binding.inputEditPhone.text.trim()
        val address = binding.inputEditAddress.text.trim()
        val city = binding.inputEditCity.text.trim()
        val pincode = binding.inputEditPincode.text.trim()

        if (name.isEmpty()) {
            ReCSnackbar.make(binding.root, "Full Name is required", ReCSnackbar.Variant.WARNING).show()
            return
        }

        viewModel.updateProfile(
            name = name,
            phone = phone,
            address = address,
            city = city,
            state = null,
            pincode = pincode,
            latitude = detectedLat,
            longitude = detectedLng
        )
    }

    private fun detectGpsLocation() {
        val ctx = context ?: return
        val hasFine = ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
        val hasCoarse = ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
        if (!hasFine && !hasCoarse) {
            locationPermissionLauncher.launch(
                arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION)
            )
            return
        }

        binding.btnDetectLocation.isLoading = true
        viewLifecycleOwner.lifecycleScope.launch {
            val location = LocationController(ctx).getCurrentOrLastLocation()
            if (location != null) {
                detectedLat = location.latitude
                detectedLng = location.longitude
                val place = OsmMapConfig.resolveLocationAddress(ctx, location.latitude, location.longitude)
                _binding?.let { b ->
                    b.btnDetectLocation.isLoading = false
                    if (place != null) {
                        b.inputEditAddress.text = place.road.ifBlank { place.area }.ifBlank { place.shortLabel }
                        if (place.city.isNotBlank()) b.inputEditCity.text = place.city
                        if (place.postcode.isNotBlank()) b.inputEditPincode.text = place.postcode
                        ReCSnackbar.make(b.root, "Location detected: ${place.shortLabel}", ReCSnackbar.Variant.SUCCESS).show()
                    } else {
                        b.inputEditAddress.text = String.format(Locale.US, "Lat: %.4f, Lng: %.4f", location.latitude, location.longitude)
                        ReCSnackbar.make(b.root, "GPS coordinates acquired", ReCSnackbar.Variant.SUCCESS).show()
                    }
                }
            } else {
                _binding?.let { b ->
                    b.btnDetectLocation.isLoading = false
                    ReCSnackbar.make(b.root, "Unable to read GPS signal. Please enter address manually.", ReCSnackbar.Variant.WARNING).show()
                }
            }
        }
    }

    private fun handleSelectedImage(uri: Uri) {
        try {
            val inputStream = requireContext().contentResolver.openInputStream(uri)
            val bytes = inputStream?.readBytes()
            if (bytes != null && bytes.isNotEmpty()) {
                viewModel.uploadAvatar(bytes, fileName = "avatar_${System.currentTimeMillis()}.jpg")
            }
        } catch (e: Exception) {
            ReCSnackbar.make(binding.root, "Failed to read image file", ReCSnackbar.Variant.ERROR).show()
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
