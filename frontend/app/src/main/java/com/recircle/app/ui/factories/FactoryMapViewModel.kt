package com.recircle.app.ui.factories

import android.location.Location
import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.CategoryResponse
import com.recircle.app.data.model.response.FactoryResponse
import com.recircle.app.data.repository.FactoryRepository
import com.recircle.app.data.repository.WasteRepository
import com.recircle.app.ui.home.SectionState
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class FactoryMapViewModel @Inject constructor(
    private val factoryRepository: FactoryRepository,
    private val wasteRepository: WasteRepository
) : BaseViewModel() {

    private val _userLocation = MutableStateFlow<Location?>(null)
    val userLocation: StateFlow<Location?> = _userLocation

    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery

    private val _selectedCategory = MutableStateFlow<CategoryResponse?>(null)
    val selectedCategory: StateFlow<CategoryResponse?> = _selectedCategory

    private val _verifiedOnly = MutableStateFlow(false)
    val verifiedOnly: StateFlow<Boolean> = _verifiedOnly

    private val _selectedFactory = MutableStateFlow<FactoryResponse?>(null)
    val selectedFactory: StateFlow<FactoryResponse?> = _selectedFactory

    private val _categoriesState = MutableStateFlow<List<CategoryResponse>>(emptyList())
    val categoriesState: StateFlow<List<CategoryResponse>> = _categoriesState

    private val _factoriesState = MutableStateFlow<SectionState<List<FactoryResponse>>>(SectionState.Loading)
    val factoriesState: StateFlow<SectionState<List<FactoryResponse>>> = _factoriesState

    private val _permissionDenied = MutableStateFlow(false)
    val permissionDenied: StateFlow<Boolean> = _permissionDenied

    init {
        loadCategories()
    }

    fun setUserLocation(location: Location) {
        _userLocation.value = location
        _permissionDenied.value = false
        loadFactories()
    }

    fun setPermissionDenied(denied: Boolean) {
        _permissionDenied.value = denied
    }

    fun loadCategories() {
        viewModelScope.launch {
            val result = wasteRepository.getCategories()
            if (result is ApiResult.Success) {
                _categoriesState.value = result.data
            }
        }
    }

    fun loadFactories(isSwipeToRefresh: Boolean = false) {
        viewModelScope.launch {
            if (!isSwipeToRefresh) {
                _factoriesState.value = SectionState.Loading
            }

            val query = _searchQuery.value.ifBlank { null }
            val catId = _selectedCategory.value?.id
            val verified = if (_verifiedOnly.value) true else null
            val loc = _userLocation.value

            val result = factoryRepository.searchFactories(
                search = query,
                categoryId = catId,
                lat = loc?.latitude,
                lng = loc?.longitude,
                verified = verified,
                limit = 50
            )

            when (result) {
                is ApiResult.Success -> {
                    // Filter out invalid or null coordinates
                    val validFactories = result.data.filter { f ->
                        f.latitude != null && f.longitude != null && f.latitude != 0.0 && f.longitude != 0.0
                    }
                    _factoriesState.value = SectionState.Success(validFactories)
                }
                is ApiResult.Error -> {
                    _factoriesState.value = SectionState.Error(result.message ?: "Failed to load nearby factories.")
                }
                else -> {}
            }
        }
    }

    fun setSearchQuery(query: String) {
        _searchQuery.value = query
        loadFactories()
    }

    fun selectCategory(category: CategoryResponse?) {
        _selectedCategory.value = if (_selectedCategory.value == category) null else category
        loadFactories()
    }

    fun toggleVerifiedOnly() {
        _verifiedOnly.value = !_verifiedOnly.value
        loadFactories()
    }

    fun selectFactory(factory: FactoryResponse?) {
        _selectedFactory.value = factory
    }
}
