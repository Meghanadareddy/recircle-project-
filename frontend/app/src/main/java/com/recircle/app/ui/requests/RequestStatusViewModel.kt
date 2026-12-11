package com.recircle.app.ui.requests

import androidx.lifecycle.viewModelScope
import androidx.paging.PagingData
import androidx.paging.cachedIn
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.data.model.response.PickupResponse
import com.recircle.app.data.repository.PickupRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.flatMapLatest
import javax.inject.Inject

@HiltViewModel
class RequestStatusViewModel @Inject constructor(
    private val pickupRepository: PickupRepository
) : BaseViewModel() {

    private val _statusFilter = MutableStateFlow<String?>(null)
    val statusFilter: StateFlow<String?> = _statusFilter.asStateFlow()

    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery.asStateFlow()

    @OptIn(ExperimentalCoroutinesApi::class)
    val requestsPagingFlow: Flow<PagingData<PickupResponse>> = _statusFilter
        .flatMapLatest { filter ->
            pickupRepository.getUserRequestsPaging(statusFilter = filter)
        }
        .cachedIn(viewModelScope)

    fun setStatusFilter(status: String?) {
        _statusFilter.value = if (_statusFilter.value == status) null else status
    }

    fun setSearchQuery(query: String) {
        _searchQuery.value = query
    }
}
