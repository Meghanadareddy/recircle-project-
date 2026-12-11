package com.recircle.app.core.crash

/**
 * Decoupled Crash Reporting Abstraction Layer interface.
 * Isolates error reporting (Sentry/Bugsnag/Crashlytics) from core domain and presentation code.
 */
interface CrashReporter {
    fun recordException(throwable: Throwable)
    fun log(message: String)
    fun setCustomKey(key: String, value: Any)
}

/**
 * Timber/No-op fallback crash reporter.
 */
class TimberCrashReporter : CrashReporter {
    override fun recordException(throwable: Throwable) {
        timber.log.Timber.e(throwable)
    }

    override fun log(message: String) {
        timber.log.Timber.d(message)
    }

    override fun setCustomKey(key: String, value: Any) {
        timber.log.Timber.d("CustomKey [$key]: $value")
    }
}
