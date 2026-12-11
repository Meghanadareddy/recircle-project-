package com.recircle.app.data.repository

import com.recircle.app.core.network.ApiService
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.FactoryResponse
import com.recircle.app.data.model.response.FactoryReviewResponse
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class FactoryRepository @Inject constructor(
    private val apiService: ApiService
) {
    suspend fun searchFactories(
        search: String? = null,
        categoryId: Int? = null,
        lat: Double? = null,
        lng: Double? = null,
        minRating: Float? = null,
        verified: Boolean? = null,
        limit: Int = 20,
        offset: Int = 0
    ): ApiResult<List<FactoryResponse>> {
        return try {
            val response = apiService.getFactories(
                search = search,
                categoryId = categoryId,
                lat = lat,
                lng = lng,
                minRating = minRating,
                verified = verified,
                limit = limit,
                offset = offset
            )
            if (response.isSuccessful && response.body()?.data != null) {
                ApiResult.Success(response.body()!!.data!!)
            } else {
                ApiResult.Success(emptyList())
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Failed to load factories.")
        }
    }

    suspend fun getFactoryDetail(factoryId: Int): ApiResult<FactoryResponse> {
        return try {
            val response = apiService.getFactoryDetail(factoryId)
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                ApiResult.Error(Exception("Factory not found"), "Factory details unavailable.")
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Failed to load factory details.")
        }
    }

    suspend fun getFactoryReviews(factoryId: Int): ApiResult<List<FactoryReviewResponse>> {
        return try {
            val response = apiService.getFactoryReviews(factoryId)
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                ApiResult.Success(emptyList())
            }
        } catch (e: Exception) {
            ApiResult.Success(emptyList())
        }
    }

    suspend fun getMyFactoryProfile(): ApiResult<FactoryResponse> {
        return try {
            val response = apiService.getMyFactoryProfile()
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                ApiResult.Error(Exception(body?.message ?: "Factory profile unavailable"), "Factory profile unavailable.")
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Network error loading factory profile.")
        }
    }

    suspend fun updateMyFactoryProfile(request: com.recircle.app.data.model.request.UpdateFactoryRequest): ApiResult<FactoryResponse> {
        return try {
            val response = apiService.updateMyFactoryProfile(request)
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                ApiResult.Error(Exception(body?.message ?: "Failed to update factory profile"), body?.message ?: "Failed to update factory profile.")
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Error updating factory profile.")
        }
    }

    suspend fun getFactoryAnalytics(factoryId: Int? = null): ApiResult<com.recircle.app.data.model.response.FactoryAnalyticsResponse> {
        return try {
            val response = if (factoryId != null && factoryId > 0) {
                apiService.getFactoryAnalytics(factoryId)
            } else {
                apiService.getMyFactoryAnalytics()
            }
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                ApiResult.Error(Exception(body?.message ?: "Failed to load factory analytics"), body?.message ?: "Failed to load factory analytics.")
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Network error loading factory analytics.")
        }
    }
}
