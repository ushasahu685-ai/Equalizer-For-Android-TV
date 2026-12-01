# True Theater EQ - Native Android APK Build Guide
**Developed by Raj Parwar**

This guide provides step-by-step instructions to compile **True Theater EQ** into a production-grade native Android APK supporting both **Android Smartphones / Tablets** and **Android TV / TV Boxes**.

---

### Prerequisites
1. **Android Studio** (Koala or newer recommended) with Android SDK 34 and Gradle installed.
2. **Node.js 24+** (or use Android Studio's built-in Gradle build system).

---

### Step-by-Step Instructions to Build the Native Android APK

1. **Clone your GitHub Repository**:
   ```bash
   git clone https://github.com/ushasahu685-ai/Equalizer-For-Android-TV.git
   cd Equalizer-For-Android-TV
   ```

2. **Install Dependencies & Build Web Assets**:
   ```bash
   npm install
   npm run build
   ```

3. **Open Android Project in Android Studio**:
   - Open Android Studio.
   - Select **Open an Existing Project** and navigate to the `/android` folder of this repository.
   - Wait for Gradle sync to complete.

4. **Generate Signed Release APK**:
   - In Android Studio, go to **Build** > **Build Bundle(s) / APK(s)** > **Build APK(s)**.
   - Alternatively, use the Gradle terminal command:
     ```bash
     cd android
     ./gradlew assembleRelease
     ```
   - The compiled release APK will be generated at:
     `android/app/build/outputs/apk/release/app-release.apk`

---

### Android TV Leanback & Audio Permissions
The project is pre-configured with:
- **Android TV Leanback Launcher Support** (`android.software.leanback`) so the app appears directly on the Android TV home screen.
- **Audio DSP & Microphone Permissions** (`MODIFY_AUDIO_SETTINGS`, `RECORD_AUDIO`, `BLUETOOTH_CONNECT`) for zero-lag audio processing across AV receivers, HDMI eARC soundbars, and Bluetooth LDAC headphones.
