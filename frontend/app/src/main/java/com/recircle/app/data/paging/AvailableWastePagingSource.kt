package com.recircle.app.data.paging

import androidx.paging.PagingSource
import androidx.paging.PagingState
import com.recircle.app.core.network.ApiService
import com.recircle.app.data.model.response.WasteItemResponse
import com.recircle.app.core.utils.DateTimeUtils

enum class WasteSortOption(val label: String) {
    NEWEST("Newest First"),
    OLDEST("Oldest First"),
    NEAREST("Nearest"),
    HIGHEST_WEIGHT("Highest Weight"),
    LOWEST_WEIGHT("Lowest Weight"),
    RECENTLY_UPDATED("Recently Updated")
}

class AvailableWastePagingSource(
    private val apiService: ApiService,
    private val categoryId: Int? = null,
    private val searchQuery: String? = null,
    private val statusFilter: String? = null,
    private val minWeightKg: Double? = null,
    private val maxWeightKg: Double? = null,
    private val maxDistanceKm: Double? = null,
    private val sortOption: WasteSortOption = WasteSortOption.NEWEST
) : PagingSource<Int, WasteItemResponse>() {

    override fun getRefreshKey(state: PagingState<Int, WasteItemResponse>): Int? {
        return state.anchorPosition?.let { anchorPosition ->
            val anchorPage = state.closestPageToPosition(anchorPosition)
            anchorPage?.prevKey?.plus(1) ?: anchorPage?.nextKey?.minus(1)
        }
    }

    override suspend fun load(params: LoadParams<Int>): LoadResult<Int, WasteItemResponse> {
        val page = params.key ?: 1
        val pageSize = params.loadSize
        val offset = (page - 1) * pageSize

        return try {
            val response = apiService.getAvailableWaste(
                limit = pageSize,
                offset = offset
            )

            if (response.isSuccessful && response.body()?.data != null) {
                var items = response.body()!!.data!!

                // Filter by Category
                if (categoryId != null && categoryId > 0) {
                    items = items.filter { item ->
                        item.category_id == categoryId || item.category?.id == categoryId
                    }
                }

                // Filter by Status
                if (!statusFilter.isNullOrBlank() && statusFilter.lowercase() != "all") {
                    val statusTarget = statusFilter.lowercase().trim()
                    items = items.filter { item ->
                        val itemStatus = item.status.lowercase().trim()
                        when (statusTarget) {
                            "available" -> itemStatus in listOf("available", "active", "published", "created", "draft")
                            else -> itemStatus == statusTarget
                        }
                    }
                }

                // Filter by Weight Range
                if (minWeightKg != null && minWeightKg > 0.0) {
                    items = items.filter { it.quantity_kg >= minWeightKg }
                }
                if (maxWeightKg != null && maxWeightKg > 0.0) {
                    items = items.filter { it.quantity_kg <= maxWeightKg }
                }

                // Filter by Max Distance (if backend exposed distance_km)
                if (maxDistanceKm != null && maxDistanceKm > 0.0) {
                    items = items.filter { item ->
                        item.distance_km == null || item.distance_km <= maxDistanceKm
                    }
                }

                // Filter by Search Query
                if (!searchQuery.isNullOrBlank()) {
                    val q = searchQuery.lowercase().trim()
                    items = items.filter { item ->
                        item.title.lowercase().contains(q) ||
                        item.id.lowercase().contains(q) ||
                        (item.category_name?.lowercase()?.contains(q) == true) ||
                        (item.pickup_address?.lowercase()?.contains(q) == true) ||
                        (item.pickup_city?.lowercase()?.contains(q) == true) ||
                        (item.pickup_state?.lowercase()?.contains(q) == true) ||
                        (item.pickup_pincode?.lowercase()?.contains(q) == true) ||
                        (item.user_name?.lowercase()?.contains(q) == true)
                    }
                }

                // Apply Sorting
                items = when (sortOption) {
                    WasteSortOption.NEWEST -> items.sortedByDescending { item ->
                        DateTimeUtils.parseToZonedDateTime(item.created_at ?: "")?.toEpochSecond() ?: 0L
                    }
                    WasteSortOption.OLDEST -> items.sortedBy { item ->
                        DateTimeUtils.parseToZonedDateTime(item.created_at ?: "")?.toEpochSecond() ?: Long.MAX_VALUE
                    }
                    WasteSortOption.HIGHEST_WEIGHT -> items.sortedByDescending { it.quantity_kg }
                    WasteSortOption.LOWEST_WEIGHT -> items.sortedBy { it.quantity_kg }
                    WasteSortOption.NEAREST -> items.sortedBy { it.distance_km ?: Double.MAX_VALUE }
                    WasteSortOption.RECENTLY_UPDATED -> items.sortedByDescending { item ->
                        DateTimeUtils.parseToZonedDateTime(item.created_at ?: "")?.toEpochSecond() ?: 0L
                    }
                }

                val nextKey = if (items.isEmpty() || items.size < pageSize) null else page + 1
                val prevKey = if (page == 1) null else page - 1

                LoadResult.Page(
                    data = items,
                    prevKey = prevKey,
                    nextKey = nextKey
                )
            } else {
                LoadResult.Error(Exception(response.body()?.message ?: "Failed to load available waste listings."))
            }
        } catch (e: Exception) {
            LoadResult.Error(e)
        }
    }
}
