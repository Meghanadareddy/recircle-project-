package com.recircle.app.core.network

import android.content.Context
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow

class NetworkMonitor(context: Context) {
    val isOnline: Flow<Boolean> = MutableStateFlow(true)
}
