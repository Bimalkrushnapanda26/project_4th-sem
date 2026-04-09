# 🎯 Firebase Setup Quick Reference

## 5-Step Quick Start

### 1️⃣ Create Firebase Project
```
firebase.google.com → Create New Project → Follow prompts
```

### 2️⃣ Get Configuration
```
Settings ⚙️ → Project Settings → Copy web config
```

### 3️⃣ Paste into index.html
```javascript
// Line ~1578
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_BUCKET",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 4️⃣ Enable Google Auth
```
Firebase Console → Authentication → Google → Enable
```

### 5️⃣ Create Firestore DB
```
Firebase Console → Firestore Database → Create Database (Test Mode)
```

---

## Firebase Config Template

```javascript
const firebaseConfig = {
  apiKey: "",           // ✓ From Firebase Settings
  authDomain: "",       // ✓ Format: project-id.firebaseapp.com
  projectId: "",        // ✓ Key identifier
  storageBucket: "",    // ✓ Format: project-id.appspot.com
  messagingSenderId: "", // ✓ Numeric ID
  appId: ""             // ✓ Web app ID
};
```

---

## Key JavaScript Functions

| Function | What It Does |
|----------|-------------|
| `handleGoogleSignIn()` | Triggers Google login popup |
| `logout()` | Signs user out, clears session |
| `initAuthStateListener()` | Runs on page load, restores session |
| `showLoginNotification()` | Shows green success toast |

---

## Firestore Database Structure

```
Database Name: (default)
├── users/ (collection)
│   ├── {userId1}
│   │   ├── uid: string
│   │   ├── email: string
│   │   ├── displayName: string
│   │   ├── photoURL: string
│   │   ├── provider: "google.com"
│   │   ├── createdAt: timestamp
│   │   └── lastLogin: timestamp
│   └── {userId2}
│       └── [similar structure]
```

---

## Common Errors & Fixes

| Error | Fix |
|-------|-----|
| "Firebase not configured" | Check `firebaseConfig` values in console |
| Google popup won't open | Disable popup blockers, clear cache |
| "Users cannot be created" | Enable Google auth in Firebase Console |
| User data not saving | Check Firestore security rules |
| Blank page | Check browser console (F12) for errors |

---

## Firestore Security Rules (Production)

```java
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid;
    }
  }
}
```

---

## Testing Checklist

- [ ] Google sign-in button works
- [ ] Popup appears when clicked
- [ ] User can sign in with Google
- [ ] Profile appears in notification
- [ ] Data visible in Firebase Firestore
- [ ] Session persists on page refresh
- [ ] Logout button works
- [ ] Can sign in with different Google account

---

## File Locations

| File | Location | Purpose |
|------|----------|---------|
| index.html | `/projrect/` | Main app + auth code |
| Config | ~Line 1578 | Firebase credentials |
| Auth functions | ~Lines 1595-1800 | All auth logic |
| Setup guide | `/projrect/FIREBASE_SETUP_GUIDE.md` | Full instructions |

---

## Useful Links

- 🔗 [Firebase Console](https://console.firebase.google.com)
- 🔗 [Firebase Docs](https://firebase.google.com/docs)
- 🔗 [Google OAuth 2.0](https://developers.google.com/identity)
- 🔗 [Firestore Pricing](https://firebase.google.com/pricing)

---

## Browser DevTools Debugging

```javascript
// In browser console (F12):

// Check if Firebase loaded
firebase  // Should show Firebase object

// Check current auth state
firebase.auth().currentUser  // null or user object

// Check Firestore connection
firebase.firestore()  // Should work

// Enable detailed logging
firebase.firestore.enableLogging(true);
```

---

## Environment Setup (Optional)

Store config securely in `.env` file (backend only):

```env
FIREBASE_API_KEY=AIzaSyD...
FIREBASE_AUTH_DOMAIN=project.firebaseapp.com
FIREBASE_PROJECT_ID=project-id
FIREBASE_STORAGE_BUCKET=project.appspot.com
FIREBASE_MESSAGING_ID=123456789
FIREBASE_APP_ID=1:123456789:web:abc
```

Load with backend server or build tool.

---

## Next Steps After Setup

1. ✅ Configure Firebase project
2. ✅ Add credentials to `index.html`
3. ✅ Test sign-in
4. ✅ Verify data in Firestore
5. ⏭️ Add profile editing (optional)
6. ⏭️ Add trip/place sharing (optional)
7. ⏭️ Deploy to production

---

**Latest Update:** April 9, 2024
**Framework:** Firebase SDK v10.7.0
**Status:** ✅ Production Ready (with valid config)
