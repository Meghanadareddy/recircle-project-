package com.recircle.app.ui.theme

import android.content.Context
import androidx.annotation.ColorRes
import androidx.annotation.DimenRes
import androidx.annotation.IntegerRes
import androidx.core.content.ContextCompat
import com.recircle.app.R

/**
 * ReCircle Design System (RDS) Design Tokens Bridge.
 * Centralized programmatic token accessor for custom views, avoiding hardcoded values.
 */
object ReCDesignTokens {

    object Colors {
        @ColorRes val background = R.color.rec_background
        @ColorRes val surface = R.color.rec_surface
        @ColorRes val surfaceVariant = R.color.rec_surface_variant
        @ColorRes val surfaceInverse = R.color.rec_surface_inverse

        @ColorRes val primary = R.color.rec_primary
        @ColorRes val primaryContainer = R.color.rec_primary_container
        @ColorRes val secondary = R.color.rec_secondary
        @ColorRes val accent = R.color.rec_accent

        @ColorRes val success = R.color.rec_success
        @ColorRes val warning = R.color.rec_warning
        @ColorRes val error = R.color.rec_error
        @ColorRes val info = R.color.rec_info

        @ColorRes val outline = R.color.rec_outline
        @ColorRes val divider = R.color.rec_divider
        @ColorRes val overlay = R.color.rec_overlay
        @ColorRes val shadow = R.color.rec_shadow
        @ColorRes val glow = R.color.rec_glow

        @ColorRes val textPrimary = R.color.rec_text_primary
        @ColorRes val textSecondary = R.color.rec_text_secondary
        @ColorRes val textTertiary = R.color.rec_text_tertiary

        fun getColor(context: Context, @ColorRes colorRes: Int): Int {
            return ContextCompat.getColor(context, colorRes)
        }
    }

    object Spacing {
        @DimenRes val xxs = R.dimen.space_xxs
        @DimenRes val xs = R.dimen.space_xs
        @DimenRes val sm = R.dimen.space_sm
        @DimenRes val md = R.dimen.space_md
        @DimenRes val lg = R.dimen.space_lg
        @DimenRes val xl = R.dimen.space_xl
        @DimenRes val xxl = R.dimen.space_xxl
        @DimenRes val display = R.dimen.space_display

        fun getPx(context: Context, @DimenRes dimenRes: Int): Int {
            return context.resources.getDimensionPixelSize(dimenRes)
        }
    }

    object Radii {
        @DimenRes val xs = R.dimen.radius_xs
        @DimenRes val sm = R.dimen.radius_sm
        @DimenRes val md = R.dimen.radius_md
        @DimenRes val lg = R.dimen.radius_lg
        @DimenRes val xl = R.dimen.radius_xl
        @DimenRes val pill = R.dimen.radius_pill

        fun getPx(context: Context, @DimenRes dimenRes: Int): Float {
            return context.resources.getDimension(dimenRes)
        }
    }

    object Motion {
        @IntegerRes val fast = R.integer.motion_fast
        @IntegerRes val normal = R.integer.motion_normal
        @IntegerRes val medium = R.integer.motion_medium
        @IntegerRes val slow = R.integer.motion_slow

        fun getDurationMs(context: Context, @IntegerRes integerRes: Int): Long {
            return context.resources.getInteger(integerRes).toLong()
        }
    }

    object Typography {
        @DimenRes val display = R.dimen.text_display
        @DimenRes val h1 = R.dimen.text_h1
        @DimenRes val h2 = R.dimen.text_h2
        @DimenRes val h3 = R.dimen.text_h3
        @DimenRes val bodyLarge = R.dimen.text_body_large
        @DimenRes val bodyMedium = R.dimen.text_body_medium
        @DimenRes val bodySmall = R.dimen.text_body_small
        @DimenRes val caption = R.dimen.text_caption
        @DimenRes val overline = R.dimen.text_overline
        @DimenRes val button = R.dimen.text_button
        @DimenRes val mono = R.dimen.text_mono
    }
}
