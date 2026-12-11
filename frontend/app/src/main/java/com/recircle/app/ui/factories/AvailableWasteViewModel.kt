package com.recircle.app.ui.factories

import androidx.lifecycle.viewModelScope
import androidx.paging.PagingData
import androidx.paging.cachedIn
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.CategoryResponse
import com.recircle.app.data.model.response.WasteItemResponse
import com.recircle.app.data.paging.WasteSortOption
import com.recircle.app.data.repository.WasteRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.FlowPreview
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.debounce
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class AvailableWasteUiState(
    val categories: List<CategoryResponse> = emptyList(),
    val selectedCategoryId: Int? = null,
    val searchQuery: String = "",
    val statusFilter: String? = null,
    val minWeightKg: Double? = null,
    val maxWeightKg: Double? = null,
    val maxDistanceKm: Double? = null,
    val sortOption: WasteSortOption = WasteSortOption.NEWEST,
    val errorMessage: String? = null
) {
    val hasActiveFilters: Boolean
        get() = selectedCategoryId != null ||
                statusFilter != null ||
                minWeightKg != null ||
                maxWeightKg != null ||
                maxDistanceKm != null ||
                sortOption != WasteSortOption.NEWEST

    val filterSummaryText: String
        get() {
            val parts = mutableListOf<String>()
            if (statusFilter != null) parts.add("Status: ${statusFilter.replaceFirstChar { it.uppercase() }}")
            if (minWeightKg != null || maxWeightKg != null) {
                val minStr = minWeightKg?.let { "${it}kg" } ?: "0"
                val maxStr = maxWeightKg?.let { "${it}kg" } ?: "Any"
                parts.add("Weight: $minStr - $maxStr")
            }
            if (maxDistanceKm != null) parts.add("Dist: <${maxDistanceKm.toInt()}km")
            if (sortOption != WasteSortOption.NEWEST) parts.add("Sort: ${sortOption.label}")
            return if (parts.isEmpty()) "" else "Filters: ${parts.joinToString(" • ")}"
        }
}

@HiltViewModel
class AvailableWasteViewModel @Inject constructor(
    private val wasteRepository: WasteRepository
) : BaseViewModel() {

    private val _uiState = MutableStateFlow(AvailableWasteUiState())
    val uiState: StateFlow<AvailableWasteUiState> = _uiState.asStateFlow()

    private val _selectedCategoryId = MutableStateFlow<Int?>(null)
    private val _searchQuery = MutableStateFlow("")
    private val _statusFilter = MutableStateFlow<String?>(null)
    private val _minWeightKg = MutableStateFlow<Double?>(null)
    private val _maxWeightKg = MutableStateFlow<Double?>(null)
    private val _maxDistanceKm = MutableStateFlow<Double?>(null)
    private val _sortOption = MutableStateFlow(WasteSortOption.NEWEST)

    @OptIn(FlowPreview::class, ExperimentalCoroutinesApi::class)
    val availableWastePagingFlow: Flow<PagingData<WasteItemResponse>> = combine(
        _selectedCategoryId,
        _searchQuery.debounce(300),
        _statusFilter,
        _minWeightKg,
        _maxWeightKg,
        _maxDistanceKm,
        _sortOption
    ) { flowArray: Array<Any?> ->
        FilterParams(
            categoryId = flowArray[0] as? Int,
            query = (flowArray[1] as? String) ?: "",
            status = flowArray[2] as? String,
            minW = flowArray[3] as? Double,
            maxW = flowArray[4] as? Double,
            maxDist = flowArray[5] as? Double,
            sort = (flowArray[6] as? WasteSortOption) ?: WasteSortOption.NEWEST
        )
    }.flatMapLatest { params ->
        wasteRepository.getAvailableWastePaging(
            categoryId = params.categoryId,
            searchQuery = params.query.ifBlank { null },
            statusFilter = params.status,
            minWeightKg = params.minW,
            maxWeightKg = params.maxW,
            maxDistanceKm = params.maxDist,
            sortOption = params.sort
        )
    }.cachedIn(viewModelScope)

    init {
        loadCategories()
    }

    fun loadCategories() {
        viewModelScope.launch {
            val result = wasteRepository.getCategories()
            if (result is ApiResult.Success) {
                _uiState.value = _uiState.value.copy(categories = result.data)
            }
        }
    }

    fun selectCategory(categoryId: Int?) {
        _selectedCategoryId.value = categoryId
        _uiState.value = _uiState.value.copy(selectedCategoryId = categoryId)
    }

    fun setSearchQuery(query: String) {
        _searchQuery.value = query
        _uiState.value = _uiState.value.copy(searchQuery = query)
    }

    fun setFilters(status: String?, minWeight: Double?, maxWeight: Double?, maxDistance: Double?) {
        _statusFilter.value = status
        _minWeightKg.value = minWeight
        _maxWeightKg.value = maxWeight
        _maxDistanceKm.value = maxDistance

        _uiState.value = _uiState.value.copy(
            statusFilter = status,
            minWeightKg = minWeight,
            maxWeightKg = maxWeight,
            maxDistanceKm = maxDistance
        )
    }

    fun setSortOption(sortOption: WasteSortOption) {
        _sortOption.value = sortOption
        _uiState.value = _uiState.value.copy(sortOption = sortOption)
    }

    fun resetAllFilters() {
        _selectedCategoryId.value = null
        _statusFilter.value = null
        _minWeightKg.value = null
        _maxWeightKg.value = null
        _maxDistanceKm.value = null
        _sortOption.value = WasteSortOption.NEWEST

        _uiState.value = _uiState.value.copy(
            selectedCategoryId = null,
            statusFilter = null,
            minWeightKg = null,
            maxWeightKg = null,
            maxDistanceKm = null,
            sortOption = WasteSortOption.NEWEST
        )
    }

    private data class FilterParams(
        val categoryId: Int?,
        val query: String,
        val status: String?,
        val minW: Double?,
        val maxW: Double?,
        val maxDist: Double?,
        val sort: WasteSortOption
    )
}
