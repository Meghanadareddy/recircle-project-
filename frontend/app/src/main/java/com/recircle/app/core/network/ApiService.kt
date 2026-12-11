package com.recircle.app.core.network

import com.recircle.app.data.model.request.ForgotPasswordRequest
import com.recircle.app.data.model.request.LoginRequest
import com.recircle.app.data.model.request.RegisterRequest
import com.recircle.app.data.model.request.ResendOtpRequest
import com.recircle.app.data.model.request.ResetPasswordRequest
import com.recircle.app.data.model.request.VerifyOtpRequest
import com.recircle.app.data.model.response.ApiEnvelope
import com.recircle.app.data.model.request.ChatMessageSendRequest
import com.recircle.app.data.model.response.AuthResponse
import com.recircle.app.data.model.response.CategoryResponse
import com.recircle.app.data.model.response.ChatMessageResponse
import com.recircle.app.data.model.response.FactoryResponse
import com.recircle.app.data.model.response.FactoryReviewResponse
import com.recircle.app.data.model.response.NotificationItemResponse
import com.recircle.app.data.model.response.PickupResponse
import com.recircle.app.data.model.response.RewardDashboardResponse
import com.recircle.app.data.model.response.RewardTransactionItem
import com.recircle.app.data.model.response.TrackingResponse
import com.recircle.app.data.model.response.UserResponse
import com.recircle.app.data.model.response.UserStatsResponse
import com.recircle.app.data.model.response.WasteItemResponse
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.DELETE
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.PUT
import retrofit2.http.Query

/**
 * Main Retrofit API Service Interface covering all ReCircle API endpoints.
 */
interface ApiService {

    @POST("auth/login")
    suspend fun login(
        @Body request: LoginRequest
    ): Response<ApiEnvelope<AuthResponse>>

    @POST("auth/register")
    suspend fun register(
        @Body request: RegisterRequest
    ): Response<ApiEnvelope<AuthResponse>>

    @POST("auth/verify-otp")
    suspend fun verifyOtp(
        @Body request: VerifyOtpRequest
    ): Response<ApiEnvelope<AuthResponse>>

    @POST("auth/resend-otp")
    suspend fun resendOtp(
        @Body request: ResendOtpRequest
    ): Response<ApiEnvelope<Unit>>

    @POST("auth/forgot-password")
    suspend fun forgotPassword(
        @Body request: ForgotPasswordRequest
    ): Response<ApiEnvelope<Unit>>

    @POST("auth/reset-password")
    suspend fun resetPassword(
        @Body request: ResetPasswordRequest
    ): Response<ApiEnvelope<Unit>>

    @GET("users/me")
    suspend fun getCurrentUser(): Response<ApiEnvelope<UserResponse>>

    @PUT("users/me")
    suspend fun updateProfile(
        @Body request: com.recircle.app.data.model.request.UpdateProfileRequest
    ): Response<ApiEnvelope<UserResponse>>

    @retrofit2.http.Multipart
    @POST("users/me/avatar")
    suspend fun uploadAvatar(
        @retrofit2.http.Part avatar: okhttp3.MultipartBody.Part
    ): Response<ApiEnvelope<UserResponse>>

    @GET("users/me/stats")
    suspend fun getUserStats(): Response<ApiEnvelope<UserStatsResponse>>

    @GET("categories")
    suspend fun getCategories(): Response<ApiEnvelope<List<CategoryResponse>>>

    @GET("waste")
    suspend fun getWasteListings(
        @Query("limit") limit: Int = 5
    ): Response<ApiEnvelope<List<WasteItemResponse>>>

    @GET("waste/available")
    suspend fun getAvailableWaste(
        @Query("limit") limit: Int = 20,
        @Query("offset") offset: Int = 0
    ): Response<ApiEnvelope<List<WasteItemResponse>>>

    @GET("notifications")
    suspend fun getNotifications(
        @Query("limit") limit: Int = 50,
        @Query("offset") offset: Int = 0
    ): Response<ApiEnvelope<List<NotificationItemResponse>>>

