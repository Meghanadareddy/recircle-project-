package com.recircle.app.data.repository

import com.recircle.app.core.network.ApiService
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.NotificationItemResponse
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class NotificationRepository @Inject constructor(
    private val apiService: ApiService
) {
    suspend fun getRecentNotifications(limit: Int = 3): ApiResult<List<NotificationItemResponse>> {
        return loadNotifications(limit = limit)
    }

    suspend fun loadNotifications(limit: Int = 50, offset: Int = 0): ApiResult<List<NotificationItemResponse>> {
        return try {
            val response = apiService.getNotifications(limit, offset)
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                ApiResult.Error(Exception("Notifications unavailable"), "Failed to load notifications.")
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Failed to load notifications.")
        }
    }

    suspend fun markAllAsRead(): ApiResult<Unit> {
        return try {
            val response = apiService.markAllAsRead()
            if (response.isSuccessful) {
                ApiResult.Success(Unit)
            } else {
                ApiResult.Error(Exception("Failed to mark all as read"), "Could not update notification status.")
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Failed to mark all notifications as read.")
        }
    }

    suspend fun markAsRead(notificationId: Int): ApiResult<Unit> {
        return try {
            val response = apiService.markAsRead(notificationId)
            if (response.isSuccessful) {
                ApiResult.Success(Unit)
            } else {
                ApiResult.Error(Exception("Failed to mark read"), "Could not update notification status.")
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Failed to update notification status.")
        }
    }

    suspend fun deleteNotification(notificationId: Int): ApiResult<Unit> {
        return try {
            val response = apiService.deleteNotification(notificationId)
            if (response.isSuccessful) {
                ApiResult.Success(Unit)
            } else {
                ApiResult.Error(Exception("Failed to delete"), "Could not remove notification.")
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Failed to delete notification.")
        }
    }
}
