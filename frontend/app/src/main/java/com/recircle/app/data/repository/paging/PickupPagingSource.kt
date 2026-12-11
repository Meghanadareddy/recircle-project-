package com.recircle.app.data.repository.paging

import androidx.paging.PagingSource
import androidx.paging.PagingState
import com.recircle.app.core.network.ApiService
import com.recircle.app.data.model.response.PickupResponse

class PickupPagingSource(
    private val apiService: ApiService,
    private val statusFilter: String? = null,
    private val listingIdFilter: Int? = null,
    private val searchQuery: String? = null
) : PagingSource<Int, PickupResponse>() {

    override fun getRefreshKey(state: PagingState<Int, PickupResponse>): Int? {
        return state.anchorPosition?.let { anchor ->
            val page = state.closestPageToPosition(anchor)
            page?.prevKey?.plus(1) ?: page?.nextKey?.minus(1)
        }
    }

    override suspend fun load(params: LoadParams<Int>): LoadResult<Int, PickupResponse> {
        val pageKey = params.key ?: 1
        val limit = params.loadSize
        val offset = (pageKey - 1) * limit

        return try {
            val response = apiService.getPickups(
                status = if (statusFilter.isNullOrBlank() || statusFilter.lowercase() == "all") null else statusFilter,
                listingId = listingIdFilter,
                limit = limit,
                offset = offset
            )

            if (response.isSuccessful && response.body()?.data != null) {
                var list = response.body()!!.data!!

                if (!searchQuery.isNullOrBlank()) {
                    val q = searchQuery.lowercase().trim()
                    list = list.filter { item ->
                        item.id.lowercase().contains(q) ||
                        (item.driver_name?.lowercase()?.contains(q) == true) ||
                        (item.driver_phone?.lowercase()?.contains(q) == true) ||
                        (item.vehicle_number?.lowercase()?.contains(q) == true) ||
                        (item.pickup_address?.lowercase()?.contains(q) == true) ||
                        (item.pickup_city?.lowercase()?.contains(q) == true) ||
                        (item.factory_name?.lowercase()?.contains(q) == true)
                    }
                }

                val nextKey = if (list.isEmpty() || list.size < limit) null else pageKey + 1
                val prevKey = if (pageKey == 1) null else pageKey - 1
                LoadResult.Page(data = list, prevKey = prevKey, nextKey = nextKey)
            } else {
                LoadResult.Page(data = emptyList(), prevKey = null, nextKey = null)
            }
        } catch (e: Exception) {
            LoadResult.Error(e)
        }
    }
}
