plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Kunci rilis opsional: bila tidak ada (mis. di CI), APK rilis dibiarkan tanpa tanda tangan.
val jbKeystore = System.getenv("JB_KEYSTORE_PATH") ?: "../keystore/jendela-baca.jks"
val hasKeystore = file(jbKeystore).exists()

android {
    namespace = "io.github.keinan21.jendelabaca"
    compileSdk = 35

    defaultConfig {
        applicationId = "io.github.keinan21.jendelabaca"
        minSdk = 26
        targetSdk = 34
        versionCode = 12
        versionName = "1.11"
        ndk { abiFilters += listOf("arm64-v8a", "armeabi-v7a") }
    }

    signingConfigs {
        create("release") {
            if (hasKeystore) {
                storeFile = file(jbKeystore)
                storePassword = System.getenv("JB_STORE_PASSWORD") ?: "jendelabaca"
                keyAlias = System.getenv("JB_KEY_ALIAS") ?: "jendelabaca"
                keyPassword = System.getenv("JB_KEY_PASSWORD") ?: "jendelabaca"
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            if (hasKeystore) signingConfig = signingConfigs.getByName("release")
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
