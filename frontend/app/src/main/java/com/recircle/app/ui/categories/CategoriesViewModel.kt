package com.recircle.app.ui.categories

import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.CategoryResponse
import com.recircle.app.data.repository.WasteRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.launch
import javax.inject.Inject

sealed class CategoriesUiState {
    object Loading : CategoriesUiState()
    data class Success(val categories: List<CategoryResponse>) : CategoriesUiState()
    object Empty : CategoriesUiState()
    data class Error(val message: String) : CategoriesUiState()
}

enum class SortOption {
    A_TO_Z, Z_TO_A, HIGHEST_REWARD, LOWEST_REWARD
}

sealed class CategoriesEvent {
    data class NavigateToUpload(val categoryId: Int, val categoryName: String) : CategoriesEvent()
    data class ShowSnackbar(val message: String, val isError: Boolean = true) : CategoriesEvent()
}

@HiltViewModel
class CategoriesViewModel @Inject constructor(
    private val wasteRepository: WasteRepository
) : BaseViewModel() {

    private val rawCategories = MutableStateFlow<List<CategoryResponse>>(emptyList())

    private val _uiState = MutableStateFlow<CategoriesUiState>(CategoriesUiState.Loading)
    val uiState: StateFlow<CategoriesUiState> = _uiState

    private val _eventFlow = MutableSharedFlow<CategoriesEvent>()
    val eventFlow: SharedFlow<CategoriesEvent> = _eventFlow

    val searchQuery = MutableStateFlow("")
    val sortOption = MutableStateFlow(SortOption.A_TO_Z)

    private val _isRefreshing = MutableStateFlow(false)
    val isRefreshing: StateFlow<Boolean> = _isRefreshing

    init {
        loadCategories()
        observeFilters()
    }

    private fun observeFilters() {
        viewModelScope.launch {
            combine(rawCategories, searchQuery, sortOption) { list, query, sort ->
                var filtered = list.filter {
                    it.name.contains(query, ignoreCase = true) || (it.description?.contains(query, ignoreCase = true) == true)
                }

                filtered = when (sort) {
                    SortOption.A_TO_Z -> filtered.sortedBy { it.name.lowercase() }
                    SortOption.Z_TO_A -> filtered.sortedByDescending { it.name.lowercase() }
                    SortOption.HIGHEST_REWARD -> filtered.sortedByDescending { it.reward_rate }
                    SortOption.LOWEST_REWARD -> filtered.sortedBy { it.reward_rate }
                }

                filtered
            }.collect { resultList ->
                if (rawCategories.value.isNotEmpty() && resultList.isEmpty()) {
                    _uiState.value = CategoriesUiState.Empty
                } else if (resultList.isNotEmpty()) {
                    _uiState.value = CategoriesUiState.Success(resultList)
                }
            }
        }
    }

    fun loadCategories(isRefresh: Boolean = false) {
        viewModelScope.launch {
            if (isRefresh) {
                _isRefreshing.value = true
            } else {
                _uiState.value = CategoriesUiState.Loading
            }

            when (val result = wasteRepository.getCategories()) {
                is ApiResult.Success -> {
                    val list = result.data
                    rawCategories.value = list
                    if (list.isEmpty()) {
                        _uiState.value = CategoriesUiState.Empty
                    } else {
                        _uiState.value = CategoriesUiState.Success(list)
                    }
                }
                is ApiResult.Error -> {
                    val msg = result.message ?: "Failed to load waste categories."
                    _uiState.value = CategoriesUiState.Error(msg)
                    _eventFlow.emit(CategoriesEvent.ShowSnackbar(msg, isError = true))
                }
                else -> {}
            }
            _isRefreshing.value = false
        }
    }

    fun onCategorySelected(category: CategoryResponse) {
        viewModelScope.launch {
            _eventFlow.emit(CategoriesEvent.NavigateToUpload(category.id, category.name))
        }
    }

    fun setSort(option: SortOption) {
        sortOption.value = option
    }

    fun clearSearch() {
        searchQuery.value = ""
    }
}
