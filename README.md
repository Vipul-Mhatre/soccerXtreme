# PlayerNation Match Report App 👋

This is a React Native mobile application built with Expo (v56) to display detailed statistics, timelines, standout player cards, and automatically generated coaching match reports for the **FIFA World Cup 2018** matches.

---

## Key Features

1.  **Match Selection Dashboard**: Scroll and search through all 64 matches of the 2018 World Cup. Features responsive searching and dynamic tournament stage badges.
2.  **Match Stats & Timeline**:
    *   Side-by-side team statistics comparison with visual progress bars.
    *   An interactive chronological match events timeline (goals, own goals, yellow cards, red cards).
    *   Top-performing player highlight cards calculated via a custom performance rating algorithm.
3.  **Resilient LLM Integration & Cascading Fallback**:
    *   Configure up to **4 Gemini API Keys** in-app.
    *   When generating reports, the app executes a sequential check from Key 1 to Key 4 if rate-limiting or errors occur.
    *   **On-Device Heuristic SLM Fallback**: If all keys fail (or are absent), the app automatically triggers a local JavaScript-based heuristic engine to generate the tactical coaching report instantly.
4.  **Instant Load Time**: Raw match JSONs (~500KB each) are preprocessed into a single 230KB optimized static database, yielding a 99% data weight reduction and immediate load time.

---

## Architecture & Preprocessing

For details on the pipeline engineering, prompt design, and system trade-offs, please read the [technical_writeup.md](technical_writeup.md) in the project root.

---

## Getting Started

### Prerequisites

*   Make sure you have Node.js installed (LTS version recommended).
*   Install Expo tools if you plan to build locally.

Install the Compatible Expo Go Client APK

Go to expo.dev/go on your mobile browser or computer.
Scroll down and download the specific Expo Go APK corresponding to SDK 56.
Sideload and install this APK on your device, then scan the terminal QR code to run the app.

### Installation

1.  Clone this repository.
2.  Install dependencies:

    ```bash
    npm install
    ```

### Running the App

*   **To run locally (Developer Server):**

    ```bash
    npm run start
    ```

*   **To run on Web:**

    Press `w` in the terminal after running `npm run start`, or run:

    ```bash
    npm run web
    ```

*   **To run on Android Emulator / Connected Device:**

    Press `a` in the terminal after running `npm run start`, or run:

    ```bash
    npm run android
    ```

---

## Configuring the Gemini API Keys

1.  Launch the app (on emulator, device, or web browser).
2.  On the main dashboard (Home Screen), tap the **Settings icon** (gear) in the top-right header.
3.  Enter up to 4 Gemini API Keys in the fields provided.
    *   *Key 1* will be used as the primary key.
    *   *Keys 2–4* will serve as cascading fallback keys.
    *   If no keys are entered, the app defaults to the offline **Local SLM Fallback** report generator.
4.  Tap **Save Keys**. You will see a success confirmation.
5.  Open any match, navigate to the **AI Coach Report** tab, and tap **Generate Report**.

---

## Shipping / Building the APK

To bundle and ship this app as an installable APK for Android devices:

### Method 1: Using EAS Build (Recommended for Expo 56)

1.  Install the EAS CLI globally:

    ```bash
    npm install -g eas-cli
    ```

2.  Log in to your Expo account:

    ```bash
    eas login
    ```

3.  Configure the build profile:

    ```bash
    eas build:configure
    ```

4.  Configure `eas.json` to generate an APK (by default, EAS builds `.aab` for Google Play). Ensure your `eas.json` contains a profile configured for APK production, for example:

    ```json
    {
      "build": {
        "preview": {
          "android": {
            "buildType": "apk"
          }
        }
      }
    }
    ```

5.  Run the build command:

    ```bash
    eas build -p android --profile preview
    ```

    EAS will build the project in the cloud and provide a URL to download the installable `.apk` file directly to your test device.

### Method 2: Local Android Build (Prebuild)

To compile the Android bundle locally using your Android Studio SDK:

1.  Generate the native Android folder:

    ```bash
    npx expo prebuild
    ```

2.  Run the local Gradle build to compile the APK:

    ```bash
    cd android
    ./gradlew assembleRelease
    ```

    The compiled installable APK will be generated at `android/app/build/outputs/apk/release/app-release.apk`.
