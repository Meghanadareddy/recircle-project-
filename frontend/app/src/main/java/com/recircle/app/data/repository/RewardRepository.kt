package com.recircle.app.data.repository

import com.recircle.app.core.network.ApiService
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.RewardDashboardResponse
import com.recircle.app.data.model.response.RewardTransactionItem
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class RewardRepository @Inject constructor(
    private val apiService: ApiService
) {
    suspend fun loadDashboard(): ApiResult<RewardDashboardResponse> {
        return try {
            val response = apiService.getRewardDashboard()
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                ApiResult.Error(Exception("Dashboard unavailable"), "Reward dashboard data unavailable.")
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Failed to load rewards dashboard analytics.")
        }
    }

    suspend fun loadWallet(): ApiResult<RewardDashboardResponse> {
        return try {
            val response = apiService.getWallet()
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                ApiResult.Error(Exception("Wallet unavailable"), "Wallet details unavailable.")
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Failed to load wallet financial details.")
        }
    }

    suspend fun loadTransactions(limit: Int = 20, offset: Int = 0): ApiResult<List<RewardTransactionItem>> {
        return try {
            val response = apiService.getTransactions(limit, offset)
            val body = response.body()
            if (response.isSuccessful && body?.data != null) {
                ApiResult.Success(body.data!!)
            } else {
                ApiResult.Error(Exception("Transactions unavailable"), "Ledger transaction history unavailable.")
            }
        } catch (e: Exception) {
            ApiResult.Error(e, "Failed to load transactions history.")
        }
    }

    suspend fun approveReward(
        pickupRequestId: Int
    ): ApiResult<com.recircle.app.data.model.response.RewardApprovalResponse> {
        return try {
            val req = com.recircle.app.data.model.request.RewardApproveRequest(pickup_request_id = pickupRequestId)
            val response = apiService.approveReward(req)
            if (response.isSuccessful && response.body()?.data != null) {
                ApiResult.Success(response.body()!!.data!!)
            } else {
                val errorMsg = try {
                    response.errorBody()?.string()?.let { json ->
                        val obj = org.json.JSONObject(json)
                        obj.optString("message").takeIf { it.isNotBlank() }
                            ?: obj.optString("detail").takeIf { it.isNotBlank() }
                    }
                } catch (e: Exception) {
                    null
                } ?: response.body()?.message ?: "Reward points have already been credited for this completed pickup."
                ApiResult.Error(Exception(errorMsg), errorMsg)
            }
        } catch (e: Exception) {
            ApiResult.Error(e, e.localizedMessage ?: "Failed to approve reward.")
        }
    }
}
