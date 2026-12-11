package com.recircle.app.core.storage

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import dagger.hilt.android.qualifiers.ApplicationContext
import timber.log.Timber
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class SessionManager @Inject constructor(
    @ApplicationContext private val context: Context
) {

    private val prefs: SharedPreferences by lazy {
        try {
            val masterKey = MasterKey.Builder(context)
                .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
                .build()

            EncryptedSharedPreferences.create(
                context,
                "rec_secure_session_prefs",
                masterKey,
                EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
                EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
            )
        } catch (e: Exception) {
            Timber.e(e, "EncryptedSharedPreferences initialization failed, using standard prefs fallback")
            context.getSharedPreferences("rec_fallback_session_prefs", Context.MODE_PRIVATE)
        }
    }

    fun saveSession(
        accessToken: String? = null,
        refreshToken: String? = null,
        userId: String? = null,
        role: String? = null,
        name: String? = null,
        email: String? = null,
        factoryId: Int? = null
    ) {
        val editor = prefs.edit()
        if (accessToken != null) {
            // Clear previous session preferences to prevent user details pollution across user accounts
            editor.clear()
            editor.putString(KEY_ACCESS_TOKEN, accessToken)
        }
        refreshToken?.let { editor.putString(KEY_REFRESH_TOKEN, it) }
        userId?.let { editor.putString(KEY_USER_ID, it) }
        role?.let { editor.putString(KEY_USER_ROLE, it.lowercase().trim()) }
        name?.let { editor.putString(KEY_USER_NAME, it) }
        email?.let { editor.putString(KEY_USER_EMAIL, it) }
        if (factoryId != null) {
            editor.putInt(KEY_FACTORY_ID, factoryId)
        } else {
            editor.remove(KEY_FACTORY_ID)
        }
        editor.apply()
    }

    fun getAccessToken(): String? = prefs.getString(KEY_ACCESS_TOKEN, null)

    fun getRefreshToken(): String? = prefs.getString(KEY_REFRESH_TOKEN, null)

    fun getRole(): String {
        val storedRole = prefs.getString(KEY_USER_ROLE, null)
        return if (!storedRole.isNullOrBlank()) {
            storedRole.lowercase().trim()
        } else {
            "recycler"
        }
    }

    fun updateRole(role: String) {
        prefs.edit().putString(KEY_USER_ROLE, role.lowercase().trim()).apply()
    }

    fun isDarkThemeEnabled(): Boolean = prefs.getBoolean(KEY_DARK_THEME, true)

    fun setDarkThemeEnabled(enabled: Boolean) {
        prefs.edit().putBoolean(KEY_DARK_THEME, enabled).apply()
    }

    fun getUserId(): String? = prefs.getString(KEY_USER_ID, null)

    fun getUserName(): String? = prefs.getString(KEY_USER_NAME, null)

    fun getUserEmail(): String? = prefs.getString(KEY_USER_EMAIL, null)

    fun getFactoryId(): Int = prefs.getInt(KEY_FACTORY_ID, 0)

    fun isLoggedIn(): Boolean {
        return !getAccessToken().isNullOrBlank()
    }

    fun clearSession() {
        prefs.edit().clear().apply()
    }

    companion object {
        private const val KEY_ACCESS_TOKEN = "key_access_token"
        private const val KEY_REFRESH_TOKEN = "key_refresh_token"
        private const val KEY_USER_ID = "key_user_id"
        private const val KEY_USER_ROLE = "key_user_role"
        private const val KEY_USER_NAME = "key_user_name"
        private const val KEY_USER_EMAIL = "key_user_email"
        private const val KEY_FACTORY_ID = "key_factory_id"
        private const val KEY_DARK_THEME = "key_dark_theme"
    }
}
