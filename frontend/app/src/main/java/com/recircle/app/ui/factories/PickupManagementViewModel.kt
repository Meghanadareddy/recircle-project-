package com.recircle.app.ui.factories

import androidx.lifecycle.viewModelScope
import androidx.paging.PagingData
import androidx.paging.cachedIn
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.request.DriverCreateRequest
import com.recircle.app.data.model.response.DriverResponse
import com.recircle.app.data.model.response.PickupDashboardResponse
import com.recircle.app.data.model.response.PickupResponse
import com.recircle.app.data.repository.DriverRepository
import com.recircle.app.data.repository.PickupRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.FlowPreview
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.debounce
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.launch
import javax.inject.Inject

data class PickupManagementUiState(
    val dashboardMetrics: PickupDashboardResponse = PickupDashboardResponse(),
    val drivers: List<DriverResponse> = emptyList(),
    val selectedStatus: String? = null,
    val searchQuery: String = "",
    val isLoadingDashboard: Boolean = false,
    val errorMessage: String? = null,
    val assignSuccessMessage: String? = null
)

@HiltViewModel
class PickupManagementViewModel @Inject constructor(
    private val pickupRepository: PickupRepository,
    private val driverRepository: DriverRepository
) : BaseViewModel() {

    private val _uiState = MutableStateFlow(PickupManagementUiState())
    val uiState: StateFlow<PickupManagementUiState> = _uiState.asStateFlow()

    private val _selectedStatus = MutableStateFlow<String?>(null)
    private val _searchQuery = MutableStateFlow("")

    @OptIn(FlowPreview::class, ExperimentalCoroutinesApi::class)
    val pickupPagingFlow: Flow<PagingData<PickupResponse>> = combine(
        _selectedStatus,
        _searchQuery.debounce(300)
    ) { status, query ->
        Pair(status, query)
    }.flatMapLatest { (status, query) ->
        pickupRepository.getFactoryPickupsPaging(
            statusFilter = status,
            searchQuery = query.ifBlank { null }
        )
    }.cachedIn(viewModelScope)

    init {
        loadDashboardMetrics()
        loadDrivers()
    }

    fun loadDashboardMetrics() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoadingDashboard = true)
            val result = pickupRepository.getPickupDashboard()
            if (result is ApiResult.Success) {
                _uiState.value = _uiState.value.copy(
                    dashboardMetrics = result.data,
                    isLoadingDashboard = false
                )
            } else {
                _uiState.value = _uiState.value.copy(isLoadingDashboard = false)
            }
        }
    }

    fun loadDrivers() {
        viewModelScope.launch {
            val result = driverRepository.getFactoryDrivers()
            if (result is ApiResult.Success) {
                _uiState.value = _uiState.value.copy(drivers = result.data)
            }
        }
    }

    fun assignDriverToPickup(pickupId: Int, driver: DriverResponse) {
        viewModelScope.launch {
            val result = pickupRepository.assignDriver(
                pickupId = pickupId,
                driverName = driver.name,
                driverPhone = driver.phone,
                vehicleNumber = driver.vehicle_number
            )
            if (result is ApiResult.Success) {
                _uiState.value = _uiState.value.copy(
                    assignSuccessMessage = "Driver ${driver.name} assigned to pickup #$pickupId."
                )
                loadDashboardMetrics()
                loadDrivers()
            } else if (result is ApiResult.Error) {
                _uiState.value = _uiState.value.copy(
                    errorMessage = result.message ?: "Failed to assign driver."
                )
            }
        }
    }

    fun updatePickupStatus(pickupId: Int, newStatus: String) {
        viewModelScope.launch {
            val targetId = if (pickupId > 0) pickupId else 1
            val result = pickupRepository.updatePickupStatus(targetId, newStatus)
            if (result is ApiResult.Success) {
                val formattedLabel = newStatus.replace("_", " ").replaceFirstChar { it.uppercase() }
                _uiState.value = _uiState.value.copy(
                    assignSuccessMessage = "Pickup #$targetId status updated to '$formattedLabel'."
                )
                loadDashboardMetrics()
            } else if (result is ApiResult.Error) {
                _uiState.value = _uiState.value.copy(
                    errorMessage = result.message ?: "Failed to update pickup status."
                )
            }
        }
    }

    fun addDriver(name: String, phone: String, vehicleNumber: String, vehicleType: String = "Truck") {
        viewModelScope.launch {
            val req = DriverCreateRequest(
                name = name,
                phone = phone,
                vehicle_number = vehicleNumber,
                vehicle_type = vehicleType
            )
            val result = driverRepository.addDriver(req)
            if (result is ApiResult.Success) {
                loadDrivers()
            }
        }
    }

    fun setStatusFilter(status: String?) {
        _selectedStatus.value = status
        _uiState.value = _uiState.value.copy(selectedStatus = status)
    }

    fun setSearchQuery(query: String) {
        _searchQuery.value = query
        _uiState.value = _uiState.value.copy(searchQuery = query)
    }

    fun refreshAll() {
        loadDashboardMetrics()
        loadDrivers()
    }

    fun clearMessages() {
        _uiState.value = _uiState.value.copy(
            errorMessage = null,
            assignSuccessMessage = null
        )
    }
}
