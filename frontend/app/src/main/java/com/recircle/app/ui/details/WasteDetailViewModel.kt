package com.recircle.app.ui.details

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.PickupResponse
import com.recircle.app.data.model.response.WasteItemResponse
import com.recircle.app.data.repository.PickupRepository
import com.recircle.app.data.repository.WasteRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.async
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

import com.recircle.app.data.model.response.DriverResponse
import com.recircle.app.data.repository.DriverRepository

data class WasteDetailUiState(
    val isLoading: Boolean = true,
    val isRefreshing: Boolean = false,
    val listing: WasteItemResponse? = null,
    val pickup: PickupResponse? = null,
    val drivers: List<DriverResponse> = emptyList(),
    val errorMessage: String? = null
)

@HiltViewModel
class WasteDetailViewModel @Inject constructor(
    private val wasteRepository: WasteRepository,
    private val pickupRepository: PickupRepository,
    private val driverRepository: DriverRepository,
    savedStateHandle: SavedStateHandle
) : BaseViewModel() {

    private val listingId: Int = savedStateHandle.get<Int>("listingId") ?: 0

    private val _uiState = MutableStateFlow(WasteDetailUiState())
    val uiState: StateFlow<WasteDetailUiState> = _uiState

    private val _eventFlow = MutableSharedFlow<DetailEvent>()
    val eventFlow: SharedFlow<DetailEvent> = _eventFlow

    sealed class DetailEvent {
        data class ShowSnackbar(val message: String, val isError: Boolean = false) : DetailEvent()
        data class NavigateToSchedule(val pickupId: Int) : DetailEvent()
        object NavigateBack : DetailEvent()
    }

    init {
        if (listingId > 0) {
            loadWasteDetails()
        } else {
            _uiState.value = WasteDetailUiState(isLoading = false, errorMessage = "Invalid listing ID.")
        }
    }

    fun loadWasteDetails(isSwipeToRefresh: Boolean = false) {
        viewModelScope.launch {
            if (isSwipeToRefresh) {
                _uiState.value = _uiState.value.copy(isRefreshing = true)
            } else {
                _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            }

            val listingDeferred = async { wasteRepository.getWasteDetail(listingId) }
            val pickupDeferred = async { pickupRepository.getPickupByListing(listingId) }
            val driversDeferred = async { driverRepository.getFactoryDrivers() }

            val listingResult = listingDeferred.await()
            val pickupResult = pickupDeferred.await()
            val driversResult = driversDeferred.await()

            if (listingResult is ApiResult.Success) {
                val pickupData = if (pickupResult is ApiResult.Success) pickupResult.data else null
                val driversList = if (driversResult is ApiResult.Success) driversResult.data else emptyList()
                _uiState.value = WasteDetailUiState(
                    isLoading = false,
                    isRefreshing = false,
                    listing = listingResult.data,
                    pickup = pickupData,
                    drivers = driversList,
                    errorMessage = null
                )
            } else {
                val err = (listingResult as? ApiResult.Error)?.message ?: "Listing unavailable."
                _uiState.value = WasteDetailUiState(
                    isLoading = false,
                    isRefreshing = false,
                    errorMessage = err
                )
            }
        }
    }

    fun submitPickupOffer(offeredPrice: Double, message: String, selectedDriver: DriverResponse? = null) {
        if (listingId <= 0) return
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true)
            val result = pickupRepository.createPickupRequest(listingId, offeredPrice, message)
            _uiState.value = _uiState.value.copy(isLoading = false)
            if (result is ApiResult.Success) {
                val pId = result.data.idInt
                if (pId > 0 && selectedDriver != null) {
                    pickupRepository.assignDriver(pId, selectedDriver)
                }
                _eventFlow.emit(DetailEvent.ShowSnackbar("Pickup Request Submitted Successfully!"))
                if (pId > 0) {
                    _eventFlow.emit(DetailEvent.NavigateToSchedule(pId))
                } else {
                    loadWasteDetails()
                }
            } else if (result is ApiResult.Error) {
                _eventFlow.emit(DetailEvent.ShowSnackbar(result.message ?: "Failed to submit pickup request.", isError = true))
            }
        }
    }

    fun deleteListing() {
        if (listingId <= 0) return
        viewModelScope.launch {
            val result = wasteRepository.deleteListing(listingId)
            if (result is ApiResult.Success) {
                _eventFlow.emit(DetailEvent.ShowSnackbar("Listing deleted successfully."))
                _eventFlow.emit(DetailEvent.NavigateBack)
            } else if (result is ApiResult.Error) {
                _eventFlow.emit(DetailEvent.ShowSnackbar(result.message ?: "Failed to delete listing.", isError = true))
            }
        }
    }
}
