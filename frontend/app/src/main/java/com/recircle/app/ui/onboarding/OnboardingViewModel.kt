package com.recircle.app.ui.onboarding

import com.recircle.app.core.base.BaseViewModel
import com.recircle.app.core.storage.AppPreferences
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import javax.inject.Inject

data class OnboardingPageData(
    val title: String,
    val description: String,
    val mainIconRes: Int,
    val subIcon1Res: Int,
    val subIcon2Res: Int
)

@HiltViewModel
class OnboardingViewModel @Inject constructor(
    private val appPreferences: AppPreferences
) : BaseViewModel() {

    private val _pages = MutableStateFlow(
        listOf(
            OnboardingPageData(
                title = "Recycle Without Hassle",
                description = "Connect with verified recycling factories, schedule pickups, and manage recyclable waste effortlessly from one platform.",
                mainIconRes = com.recircle.app.R.drawable.ic_recycle,
                subIcon1Res = com.recircle.app.R.drawable.ic_factory,
                subIcon2Res = com.recircle.app.R.drawable.ic_truck
            ),
            OnboardingPageData(
                title = "Turn Waste Into Rewards",
                description = "Earn reward points, redeem exciting benefits, and track your environmental impact in real time.",
                mainIconRes = com.recircle.app.R.drawable.ic_trophy,
                subIcon1Res = com.recircle.app.R.drawable.ic_star,
                subIcon2Res = com.recircle.app.R.drawable.ic_leaf
            ),
            OnboardingPageData(
                title = "Track Every Pickup Live",
                description = "Monitor pickups in real time, discover nearby recycling centers, and stay informed with instant updates.",
                mainIconRes = com.recircle.app.R.drawable.ic_location,
                subIcon1Res = com.recircle.app.R.drawable.ic_truck,
                subIcon2Res = com.recircle.app.R.drawable.ic_factory
            )
        )
    )
    val pages: StateFlow<List<OnboardingPageData>> = _pages
}
