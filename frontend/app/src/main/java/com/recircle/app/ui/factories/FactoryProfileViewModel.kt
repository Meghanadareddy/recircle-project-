package com.recircle.app.ui.factories

import android.content.Context
import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.location.LocationController
import com.recircle.app.core.map.OsmMapConfig
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.request.DriverCreateRequest
import com.recircle.app.data.model.request.UpdateFactoryRequest
import com.recircle.app.data.repository.DriverRepository
import com.recircle.app.data.repository.FactoryRepository
import com.recircle.app.core.storage.SessionManager
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.util.Locale
import javax.inject.Inject

@HiltViewModel
class FactoryProfileViewModel @Inject constructor(
    private val factoryRepository: FactoryRepository,
    private val driverRepository: DriverRepository,
    private val sessionManager: SessionManager
) : BaseViewModel() {

    fun getUserEmail(): String? = sessionManager.getUserEmail()
    fun getUserName(): String? = sessionManager.getUserName()

    private val _uiState = MutableStateFlow(FactoryProfileUiState())
    val uiState: StateFlow<FactoryProfileUiState> = _uiState

    private val _eventFlow = MutableSharedFlow<FactoryProfileEvent>()
    val eventFlow: SharedFlow<FactoryProfileEvent> = _eventFlow

    val searchQuery = MutableStateFlow("")

    init {
        loadProfile()
    }

    fun loadProfile(isRefresh: Boolean = false) {
        viewModelScope.launch {
            if (isRefresh) {
                _uiState.value = _uiState.value.copy(isRefreshing = true)
            } else {
                _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            }

            val profileResult = factoryRepository.getMyFactoryProfile()
            val driversResult = driverRepository.getFactoryDrivers()
            val analyticsResult = factoryRepository.getFactoryAnalytics()

            var fac = _uiState.value.factory
            var driversList = _uiState.value.drivers
            var analyticsData = _uiState.value.analytics
            var err: String? = null

            if (profileResult is ApiResult.Success) {
                fac = profileResult.data
            } else if (profileResult is ApiResult.Error) {
                err = profileResult.message
            }

            if (driversResult is ApiResult.Success) {
                driversList = driversResult.data
            }

            if (analyticsResult is ApiResult.Success) {
                analyticsData = analyticsResult.data
            }

            _uiState.value = FactoryProfileUiState(
                isLoading = false,
                isRefreshing = false,
                isSaving = false,
                factory = fac,
                drivers = driversList,
                analytics = analyticsData,
                errorMessage = err
            )
        }
    }

    fun updateFactoryProfile(
        name: String,
        phone: String,
        email: String,
        address: String,
        city: String,
        state: String,
        pincode: String,
        website: String,
        lat: Double?,
        lng: Double?
    ) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isSaving = true)

            val request = UpdateFactoryRequest(
                name = name.ifBlank { null },
                contactPhone = phone.ifBlank { null },
                contactEmail = email.ifBlank { null },
                address = address.ifBlank { null },
                city = city.ifBlank { null },
                state = state.ifBlank { null },
                pincode = pincode.ifBlank { null },
                website = website.ifBlank { null },
                latitude = lat,
                longitude = lng
            )

            when (val result = factoryRepository.updateMyFactoryProfile(request)) {
                is ApiResult.Success -> {
                    _uiState.value = _uiState.value.copy(isSaving = false, factory = result.data)
                    _eventFlow.emit(FactoryProfileEvent.ProfileUpdatedSuccess)
                    _eventFlow.emit(FactoryProfileEvent.ShowSnackbar("Factory profile updated successfully", isError = false))
                }
                is ApiResult.Error -> {
                    val msg = result.message ?: "Failed to update factory profile"
                    _uiState.value = _uiState.value.copy(isSaving = false)
                    _eventFlow.emit(FactoryProfileEvent.ShowSnackbar(msg, isError = true))
                }
                else -> {
                    _uiState.value = _uiState.value.copy(isSaving = false)
                }
            }
        }
    }

    fun addDriver(name: String, phone: String, vehicleType: String, vehicleNumber: String) {
        if (name.isBlank() || phone.isBlank() || vehicleNumber.isBlank()) {
            viewModelScope.launch {
                _eventFlow.emit(FactoryProfileEvent.ShowSnackbar("Please fill in driver name, phone and vehicle number", isError = true))
            }
            return
        }

        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isSaving = true)

            val request = DriverCreateRequest(
                name = name.trim(),
                phone = phone.trim(),
                vehicle_number = vehicleNumber.trim().uppercase(),
                vehicle_type = vehicleType.ifBlank { "Truck" }
            )

            when (val result = driverRepository.addDriver(request)) {
                is ApiResult.Success -> {
                    val currentList = _uiState.value.drivers.toMutableList()
                    currentList.add(0, result.data)
                    _uiState.value = _uiState.value.copy(isSaving = false, drivers = currentList)
                    _eventFlow.emit(FactoryProfileEvent.DriverAddedSuccess)
                    _eventFlow.emit(FactoryProfileEvent.ShowSnackbar("New driver added to fleet", isError = false))
                }
                is ApiResult.Error -> {
                    val msg = result.message ?: "Failed to add driver"
                    _uiState.value = _uiState.value.copy(isSaving = false)
                    _eventFlow.emit(FactoryProfileEvent.ShowSnackbar(msg, isError = true))
                }
                else -> {
                    _uiState.value = _uiState.value.copy(isSaving = false)
                }
            }
        }
    }

    fun detectLocation(context: Context, onLocationResult: (addr: String, city: String, pincode: String, lat: Double, lng: Double) -> Unit) {
        viewModelScope.launch {
            try {
                val loc = LocationController(context).getCurrentOrLastLocation()
                if (loc == null) {
                    _eventFlow.emit(FactoryProfileEvent.ShowSnackbar("Unable to get GPS location. Please enable Location.", isError = true))
                    return@launch
                }

                val targetLat = loc.latitude
                val targetLng = loc.longitude
                val place = OsmMapConfig.resolveLocationAddress(context, targetLat, targetLng)

                val fetchedAddr = place?.road?.ifBlank { place.area }?.ifBlank { place.displayName }
                    ?: String.format(Locale.US, "Lat: %.4f, Lng: %.4f", targetLat, targetLng)
                val fetchedCity = place?.city?.ifBlank { place.area }.orEmpty()
                val fetchedPincode = place?.postcode.orEmpty()

                onLocationResult(fetchedAddr, fetchedCity, fetchedPincode, targetLat, targetLng)
            } catch (e: Exception) {
                _eventFlow.emit(FactoryProfileEvent.ShowSnackbar("GPS Location detection failed: ${e.localizedMessage}", isError = true))
            }
        }
    }
}
