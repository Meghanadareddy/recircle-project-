package com.recircle.app

import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import androidx.navigation.fragment.NavHostFragment
import com.recircle.app.databinding.ActivityRecyclerMainBinding
import dagger.hilt.android.AndroidEntryPoint
import timber.log.Timber

@AndroidEntryPoint
class RecyclerMainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityRecyclerMainBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityRecyclerMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        val navHostFragment = supportFragmentManager
            .findFragmentById(R.id.navHostFragmentRecycler) as NavHostFragment
        val navController = navHostFragment.navController

        binding.bottomNavigationRecycler.setRole("recycler")
        binding.bottomNavigationRecycler.setupWithNavController(navController)

        Timber.d("RecyclerMainActivity initialized with Recycler Navigation Graph")
    }
}
