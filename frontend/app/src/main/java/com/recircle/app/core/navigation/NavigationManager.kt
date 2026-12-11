package com.recircle.app.core.navigation

import android.content.Context
import android.content.Intent
import com.recircle.app.FactoryMainActivity
import com.recircle.app.MainActivity
import com.recircle.app.RecyclerMainActivity
import com.recircle.app.core.storage.SessionManager
import com.recircle.app.core.storage.TokenManager
import com.recircle.app.data.repository.UserRepository
import timber.log.Timber
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class NavigationManager @Inject constructor(
    private val sessionManager: SessionManager,
    private val tokenManager: TokenManager,
    private val userRepository: UserRepository
) {

    fun navigateByRole(context: Context, role: String) {
        val normalizedRole = role.lowercase().trim()
        Timber.d("Navigating by backend role: $normalizedRole")
        sessionManager.updateRole(normalizedRole)

        val targetIntent = if (normalizedRole == "factory" || normalizedRole == "factory_owner") {
            Intent(context, FactoryMainActivity::class.java)
        } else {
            Intent(context, RecyclerMainActivity::class.java)
        }

        targetIntent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
        context.startActivity(targetIntent)
    }

    fun logout(context: Context) {
        Timber.d("Logging out user and clearing all session storage")
        sessionManager.clearSession()
        tokenManager.clear()
        userRepository.clearProfile()

        val intent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
        }
        context.startActivity(intent)
    }
}
