package com.recircle.app.ui.factories

import com.recircle.app.data.model.response.DriverResponse
import com.recircle.app.data.model.response.FactoryAnalyticsResponse
import com.recircle.app.data.model.response.FactoryResponse

data class FactoryProfileUiState(
    val isLoading: Boolean = true,
    val isRefreshing: Boolean = false,
    val isSaving: Boolean = false,
    val factory: FactoryResponse? = null,
    val drivers: List<DriverResponse> = emptyList(),
    val analytics: FactoryAnalyticsResponse? = null,
    val errorMessage: String? = null
)

sealed class FactoryProfileEvent {
    object ProfileUpdatedSuccess : FactoryProfileEvent()
    object DriverAddedSuccess : FactoryProfileEvent()
    data class ShowSnackbar(val message: String, val isError: Boolean = true) : FactoryProfileEvent()
}
