# PlateScanApp 🚗

A React Native mobile application for license plate detection using YOLOv12 + Tesseract OCR.

## Features

- 📸 **Camera Capture** - Take photos directly from the app
- 🖼️ **Gallery Selection** - Pick images from your device gallery  
- 🔍 **AI Detection** - YOLOv12 model detects license plates
- 📝 **OCR Recognition** - Tesseract extracts plate text
- ⚡ **Real-time Results** - See detection confidence and processing time

## Prerequisites

- Node.js 20+
- React Native CLI
- Android Studio (for Android)
- Xcode (for iOS, macOS only)
- Backend server running (see backend folder)

## Installation

1. **Install dependencies:**
   ```bash
   cd PlateScanApp
   npm install
   ```

2. **For Android, install pods:**
   ```bash
   cd android
   # For Windows, you may skip this
   ```

3. **For iOS (macOS only):**
   ```bash
   cd ios
   pod install
   ```

## Running the App

### Start the Backend Server

First, make sure the backend server is running:

```bash
cd ../backend
python main.py
```

The server will start at `http://localhost:8000`

### Configure API URL

Update the API base URL in `src/services/api.ts`:

```typescript
// For Android Emulator
const API_BASE_URL = 'http://10.0.2.2:8000';

// For iOS Simulator
const API_BASE_URL = 'http://localhost:8000';

// For physical devices (use your computer's IP)
const API_BASE_URL = 'http://192.168.x.x:8000';
```

### Start Metro Bundler

```bash
npm start
```

### Run on Android

```bash
npm run android
```

### Run on iOS (macOS only)

```bash
npm run ios
```

## Project Structure

```
PlateScanApp/
├── App.tsx                 # Main application component
├── src/
│   ├── components/
│   │   ├── Header.tsx      # App header with connection status
│   │   ├── ImageCapture.tsx # Camera/gallery image picker
│   │   └── PlateResult.tsx  # Detection result display
│   ├── services/
│   │   └── api.ts          # Backend API service
│   └── types/
│       └── index.ts        # TypeScript type definitions
├── android/                # Android native code
└── ios/                    # iOS native code
```

## API Endpoints

The app communicates with the backend at these endpoints:

- `GET /` - Health check
- `POST /detect` - Detect plates in image (base64)
- `POST /detect-batch` - Batch detection

## Troubleshooting

### "Server Offline" Message

1. Ensure the backend server is running on port 8000
2. Check that the API_BASE_URL is correctly configured
3. For physical devices, use your computer's local IP address
4. Ensure both devices are on the same network

### Camera Not Working

1. Grant camera permissions when prompted
2. For Android 13+, ensure READ_MEDIA_IMAGES permission is granted

### Network Request Failed

1. Android requires `android:usesCleartextTraffic="true"` (already configured)
2. For iOS, add your server to App Transport Security exceptions

## Tech Stack

- **React Native 0.82.1** - Mobile framework
- **TypeScript** - Type safety
- **react-native-image-picker** - Camera/gallery access

## License

MIT

