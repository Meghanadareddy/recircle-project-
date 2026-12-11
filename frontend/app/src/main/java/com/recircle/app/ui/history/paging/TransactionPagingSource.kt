package com.recircle.app.ui.history.paging

import androidx.paging.PagingSource
import androidx.paging.PagingState
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.RewardTransactionItem
import com.recircle.app.data.repository.RewardRepository

class TransactionPagingSource(
    private val rewardRepository: RewardRepository
) : PagingSource<Int, RewardTransactionItem>() {

    override suspend fun load(params: LoadParams<Int>): LoadResult<Int, RewardTransactionItem> {
        val offset = params.key ?: 0
        val limit = params.loadSize

        return when (val result = rewardRepository.loadTransactions(limit = limit, offset = offset)) {
            is ApiResult.Success -> {
                val transactions = result.data
                val nextKey = if (transactions.isEmpty() || transactions.size < limit) null else offset + limit
                LoadResult.Page(
                    data = transactions,
                    prevKey = if (offset == 0) null else offset - limit,
                    nextKey = nextKey
                )
            }
            is ApiResult.Error -> {
                LoadResult.Error(result.exception ?: Exception(result.message))
            }
            else -> LoadResult.Page(emptyList(), null, null)
        }
    }

    override fun getRefreshKey(state: PagingState<Int, RewardTransactionItem>): Int? {
        return state.anchorPosition?.let { anchorPosition ->
            state.closestPageToPosition(anchorPosition)?.prevKey?.plus(state.config.pageSize)
                ?: state.closestPageToPosition(anchorPosition)?.nextKey?.minus(state.config.pageSize)
        }
    }
}
