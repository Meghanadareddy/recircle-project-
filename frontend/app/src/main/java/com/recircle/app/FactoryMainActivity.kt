package com.recircle.app

import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import androidx.navigation.fragment.NavHostFragment
import com.recircle.app.databinding.ActivityFactoryMainBinding
import dagger.hilt.android.AndroidEntryPoint
import timber.log.Timber

@AndroidEntryPoint
class FactoryMainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityFactoryMainBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityFactoryMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        val navHostFragment = supportFragmentManager
            .findFragmentById(R.id.navHostFragmentFactory) as NavHostFragment
        val navController = navHostFragment.navController

        binding.bottomNavigationFactory.setRole("factory")
        binding.bottomNavigationFactory.setupWithNavController(navController)

        Timber.d("FactoryMainActivity initialized with Factory Operations Navigation Graph")
    }
}
