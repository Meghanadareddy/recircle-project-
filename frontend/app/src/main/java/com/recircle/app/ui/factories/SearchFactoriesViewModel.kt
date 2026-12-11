package com.recircle.app.ui.factories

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
class SearchFactoriesViewModel @Inject constructor(
    private val factoryRepository: FactoryRepository,
    private val wasteRepository: WasteRepository
) : BaseViewModel() {

    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery

    private val _isMapView = MutableStateFlow(false)
    val isMapView: StateFlow<Boolean> = _isMapView

    private val _selectedCategory = MutableStateFlow<CategoryResponse?>(null)
    val selectedCategory: StateFlow<CategoryResponse?> = _selectedCategory

    private val _selectedFactory = MutableStateFlow<FactoryResponse?>(null)
    val selectedFactory: StateFlow<FactoryResponse?> = _selectedFactory

    private val _categoriesState = MutableStateFlow<List<CategoryResponse>>(emptyList())
    val categoriesState: StateFlow<List<CategoryResponse>> = _categoriesState

    private val _factoriesState = MutableStateFlow<SectionState<List<FactoryResponse>>>(SectionState.Loading)
    val factoriesState: StateFlow<SectionState<List<FactoryResponse>>> = _factoriesState

    private var userLat: Double? = null
    private var userLng: Double? = null

    init {
        loadCategories()
        loadFactories()
    }

    fun setLocation(lat: Double, lng: Double) {
        userLat = lat
        userLng = lng
        loadFactories()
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

            val result = factoryRepository.searchFactories(
                search = query,
                categoryId = catId,
                lat = userLat,
                lng = userLng,
                limit = 30
            )

            when (result) {
                is ApiResult.Success -> {
                    _factoriesState.value = SectionState.Success(result.data)
                }
                is ApiResult.Error -> {
                    _factoriesState.value = SectionState.Error(result.message ?: "Failed to load factories.")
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

    fun toggleViewMode() {
        _isMapView.value = !_isMapView.value
    }

    fun selectFactory(factory: FactoryResponse?) {
        _selectedFactory.value = factory
    }
}
