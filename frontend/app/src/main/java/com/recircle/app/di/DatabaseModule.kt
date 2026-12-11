package com.recircle.app.di

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Database(entities = [SampleEntity::class], version = 1, exportSchema = true)
abstract class AppDatabase : RoomDatabase() {
    abstract fun sampleDao(): SampleDao
}

@androidx.room.Entity(tableName = "samples")
data class SampleEntity(
    @androidx.room.PrimaryKey val id: String,
    val title: String,
    val timestamp: Long
)

@androidx.room.Dao
interface SampleDao {
    @androidx.room.Query("SELECT * FROM samples")
    fun getAllSamples(): kotlinx.coroutines.flow.Flow<List<SampleEntity>>

    @androidx.room.Insert(onConflict = androidx.room.OnConflictStrategy.REPLACE)
    suspend fun insertSample(sample: SampleEntity)
}

@Module
@InstallIn(SingletonComponent::class)
object DatabaseModule {

    @Provides
    @Singleton
    fun provideDatabase(
        @ApplicationContext context: Context
    ): AppDatabase {
        return Room.databaseBuilder(
            context,
            AppDatabase::class.java,
            "recircle_db"
        ).fallbackToDestructiveMigration().build()
    }

    @Provides
    fun provideSampleDao(database: AppDatabase): SampleDao {
        return database.sampleDao()
    }
}