    @PUT("notifications/read-all")
    suspend fun markAllAsRead(): Response<ApiEnvelope<Unit>>

    @PUT("notifications/{id}/read")
    suspend fun markAsRead(
        @retrofit2.http.Path("id") notificationId: Int
    ): Response<ApiEnvelope<Unit>>

    @DELETE("notifications/{id}")
    suspend fun deleteNotification(
        @retrofit2.http.Path("id") notificationId: Int
    ): Response<ApiEnvelope<Unit>>

    @POST("waste")
    suspend fun createListing(
        @Body request: com.recircle.app.data.model.request.CreateListingRequest
    ): Response<ApiEnvelope<WasteItemResponse>>

    @retrofit2.http.Multipart
    @POST("waste/{listingId}/images")
    suspend fun uploadListingImages(
        @retrofit2.http.Path("listingId") listingId: Int,
        @retrofit2.http.Part files: List<okhttp3.MultipartBody.Part>
    ): Response<ApiEnvelope<Unit>>

    @GET("waste/my-listings")
    suspend fun getMyListings(
        @Query("status") status: String? = null,
        @Query("category_id") categoryId: Int? = null,
        @Query("limit") limit: Int = 20,
        @Query("offset") offset: Int = 0
    ): Response<ApiEnvelope<List<WasteItemResponse>>>

    @retrofit2.http.DELETE("waste/{listingId}")
    suspend fun deleteListing(
        @retrofit2.http.Path("listingId") listingId: Int
    ): Response<ApiEnvelope<Unit>>

    @GET("waste/{listingId}")
    suspend fun getWasteDetail(
        @retrofit2.http.Path("listingId") listingId: Int
    ): Response<ApiEnvelope<WasteItemResponse>>

    @GET("rewards/dashboard")
    suspend fun getRewardDashboard(): Response<ApiEnvelope<RewardDashboardResponse>>

    @GET("rewards/wallet")
    suspend fun getWallet(): Response<ApiEnvelope<RewardDashboardResponse>>

    @GET("rewards/transactions")
    suspend fun getTransactions(
        @Query("limit") limit: Int = 20,
        @Query("offset") offset: Int = 0
    ): Response<ApiEnvelope<List<RewardTransactionItem>>>

    @GET("chat/{pickupId}")
    suspend fun getChatMessages(
        @retrofit2.http.Path("pickupId") pickupId: Int,
        @Query("limit") limit: Int = 50,
        @Query("offset") offset: Int = 0
    ): Response<ApiEnvelope<List<ChatMessageResponse>>>

    @POST("chat/{pickupId}")
    suspend fun sendChatMessage(
        @retrofit2.http.Path("pickupId") pickupId: Int,
        @retrofit2.http.Body request: ChatMessageSendRequest
    ): Response<ApiEnvelope<ChatMessageResponse>>

    @GET("pickups/{pickupId}/tracking")
    suspend fun getTrackingInfo(
        @retrofit2.http.Path("pickupId") pickupId: Int
    ): Response<ApiEnvelope<TrackingResponse>>

    @POST("pickups")
    suspend fun createPickupRequest(
        @Body request: com.recircle.app.data.model.request.SendPickupRequest
    ): Response<ApiEnvelope<PickupResponse>>

    @GET("pickups/{pickupId}")
    suspend fun getPickupDetail(
        @retrofit2.http.Path("pickupId") pickupId: Int
    ): Response<ApiEnvelope<PickupResponse>>

    @GET("pickups")
    suspend fun getPickups(
        @Query("status") status: String? = null,
        @Query("listing") listingId: Int? = null,
        @Query("limit") limit: Int = 20,
        @Query("offset") offset: Int = 0
    ): Response<ApiEnvelope<List<PickupResponse>>>

