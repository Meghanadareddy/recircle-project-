package com.recircle.app.ui.factories

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.location.LocationManager
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.LinearLayout
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import androidx.recyclerview.widget.LinearLayoutManager
import com.recircle.app.R
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.core.location.LocationController
import com.recircle.app.core.map.OsmMapConfig
import com.recircle.app.core.utils.NavigationUtils
import com.recircle.app.data.model.response.CategoryResponse
import com.recircle.app.databinding.FragmentSearchFactoriesBinding
import com.recircle.app.ui.components.ReCChip
import com.recircle.app.ui.components.ReCSnackbar
import com.recircle.app.ui.factories.adapter.FactoryListAdapter
import com.recircle.app.ui.home.SectionState
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class SearchFactoriesFragment : BaseFragment() {

    private var _binding: FragmentSearchFactoriesBinding? = null
    private val binding get() = _binding!!

    private val viewModel: SearchFactoriesViewModel by viewModels()
    private lateinit var factoryAdapter: FactoryListAdapter

    private val locationPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { permissions ->
        val fineGranted = permissions[Manifest.permission.ACCESS_FINE_LOCATION] ?: false
        val coarseGranted = permissions[Manifest.permission.ACCESS_COARSE_LOCATION] ?: false
        if (fineGranted || coarseGranted) {
            acquireCurrentLocation()
        } else {
            _binding?.root?.let {
                ReCSnackbar.make(it, "Location permission recommended for nearby factory discovery.", ReCSnackbar.Variant.WARNING).show()
            }
        }
    }

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        try {
            org.maplibre.android.MapLibre.getInstance(requireContext().applicationContext)
        } catch (e: Exception) {
            // Ignore if already initialized
        }
        _binding = FragmentSearchFactoriesBinding.inflate(inflater, container, false)
        binding.recMapViewPro.onCreate(savedInstanceState)
        binding.recMapViewPro.bindLifecycle(viewLifecycleOwner)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupRecyclerView()
        setupListeners()
        observeViewModel()
        acquireCurrentLocation()
    }

    private fun acquireCurrentLocation() {
        val context = context ?: return
        if (ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED ||
            ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
        ) {
            viewLifecycleOwner.lifecycleScope.launch {
                val loc = LocationController(context).getCurrentOrLastLocation()
                if (loc != null) {
                    viewModel.setLocation(loc.latitude, loc.longitude)
                    _binding?.recMapViewPro?.centerOnLatLng(loc.latitude, loc.longitude, zoom = 14.0)
                    val place = OsmMapConfig.resolveLocationAddress(context, loc.latitude, loc.longitude)
                    if (place != null && _binding != null) {
                        binding.toolbarFactories.setSubtitle("📍 Near ${place.shortLabel}")
                    }
                }
            }
        } else {
            locationPermissionLauncher.launch(
                arrayOf(
                    Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION
                )
            )
        }
    }

    private fun setupRecyclerView() {
        factoryAdapter = FactoryListAdapter(
            onDetailsClick = { factory ->
                viewModel.selectFactory(factory)
                val bundle = Bundle().apply {
                    putInt("factoryId", factory.idInt)
                }
                findNavController().navigate(R.id.factoryDetailFragment, bundle)
            },
            onNavigateClick = { factory ->
                viewModel.selectFactory(factory)
                val fLat = factory.latitude
                val fLng = factory.longitude
                if (fLat != null && fLng != null) {
                    NavigationUtils.launchExternalNavigation(requireContext(), fLat, fLng, factory.name)
                } else {
                    ReCSnackbar.make(binding.root, "Factory coordinates unavailable for ${factory.name}", ReCSnackbar.Variant.INFORMATION).show()
                }
            }
        )
        binding.rvFactories.layoutManager = LinearLayoutManager(requireContext())
        binding.rvFactories.adapter = factoryAdapter
    }

    private fun setupListeners() {
        binding.pullRefreshFactories.setOnRefreshListener {
            viewModel.loadFactories(isSwipeToRefresh = true)
        }

        binding.btnToggleList.setOnClickListener {
            binding.pullRefreshFactories.visibility = View.VISIBLE
            binding.recMapViewPro.visibility = View.GONE
            binding.btnToggleList.variant = 0 // Filled
            binding.btnToggleMap.variant = 2  // Glass
        }

        binding.btnToggleMap.setOnClickListener {
            findNavController().navigate(R.id.factoryMapFragment)
        }

        binding.inputSearchFactory.setOnTextChangedListener { query ->
            viewModel.setSearchQuery(query)
        }

        binding.emptyStateFactories.setAction("Refresh Location") {
            acquireCurrentLocation()
            viewModel.loadFactories()
        }

        binding.recMapViewPro.onFactorySelectedListener = { factory ->
            viewModel.selectFactory(factory)
            val bundle = Bundle().apply {
                putInt("factoryId", factory.idInt)
            }
            findNavController().navigate(R.id.factoryDetailFragment, bundle)
        }

        binding.recMapViewPro.onNavigateRequestedListener = { factory ->
            viewModel.selectFactory(factory)
            ReCSnackbar.make(binding.root, "Navigating to ${factory.name}", ReCSnackbar.Variant.SUCCESS).show()
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.factoriesState.collect { state ->
                        val b = _binding ?: return@collect
                        b.pullRefreshFactories.isRefreshing = false
                        when (state) {
                            is SectionState.Loading -> {
                                b.shimmerFactories.visibility = View.VISIBLE
                                b.rvFactories.visibility = View.GONE
                                b.emptyStateFactories.visibility = View.GONE
                            }
                            is SectionState.Success -> {
                                b.shimmerFactories.visibility = View.GONE
                                val list = state.data
                                if (list.isEmpty()) {
                                    b.rvFactories.visibility = View.GONE
                                    b.emptyStateFactories.visibility = View.VISIBLE
                                } else {
                                    b.emptyStateFactories.visibility = View.GONE
                                    b.rvFactories.visibility = View.VISIBLE
                                    factoryAdapter.submitList(list)
                                }
                                b.recMapViewPro.setFactories(list)
                            }
                            is SectionState.Error -> {
                                b.shimmerFactories.visibility = View.GONE
                                b.rvFactories.visibility = View.GONE
                                b.emptyStateFactories.visibility = View.VISIBLE
                                b.emptyStateFactories.bodyText = state.message
                            }
                        }
                    }
                }

                launch {
                    viewModel.categoriesState.collect { categories ->
                        if (_binding != null) {
                            renderCategoryChips(categories)
                        }
                    }
                }

                launch {
                    viewModel.selectedCategory.collect {
                        if (_binding != null) {
                            renderCategoryChips(viewModel.categoriesState.value)
                        }
                    }
                }
            }
        }
    }

    private fun renderCategoryChips(categories: List<CategoryResponse>) {
        val b = _binding ?: return
        b.layoutCategoryChips.removeAllViews()

        val density = resources.displayMetrics.density
        val margin = (6 * density).toInt()
        val selectedCat = viewModel.selectedCategory.value

        // "All" Chip
        val allChip = ReCChip(requireContext()).apply {
            text = "All"
            isSelectedState = (selectedCat == null)
            setOnClickListener {
                viewModel.selectCategory(null)
            }
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
                rightMargin = margin
            }
        }
        b.layoutCategoryChips.addView(allChip)

        categories.forEach { cat ->
            val isSelected = selectedCat != null && selectedCat.id == cat.id
            val chip = ReCChip(requireContext()).apply {
                text = cat.name
                isSelectedState = isSelected
                setOnClickListener {
                    viewModel.selectCategory(cat)
                }
                layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
                    rightMargin = margin
                }
            }
            b.layoutCategoryChips.addView(chip)
        }
    }

    override fun onDestroyView() {
        binding.rvFactories.adapter = null
        super.onDestroyView()
        _binding = null
    }
}
