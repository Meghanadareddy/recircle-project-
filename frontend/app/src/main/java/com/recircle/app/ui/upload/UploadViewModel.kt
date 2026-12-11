package com.recircle.app.ui.upload

import android.content.Context
import android.net.Uri
import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.ListingDraft
import com.recircle.app.data.model.request.CreateListingRequest
import com.recircle.app.data.model.response.CategoryResponse
import com.recircle.app.data.model.response.WasteItemResponse
import com.recircle.app.data.repository.WasteRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.MultipartBody
import okhttp3.RequestBody.Companion.asRequestBody
import java.io.File
import java.io.FileOutputStream
import javax.inject.Inject

sealed class SubmissionState {
    object Idle : SubmissionState()
    data class Submitting(val progress: Int, val message: String) : SubmissionState()
    data class Success(val listing: WasteItemResponse) : SubmissionState()
    data class Error(val message: String) : SubmissionState()
}

@HiltViewModel
class UploadViewModel @Inject constructor(
    private val wasteRepository: WasteRepository
) : BaseViewModel() {

    private val _draft = MutableStateFlow(ListingDraft())
    val draft: StateFlow<ListingDraft> = _draft

    private val _currentStep = MutableStateFlow(1)
    val currentStep: StateFlow<Int> = _currentStep

    private val _categoriesState = MutableStateFlow<ApiResult<List<CategoryResponse>>>(ApiResult.Loading)
    val categoriesState: StateFlow<ApiResult<List<CategoryResponse>>> = _categoriesState

    private val _submissionState = MutableStateFlow<SubmissionState>(SubmissionState.Idle)
    val submissionState: StateFlow<SubmissionState> = _submissionState

    private val _eventFlow = MutableSharedFlow<UploadEvent>()
    val eventFlow: SharedFlow<UploadEvent> = _eventFlow

    sealed class UploadEvent {
        data class ShowSnackbar(val message: String, val isError: Boolean = false) : UploadEvent()
        object NavigateToSuccess : UploadEvent()
    }

    init {
        loadCategories()
    }

    fun loadCategories() {
        viewModelScope.launch {
            _categoriesState.value = ApiResult.Loading
            val result = wasteRepository.getCategories()
            _categoriesState.value = result
        }
    }

    fun selectCategory(category: CategoryResponse) {
        val current = _draft.value.copy(
            categoryId = category.id,
            categoryName = category.name,
            rewardRate = category.reward_rate.toDouble(),
            rewardUnit = "kg"
        )
        _draft.value = current
    }

    fun updateDetails(
        title: String,
        description: String,
        weight: Double,
        unit: String,
        quantity: Int,
        notes: String
    ) {
        _draft.value = _draft.value.copy(
            title = title,
            description = description,
            weight = weight,
            quantityUnit = unit,
            quantity = quantity,
            notes = notes
        )
    }

    fun updatePhotos(uris: List<String>) {
        _draft.value = _draft.value.copy(localPhotoUris = uris)
    }

    fun addPhotoUri(uriString: String) {
        val current = _draft.value.localPhotoUris.toMutableList()
        if (!current.contains(uriString) && current.size < 6) {
            current.add(uriString)
            _draft.value = _draft.value.copy(localPhotoUris = current)
        }
    }

    fun removePhotoUri(uriString: String) {
        val current = _draft.value.localPhotoUris.toMutableList()
        current.remove(uriString)
        _draft.value = _draft.value.copy(localPhotoUris = current)
    }

    fun updateLocation(
        address: String,
        area: String,
        city: String,
        state: String,
        pincode: String,
        lat: Double,
        lng: Double,
        instructions: String
    ) {
        _draft.value = _draft.value.copy(
            pickupAddress = address,
            area = area,
            city = city.trim(),
            state = state.trim(),
            postalCode = pincode,
            latitude = lat,
            longitude = lng,
            pickupInstructions = instructions
        )
    }

    fun goToNextStep(): Boolean {
        val step = _currentStep.value
        if (!validateStep(step)) return false
        if (step < 6) {
            _currentStep.value = step + 1
            return true
        }
        return false
    }

    fun goToPreviousStep(): Boolean {
        val step = _currentStep.value
        if (step > 1) {
            _currentStep.value = step - 1
            return true
        }
        return false
    }

    fun goToStep(stepIndex: Int) {
        if (stepIndex in 1..6) {
            _currentStep.value = stepIndex
        }
    }

    private fun validateStep(step: Int): Boolean {
        val currentDraft = _draft.value
        return when (step) {
            1 -> {
                if (currentDraft.categoryId <= 0) {
                    emitSnackbar("Please select a waste category to proceed.")
                    false
                } else true
            }
            2 -> {
                if (currentDraft.title.isBlank() || currentDraft.title.length < 3) {
                    emitSnackbar("Please enter a valid title (minimum 3 characters).", isError = true)
                    false
                } else if (currentDraft.weight <= 0.0) {
                    emitSnackbar("Please enter a valid estimated weight.", isError = true)
                    false
                } else true
            }
            3 -> true // Photos optional or flexible
            4 -> {
                if (currentDraft.pickupAddress.isBlank() || currentDraft.pickupAddress.length < 3) {
                    emitSnackbar("Please enter a valid pickup address.", isError = true)
                    false
                } else if (currentDraft.city.trim().length < 2 && currentDraft.area.trim().length < 2) {
                    emitSnackbar("Please enter a city / town or tap Detect Current Location.", isError = true)
                    false
                } else true
            }
            5 -> true
            6 -> true
            else -> true
        }
    }

    private fun emitSnackbar(msg: String, isError: Boolean = false) {
        viewModelScope.launch {
            _eventFlow.emit(UploadEvent.ShowSnackbar(msg, isError))
        }
    }

    fun submitListing(context: Context) {
        viewModelScope.launch {
            val d = _draft.value
            _submissionState.value = SubmissionState.Submitting(10, "Creating waste listing...")

            val request = CreateListingRequest(
                category_id = d.categoryId,
                title = d.title,
                description = d.description.ifBlank { "Recyclable ${d.categoryName} material." },
                quantity_kg = d.weight,
                quantity_unit = d.quantityUnit,
                pickup_address = d.pickupAddress,
                pickup_city = d.city.trim().ifBlank { d.area.trim().ifBlank { "Local Area" } },
                pickup_state = d.state.trim().ifBlank { null },
                pickup_pincode = d.postalCode.trim().ifBlank { null },
                pickup_latitude = if (d.latitude != 0.0) d.latitude else null,
                pickup_longitude = if (d.longitude != 0.0) d.longitude else null,
                notes = d.notes.ifBlank { d.pickupInstructions }
            )

            val createResult = wasteRepository.createListing(request)
            if (createResult is ApiResult.Success) {
                val createdListing = createResult.data
                val listingIdInt = createdListing.id.toIntOrNull() ?: 0

                if (d.localPhotoUris.isNotEmpty() && listingIdInt > 0) {
                    _submissionState.value = SubmissionState.Submitting(50, "Uploading photos (0/${d.localPhotoUris.size})...")
                    val parts = prepareImageParts(context, d.localPhotoUris)
                    if (parts.isNotEmpty()) {
                        val uploadResult = wasteRepository.uploadListingImages(listingIdInt, parts)
                        if (uploadResult is ApiResult.Error) {
                            // Listing created, image upload issue -> warn but treat listing as success
                            emitSnackbar("Listing created! Note: ${uploadResult.message}")
                        }
                    }
                }

                _submissionState.value = SubmissionState.Submitting(100, "Listing published successfully!")
                _submissionState.value = SubmissionState.Success(createdListing)
                _eventFlow.emit(UploadEvent.NavigateToSuccess)
            } else if (createResult is ApiResult.Error) {
                val msg = createResult.message ?: "Failed to create listing."
                _submissionState.value = SubmissionState.Error(msg)
                emitSnackbar(msg, isError = true)
            }
        }
    }

    private fun prepareImageParts(context: Context, uriStrings: List<String>): List<MultipartBody.Part> {
        val parts = mutableListOf<MultipartBody.Part>()
        uriStrings.take(5).forEachIndexed { index, uriStr ->
            try {
                val uri = Uri.parse(uriStr)
                val file = getFileFromUri(context, uri, "upload_img_$index.jpg")
                if (file != null && file.exists()) {
                    val requestFile = file.asRequestBody("image/jpeg".toMediaTypeOrNull())
                    val part = MultipartBody.Part.createFormData("files", file.name, requestFile)
                    parts.add(part)
                }
            } catch (e: Exception) {
                // Ignore individual file conversion failure
            }
        }
        return parts
    }

    private fun getFileFromUri(context: Context, uri: Uri, fileName: String): File? {
        return try {
            val inputStream = context.contentResolver.openInputStream(uri) ?: return null
            val tempFile = File(context.cacheDir, fileName)
            val outputStream = FileOutputStream(tempFile)
            inputStream.copyTo(outputStream)
            inputStream.close()
            outputStream.close()
            tempFile
        } catch (e: Exception) {
            null
        }
    }
}
