package com.recircle.app.data.repository

import com.recircle.app.core.network.ApiService
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.request.DriverCreateRequest
import com.recircle.app.data.model.response.DriverResponse
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class DriverRepository @Inject constructor(
    private val apiService: ApiService
) {

    suspend fun getFactoryDrivers(): ApiResult<List<DriverResponse>> {
        return try {
            val response = apiService.getMyDrivers()
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                ApiResult.Success(emptyList())
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Failed to load factory drivers.")
        }
    }

    suspend fun addDriver(request: DriverCreateRequest): ApiResult<DriverResponse> {
        return try {
            val response = apiService.addMyDriver(request)
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                val errorMsg = body?.message ?: "Failed to add driver."
                ApiResult.Error(Exception(errorMsg), errorMsg)
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Error adding driver.")
        }
    }
}
