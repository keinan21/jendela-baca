plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Kunci rilis opsional. Kata sandi tidak disimpan di repo; isi lewat environment saat build rilis.
val jbKeystore = System.getenv("JB_KEYSTORE_PATH") ?: "../keystore/jendela-baca.jks"
val jbStorePassword = System.getenv("JB_STORE_PASSWORD").orEmpty()
val jbKeyPassword = System.getenv("JB_KEY_PASSWORD") ?: jbStorePassword
val jbKeyAlias = System.getenv("JB_KEY_ALIAS") ?: "jendelabaca"
val hasSigning = file(jbKeystore).exists() && jbStorePassword.isNotBlank() && jbKeyPassword.isNotBlank()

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
        if (hasSigning) {
            create("release") {
                storeFile = file(jbKeystore)
                storePassword = jbStorePassword
                keyAlias = jbKeyAlias
                keyPassword = jbKeyPassword
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            if (hasSigning) signingConfig = signingConfigs.getByName("release")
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
