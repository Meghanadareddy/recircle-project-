package com.recircle.app.ui.auth.register

enum class UserRole {
    RECYCLER, FACTORY
}

sealed class RegisterUiState {
    object RoleSelection : RegisterUiState()
    data class StepInput(
        val role: UserRole,
        val currentStep: Int,
        val totalSteps: Int
    ) : RegisterUiState()
    object Loading : RegisterUiState()
    object Success : RegisterUiState()
    data class Error(val message: String) : RegisterUiState()
}

sealed class RegisterEvent {
    data class NavigateToOtp(val email: String) : RegisterEvent()
    object NavigateToLogin : RegisterEvent()
    data class ShowSnackbar(val message: String, val isError: Boolean = true) : RegisterEvent()
    data class LocationDetected(
        val address: String,
        val city: String,
        val pincode: String,
        val lat: Double,
        val lon: Double
    ) : RegisterEvent()
}
