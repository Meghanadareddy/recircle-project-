package com.recircle.app.core.auth

import com.recircle.app.core.storage.SessionManager
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class RoleManager @Inject constructor(
    private val sessionManager: SessionManager
) {

    fun currentRole(): String = sessionManager.getRole()

    fun isRecycler(): Boolean {
        val role = currentRole()
        return role == "recycler" || role == "user"
    }

    fun isFactory(): Boolean {
        val role = currentRole()
        return role == "factory" || role == "factory_owner"
    }

    fun requireRecycler(onAccessDenied: () -> Unit = {}): Boolean {
        return if (isRecycler()) {
            true
        } else {
            onAccessDenied()
            false
        }
    }

    fun requireFactory(onAccessDenied: () -> Unit = {}): Boolean {
        return if (isFactory()) {
            true
        } else {
            onAccessDenied()
            false
        }
    }
}
