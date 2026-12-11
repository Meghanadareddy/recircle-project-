package com.recircle.app.ui.details

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import coil3.load
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.data.model.response.PickupResponse
import com.recircle.app.data.model.response.WasteItemResponse
import com.recircle.app.databinding.FragmentWasteDetailBinding
import android.text.InputType
import android.widget.LinearLayout
import com.recircle.app.ui.components.ReCBadge
import com.recircle.app.ui.components.ReCDialog
import com.recircle.app.ui.components.ReCSnackbar
import com.recircle.app.ui.components.ReCTextField
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

@AndroidEntryPoint
class WasteDetailFragment : BaseFragment() {

    private var _binding: FragmentWasteDetailBinding? = null
    private val binding get() = _binding!!

    private val viewModel: WasteDetailViewModel by viewModels()

    @javax.inject.Inject
    lateinit var roleManager: com.recircle.app.core.auth.RoleManager

    @javax.inject.Inject
    lateinit var sessionManager: com.recircle.app.core.storage.SessionManager

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentWasteDetailBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupListeners()
        observeViewModel()
    }

    private fun setupListeners() {
        binding.toolbarDetail.setNavigationOnClickListener {
            findNavController().popBackStack()
        }

        binding.pullRefreshDetail.setOnRefreshListener {
            viewModel.loadWasteDetails(isSwipeToRefresh = true)
        }

        binding.emptyStateDetail.setAction("Go Back") {
            findNavController().popBackStack()
        }

        binding.btnDetailDelete.setOnClickListener {
            viewModel.deleteListing()
        }

        binding.btnDetailRequestPickup.setOnClickListener {
            showRequestPickupDialog()
        }

        binding.btnDetailTrack.setOnClickListener {
            navigateWithPickupId(R.id.liveTrackingFragment, "Live Tracking")
        }
    }

    private fun showRequestPickupDialog() {
        val context = requireContext()
        val calendar = Calendar.getInstance()
        val dateFormat = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
        val defaultDateStr = dateFormat.format(calendar.time)

        val availableDrivers = viewModel.uiState.value.drivers
        var selectedDriver: com.recircle.app.data.model.response.DriverResponse? = availableDrivers.firstOrNull()

        val formContainer = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
        }

        val fieldPrice = ReCTextField(context).apply {
            label = "Offered Price (₹)"
            value = "100.00"
            editText.inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_FLAG_DECIMAL
        }

        val fieldDate = ReCTextField(context).apply {
            label = "Preferred Pickup Date 📅"
            value = defaultDateStr
            editText.isFocusable = false
            editText.isClickable = true
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = 20 }
        }

        val openDatePicker = {
            com.recircle.app.ui.components.ReCDatePickerDialog(context).apply {
                setMinDate(System.currentTimeMillis())
                setOnDatePickedListener { selectedDate ->
                    fieldDate.value = selectedDate
                }
            }.show()
        }

        fieldDate.setOnClickListener { openDatePicker() }
        fieldDate.editText.setOnClickListener { openDatePicker() }

        val fieldDriver = ReCTextField(context).apply {
            label = "Select Collection Driver 🚚"
            value = selectedDriver?.let { "${it.name} (${it.vehicle_number})" } ?: "Tap to choose driver"
            editText.isFocusable = false
            editText.isClickable = true
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = 20 }
        }

        val openDriverPicker = { anchorView: View ->
            if (availableDrivers.isNotEmpty()) {
                val popup = androidx.appcompat.widget.PopupMenu(context, anchorView)
                availableDrivers.forEachIndexed { index, driver ->
                    val label = "🚚 ${driver.name} (${driver.vehicle_number}) • ${driver.vehicle_type ?: "Truck"}"
                    popup.menu.add(0, index, index, label)
                }
                popup.setOnMenuItemClickListener { menuItem ->
                    val picked = availableDrivers.getOrNull(menuItem.itemId)
                    if (picked != null) {
                        selectedDriver = picked
                        fieldDriver.value = "${picked.name} (${picked.vehicle_number})"
                    }
                    true
                }
                popup.show()
            } else {
                ReCSnackbar.make(binding.root, "No fleet drivers registered yet. Add drivers in Factory Profile.", ReCSnackbar.Variant.INFORMATION).show()
            }
        }

        fieldDriver.setOnClickListener { openDriverPicker(it) }
        fieldDriver.editText.setOnClickListener { openDriverPicker(fieldDriver) }

        val fieldNote = ReCTextField(context).apply {
            label = "Collection Note / Preference"
            value = "Factory collection request. Ready for pickup."
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = 20 }
        }

        formContainer.addView(fieldPrice)
        formContainer.addView(fieldDate)
        formContainer.addView(fieldDriver)
        formContainer.addView(fieldNote)

        ReCDialog(context).apply {
            setTitle("Request Waste Collection")
            setMessage("Specify your offer price, pickup date, driver, and message.")
            setCustomView(formContainer)
            setPositiveButton("Submit Offer") {
                val priceVal = fieldPrice.value.toDoubleOrNull() ?: 0.0
                val dateVal = fieldDate.value
                val noteVal = fieldNote.value
                val combinedMessage = if (dateVal.isNotBlank()) "Date: $dateVal • $noteVal" else noteVal
                viewModel.submitPickupOffer(priceVal, combinedMessage, selectedDriver)
                dismiss()
            }
            setNegativeButton("Cancel") {
                dismiss()
            }
        }.show()
    }

    private fun navigateWithPickupId(destinationId: Int, label: String) {
        try {
            val pickup = viewModel.uiState.value.pickup
            val pickupId = pickup?.idInt ?: 0
            if (pickupId > 0) {
                val bundle = Bundle().apply {
                    putInt("pickupId", pickupId)
                }
                findNavController().navigate(destinationId, bundle)
            } else {
                ReCSnackbar.make(binding.root, "Pickup not yet created for $label.", ReCSnackbar.Variant.INFORMATION).show()
            }
        } catch (e: Exception) {
            ReCSnackbar.make(binding.root, "Unable to open $label: ${e.localizedMessage}", ReCSnackbar.Variant.ERROR).show()
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.uiState.collect { state ->
                        binding.pullRefreshDetail.isRefreshing = state.isRefreshing
                        binding.shimmerDetail.visibility = if (state.isLoading && !state.isRefreshing) View.VISIBLE else View.GONE
                        binding.emptyStateDetail.visibility = if (state.errorMessage != null) View.VISIBLE else View.GONE
                        binding.containerContent.visibility = if (state.isLoading || state.errorMessage != null) View.GONE else View.VISIBLE
                        binding.bottomActionBar.visibility = if (state.isLoading || state.errorMessage != null) View.GONE else View.VISIBLE

                        if (state.errorMessage != null) {
                            binding.emptyStateDetail.bodyText = state.errorMessage
                        }

                        state.listing?.let { listing ->
                            bindListingDetails(listing)
                        }

                        bindPickupDetails(state.pickup)
                    }
                }

                launch {
                    viewModel.eventFlow.collect { event ->
                        when (event) {
                            is WasteDetailViewModel.DetailEvent.ShowSnackbar -> {
                                val variant = if (event.isError) ReCSnackbar.Variant.ERROR else ReCSnackbar.Variant.SUCCESS
                                ReCSnackbar.make(binding.root, event.message, variant).show()
                            }
                            is WasteDetailViewModel.DetailEvent.NavigateToSchedule -> {
                                try {
                                    ReCSnackbar.make(binding.root, "Pickup request submitted! Opening schedule…", ReCSnackbar.Variant.SUCCESS).show()
                                    val bundle = Bundle().apply {
                                        putInt("pickupId", event.pickupId)
                                    }
                                    findNavController().navigate(R.id.pickupScheduleFragment, bundle)
                                } catch (e: Exception) {
                                    ReCSnackbar.make(binding.root, "Navigation error: ${e.localizedMessage}", ReCSnackbar.Variant.ERROR).show()
                                }
                            }
                            is WasteDetailViewModel.DetailEvent.NavigateBack -> {
                                findNavController().popBackStack()
                            }
                        }
                    }
                }
            }
        }
    }

    private fun bindListingDetails(item: WasteItemResponse) {
        binding.toolbarDetail.setTitle(item.title.ifBlank { "Waste Details" })
        binding.toolbarDetail.setSubtitle(item.category_name ?: "Listing Overview")
        binding.txtCategoryName.text = item.category_name ?: "Recyclable Waste"
        binding.txtListingTitle.text = item.title.ifBlank { "Untitled Listing" }
        binding.txtDetailWeight.text = "%.1f %s".format(item.quantity_kg, item.quantity_unit)

        val estPoints = (item.quantity_kg * 10).toInt()
        binding.txtDetailReward.text = "+$estPoints Points"

        val status = item.status.lowercase()
        binding.badgeDetailStatus.text = status.replaceFirstChar { it.uppercase() }
        when (status) {
            "draft" -> binding.badgeDetailStatus.status = ReCBadge.Status.DRAFT
            "requested" -> binding.badgeDetailStatus.status = ReCBadge.Status.PENDING
            "scheduled" -> binding.badgeDetailStatus.status = ReCBadge.Status.SCHEDULED
            "in_transit" -> binding.badgeDetailStatus.status = ReCBadge.Status.IN_TRANSIT
            "completed" -> binding.badgeDetailStatus.status = ReCBadge.Status.COMPLETED
            "cancelled" -> binding.badgeDetailStatus.status = ReCBadge.Status.CANCELLED
            else -> binding.badgeDetailStatus.status = ReCBadge.Status.PENDING
        }

        // Description & Address
        binding.txtDetailDescription.text = item.description.takeIf { !it.isNullOrBlank() } ?: "No description provided."

        val fullAddr = listOf(item.pickup_address, item.pickup_city)
            .filter { !it.isNullOrBlank() }
            .joinToString(", ")
        binding.txtDetailAddress.text = fullAddr.ifBlank { "Address not specified" }

        // Photo load or empty state
        val photoUrl = item.firstImageUrl
        if (!photoUrl.isNullOrEmpty()) {
            binding.imgDetailPhoto.visibility = View.VISIBLE
            binding.emptyPhotos.visibility = View.GONE
            binding.imgDetailPhoto.load(photoUrl)

            binding.imgDetailPhoto.setOnClickListener {
                val imagesList: List<Any> = item.fullImageUrls
                val displayList: List<Any> = if (imagesList.isNotEmpty()) imagesList else listOf<Any>(photoUrl)
                com.recircle.app.ui.components.ReCImagePreview.show(
                    fragmentManager = childFragmentManager,
                    images = displayList,
                    startPosition = 0,
                    caption = item.title
                )
            }
        } else {
            binding.imgDetailPhoto.visibility = View.GONE
            binding.emptyPhotos.visibility = View.VISIBLE
        }

        // Impact
        val co2 = roundVal(item.quantity_kg * 2.5)
        binding.txtImpactCo2.text = "$co2 kg"
        binding.txtImpactTrees.text = "%.1f kg".format(item.quantity_kg)

        // Action Buttons Visibility
        val currentUserId = sessionManager.getUserId()
        val isOwner = currentUserId != null && item.userIdStr == currentUserId
        val isFactory = roleManager.isFactory()

        // Only Factory users viewing another user's listing can submit a collection/pickup offer
        val canFactoryOfferPickup = isFactory && !isOwner && status in listOf("available", "created", "published", "active", "requested")

        binding.btnDetailRequestPickup.visibility = if (canFactoryOfferPickup) View.VISIBLE else View.GONE
        binding.btnDetailDelete.visibility = if (isOwner && status in listOf("draft", "active", "created", "published")) View.VISIBLE else View.GONE
        binding.btnDetailTrack.visibility = if (status in listOf("requested", "scheduled", "in_transit", "completed")) View.VISIBLE else View.GONE
    }

    private fun bindPickupDetails(pickup: PickupResponse?) {
        if (pickup != null) {
            binding.cardPickupInfo.visibility = View.VISIBLE
            val scheduleText = listOf(pickup.scheduled_date, pickup.scheduled_time_slot)
                .filter { !it.isNullOrBlank() }
                .joinToString(" • ")
            binding.txtPickupSchedule.text = "Scheduled: ${scheduleText.ifBlank { "N/A" }}"

            val driverText = pickup.driver_name?.takeIf { it.isNotBlank() } ?: "Not Assigned"
            binding.txtPickupDriver.text = "Driver: $driverText ${pickup.driver_phone ?: ""}".trim()

            val vehicleText = pickup.vehicle_number?.takeIf { it.isNotBlank() } ?: "N/A"
            binding.txtPickupVehicle.text = "Vehicle: $vehicleText"
        } else {
            binding.cardPickupInfo.visibility = View.GONE
        }
    }

    private fun roundVal(value: Double): String {
        return "%.1f".format(value)
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
