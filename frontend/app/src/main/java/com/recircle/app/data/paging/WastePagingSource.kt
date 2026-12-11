package com.recircle.app.data.paging

import androidx.paging.PagingSource
import androidx.paging.PagingState
import com.recircle.app.core.network.ApiService
import com.recircle.app.data.model.response.WasteItemResponse

class WastePagingSource(
    private val apiService: ApiService,
    private val statusFilter: String? = null,
    private val searchQuery: String? = null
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

        val apiStatus = if (statusFilter.isNullOrBlank() || statusFilter.equals("all", ignoreCase = true)) {
            null
        } else {
            statusFilter.lowercase()
        }

        return try {
            val response = apiService.getMyListings(
                status = apiStatus,
                limit = pageSize,
                offset = offset
            )

            if (response.isSuccessful && response.body()?.data != null) {
                var items = response.body()!!.data!!

                if (!searchQuery.isNullOrBlank()) {
                    items = items.filter { item ->
                        item.title.contains(searchQuery, ignoreCase = true) ||
                        (item.category_name?.contains(searchQuery, ignoreCase = true) == true) ||
                        (item.pickup_address?.contains(searchQuery, ignoreCase = true) == true) ||
                        (item.pickup_city?.contains(searchQuery, ignoreCase = true) == true)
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
                LoadResult.Error(Exception(response.body()?.message ?: "Failed to load listings."))
            }
        } catch (e: Exception) {
            LoadResult.Error(e)
        }
    }
}
