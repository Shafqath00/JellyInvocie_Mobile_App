# JellyInvoice - Mobile App

Welcome to the **JellyInvoice** Mobile Application! This is a cross-platform mobile app built with **React Native** and **Expo**, designed to help users manage and generate invoices on the go.

## 🚀 Tech Stack

- **Framework**: [React Native](https://reactnative.dev/) & [Expo](https://expo.dev/) (Expo Router for navigation)
- **Styling**: [NativeWind](https://www.nativewind.dev/) (Tailwind CSS for React Native)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/)
- **Backend/BaaS**: [Firebase](https://firebase.google.com/)
- **Network Requests**: [Axios](https://axios-http.com/)
- **PDF Viewing**: `react-native-pdf`

## 📦 Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or newer recommended)
- npm, yarn, or pnpm
- [Expo CLI](https://docs.expo.dev/more/expo-cli/) (`npm install -g eas-cli`)
- Android Studio (for Android emulator) or Xcode (for iOS simulator - Mac only)
- Expo Go app on your physical device (optional, for quick testing)

## 🛠️ Installation & Setup

1. **Clone the repository and navigate to the project directory** (if you haven't already):
   ```bash
   git clone <repository-url>
   cd jellyInvoice/Jellyinvocie
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Environment Variables**:
   Create a `.env` file in the root of the mobile app directory and configure your environment variables (e.g., Firebase configuration keys, API URLs). *Make sure not to commit sensitive keys to version control!*

4. **Start the Development Server**:
   ```bash
   npm start
   # or
   npx expo start
   ```

## 📱 Running the App

After starting the Expo development server, you will see a QR code in your terminal.

- **Physical Device**: Open the **Expo Go** app on your iOS or Android device and scan the QR code.
- **iOS Simulator**: Press `i` in the terminal to open the app in the iOS simulator.
- **Android Emulator**: Press `a` in the terminal to open the app in the Android emulator.
- **Web**: Press `w` in the terminal to open the web version.

## 📁 Project Structure

```text
Jellyinvocie/
├── app/               # Expo Router file-based routing
├── assets/            # Images, fonts, and other static assets
├── components/        # Reusable UI components
├── constants/         # App-wide constants (colors, themes, etc.)
├── hooks/             # Custom React hooks
├── scripts/           # Utility scripts
├── service/           # API calls and external services
├── typescript/        # TypeScript type definitions
├── global.css         # Global styling and Tailwind directives
├── package.json       # Project metadata and dependencies
├── tailwind.config.js # Tailwind CSS configuration
└── app.json           # Expo application configuration
```

## 🔐 Security Note

Please ensure that sensitive files, such as Firebase config JSON files or `.env` files containing API keys, are listed in your `.gitignore` and **never** pushed to a public repository.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request
