# Android Deployment

## Local development API

The Android development build uses the computer's LAN address:

```text
http://10.235.102.48:5000
```

It is configured through `EXPO_PUBLIC_API_URL` in `.env`.
The phone and computer must be on the same Wi-Fi/network.

After the backend is deployed, replace the value with the public HTTPS URL:

```text
EXPO_PUBLIC_API_URL=https://your-render-service.onrender.com
```

Update the value in `.env` and the `preview` EAS profile environment.

## EAS Build

Install dependencies:

```powershell
npm install
npx eas-cli login
npx eas-cli build:configure
```

Build an installable APK:

```powershell
npx eas-cli build --platform android --profile preview
```

Download the APK from the EAS build page and install it on an Android phone.

## Install the APK

1. Copy the APK to the phone.
2. Open the APK from Files or Downloads.
3. Allow installation from this source when Android prompts.
4. Install and open the app.
5. Confirm that customer and order requests reach the deployed Render backend.

## App appearance

Use the sun/moon button in the main navigation header to switch between light
and dark mode. The app saves the selected theme on the device and restores it
when the app is opened again.

## Security

- Database credentials and private backend secrets are not included in the app.
- The public API URL is the only frontend backend configuration.
- Android cleartext traffic is disabled.
- The app requests only the Internet permission.
