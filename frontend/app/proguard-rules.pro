# Production ProGuard & R8 Optimization Rules for Enterprise Android App (2026)

# Kotlin Coroutines
-keepclassmembers class kotlinx.coroutines.android.HandlerDispatcher {
    <init>(...);
}
-dontwarn kotlinx.coroutines.**

# Kotlin Serialization
-keepattributes *Annotation*,ElementValueAttribute,InnerClasses,EnclosingMethod
-keepclassmembers class * {
    *** Companion;
}
-keepclasseswithmembers class * {
    @kotlinx.serialization.Serializer *** serializer(...);
}
-keep class kotlinx.serialization.** { *; }

# Retrofit 2
-keepattributes Signature, InnerClasses, EnclosingMethod
-keepattributes RuntimeVisibleAnnotations, RuntimeVisibleParameterAnnotations
-keepclassmembers enum retrofit2.http.** { *; }
-dontwarn retrofit2.**
-keep class retrofit2.** { *; }

# OkHttp 4
-keepattributes Signature
-keepattributes *Annotation*
-keepclassmembers class okhttp3.internal.publicsuffix.PublicSuffixDatabase {
    *** publicSuffixListBytes;
    *** publicSuffixExceptionListBytes;
}
-dontwarn okhttp3.**
-dontwarn okio.**

# Hilt & Dagger
-keep class dagger.hilt.** { *; }
-keep class * extends dagger.hilt.internal.UnsafeCasts { *; }
-keepclassmembers class * {
    @javax.inject.Inject <init>(...);
}
-dontwarn dagger.hilt.**

# Room Persistence
-keep class * extends androidx.room.RoomDatabase
-dontwarn androidx.room.**

# Coil 3 Image Loading
-keep class io.coilkt.** { *; }
-dontwarn io.coilkt.**

# MapLibre Native SDK
-keep class org.maplibre.android.** { *; }
-dontwarn org.maplibre.android.**

# CameraX
-keep class androidx.camera.** { *; }
-dontwarn androidx.camera.**

# Timber Logging
-dontwarn com.jakewharton.timber.**

# Preserve source file line numbers for obfuscated crash trace symbolication
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile