package com.recircle.app.ui.factories

import androidx.lifecycle.viewModelScope
import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.network.ApiResult
import com.recircle.app.data.model.response.PickupResponse
import com.recircle.app.data.repository.PickupRepository
import com.recircle.app.data.repository.RewardRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

import com.recircle.app.data.model.response.RewardTransactionItem

data class RewardApprovalUiState(
    val pickupDetail: PickupResponse? = null,
    val transactionHistory: List<RewardTransactionItem> = emptyList(),
    val rewardPointsInput: String = "0",
    val walletAmountInput: String = "0.0",
    val calculatedPoints: Int = 0,
    val calculatedAmount: Double = 0.0,
    val isFormValid: Boolean = true,
    val isLoading: Boolean = false,
    val isSubmitting: Boolean = false,
    val errorMessage: String? = null,
    val successMessage: String? = null
)

@HiltViewModel
class RewardApprovalViewModel @Inject constructor(
    private val pickupRepository: PickupRepository,
    private val rewardRepository: RewardRepository
) : BaseViewModel() {

    private val _uiState = MutableStateFlow(RewardApprovalUiState())
    val uiState: StateFlow<RewardApprovalUiState> = _uiState.asStateFlow()

    fun loadPickupDetails(pickupId: Int = 0) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)

            // 1. Fetch transaction history log
            val txResult = rewardRepository.loadTransactions(limit = 20)
            val txList = if (txResult is ApiResult.Success) txResult.data else emptyList()

            // 2. Fetch target pickup details
            var item: PickupResponse? = null
            if (pickupId > 0) {
                val result = pickupRepository.getPickupDetail(pickupId)
                if (result is ApiResult.Success) {
                    item = result.data
                }
            }

            // Fallback: If no pickupId or detail failed, query latest factory pickups
            if (item == null) {
                val listResult = pickupRepository.getPickups(limit = 10)
                if (listResult is ApiResult.Success && listResult.data.isNotEmpty()) {
                    item = listResult.data.firstOrNull()
                }
            }

            val weight = item?.actual_weight_kg ?: 50.0
            val estimatedPoints = (weight * 10).toInt().coerceAtLeast(100)
            val estimatedAmount = (item?.offered_price ?: (weight * 5.0)).coerceAtLeast(50.0)

            _uiState.value = _uiState.value.copy(
                pickupDetail = item,
                transactionHistory = txList,
                rewardPointsInput = estimatedPoints.toString(),
                walletAmountInput = "%.2f".format(estimatedAmount),
                calculatedPoints = estimatedPoints,
                calculatedAmount = estimatedAmount,
                isFormValid = (item != null),
                isLoading = false
            )
        }
    }

    fun setRewardPointsInput(input: String) {
        val pts = input.toIntOrNull()
        val isValid = (pts != null && pts >= 0)
        _uiState.value = _uiState.value.copy(
            rewardPointsInput = input,
            calculatedPoints = pts ?: 0,
            isFormValid = isValid && isWalletAmountValid(_uiState.value.walletAmountInput)
        )
    }

    fun setWalletAmountInput(input: String) {
        val amt = input.toDoubleOrNull()
        val isValid = (amt != null && amt >= 0.0)
        _uiState.value = _uiState.value.copy(
            walletAmountInput = input,
            calculatedAmount = amt ?: 0.0,
            isFormValid = isValid && isPointsValid(_uiState.value.rewardPointsInput)
        )
    }

    private fun isPointsValid(input: String): Boolean {
        val pts = input.toIntOrNull()
        return pts != null && pts >= 0
    }

    private fun isWalletAmountValid(input: String): Boolean {
        val amt = input.toDoubleOrNull()
        return amt != null && amt >= 0.0
    }

    fun approveReward(pickupId: Int) {
        if (pickupId <= 0 || !_uiState.value.isFormValid) return

        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isSubmitting = true, errorMessage = null)
            val result = rewardRepository.approveReward(pickupId)
            if (result is ApiResult.Success) {
                _uiState.value = _uiState.value.copy(
                    isSubmitting = false,
                    successMessage = "Reward Approved Successfully"
                )
            } else if (result is ApiResult.Error) {
                _uiState.value = _uiState.value.copy(
                    isSubmitting = false,
                    errorMessage = result.message ?: "Failed to approve user reward."
                )
            }
        }
    }

    fun clearMessages() {
        _uiState.value = _uiState.value.copy(
            errorMessage = null,
            successMessage = null
        )
    }
}
