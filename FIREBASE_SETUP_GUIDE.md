# 🚀 Firebase Google OAuth 2.0 Setup Guide

## Complete Authentication Implementation

This guide will help you set up **Google OAuth 2.0 authentication** using Firebase for your TravelGuide application.

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Step-by-Step Setup](#step-by-step-setup)
3. [Project Structure](#project-structure)
4. [Configuration](#configuration)
5. [Features & Architecture](#features--architecture)
6. [Troubleshooting](#troubleshooting)
7. [Security Notes](#security-notes)

---

## 📦 Prerequisites

Before you start, you'll need:

- **Google Account** (for Firebase console access)
- **Modern Web Browser** (Chrome, Firefox, Safari, Edge)
- **Text Editor** (VS Code recommended)
- **Internet Connection**
- Basic understanding of HTML/JavaScript (optional)

---

## 🔧 Step-by-Step Setup

### Step 1: Create a Firebase Project

1. Go to **[Firebase Console](https://console.firebase.google.com/)** and log in with your Google account
2. Click **"Create a new project"** or **"Add project"**
3. Enter a project name (e.g., "TravelGuide-Auth")
4. Select your country/region
5. Enable/disable Google Analytics (optional)
6. Click **"Create project"** and wait for initialization

### Step 2: Enable Google Authentication

1. In Firebase Console, go to **Build** → **Authentication**
2. Click **"Get Started"**
3. Select **Google** from the provider options
4. Toggle **"Enable"** to turn it ON
5. Enter a **Support Email** (the email shown to users during authentication)
6. Click **"Save"**

### Step 3: Enable Firestore Database

1. Go to **Build** → **Firestore Database**
2. Click **"Create Database"**
3. Start in **"Test Mode"** (for development; switch to Production Rules before deploying)
4. Choose your database location (closest to your users)
5. Click **"Create"** and wait for initialization

### Step 4: Get Your Firebase Configuration

1. In Firebase Console, click the **Settings icon** ⚙️ → **Project Settings**
2. Scroll down to **"Your apps"** section
3. Click the **Web icon** `</>`  (if not seen, click "Add app")
4. Register your app with a name (e.g., "TravelGuide Web")
5. Copy the Firebase configuration object shown

### Step 5: Update Your Code Configuration

Open your `index.html` file and find this section (around line 1578):

```javascript
const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

**Replace with your actual config:**
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyDxxxxxxxxxxxxxxxxxxxxxxxxxx",
  authDomain: "travel-guide-abc123.firebaseapp.com",
  projectId: "travel-guide-abc123",
  storageBucket: "travel-guide-abc123.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890"
};
```

> **⚠️ IMPORTANT:** Never commit real Firebase keys to public repositories. Use environment variables in production.

### Step 6: Configure Firestore Security Rules

1. Go to **Firestore Database** → **Rules** tab
2. Replace the default rules with:

```java
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection - each user can only read/write their own data
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid;
      allow create: if request.auth.uid != null;
    }
    
    // Public collections - everyone can read, only auth users can write
    match /places/{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

3. Click **"Publish"** to apply the rules

### Step 7: Test Your Setup

1. Open your `index.html` file in a web browser
2. Click the **"Sign in with Google"** button
3. You should see the Google login popup
4. Sign in with your Google account
5. You should see a **green success notification** with your profile
6. Check **Firestore** → **Collections** → **users** to see your saved data

---

## 📁 Project Structure

```
projrect/
├── index.html                          # Main file (UPDATED)
├── tourist-place-finder.html           # Secondary page
├── photos/
│   └── amer fort.avif                  # Image assets
├── FIREBASE_SETUP_GUIDE.md            # This file
├── .firebase/                          # Firebase local config (auto-generated)
│   └── hosting-cache.json
└── firebase-config.json               # Optional: Store config separately (use with backend)
```

---

## ⚙️ Configuration Details

### Firebase Security Levels

**Development (Test Mode):**
```java
// Allow all reads and writes (ONLY for development!)
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

**Production (Recommended):**
```java
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Only authenticated users can read/write their own data
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid;
    }
  }
}
```

### User Data Structure in Firestore

```json
{
  "uid": "firebase_unique_id",
  "email": "user@gmail.com",
  "displayName": "John Doe",
  "photoURL": "https://lh3.googleusercontent.com/...",
  "provider": "google.com",
  "createdAt": "2024-04-09T10:30:00.000Z",
  "lastLogin": "2024-04-09T14:45:00.000Z",
  "isNewUser": true
}
```

---

## 🎯 Features & Architecture

### How Google OAuth 2.0 Works

```
┌─────────────────────────────────────────────────────────┐
│                   USER'S BROWSER                        │
│                                                         │
│  1. Clicks "Sign in with Google" button                 │
└─────────────────┬───────────────────────────────────────┘
                  │
                  ↓
┌─────────────────────────────────────────────────────────┐
│            GOOGLE OAUTH POPUP WINDOW                     │
│                                                         │
│  2. User logs in with Google credentials               │
│  3. Google returns authorization code to app            │
└─────────────────┬───────────────────────────────────────┘
                  │
                  ↓
┌─────────────────────────────────────────────────────────┐
│           FIREBASE AUTHENTICATION                       │
│                                                         │
│  4. Firebase receives authorization from Google        │
│  5. Creates/Updates user in Firebase Auth              │
│  6. Returns session token to browser                    │
└─────────────────┬───────────────────────────────────────┘
                  │
                  ↓
┌─────────────────────────────────────────────────────────┐
│      FIRESTORE DATABASE (Cloud Storage)                 │
│                                                         │
│  7. Save user profile data to Firestore                │
│     - Email, Name, Photo, Provider, Timestamps         │
│  8. Retrieve user data on future logins                │
└─────────────────────────────────────────────────────────┘
```

### Key Functions

| Function | Purpose |
|----------|---------|
| `handleGoogleSignIn()` | Initiates Google sign-in popup |
| `saveUserToFirestore()` | Stores user data in Cloud database |
| `getUserFromFirestore()` | Retrieves stored user data |
| `initAuthStateListener()` | Monitors login/logout state changes |
| `setUserSession()` | Updates UI with logged-in user |
| `logout()` | Signs out user and clears session |

### Session Management

```javascript
// Session stored in:
localStorage.setItem('currentUserSession', JSON.stringify(user));

// Session structure:
{
  uid: "firebase_unique_id",
  email: "user@gmail.com",
  name: "John Doe",
  photoURL: "https://...",
  provider: "google",
  isNewUser: false
}

// Session persists across:
✓ Page refreshes
✓ Browser restarts
✓ Tab closures (within same browser session)
```

---

## 🐛 Troubleshooting

### Issue: "Firebase not configured" Error

**Solution:**
- Verify Firebase credentials in `firebaseConfig` are correct
- Check if `apiKey` and `authDomain` match your Firebase project
- Ensure Firebase scripts are loaded (check browser console for 404 errors)

### Issue: Google Sign-In Popup Not Appearing

**Solution:**
- Check browser console for errors (F12 → Console tab)
- Verify JavaScript isn't blocked by browser extensions (AdBlock, uBlock)
- Clear browser cache and cookies
- Try a different browser

### Issue: "Users Cannot Be Created" Error

**Solution:**
- Go to Firebase Console → Authentication → Sign-in methods
- Ensure **Google** is toggled **ON**
- Check Firestore security rules allow user creation
- Verify user is authenticated before writing to Firestore

### Issue: User Data Not Saving to Database

**Solution:**
- Open Firebase Console → Firestore Database
- Check if collection `users` exists (may need to create manually)
- Review Firestore security rules (may be blocking writes)
- Check browser console for Firebase errors

### Issue: "CORS Error" or "Network Error"

**Solution:**
- Firebase should handle CORS automatically
- Check your internet connection
- Try accessing Firebase Console directly to verify project is accessible
- If using custom domain, add it to Firebase Console → Settings → Authorized Domains

---

## 🔒 Security Notes

### DO ✅

- ✅ Store Firebase config in a `.env` file (backend only)
- ✅ Use Firestore security rules in production
- ✅ Enable 2FA on your Firebase project
- ✅ Restrict API keys to specific domains
- ✅ Regularly audit access logs

### DON'T ❌

- ❌ Share Firebase API keys publicly
- ❌ Use Test Mode rules in production
- ❌ Store passwords in localStorage
- ❌ Commit sensitive keys to Git repositories
- ❌ Allow anonymous access to user data

### To Restrict API Keys:

1. Firebase Console → Settings → Project Settings
2. Click on your API Key
3. Under "API restrictions", select "Restrict to specific APIs"
4. Select only "Cloud Firestore API" and "Firebase Authentication API"
5. Save

---

## 📊 Monitoring & Debugging

### Check User Authentication Logs:

```javascript
// Log all auth state changes
firebase.auth().onAuthStateChanged((user) => {
  if (user) {
    console.log("✅ User logged in:", user.email);
  } else {
    console.log("❌ User logged out");
  }
});
```

### View Stored Users:

1. Firebase Console → Firestore Database
2. Click "users" collection
3. You should see documents with user UID as document ID

### Enable Debug Logging:

```javascript
// Add this after Firebase initialization
firebase.auth().setPersistence(firebase.auth.Auth.Persistence.LOCAL);
```

---

## 🚀 Deployment Checklist

Before deploying to production:

- [ ] Replace all demo/test emails with real Google OAuth provider
- [ ] Update Firestore security rules from "Test Mode" to production rules
- [ ] Add your domain to Firebase Console → Authorized Domains
- [ ] Set up HTTPS (required for OAuth)
- [ ] Test across different browsers and devices
- [ ] Implement error logging/monitoring (e.g., Sentry, LogRocket)
- [ ] Set up backup/restoration procedures for Firestore
- [ ] Configure Firebase backups in console
- [ ] Review and optimize Firestore indexes
- [ ] Set usage alerts/quotas to prevent unexpected charges

---

## 📚 Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Google OAuth 2.0 Guide](https://developers.google.com/identity/protocols/oauth2)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/start)
- [Firebase Authentication Limits](https://firebase.google.com/docs/auth/quotas-limits)
- [JavaScript SDK Reference](https://firebase.google.com/docs/reference/js)

---

## ✨ Features Included

✅ **Google OAuth 2.0 Authentication**
- Real Google sign-in using Firebase Auth
- Works with existing Google accounts
- No manual password management

✅ **User Data Storage**
- Automatic profile data storage in Firestore
- User info: name, email, photo, provider
- Timestamps for account creation and last login

✅ **Session Management**
- Persistent login across page refreshes
- localStorage session backup
- Automatic session restoration

✅ **Database Integration**
- Cloud Firestore for scalable data storage
- Real-time data synchronization (optional)
- Built-in backup and recovery

✅ **Security**
- OAuth 2.0 protocol
- Firestore security rules
- No password storage
- Encryption in transit and at rest

✅ **User Experience**
- One-click sign-in
- Green success notifications
- Automatic redirect for new vs returning users
- Profile picture display

---

## 📞 Support

If you encounter issues:

1. Check the **Troubleshooting** section above
2. Review Firebase Console logs
3. Check browser console (F12 → Console tab)
4. Verify Firebase configuration is correct
5. Search Firebase documentation for specific errors

---

**Happy authenticating! 🎉**

Last Updated: April 9, 2026
