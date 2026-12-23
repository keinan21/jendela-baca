plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "io.github.iiddon.jendelabaca"
    compileSdk = 35

    defaultConfig {
        applicationId = "io.github.iiddon.jendelabaca"
        minSdk = 26
        targetSdk = 34
        versionCode = 11
        versionName = "1.10"
        ndk { abiFilters += listOf("arm64-v8a", "armeabi-v7a") }
    }

    signingConfigs {
        create("release") {
            // Kunci khusus aplikasi pribadi ini (bukan rahasia): dipakai agar setiap update bisa dipasang di atas versi lama.
            storeFile = file("../keystore/jendela-baca.jks")
            storePassword = System.getenv("JB_STORE_PASSWORD") ?: ""
            keyAlias = "jendelabaca"
            keyPassword = System.getenv("JB_KEY_PASSWORD") ?: ""
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("release")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    packaging { resources.excludes += setOf("META-INF/*.kotlin_module") }
}

dependencies {
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("androidx.documentfile:documentfile:1.0.1")
    implementation("com.google.mlkit:text-recognition:16.0.1")
}
