package com.recircle.app.ui.upload.step2

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.core.widget.doAfterTextChanged
import androidx.fragment.app.activityViewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.databinding.FragmentStepDetailsBinding
import com.recircle.app.ui.upload.UploadViewModel
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class StepDetailsFragment : BaseFragment() {

    private var _binding: FragmentStepDetailsBinding? = null
    private val binding get() = _binding!!

    private val viewModel: UploadViewModel by activityViewModels()
    private var selectedUnit: String = "kg"

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentStepDetailsBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupUnitChips()
        setupTextListeners()
        observeViewModel()
    }

    private fun setupUnitChips() {
        binding.chipKg.setOnClickListener {
            selectedUnit = "kg"
            updateChipSelection()
        }
        binding.chipLbs.setOnClickListener {
            selectedUnit = "lbs"
            updateChipSelection()
        }
        binding.chipTons.setOnClickListener {
            selectedUnit = "tons"
            updateChipSelection()
        }
    }

    private fun updateChipSelection() {
        val isKg = selectedUnit == "kg"
        val isLbs = selectedUnit == "lbs"
        val isTons = selectedUnit == "tons"

        binding.chipKg.animateSelection(isKg)
        binding.chipLbs.animateSelection(isLbs)
        binding.chipTons.animateSelection(isTons)

        saveToDraft()
    }

    private fun setupTextListeners() {
        val saveAction = {
            saveToDraft()
        }
        binding.inputTitle.setOnTextChangedListener { saveAction() }
        binding.inputDescription.setOnTextChangedListener { saveAction() }
        binding.inputWeight.setOnTextChangedListener { saveAction() }
        binding.inputQuantity.setOnTextChangedListener { saveAction() }
        binding.inputNotes.setOnTextChangedListener { saveAction() }
    }

    private fun saveToDraft() {
        val title = binding.inputTitle.text
        val desc = binding.inputDescription.text
        val weight = binding.inputWeight.text.toDoubleOrNull() ?: 0.0
        val qty = binding.inputQuantity.text.toIntOrNull() ?: 1
        val notes = binding.inputNotes.text

        viewModel.updateDetails(
            title = title,
            description = desc,
            weight = weight,
            unit = selectedUnit,
            quantity = qty,
            notes = notes
        )
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.draft.collect { d ->
                    if (binding.inputTitle.text.isBlank() && d.title.isNotBlank()) {
                        binding.inputTitle.text = d.title
                    }
                    if (binding.inputDescription.text.isBlank() && d.description.isNotBlank()) {
                        binding.inputDescription.text = d.description
                    }
                    if (binding.inputWeight.text.isBlank() && d.weight > 0) {
                        binding.inputWeight.text = d.weight.toString()
                    }
                    if (binding.inputQuantity.text.isBlank() && d.quantity > 0) {
                        binding.inputQuantity.text = d.quantity.toString()
                    }
                    if (binding.inputNotes.text.isBlank() && d.notes.isNotBlank()) {
                        binding.inputNotes.text = d.notes
                    }
                    selectedUnit = d.quantityUnit
                    updateChipSelection()
                }
            }
        }
    }

    override fun onDestroyView() {
        saveToDraft()
        super.onDestroyView()
        _binding = null
    }
}
