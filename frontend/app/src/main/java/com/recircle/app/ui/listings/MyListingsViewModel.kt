package com.recircle.app.ui.listings

import androidx.lifecycle.viewModelScope
import androidx.paging.PagingData
import androidx.paging.cachedIn
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.UserStatsResponse
import com.recircle.app.data.model.response.WasteItemResponse
import com.recircle.app.data.repository.UserRepository
import com.recircle.app.data.repository.WasteRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class MyListingsViewModel @Inject constructor(
    private val wasteRepository: WasteRepository,
    private val userRepository: UserRepository
) : BaseViewModel() {

    private val _selectedStatusFilter = MutableStateFlow("All")
    val selectedStatusFilter: StateFlow<String> = _selectedStatusFilter

    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery

    private val _statsState = MutableStateFlow<UserStatsResponse?>(null)
    val statsState: StateFlow<UserStatsResponse?> = _statsState

    private val _eventFlow = MutableSharedFlow<ListingsEvent>()
    val eventFlow: SharedFlow<ListingsEvent> = _eventFlow

    sealed class ListingsEvent {
        data class ShowSnackbar(val message: String, val isError: Boolean = false) : ListingsEvent()
        object RefreshListings : ListingsEvent()
    }

    @OptIn(ExperimentalCoroutinesApi::class)
    val listingsPagingFlow = combine(_selectedStatusFilter, _searchQuery) { filter, query ->
        Pair(filter, query)
    }.flatMapLatest { (filter, query) ->
        wasteRepository.getUserListingsPaging(
            statusFilter = if (filter == "All") null else filter,
            searchQuery = if (query.isBlank()) null else query
        )
    }.cachedIn(viewModelScope)

    init {
        loadUserStats()
    }

    fun loadUserStats() {
        viewModelScope.launch {
            val result = userRepository.getUserStats()
            if (result is ApiResult.Success) {
                _statsState.value = result.data
            }
        }
    }

    fun setStatusFilter(filter: String) {
        _selectedStatusFilter.value = filter
    }

    fun setSearchQuery(query: String) {
        _searchQuery.value = query
    }

    fun deleteListing(listingId: Int) {
        viewModelScope.launch {
            val result = wasteRepository.deleteListing(listingId)
            if (result is ApiResult.Success) {
                _eventFlow.emit(ListingsEvent.ShowSnackbar("Listing deleted successfully."))
                _eventFlow.emit(ListingsEvent.RefreshListings)
                loadUserStats()
            } else if (result is ApiResult.Error) {
                _eventFlow.emit(ListingsEvent.ShowSnackbar(result.message ?: "Failed to delete listing.", isError = true))
            }
        }
    }
}