    @GET("factories")
    suspend fun getFactories(
        @Query("search") search: String? = null,
        @Query("category") categoryId: Int? = null,
        @Query("lat") lat: Double? = null,
        @Query("lng") lng: Double? = null,
        @Query("rating") minRating: Float? = null,
        @Query("verified") verified: Boolean? = null,
        @Query("limit") limit: Int = 20,
        @Query("offset") offset: Int = 0
    ): Response<ApiEnvelope<List<FactoryResponse>>>

    @GET("factories/{factoryId}")
    suspend fun getFactoryDetail(
        @retrofit2.http.Path("factoryId") factoryId: Int
    ): Response<ApiEnvelope<FactoryResponse>>

    @GET("factories/{factoryId}/reviews")
    suspend fun getFactoryReviews(
        @retrofit2.http.Path("factoryId") factoryId: Int,
        @Query("limit") limit: Int = 10,
        @Query("offset") offset: Int = 0
    ): Response<ApiEnvelope<List<FactoryReviewResponse>>>

    @GET("factories/me")
    suspend fun getMyFactoryProfile(): Response<ApiEnvelope<FactoryResponse>>

    @PUT("factories/me")
    suspend fun updateMyFactoryProfile(
        @Body request: com.recircle.app.data.model.request.UpdateFactoryRequest
    ): Response<ApiEnvelope<FactoryResponse>>

    @GET("factories/me/analytics")
    suspend fun getMyFactoryAnalytics(): Response<ApiEnvelope<com.recircle.app.data.model.response.FactoryAnalyticsResponse>>

    @GET("factories/{factoryId}/analytics")
    suspend fun getFactoryAnalytics(
        @retrofit2.http.Path("factoryId") factoryId: Int
    ): Response<ApiEnvelope<com.recircle.app.data.model.response.FactoryAnalyticsResponse>>

    @GET("pickups/dashboard")
    suspend fun getPickupDashboard(): Response<ApiEnvelope<com.recircle.app.data.model.response.PickupDashboardResponse>>

    @PUT("pickups/{pickupId}/assign-driver")
    suspend fun assignDriver(
        @retrofit2.http.Path("pickupId") pickupId: Int,
        @Body request: com.recircle.app.data.model.request.DriverAssignRequest
    ): Response<ApiEnvelope<PickupResponse>>

    @retrofit2.http.PATCH("pickups/{pickupId}/status")
    suspend fun updatePickupStatus(
        @retrofit2.http.Path("pickupId") pickupId: Int,
        @Body request: Map<String, String>
    ): Response<ApiEnvelope<PickupResponse>>

    @POST("pickups/{pickupId}/collect")
    suspend fun markCollected(
        @retrofit2.http.Path("pickupId") pickupId: Int
    ): Response<ApiEnvelope<PickupResponse>>

    @GET("factories/me/drivers")
    suspend fun getMyDrivers(): Response<ApiEnvelope<List<com.recircle.app.data.model.response.DriverResponse>>>

    @POST("factories/me/drivers")
    suspend fun addMyDriver(
        @Body request: com.recircle.app.data.model.request.DriverCreateRequest
    ): Response<ApiEnvelope<com.recircle.app.data.model.response.DriverResponse>>

    @POST("processing/")
    suspend fun createProcessingStage(
        @Body request: com.recircle.app.data.model.request.ProcessingStageCreateRequest
    ): Response<ApiEnvelope<com.recircle.app.data.model.response.ProcessingStatusResponse>>

    @GET("processing/{pickupRequestId}")
    suspend fun getProcessingTimeline(
        @retrofit2.http.Path("pickupRequestId") pickupRequestId: Int
    ): Response<ApiEnvelope<List<com.recircle.app.data.model.response.ProcessingStatusResponse>>>

    @POST("rewards/approve")
    suspend fun approveReward(
        @Body request: com.recircle.app.data.model.request.RewardApproveRequest
    ): Response<ApiEnvelope<com.recircle.app.data.model.response.RewardApprovalResponse>>
}
