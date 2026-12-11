package com.recircle.app.data.repository

import androidx.paging.Pager
import androidx.paging.PagingConfig
import androidx.paging.PagingData
import com.recircle.app.core.network.ApiService
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.request.CreateListingRequest
import com.recircle.app.data.model.response.CategoryResponse
import com.recircle.app.data.model.response.WasteItemResponse
import com.recircle.app.data.paging.WastePagingSource
import kotlinx.coroutines.flow.Flow
import okhttp3.MultipartBody
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class WasteRepository @Inject constructor(
    private val apiService: ApiService
) {
    fun getUserListingsPaging(
        statusFilter: String? = null,
        searchQuery: String? = null
    ): Flow<PagingData<WasteItemResponse>> {
        return Pager(
            config = PagingConfig(
                pageSize = 20,
                enablePlaceholders = false
            ),
            pagingSourceFactory = {
                WastePagingSource(
                    apiService = apiService,
                    statusFilter = statusFilter,
                    searchQuery = searchQuery
                )
            }
        ).flow
    }

    fun getAvailableWastePaging(
        categoryId: Int? = null,
        searchQuery: String? = null,
        statusFilter: String? = null,
        minWeightKg: Double? = null,
        maxWeightKg: Double? = null,
        maxDistanceKm: Double? = null,
        sortOption: com.recircle.app.data.paging.WasteSortOption = com.recircle.app.data.paging.WasteSortOption.NEWEST
    ): Flow<PagingData<WasteItemResponse>> {
        return Pager(
            config = PagingConfig(
                pageSize = 20,
                enablePlaceholders = false
            ),
            pagingSourceFactory = {
                com.recircle.app.data.paging.AvailableWastePagingSource(
                    apiService = apiService,
                    categoryId = categoryId,
                    searchQuery = searchQuery,
                    statusFilter = statusFilter,
                    minWeightKg = minWeightKg,
                    maxWeightKg = maxWeightKg,
                    maxDistanceKm = maxDistanceKm,
                    sortOption = sortOption
                )
            }
        ).flow
    }

    suspend fun getCategories(): ApiResult<List<CategoryResponse>> {
        return try {
            val response = apiService.getCategories()
            if (response.isSuccessful && response.body()?.data != null) {
                ApiResult.Success(response.body()!!.data!!)
            } else {
                ApiResult.Error(Exception(response.body()?.message ?: "Failed to load categories."))
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Network error. Please check your internet connection.")
        }
    }

    suspend fun getWasteListings(limit: Int = 5): ApiResult<List<WasteItemResponse>> {
        return try {
            val response = apiService.getWasteListings(limit)
            if (response.isSuccessful && response.body()?.data != null) {
                ApiResult.Success(response.body()!!.data!!)
            } else {
                ApiResult.Success(emptyList())
            }
        } catch (e: Exception) {
            ApiResult.Success(emptyList())
        }
    }

    suspend fun getUserWasteListings(limit: Int = 5): ApiResult<List<WasteItemResponse>> {
        return try {
            val response = apiService.getMyListings(limit = limit)
            if (response.isSuccessful && response.body()?.data != null) {
                ApiResult.Success(response.body()!!.data!!)
            } else {
                ApiResult.Success(emptyList())
            }
        } catch (e: Exception) {
            ApiResult.Success(emptyList())
        }
    }

    suspend fun createListing(request: CreateListingRequest): ApiResult<WasteItemResponse> {
        return try {
            val response = apiService.createListing(request)
            if (response.isSuccessful && response.body()?.data != null) {
                ApiResult.Success(response.body()!!.data!!)
            } else {
                val errorMsg = response.body()?.message ?: "Failed to create waste listing."
                ApiResult.Error(Exception(errorMsg), errorMsg)
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Network error. Failed to connect to server.")
        }
    }

    suspend fun uploadListingImages(listingId: Int, files: List<MultipartBody.Part>): ApiResult<Unit> {
        return try {
            val response = apiService.uploadListingImages(listingId, files)
            if (response.isSuccessful) {
                ApiResult.Success(Unit)
            } else {
                val errorMsg = response.body()?.message ?: "Failed to upload images."
                ApiResult.Error(Exception(errorMsg), errorMsg)
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Failed to upload images.")
        }
    }

    suspend fun deleteListing(listingId: Int): ApiResult<Unit> {
        return try {
            val response = apiService.deleteListing(listingId)
            if (response.isSuccessful) {
                ApiResult.Success(Unit)
            } else {
                val errorMsg = response.body()?.message ?: "Failed to delete listing."
                ApiResult.Error(Exception(errorMsg), errorMsg)
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Error deleting listing.")
        }
    }

    suspend fun getWasteDetail(listingId: Int): ApiResult<WasteItemResponse> {
        return try {
            val response = apiService.getWasteDetail(listingId)
            if (response.isSuccessful && response.body()?.data != null) {
                ApiResult.Success(response.body()!!.data!!)
            } else {
                val errorMsg = response.body()?.message ?: "Listing not found."
                ApiResult.Error(Exception(errorMsg), errorMsg)
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Failed to load waste details.")
        }
    }
}
