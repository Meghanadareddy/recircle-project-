package com.recircle.app.ui.factories

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import androidx.recyclerview.widget.LinearLayoutManager
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.databinding.BottomSheetAddDriverBinding
import com.recircle.app.databinding.BottomSheetEditFactoryBinding
import com.recircle.app.databinding.FragmentFactoryProfileBinding
import com.recircle.app.ui.components.ReCBottomSheet
import com.recircle.app.ui.components.ReCSnackbar
import com.recircle.app.ui.factories.adapter.DriverSelectionAdapter
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch
import java.util.Locale

@AndroidEntryPoint
class FactoryProfileFragment : BaseFragment() {

    private var _binding: FragmentFactoryProfileBinding? = null
    private val binding get() = _binding!!

    private val viewModel: FactoryProfileViewModel by viewModels()
    private lateinit var driverAdapter: DriverSelectionAdapter

    private var addDriverSheet: ReCBottomSheet? = null
    private var editFactorySheet: ReCBottomSheet? = null

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentFactoryProfileBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        binding.mapFactoryProfile.onCreate(savedInstanceState)
        viewLifecycleOwner.lifecycle.addObserver(binding.mapFactoryProfile)

        setupToolbar()
        setupRecyclerView()
        setupListeners()
        observeViewModel()
    }

    private fun setupToolbar() {
        binding.toolbarFactoryProfile.onNavigationClickListener = {
            findNavController().navigateUp()
        }
        binding.toolbarFactoryProfile.clearAllActions()
        binding.toolbarFactoryProfile.addAction(R.drawable.ic_settings) {
            findNavController().navigate(R.id.settingsFragment)
        }
    }

    private fun setupRecyclerView() {
        driverAdapter = DriverSelectionAdapter(isSelectionMode = false) { _ -> }
        binding.rvFleetDrivers.layoutManager = LinearLayoutManager(requireContext())
        binding.rvFleetDrivers.adapter = driverAdapter
        binding.rvFleetDrivers.isNestedScrollingEnabled = false
    }

    private fun setupListeners() {
        binding.swipeRefreshFactoryProfile.setOnRefreshListener {
            viewModel.loadProfile(isRefresh = true)
        }

        binding.btnEditProfileQuick.setOnClickListener {
            showEditFactoryBottomSheet()
        }

        binding.btnAddDriverHeader.setOnClickListener {
            showAddDriverBottomSheet()
        }

        binding.emptyStateFactoryProfile.setOnClickListener {
            viewModel.loadProfile()
        }
    }

    private fun showAddDriverBottomSheet() {
        val sheetBinding = BottomSheetAddDriverBinding.inflate(layoutInflater)
        val sheet = ReCBottomSheet(requireContext()).apply {
            setContent(sheetBinding.root)
        }

        sheetBinding.btnCloseAddDriverSheet.setOnClickListener { sheet.dismiss() }
        sheetBinding.btnCancelAddDriver.setOnClickListener { sheet.dismiss() }

        sheetBinding.btnSubmitAddDriver.setOnClickListener {
            val name = sheetBinding.inputDriverName.value
            val phone = sheetBinding.inputDriverPhone.value
            val vNum = sheetBinding.inputVehicleNumber.value
            val vType = sheetBinding.inputVehicleType.value

            viewModel.addDriver(name, phone, vType, vNum)
            sheet.dismiss()
        }

        addDriverSheet = sheet
        sheet.show()
    }

    private fun showEditFactoryBottomSheet() {
        val currentFac = viewModel.uiState.value.factory
        val sheetBinding = BottomSheetEditFactoryBinding.inflate(layoutInflater)
        val sheet = ReCBottomSheet(requireContext()).apply {
            setContent(sheetBinding.root)
        }

        currentFac?.let { fac ->
            sheetBinding.inputEditFactoryName.value = fac.name
            sheetBinding.inputEditFactoryPhone.value = fac.phone ?: ""
            sheetBinding.inputEditFactoryEmail.value = fac.email ?: ""
            sheetBinding.inputEditFactoryAddress.value = fac.address ?: ""
            sheetBinding.inputEditFactoryCity.value = fac.city ?: ""
            sheetBinding.inputEditFactoryState.value = fac.state ?: ""
        }

        var detectedLat = currentFac?.latitude
        var detectedLng = currentFac?.longitude

        sheetBinding.btnDetectGpsLocation.setOnClickListener {
            viewModel.detectLocation(requireContext()) { addr, city, pincode, lat, lng ->
                sheetBinding.inputEditFactoryAddress.value = addr
                sheetBinding.inputEditFactoryCity.value = city
                sheetBinding.inputEditFactoryPincode.value = pincode
                detectedLat = lat
                detectedLng = lng
            }
        }

        sheetBinding.btnCloseEditFactorySheet.setOnClickListener { sheet.dismiss() }
        sheetBinding.btnCancelEditFactory.setOnClickListener { sheet.dismiss() }

        sheetBinding.btnSubmitEditFactory.setOnClickListener {
            viewModel.updateFactoryProfile(
                name = sheetBinding.inputEditFactoryName.value,
                phone = sheetBinding.inputEditFactoryPhone.value,
                email = sheetBinding.inputEditFactoryEmail.value,
                address = sheetBinding.inputEditFactoryAddress.value,
                city = sheetBinding.inputEditFactoryCity.value,
                state = sheetBinding.inputEditFactoryState.value,
                pincode = sheetBinding.inputEditFactoryPincode.value,
                website = sheetBinding.inputEditFactoryWebsite.value,
                lat = detectedLat,
                lng = detectedLng
            )
            sheet.dismiss()
        }

        editFactorySheet = sheet
        sheet.show()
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

    private fun handleUiState(state: FactoryProfileUiState) {
        binding.swipeRefreshFactoryProfile.isRefreshing = state.isRefreshing

        if (state.isLoading) {
            binding.shimmerFactoryProfile.visibility = View.VISIBLE
            binding.layoutFactoryProfileContent.visibility = View.GONE
            binding.emptyStateFactoryProfile.visibility = View.GONE
            return
        }

        binding.shimmerFactoryProfile.visibility = View.GONE

        if (state.factory == null && state.errorMessage != null) {
            binding.emptyStateFactoryProfile.visibility = View.VISIBLE
            binding.layoutFactoryProfileContent.visibility = View.GONE
            return
        }

        binding.emptyStateFactoryProfile.visibility = View.GONE
        binding.layoutFactoryProfileContent.visibility = View.VISIBLE

        state.factory?.let { fac ->
            binding.txtFactoryName.text = fac.name
            val fullAddr = listOfNotNull(fac.address, fac.city, fac.state)
                .filter { !it.isNullOrBlank() }
                .joinToString(", ")
            binding.txtFactoryAddressShort.text = fullAddr.ifBlank { "Location unspecified" }
            binding.txtFactoryRating.text = "${String.format(Locale.US, "%.1f", fac.rating)} (${fac.total_reviews} reviews)"
            binding.imgVerifiedBadge.visibility = if (fac.is_verified) View.VISIBLE else View.GONE

            val phoneVal = fac.displayPhone?.takeIf { it.isNotBlank() } ?: "Not Provided"
            val emailVal = fac.displayEmail?.takeIf { it.isNotBlank() } ?: viewModel.getUserEmail()?.takeIf { it.isNotBlank() } ?: "Not Provided"
            binding.txtContactPhone.text = "Phone: $phoneVal"
            binding.txtContactEmail.text = "Email: $emailVal"
            binding.txtContactWebsite.visibility = View.GONE

            if (!fac.fullLogoUrl.isNullOrEmpty()) {
                binding.imgFactoryLogo.loadImage(fac.fullLogoUrl)
            } else {
                binding.imgFactoryLogo.setInitials(fac.name)
            }

            val lat = fac.latitude ?: 17.3850
            val lng = fac.longitude ?: 78.4867
            binding.mapFactoryProfile.setFactories(listOf(fac))
            binding.mapFactoryProfile.setSinglePin(lat, lng, title = fac.name, snippet = fullAddr)
        }

        state.analytics?.let { analytics ->
            val wasteKg = if (analytics.monthly_recycling_volume > 0) analytics.monthly_recycling_volume else analytics.total_waste
            val wasteStr = if (wasteKg >= 1000.0) {
                "%.1f Tons".format(Locale.US, wasteKg / 1000.0)
            } else {
                "%.1f kg".format(Locale.US, wasteKg)
            }
            binding.txtStatProcessed.text = wasteStr

            val co2Kg = analytics.co2_saved
            val co2Str = if (co2Kg >= 1000.0) {
                "%.1f Tons".format(Locale.US, co2Kg / 1000.0)
            } else {
                "%.1f kg".format(Locale.US, co2Kg)
            }
            binding.txtStatCo2.text = co2Str
        }

        driverAdapter.submitList(state.drivers)
        binding.emptyStateFleetDrivers.visibility = if (state.drivers.isEmpty()) View.VISIBLE else View.GONE
        binding.rvFleetDrivers.visibility = if (state.drivers.isNotEmpty()) View.VISIBLE else View.GONE
    }

    private fun handleEvent(event: FactoryProfileEvent) {
        when (event) {
            is FactoryProfileEvent.ProfileUpdatedSuccess -> {
                viewModel.loadProfile()
            }
            is FactoryProfileEvent.DriverAddedSuccess -> {
                viewModel.loadProfile()
            }
            is FactoryProfileEvent.ShowSnackbar -> {
                val variant = if (event.isError) ReCSnackbar.Variant.ERROR else ReCSnackbar.Variant.SUCCESS
                ReCSnackbar.make(binding.root, event.message, variant).show()
            }
        }
    }

    override fun onDestroyView() {
        addDriverSheet?.dismiss()
        editFactorySheet?.dismiss()
        addDriverSheet = null
        editFactorySheet = null
        _binding?.rvFleetDrivers?.adapter = null
        super.onDestroyView()
        _binding = null
    }
}
