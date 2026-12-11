package com.recircle.app.ui.components

import android.app.Dialog
import android.net.Uri
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import androidx.fragment.app.DialogFragment
import androidx.viewpager2.widget.ViewPager2
import com.recircle.app.R
import com.recircle.app.databinding.DialogImagePreviewBinding

/**
 * ReCImagePreview — A premium fullscreen image preview DialogFragment.
 *
 * Features:
 * - Fullscreen immersive overlay with dark background
 * - ViewPager2 horizontal slide for multiple images
 * - Pinch-to-zoom and pan on each image
 * - Page counter ("1 / 5")
 * - ReCPageIndicator dots
 * - Close button
 * - Optional caption
 *
 * Usage:
 *   ReCImagePreview.show(
 *       fragmentManager = parentFragmentManager,
 *       images = listOf("https://...", uri, R.drawable.img),
 *       startPosition = 0,
 *       caption = "Waste Item Photos"
 *   )
 */
class ReCImagePreview : DialogFragment() {

    private var _binding: DialogImagePreviewBinding? = null
    private val binding get() = _binding!!

    private var images: List<Any> = emptyList()
    private var startPosition: Int = 0
    private var caption: String? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setStyle(STYLE_NO_FRAME, R.style.Theme_ReCircle_FullscreenDialog)
    }

    override fun onCreateDialog(savedInstanceState: Bundle?): Dialog {
        val dialog = super.onCreateDialog(savedInstanceState)
        dialog.window?.apply {
            setLayout(
                WindowManager.LayoutParams.MATCH_PARENT,
                WindowManager.LayoutParams.MATCH_PARENT
            )
            addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS)
            statusBarColor = android.graphics.Color.BLACK
            navigationBarColor = android.graphics.Color.BLACK
        }
        return dialog
    }

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = DialogImagePreviewBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        if (images.isEmpty()) {
            dismiss()
            return
        }

        setupViewPager()
        setupControls()
        updateCounter(startPosition)

        if (!caption.isNullOrBlank()) {
            binding.txtPreviewCaption.visibility = View.VISIBLE
            binding.txtPreviewCaption.text = caption
        }
    }

    private fun setupViewPager() {
        val adapter = ImagePreviewAdapter(images)
        binding.vpImagePreview.adapter = adapter
        binding.vpImagePreview.setCurrentItem(startPosition, false)

        binding.indicatorPreview.attachToViewPager2(binding.vpImagePreview)

        if (images.size <= 1) {
            binding.indicatorPreview.visibility = View.GONE
        }

        binding.vpImagePreview.registerOnPageChangeCallback(object : ViewPager2.OnPageChangeCallback() {
            override fun onPageSelected(position: Int) {
                updateCounter(position)
            }
        })
    }

    private fun setupControls() {
        binding.btnPreviewClose.setOnClickListener {
            dismiss()
        }

        binding.rootImagePreview.setOnClickListener {
            toggleControls()
        }
    }

    private fun updateCounter(position: Int) {
        binding.txtPreviewCounter.text = "${position + 1} / ${images.size}"
    }

    private fun toggleControls() {
        val topBar = binding.layoutTopBar
        val bottomBar = binding.layoutBottomBar
        if (topBar.visibility == View.VISIBLE) {
            topBar.animate().alpha(0f).setDuration(200).withEndAction { topBar.visibility = View.GONE }.start()
            bottomBar.animate().alpha(0f).setDuration(200).withEndAction { bottomBar.visibility = View.GONE }.start()
        } else {
            topBar.visibility = View.VISIBLE
            bottomBar.visibility = View.VISIBLE
            topBar.animate().alpha(1f).setDuration(200).start()
            bottomBar.animate().alpha(1f).setDuration(200).start()
        }
    }

    override fun onDestroyView() {
        binding.vpImagePreview.adapter = null
        super.onDestroyView()
        _binding = null
    }

    companion object {
        private const val TAG = "ReCImagePreview"

        /**
         * Show the fullscreen image preview.
         *
         * @param fragmentManager The FragmentManager to use.
         * @param images List of image sources (String URL, Uri, or Int drawable res).
         * @param startPosition The initial page to show (0-indexed).
         * @param caption Optional caption text shown at the bottom.
         */
        fun show(
            fragmentManager: androidx.fragment.app.FragmentManager,
            images: List<Any>,
            startPosition: Int = 0,
            caption: String? = null
        ) {
            val preview = ReCImagePreview().apply {
                this.images = images
                this.startPosition = startPosition.coerceIn(0, (images.size - 1).coerceAtLeast(0))
                this.caption = caption
            }
            preview.show(fragmentManager, TAG)
        }
    }
}
