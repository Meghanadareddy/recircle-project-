package com.recircle.app.ui.factories

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.LinearLayout
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import androidx.recyclerview.widget.LinearLayoutManager
import coil3.load
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.core.utils.NavigationUtils
import com.recircle.app.data.model.response.FactoryResponse
import com.recircle.app.databinding.FragmentFactoryDetailBinding
import com.recircle.app.ui.components.ReCChip
import com.recircle.app.ui.components.ReCSnackbar
import com.recircle.app.ui.factories.adapter.FactoryReviewAdapter
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class FactoryDetailFragment : BaseFragment() {

    private var _binding: FragmentFactoryDetailBinding? = null
    private val binding get() = _binding!!

    private val viewModel: FactoryDetailViewModel by viewModels()
    private lateinit var reviewAdapter: FactoryReviewAdapter

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentFactoryDetailBinding.inflate(inflater, container, false)
        binding.recMapViewFactoryDetail.onCreate(savedInstanceState)
        binding.recMapViewFactoryDetail.bindLifecycle(viewLifecycleOwner)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupRecyclerView()
        setupListeners()
        observeViewModel()
    }

    private fun setupRecyclerView() {
        reviewAdapter = FactoryReviewAdapter()
        binding.rvFactoryReviews.layoutManager = LinearLayoutManager(requireContext())
        binding.rvFactoryReviews.adapter = reviewAdapter
    }

    private fun setupListeners() {
        binding.toolbarFactoryDetail.setNavigationOnClickListener {
            findNavController().popBackStack()
        }

        binding.pullRefreshFactoryDetail.setOnRefreshListener {
            viewModel.loadFactoryDetail(isSwipeToRefresh = true)
        }

        binding.emptyStateFactoryDetail.setAction("Retry") {
            viewModel.loadFactoryDetail()
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.uiState.collect { state ->
                        binding.pullRefreshFactoryDetail.isRefreshing = state.isRefreshing
                        binding.shimmerFactoryDetail.visibility = if (state.isLoading && !state.isRefreshing) View.VISIBLE else View.GONE
                        binding.emptyStateFactoryDetail.visibility = if (state.errorMessage != null) View.VISIBLE else View.GONE
                        binding.containerFactoryContent.visibility = if (state.isLoading || state.errorMessage != null) View.GONE else View.VISIBLE
                        binding.bottomActionBarFactoryDetail.visibility = if (state.isLoading || state.errorMessage != null) View.GONE else View.VISIBLE

                        if (state.errorMessage != null) {
                            binding.emptyStateFactoryDetail.bodyText = state.errorMessage
                        }

                        state.factory?.let { factory ->
                            bindFactoryData(factory)
                        }

                        reviewAdapter.submitList(state.reviews)
                        binding.emptyStateReviews.visibility = if (!state.isLoading && state.reviews.isEmpty()) View.VISIBLE else View.GONE
                    }
                }
            }
        }
    }

    private fun bindFactoryData(factory: FactoryResponse) {
        binding.txtFactoryDetailName.text = factory.name.ifBlank { "Recycling Center" }

        val ratingText = if (factory.rating > 0) "★ %.1f (%d Reviews)".format(factory.rating, factory.total_reviews) else "★ New Partner"
        binding.txtFactoryDetailRating.text = ratingText

        binding.imgVerifiedCheckDetail.visibility = if (factory.is_verified) View.VISIBLE else View.GONE
        binding.badgeFactoryDetailVerified.text = if (factory.is_verified) "Verified" else "Partner"

        val addr = listOf(factory.address, factory.city, factory.state).filter { !it.isNullOrBlank() }.joinToString(", ")
        binding.txtFactoryAddressDetail.text = "📍 ${addr.ifBlank { "Location Not Disclosed" }}"

        val phone = factory.displayPhone?.takeIf { it.isNotBlank() } ?: "N/A"
        val email = factory.displayEmail?.takeIf { it.isNotBlank() } ?: "N/A"
        binding.txtFactoryContactDetail.text = "📞 $phone • ✉️ $email"

        val logoUrl = factory.fullLogoUrl
        if (!logoUrl.isNullOrEmpty()) {
            binding.imgFactoryDetailLogo.load(logoUrl)
        }

        renderCategoryChips(factory)

        val lat = factory.latitude
        val lng = factory.longitude
        if (lat != null && lng != null) {
            binding.recMapViewFactoryDetail.setFactories(listOf(factory))
            binding.recMapViewFactoryDetail.centerOnLatLng(lat, lng, zoom = 14.0)
        }

        binding.btnFactoryCall.setOnClickListener {
            val phoneToCall = factory.displayPhone?.takeIf { it.isNotBlank() }
            if (!phoneToCall.isNullOrBlank()) {
                val intent = Intent(Intent.ACTION_DIAL, Uri.parse("tel:$phoneToCall"))
                startActivity(intent)
            } else {
                ReCSnackbar.make(binding.root, "Phone number not available", ReCSnackbar.Variant.INFORMATION).show()
            }
        }

        binding.btnFactoryNavigateDetail.setOnClickListener {
            if (lat != null && lng != null) {
                binding.recMapViewFactoryDetail.acquireUserLocation()
                binding.recMapViewFactoryDetail.drawRoute(
                    startLat = 12.9716,
                    startLng = 77.5946,
                    destLat = lat,
                    destLng = lng
                )
                NavigationUtils.launchGoogleMapsNavigation(requireContext(), lat, lng, factory.name)
            }
        }
    }

    private fun renderCategoryChips(factory: FactoryResponse) {
        binding.layoutFactoryCategories.removeAllViews()
        val cats = factory.accepted_categories
        val density = resources.displayMetrics.density
        val margin = (6 * density).toInt()

        if (cats.isNullOrEmpty()) {
            val defaultTypes = listOf("Plastics & Polymers", "Paper & Cardboard", "Metals & E-Waste", "Glass Containers", "Organic & Compostable")
            defaultTypes.forEach { catName ->
                val chip = ReCChip(requireContext()).apply {
                    text = catName
                    layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
                        rightMargin = margin
                    }
                }
                binding.layoutFactoryCategories.addView(chip)
            }
            return
        }

        cats.forEach { cat ->
            val chip = ReCChip(requireContext()).apply {
                text = cat.name
                layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
                    rightMargin = margin
                }
            }
            binding.layoutFactoryCategories.addView(chip)
        }
    }

    override fun onDestroyView() {
        binding.rvFactoryReviews.adapter = null
        super.onDestroyView()
        _binding = null
    }
}
