package com.recircle.app.ui.chat

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import androidx.recyclerview.widget.LinearLayoutManager
import com.recircle.app.core.base.BaseFragment
import com.recircle.app.databinding.FragmentChatBinding
import com.recircle.app.ui.chat.adapter.ChatMessageAdapter
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch

@AndroidEntryPoint
class ChatFragment : BaseFragment() {

    private var _binding: FragmentChatBinding? = null
    private val binding get() = _binding!!

    private val viewModel: ChatViewModel by viewModels()
    private lateinit var chatAdapter: ChatMessageAdapter

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentChatBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        setupRecyclerView()
        setupListeners()
        observeViewModel()
    }

    private fun setupRecyclerView() {
        chatAdapter = ChatMessageAdapter(currentUserId = 1)
        val layoutMgr = LinearLayoutManager(requireContext()).apply {
            stackFromEnd = true
        }
        binding.rvChatMessages.layoutManager = layoutMgr
        binding.rvChatMessages.adapter = chatAdapter
    }

    private fun setupListeners() {
        binding.toolbarChat.setNavigationOnClickListener {
            findNavController().popBackStack()
        }

        binding.pullRefreshChat.setOnRefreshListener {
            viewModel.loadMessages(isSwipeToRefresh = true)
        }

        binding.emptyStateChat.setAction("Retry") {
            viewModel.loadMessages()
        }

        binding.btnSendChatMessage.setOnClickListener {
            val text = binding.inputChatMessage.text
            if (text.isNotBlank()) {
                viewModel.sendMessage(text)
                binding.inputChatMessage.text = ""
            }
        }
    }

    private fun observeViewModel() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    viewModel.uiState.collect { state ->
                        binding.pullRefreshChat.isRefreshing = state.isRefreshing
                        binding.shimmerChat.visibility = if (state.isLoading && !state.isRefreshing) View.VISIBLE else View.GONE
                        binding.emptyStateChat.visibility = if (!state.isChatAvailable || state.errorMessage != null) View.VISIBLE else View.GONE

                        val isChatActive = !state.isLoading && state.isChatAvailable && state.errorMessage == null
                        binding.cardMessageComposer.visibility = if (isChatActive) View.VISIBLE else View.GONE
                        binding.rvChatMessages.visibility = if (isChatActive) View.VISIBLE else View.GONE

                        if (state.errorMessage != null) {
                            binding.emptyStateChat.bodyText = state.errorMessage
                        }

                        chatAdapter.submitList(state.messages) {
                            if (state.messages.isNotEmpty()) {
                                binding.rvChatMessages.smoothScrollToPosition(state.messages.size - 1)
                            }
                        }
                    }
                }
            }
        }
    }

    override fun onDestroyView() {
        binding.rvChatMessages.adapter = null
        super.onDestroyView()
        _binding = null
    }
}
