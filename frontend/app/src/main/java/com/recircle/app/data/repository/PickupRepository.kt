package com.recircle.app.data.repository

import androidx.paging.Pager
import androidx.paging.PagingConfig
import androidx.paging.PagingData
import com.recircle.app.core.network.ApiService
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.PickupResponse
import com.recircle.app.data.model.response.TrackingResponse
import com.recircle.app.data.repository.paging.PickupPagingSource
import kotlinx.coroutines.flow.Flow
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class PickupRepository @Inject constructor(
    private val apiService: ApiService
) {
    fun getUserRequestsPaging(statusFilter: String? = null): Flow<PagingData<PickupResponse>> {
        return Pager(
            config = PagingConfig(pageSize = 20, enablePlaceholders = false),
            pagingSourceFactory = { PickupPagingSource(apiService, statusFilter = statusFilter) }
        ).flow
    }

    suspend fun getPickupByListing(listingId: Int): ApiResult<PickupResponse?> {
        return try {
            val response = apiService.getPickups(listingId = listingId)
            if (response.isSuccessful) {
                val list = response.body()?.data
                val item: PickupResponse? = list?.firstOrNull()
                ApiResult.Success(item)
            } else {
                ApiResult.Success(null)
            }
        } catch (e: Exception) {
            ApiResult.Success(null)
        }
    }

    suspend fun getPickupDetail(pickupId: Int): ApiResult<PickupResponse> {
        return try {
            val response = apiService.getPickupDetail(pickupId)
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                ApiResult.Error(Exception("Pickup not found"), "Pickup details unavailable.")
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Failed to load pickup details.")
        }
    }

    suspend fun getTrackingInfo(pickupId: Int): ApiResult<TrackingResponse> {
        return try {
            val response = apiService.getTrackingInfo(pickupId)
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                ApiResult.Error(Exception("Tracking unavailable"), "Live tracking telemetry not available.")
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Failed to load live tracking telemetry.")
        }
    }

    fun getFactoryPickupsPaging(
        statusFilter: String? = null,
        searchQuery: String? = null
    ): Flow<PagingData<PickupResponse>> {
        return Pager(
            config = PagingConfig(pageSize = 20, enablePlaceholders = false),
            pagingSourceFactory = {
                PickupPagingSource(
                    apiService = apiService,
                    statusFilter = statusFilter,
                    searchQuery = searchQuery
                )
            }
        ).flow
    }

    suspend fun getPickupDashboard(): ApiResult<com.recircle.app.data.model.response.PickupDashboardResponse> {
        return try {
            val response = apiService.getPickupDashboard()
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                ApiResult.Success(com.recircle.app.data.model.response.PickupDashboardResponse())
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Failed to load dashboard metrics.")
        }
    }

    suspend fun assignDriver(
        pickupId: Int,
        driver: com.recircle.app.data.model.response.DriverResponse
    ): ApiResult<PickupResponse> {
        return assignDriver(
            pickupId = pickupId,
            driverName = driver.name,
            driverPhone = driver.phone,
            vehicleNumber = driver.vehicle_number
        )
    }

    suspend fun assignDriver(
        pickupId: Int,
        driverName: String,
        driverPhone: String,
        vehicleNumber: String
    ): ApiResult<PickupResponse> {
        return try {
            val request = com.recircle.app.data.model.request.DriverAssignRequest(
                driver_name = driverName,
                driver_phone = driverPhone,
                vehicle_number = vehicleNumber
            )
            val response = apiService.assignDriver(pickupId, request)
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                val errorMsg = body?.message ?: "Failed to assign driver."
                ApiResult.Error(Exception(errorMsg), errorMsg)
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Error assigning driver: ${e.localizedMessage}")
        }
    }

    suspend fun updatePickupStatus(pickupId: Int, status: String): ApiResult<PickupResponse> {
        return try {
            val response = apiService.updatePickupStatus(pickupId, mapOf("status" to status))
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                val errorMsg = body?.message ?: "Failed to update pickup status."
                ApiResult.Error(Exception(errorMsg), errorMsg)
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Error updating pickup status: ${e.localizedMessage}")
        }
    }

    suspend fun markCollected(pickupId: Int): ApiResult<PickupResponse> {
        return try {
            val response = apiService.markCollected(pickupId)
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                val errorMsg = body?.message ?: "Failed to mark pickup as collected."
                ApiResult.Error(Exception(errorMsg), errorMsg)
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Error marking collected: ${e.localizedMessage}")
        }
    }

    suspend fun getPickups(
        status: String? = null,
        listingId: Int? = null,
        limit: Int = 20,
        offset: Int = 0
    ): ApiResult<List<PickupResponse>> {
        return try {
            val response = apiService.getPickups(status = status, listingId = listingId, limit = limit, offset = offset)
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

    suspend fun createPickupRequest(
        listingId: Int,
        offeredPrice: Double,
        message: String? = null
    ): ApiResult<PickupResponse> {
        return try {
            val req = com.recircle.app.data.model.request.SendPickupRequest(
                waste_listing_id = listingId,
                offered_price = offeredPrice,
                message = message
            )
            val response = apiService.createPickupRequest(req)
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                val errorMsg = try {
                    response.errorBody()?.string()?.let { json ->
                        val obj = org.json.JSONObject(json)
                        obj.optString("message").takeIf { it.isNotBlank() }
                            ?: obj.optString("detail").takeIf { it.isNotBlank() }
                    }
                } catch (e: Exception) {
                    null
                } ?: body?.message ?: "Failed to submit pickup request."
                ApiResult.Error(Exception(errorMsg), errorMsg)
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Error submitting pickup request.")
        }
    }

    suspend fun createProcessingStage(
        pickupId: Int,
        stage: String,
        note: String? = null
    ): ApiResult<com.recircle.app.data.model.response.ProcessingStatusResponse> {
        return try {
            val req = com.recircle.app.data.model.request.ProcessingStageCreateRequest(
                pickup_request_id = pickupId,
                stage = stage,
                note = note
            )
            val response = apiService.createProcessingStage(req)
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                val msg = body?.message ?: "Failed to update processing stage."
                ApiResult.Error(Exception(msg), msg)
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Error updating processing stage.")
        }
    }

    suspend fun getProcessingTimeline(
        pickupId: Int
    ): ApiResult<List<com.recircle.app.data.model.response.ProcessingStatusResponse>> {
        return try {
            val response = apiService.getProcessingTimeline(pickupId)
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                ApiResult.Success(emptyList())
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Failed to load processing timeline.")
        }
    }
}
