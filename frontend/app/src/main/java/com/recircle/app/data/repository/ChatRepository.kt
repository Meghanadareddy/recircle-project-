package com.recircle.app.data.repository

import com.recircle.app.core.network.ApiService
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.request.ChatMessageSendRequest
import com.recircle.app.data.model.response.ChatMessageResponse
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class ChatRepository @Inject constructor(
    private val apiService: ApiService
) {
    suspend fun getChatMessages(pickupId: Int): ApiResult<List<ChatMessageResponse>> {
        return try {
            val response = apiService.getChatMessages(pickupId = pickupId)
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                ApiResult.Success(emptyList())
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Failed to load chat conversation history.")
        }
    }

    suspend fun sendChatMessage(pickupId: Int, message: String): ApiResult<ChatMessageResponse> {
        return try {
            val request = ChatMessageSendRequest(message = message)
            val response = apiService.sendChatMessage(pickupId = pickupId, request = request)
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                ApiResult.Error(Exception("Message send failed"), "Failed to send chat message.")
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Failed to deliver message.")
        }
    }
}
