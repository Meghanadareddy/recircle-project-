package com.recircle.app.ui.chat

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.ChatMessageResponse
import com.recircle.app.data.repository.ChatRepository
import com.recircle.app.data.repository.PickupRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class ChatUiState(
    val isLoading: Boolean = true,
    val isRefreshing: Boolean = false,
    val messages: List<ChatMessageResponse> = emptyList(),
    val isChatAvailable: Boolean = true,
    val errorMessage: String? = null
)

@HiltViewModel
class ChatViewModel @Inject constructor(
    private val chatRepository: ChatRepository,
    private val pickupRepository: PickupRepository,
    savedStateHandle: SavedStateHandle
) : BaseViewModel() {

    val pickupId: Int = savedStateHandle["pickupId"] ?: 0

    private val _uiState = MutableStateFlow(ChatUiState())
    val uiState: StateFlow<ChatUiState> = _uiState.asStateFlow()

    private var isPollingActive = true

    init {
        if (pickupId != 0) {
            checkChatAvailabilityAndLoad()
            startLiveMessagePolling()
        } else {
            _uiState.value = ChatUiState(
                isLoading = false,
                isChatAvailable = false,
                errorMessage = "Invalid Pickup ID for Chat."
            )
        }
    }

    private fun checkChatAvailabilityAndLoad() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true)

            // Check pickup status availability
            val pickupResult = pickupRepository.getPickupDetail(pickupId)
            val isAvailable = if (pickupResult is ApiResult.Success) {
                val status = pickupResult.data.status.lowercase()
                status in listOf(
                    "accepted", "scheduled", "driver_assigned", "driver_on_the_way",
                    "arrived", "collecting", "collected", "processing"
                )
            } else true

            if (!isAvailable) {
                _uiState.value = ChatUiState(
                    isLoading = false,
                    isChatAvailable = false,
                    errorMessage = "This conversation is no longer active."
                )
                return@launch
            }

            loadMessagesInternal(isSwipeToRefresh = false)
        }
    }

    fun loadMessages(isSwipeToRefresh: Boolean = false) {
        viewModelScope.launch {
            loadMessagesInternal(isSwipeToRefresh)
        }
    }

    private suspend fun loadMessagesInternal(isSwipeToRefresh: Boolean) {
        if (isSwipeToRefresh) {
            _uiState.value = _uiState.value.copy(isRefreshing = true)
        }

        val result = chatRepository.getChatMessages(pickupId)
        when (result) {
            is ApiResult.Success -> {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    isRefreshing = false,
                    messages = result.data,
                    isChatAvailable = true,
                    errorMessage = null
                )
            }
            is ApiResult.Error -> {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    isRefreshing = false,
                    errorMessage = result.message ?: "Failed to load chat history."
                )
            }
            else -> {}
        }
    }

    fun sendMessage(text: String) {
        if (text.isBlank()) return
        viewModelScope.launch {
            val result = chatRepository.sendChatMessage(pickupId, text.trim())
            if (result is ApiResult.Success) {
                loadMessagesInternal(isSwipeToRefresh = false)
            }
        }
    }

    private fun startLiveMessagePolling() {
        viewModelScope.launch {
            while (isPollingActive) {
                delay(4000)
                if (_uiState.value.isChatAvailable && !_uiState.value.isLoading) {
                    val result = chatRepository.getChatMessages(pickupId)
                    if (result is ApiResult.Success) {
                        _uiState.value = _uiState.value.copy(messages = result.data)
                    }
                }
            }
        }
    }

    override fun onCleared() {
        isPollingActive = false
        super.onCleared()
    }
}
