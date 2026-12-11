package com.recircle.app.ui.auth.register

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.core.os.bundleOf
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.databinding.FragmentRegisterBinding
import com.recircle.app.ui.components.ReCSnackbar
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class RegisterFragment : BaseFragment() {

    private var _binding: FragmentRegisterBinding? = null
    private val binding get() = _binding!!

    private val viewModel: RegisterViewModel by viewModels()

    private val locationPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { permissions ->
        val granted = permissions[Manifest.permission.ACCESS_FINE_LOCATION] == true ||
                permissions[Manifest.permission.ACCESS_COARSE_LOCATION] == true
        if (granted) {
            viewModel.detectCurrentLocation(requireContext())
        } else {
            ReCSnackbar.make(binding.root, "Location permission is required for auto-fill", ReCSnackbar.Variant.WARNING).show()
        }
    }

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentRegisterBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        prefillDefaults()
        setupToolbar()
        setupListeners()
        observeViewModel()
    }

    private fun prefillDefaults() {
        binding.inputRegName.value = "Alex Morgan"
        binding.inputRegEmail.value = "alex@recircle.com"
        binding.inputRegPhone.value = "+15550192834"
        binding.inputRegPassword.value = "secret123"
        binding.inputRegConfirmPassword.value = "secret123"

        binding.inputRegAddress.value = "742 Evergreen Terrace"
        binding.inputRegCity.value = "Springfield"
        binding.inputRegPincode.value = "97477"
    }

    private fun setupToolbar() {
        binding.registerToolbar.onNavigationClickListener = {
            if (viewModel.selectedRole != null) {
                viewModel.previousStep()
            } else {
                findNavController().navigateUp()
            }
        }
    }

    private fun setupListeners() {
        binding.cardRoleRecycler.setOnClickListener {
            viewModel.selectRole(UserRole.RECYCLER)
        }

        binding.cardRoleFactory.setOnClickListener {
            viewModel.selectRole(UserRole.FACTORY)
        }

        binding.btnDetectLocation.setOnClickListener {
            checkAndRequestLocationPermission()
        }

        binding.btnNext.setOnClickListener {
            syncFormState()
            viewModel.nextStep()
        }

        binding.btnPrevious.setOnClickListener {
            viewModel.previousStep()
        }

        // Edit review triggers
        binding.btnEditStep1.setOnClickListener { viewModel.jumpToStep(1) }
        binding.btnEditStep2.setOnClickListener { viewModel.jumpToStep(2) }
        binding.btnEditStep4.setOnClickListener { viewModel.jumpToStep(4) }

        binding.chipPlastic.setOnClickListener {
            val chip = binding.chipPlastic
            chip.animateSelection(!chip.isSelectedState)
            if (chip.isSelectedState) viewModel.selectedCategories.add("Plastics") else viewModel.selectedCategories.remove("Plastics")
        }

        binding.chipPaper.setOnClickListener {
            val chip = binding.chipPaper
            chip.animateSelection(!chip.isSelectedState)
            if (chip.isSelectedState) viewModel.selectedCategories.add("Paper") else viewModel.selectedCategories.remove("Paper")
        }

        binding.chipMetal.setOnClickListener {
            val chip = binding.chipMetal
            chip.animateSelection(!chip.isSelectedState)
            if (chip.isSelectedState) viewModel.selectedCategories.add("Metals") else viewModel.selectedCategories.remove("Metals")
        }
    }

    private fun checkAndRequestLocationPermission() {
        val fineGranted = ContextCompat.checkSelfPermission(requireContext(), Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
        val coarseGranted = ContextCompat.checkSelfPermission(requireContext(), Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED

        if (fineGranted || coarseGranted) {
            viewModel.detectCurrentLocation(requireContext())
        } else {
            locationPermissionLauncher.launch(
                arrayOf(
                    Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION
                )
            )
        }
    }

    private fun syncFormState() {
        viewModel.name = binding.inputRegName.value
        viewModel.email = binding.inputRegEmail.value
        viewModel.phone = binding.inputRegPhone.value
        viewModel.password = binding.inputRegPassword.value
        viewModel.confirmPassword = binding.inputRegConfirmPassword.value
        viewModel.address = binding.inputRegAddress.value
        viewModel.city = binding.inputRegCity.value
        viewModel.pincode = binding.inputRegPincode.value
        viewModel.factoryName = binding.inputFactoryName.value
        viewModel.factoryDesc = binding.inputFactoryDesc.value
        viewModel.termsAccepted = binding.toggleTerms.isCheckedState
        viewModel.confirmationAccepted = binding.toggleFinalConfirm.isCheckedState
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
                    viewModel.isLocating.collect { locating ->
                        binding.btnDetectLocation.isLoading = locating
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

    private fun handleUiState(state: RegisterUiState) {
        when (state) {
            is RegisterUiState.RoleSelection -> {
                binding.layoutRoleSelection.visibility = View.VISIBLE
                binding.layoutStepperWizard.visibility = View.GONE
            }
            is RegisterUiState.StepInput -> {
                binding.layoutRoleSelection.visibility = View.GONE
                binding.layoutStepperWizard.visibility = View.VISIBLE
                renderStep(state.role, state.currentStep, state.totalSteps)
            }
            is RegisterUiState.Loading -> {
                binding.btnNext.isLoading = true
            }
            is RegisterUiState.Success -> {
                binding.btnNext.isLoading = false
            }
            is RegisterUiState.Error -> {
                binding.btnNext.isLoading = false
            }
        }
    }

    private fun renderStep(role: UserRole, currentStep: Int, totalSteps: Int) {
        binding.stepProgressBar.stepCount = totalSteps
        binding.stepProgressBar.currentStep = currentStep

        binding.txtStepTitle.text = getStepTitle(role, currentStep)
        binding.txtStepCounter.text = "Step $currentStep of $totalSteps"

        binding.layoutStep1.visibility = if (currentStep == 1) View.VISIBLE else View.GONE
        binding.layoutStep2.visibility = if (currentStep == 2) View.VISIBLE else View.GONE
        binding.layoutStep3.visibility = if (currentStep == 3) View.VISIBLE else View.GONE

        // Populate location auto-fills
        if (currentStep == 2 && viewModel.address.isNotEmpty()) {
            binding.inputRegAddress.value = viewModel.address
            binding.inputRegCity.value = viewModel.city
            binding.inputRegPincode.value = viewModel.pincode
        }

        if (role == UserRole.FACTORY) {
            binding.layoutStep4Factory.visibility = if (currentStep == 4) View.VISIBLE else View.GONE
            binding.layoutStepReview.visibility = if (currentStep == 5) View.VISIBLE else View.GONE
            binding.cardReviewFactory.visibility = if (currentStep == 5) View.VISIBLE else View.GONE
        } else {
            binding.layoutStep4Factory.visibility = View.GONE
            binding.layoutStepReview.visibility = if (currentStep == 4) View.VISIBLE else View.GONE
            binding.cardReviewFactory.visibility = View.GONE
        }

        if (currentStep == totalSteps) {
            binding.btnNext.text = "Create Account"
            binding.txtReviewName.text = "Name: ${viewModel.name}"
            binding.txtReviewEmailPhone.text = "Email: ${viewModel.email} | Phone: ${viewModel.phone}"
            binding.txtReviewAddress.text = "Address: ${viewModel.address}, ${viewModel.city} ${viewModel.pincode}"
            if (role == UserRole.FACTORY) {
                binding.txtReviewFactoryDetails.text = "Factory: ${viewModel.factoryName}"
            }
        } else {
            binding.btnNext.text = "Next Step"
        }
    }

    private fun getStepTitle(role: UserRole, step: Int): String {
        return when (step) {
            1 -> "Step 1: Account Details"
            2 -> "Step 2: Profile & Location"
            3 -> "Step 3: Security & Terms"
            4 -> if (role == UserRole.FACTORY) "Step 4: Factory Details" else "Step 4: Summary Review"
            5 -> "Step 5: Summary Review"
            else -> "Step $step"
        }
    }

    private fun handleEvent(event: RegisterEvent) {
        when (event) {
            is RegisterEvent.LocationDetected -> {
                binding.inputRegAddress.value = event.address
                binding.inputRegCity.value = event.city
                binding.inputRegPincode.value = event.pincode
            }
            is RegisterEvent.NavigateToOtp -> {
                ReCSnackbar.make(binding.root, "Registration successful! Verify OTP code.", ReCSnackbar.Variant.SUCCESS).show()
                val bundle = bundleOf("email" to event.email)
                findNavController().navigate(R.id.action_registerFragment_to_otpFragment, bundle)
            }
            is RegisterEvent.NavigateToLogin -> {
                findNavController().navigate(R.id.action_registerFragment_to_loginFragment)
            }
            is RegisterEvent.ShowSnackbar -> {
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
