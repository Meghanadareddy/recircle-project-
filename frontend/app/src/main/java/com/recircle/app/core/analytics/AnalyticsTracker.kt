package com.recircle.app.core.analytics

/**
 * Decoupled Analytics Abstraction Layer interface.
 * Ensures zero vendor SDK coupling (Firebase/PostHog/Matomo) to application business logic.
 */
interface AnalyticsTracker {
    fun logEvent(name: String, params: Map<String, Any> = emptyMap())
    fun setUserProperty(key: String, value: String)
    fun setUserId(userId: String?)
}

/**
 * No-op default implementation when no analytics SDK is enabled.
 */
class NoOpAnalyticsTracker : AnalyticsTracker {
    override fun logEvent(name: String, params: Map<String, Any>) {}
    override fun setUserProperty(key: String, value: String) {}
    override fun setUserId(userId: String?) {}
}
