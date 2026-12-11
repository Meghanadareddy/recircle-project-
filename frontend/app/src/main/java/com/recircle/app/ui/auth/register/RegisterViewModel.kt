package com.recircle.app.ui.auth.register

import android.content.Context
import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.location.LocationController
import com.recircle.app.core.map.OsmMapConfig
import com.recircle.app.core.network.ApiResult
import com.recircle.app.core.utils.ValidationUtils
import com.recircle.app.data.model.request.RegisterRequest
import com.recircle.app.data.repository.AuthRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.util.Locale
import javax.inject.Inject

@HiltViewModel
class RegisterViewModel @Inject constructor(
    private val authRepository: AuthRepository
) : BaseViewModel() {

    private val _uiState = MutableStateFlow<RegisterUiState>(RegisterUiState.RoleSelection)
    val uiState: StateFlow<RegisterUiState> = _uiState

    private val _eventFlow = MutableSharedFlow<RegisterEvent>()
    val eventFlow: SharedFlow<RegisterEvent> = _eventFlow

    var selectedRole: UserRole? = null
        private set

    var currentStep: Int = 1
        private set

    // Form Field Hold State
    var name: String = ""
    var email: String = ""
    var phone: String = ""
    var password: String = ""
    var confirmPassword: String = ""
    var address: String = ""
    var city: String = ""
    var state: String = ""
    var pincode: String = ""
    var latitude: Double? = null
    var longitude: Double? = null
    var factoryName: String = ""
    var factoryDesc: String = ""
    var termsAccepted: Boolean = false
    var confirmationAccepted: Boolean = false
    val selectedCategories = mutableListOf<String>()

    private val _isLocating = MutableStateFlow(false)
    val isLocating: StateFlow<Boolean> = _isLocating

    fun selectRole(role: UserRole) {
        selectedRole = role
        currentStep = 1
        val total = if (role == UserRole.RECYCLER) 4 else 5
        _uiState.value = RegisterUiState.StepInput(role, currentStep, total)
    }

    fun jumpToStep(step: Int) {
        val role = selectedRole ?: return
        val total = if (role == UserRole.RECYCLER) 4 else 5
        if (step in 1..total) {
            currentStep = step
            _uiState.value = RegisterUiState.StepInput(role, currentStep, total)
        }
    }

    fun nextStep(): Boolean {
        val role = selectedRole ?: return false
        val total = if (role == UserRole.RECYCLER) 4 else 5

        if (!validateStep(currentStep)) return false

        if (currentStep < total) {
            currentStep++
            _uiState.value = RegisterUiState.StepInput(role, currentStep, total)
            return true
        } else {
            if (!confirmationAccepted) {
                emitError("Please confirm that all provided information is accurate")
                return false
            }
            submitRegistration()
            return true
        }
    }

    fun previousStep() {
        val role = selectedRole ?: return
        if (currentStep > 1) {
            currentStep--
            val total = if (role == UserRole.RECYCLER) 4 else 5
            _uiState.value = RegisterUiState.StepInput(role, currentStep, total)
        } else {
            selectedRole = null
            _uiState.value = RegisterUiState.RoleSelection
        }
    }

    fun detectCurrentLocation(context: Context) {
        viewModelScope.launch {
            _isLocating.value = true
            try {
                val loc = LocationController(context).getCurrentOrLastLocation()
                if (loc == null) {
                    emitError("Unable to acquire GPS fix. Please check Location settings.")
                    return@launch
                }

                val targetLat = loc.latitude
                val targetLon = loc.longitude
                latitude = targetLat
                longitude = targetLon

                val place = OsmMapConfig.resolveLocationAddress(context, targetLat, targetLon)
                val fetchedAddr = place?.road?.ifBlank { place.area }?.ifBlank { place.displayName }
                    ?: String.format(java.util.Locale.US, "Lat: %.4f, Lon: %.4f", targetLat, targetLon)
                val fetchedCity = place?.city?.ifBlank { place.area }.orEmpty()
                val fetchedPincode = place?.postcode.orEmpty()

                address = fetchedAddr
                city = fetchedCity
                state = place?.state.orEmpty()
                pincode = fetchedPincode

                _eventFlow.emit(
                    RegisterEvent.LocationDetected(
                        address = fetchedAddr,
                        city = fetchedCity,
                        pincode = fetchedPincode,
                        lat = targetLat,
                        lon = targetLon
                    )
                )
                val label = place?.shortLabel ?: fetchedCity.ifBlank { "%.4f, %.4f".format(targetLat, targetLon) }
                _eventFlow.emit(RegisterEvent.ShowSnackbar("Location detected: $label", isError = false))
            } catch (e: Exception) {
                emitError("Location detection failed: ${e.localizedMessage}")
            } finally {
                _isLocating.value = false
            }
        }
    }

    private fun validateStep(step: Int): Boolean {
        when (step) {
            1 -> { // Account
                if (name.isBlank()) {
                    emitError("Full Name / Owner Name is required")
                    return false
                }
                if (!ValidationUtils.isValidEmail(email)) {
                    emitError("Please enter a valid email address")
                    return false
                }
                if (phone.isBlank()) {
                    emitError("Phone number is required")
                    return false
                }
                if (!ValidationUtils.isValidPassword(password)) {
                    emitError("Password must be at least 6 characters")
                    return false
                }
                if (password != confirmPassword) {
                    emitError("Passwords do not match")
                    return false
                }
            }
            2 -> { // Profile & Address
                if (address.isBlank() || city.isBlank() || pincode.isBlank()) {
                    emitError("Please enter complete address details")
                    return false
                }
            }
            3 -> { // Security & Terms
                if (!termsAccepted) {
                    emitError("Please accept Terms & Privacy Policy")
                    return false
                }
            }
            4 -> {
                if (selectedRole == UserRole.FACTORY && factoryName.isBlank()) {
                    emitError("Factory Name is required")
                    return false
                }
            }
        }
        return true
    }

    private fun emitError(message: String) {
        viewModelScope.launch {
            _eventFlow.emit(RegisterEvent.ShowSnackbar(message, isError = true))
        }
    }

    private fun submitRegistration() {
        val roleStr = if (selectedRole == UserRole.FACTORY) "factory" else "recycler"

        viewModelScope.launch {
            _uiState.value = RegisterUiState.Loading

            val request = RegisterRequest(
                name = name,
                email = email,
                phone = phone,
                password = password,
                role = roleStr,
                address = address,
                city = city,
                state = state,
                pincode = pincode,
                factoryName = if (selectedRole == UserRole.FACTORY) factoryName else null,
                factoryDescription = if (selectedRole == UserRole.FACTORY) factoryDesc else null,
                categories = if (selectedRole == UserRole.FACTORY) selectedCategories else null
            )

            val result = authRepository.register(request)

            when (result) {
                is ApiResult.Success -> {
                    _uiState.value = RegisterUiState.Success
                    _eventFlow.emit(RegisterEvent.NavigateToOtp(email))
                }
                is ApiResult.Error -> {
                    val errorMsg = result.message ?: "Registration failed"
                    _uiState.value = RegisterUiState.Error(errorMsg)
                    _eventFlow.emit(RegisterEvent.ShowSnackbar(errorMsg, isError = true))
                }
                else -> {}
            }
        }
    }
}
