package com.recircle.app.core.map

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import androidx.annotation.DrawableRes
import androidx.core.content.ContextCompat
import com.recircle.app.R
import org.maplibre.android.annotations.Icon
import org.maplibre.android.annotations.IconFactory

/**
 * Enterprise ReCircle Custom Map Marker Renderer.
 * Generates custom vector drawables into MapLibre Icon instances
 * with verified badge overlays, emerald identity glow, and theme support.
 */
object ReCMarkerFactory {

    fun createFactoryIcon(context: Context, isVerified: Boolean = false): Icon {
        val baseBitmap = vectorToBitmap(context, R.drawable.ic_factory_marker, 56, 56)
        if (!isVerified) {
            return IconFactory.getInstance(context).fromBitmap(baseBitmap)
        }

        // Overlay verified badge at top-right corner
        val badgeBitmap = vectorToBitmap(context, R.drawable.ic_verified_badge, 18, 18)
        val combined = Bitmap.createBitmap(baseBitmap.width, baseBitmap.height, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(combined)
        canvas.drawBitmap(baseBitmap, 0f, 0f, null)

        val badgeLeft = (baseBitmap.width - badgeBitmap.width).toFloat()
        val badgeTop = 0f
        canvas.drawBitmap(badgeBitmap, badgeLeft, badgeTop, null)

        return IconFactory.getInstance(context).fromBitmap(combined)
    }

    fun createUserIcon(context: Context): Icon {
        val bitmap = vectorToBitmap(context, R.drawable.ic_user_location, 48, 48)
        return IconFactory.getInstance(context).fromBitmap(bitmap)
    }

    fun createTruckIcon(context: Context): Icon {
        val bitmap = vectorToBitmap(context, R.drawable.ic_truck_marker, 56, 56)
        return IconFactory.getInstance(context).fromBitmap(bitmap)
    }

    private fun vectorToBitmap(context: Context, @DrawableRes resId: Int, widthDp: Int, heightDp: Int): Bitmap {
        val drawable = ContextCompat.getDrawable(context, resId)
            ?: throw IllegalArgumentException("Drawable resource $resId not found")

        val density = context.resources.displayMetrics.density
        val width = (widthDp * density).toInt()
        val height = (heightDp * density).toInt()

        val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        drawable.setBounds(0, 0, canvas.width, canvas.height)
        drawable.draw(canvas)
        return bitmap
    }
}
