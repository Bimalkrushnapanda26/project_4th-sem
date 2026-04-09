# 🔬 Firebase OAuth 2.0 - Technical Reference

## For Developers: Implementation Details

This document explains the technical implementation of the OAuth 2.0 authentication system.

---

## 📦 Dependencies

### Firebase SDKs Included
```html
<!-- Added to index.html <head> -->
<script src="https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js"></script>
```

### Versions
- Firebase SDK: v10.7.0
- Google OAuth: 2.0 (via Firebase)
- Browser Support: Modern browsers (ES6+ required)

---

## 🏗️ Architecture Overview

### Three-Layer System

```
┌─────────────────────────────────┐
│   PRESENTATION LAYER            │
│   HTML Modals & UI Components   │
├─────────────────────────────────┤
│   SERVICE LAYER                 │
│   Firebase Auth Functions       │
├─────────────────────────────────┤
│   DATA LAYER                    │
│   Firestore Database            │
└─────────────────────────────────┘
```

### Component Interaction

```
User Interface
    ↓
Firebase Authentication
    ↓ (OAuth Token)
    ↓
Google Auth Server
    ↓ (Authorization Code)
    ↓
Firebase Backend
    ↓ (User Data)
    ↓
Firestore Database Storage
    ↓
localStorage (Session Cache)
    ↓
User Session Active
```

---

## 🔐 Firebase Configuration

### Configuration Object Structure

```javascript
// Location: index.html ~Line 1578
const firebaseConfig = {
  apiKey: "AIzaSyDxxxxxxxxxxxxxxxxxxxxx",        // Web API Key
  authDomain: "project-id.firebaseapp.com",      // Auth Domain
  projectId: "project-id",                       // Project Identifier
  storageBucket: "project-id.appspot.com",       // Storage Bucket
  messagingSenderId: "123456789012",             // FCM Sender ID
  appId: "1:123456789012:web:abcdef123456"      // Web App ID
};
```

### Firebase Initialization

```javascript
// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

console.log("✅ Firebase initialized");
console.log("Auth:", auth);
console.log("Firestore:", db);
```

---

## 🔑 Authentication Functions

### 1. Initialize Auth State Listener

```javascript
function initAuthStateListener() {
  // Runs automatically on page load
  auth.onAuthStateChanged((user) => {
    if (user) {
      // User is logged in
      console.log("✅ User logged in:", user.email);
      
      // Restore user data from Firestore
      getUserFromFirestore(user.uid).then((userData) => {
        setUserSession(userData);
      });
    } else {
      // User is logged out
      console.log("❌ User logged out");
      clearUserSession();
    }
  });
}

// Called on page load (at script end)
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAuthStateListener);
} else {
  initAuthStateListener();
}
```

**Purpose:** Auto-login users on page refresh if valid session exists

**Key Features:**
- Real-time state monitoring
- Automatic session restoration
- Loads user data from Firestore
- Handles logout state

---

### 2. Handle Google Sign-In

```javascript
async function handleGoogleSignIn() {
  try {
    // Create Google OAuth provider
    const provider = new firebase.auth.GoogleAuthProvider();
    
    // Trigger popup authentication
    const result = await auth.signInWithPopup(provider);
    
    // Extract user info and metadata
    const user = result.user;
    const isNewUser = result.additionalUserInfo?.isNewUser;
    
    // Save to Firestore database
    await saveUserToFirestore(user);
    
    // Show success notification
    showLoginNotification(user, isNewUser);
    
    // Close sign-in modal
    closeSignInModal();
    
  } catch (error) {
    // Handle authentication errors
    if (error.code === 'auth/popup-closed-by-user') {
      console.log("User closed the popup");
    } else if (error.code === 'auth/popup-blocked') {
      alert("Popup was blocked. Please allow popups for this site.");
    } else {
      console.error("Sign-in error:", error.message);
      alert("Sign-in failed: " + error.message);
    }
  }
}

// Bound to: "Sign in with Google" button click
// Called from: HTML onclick handler
```

**OAuth Flow:**
1. Create Google OAuth 2.0 provider
2. Request user authentication via popup
3. Google returns authorization token
4. Firebase validates token
5. User data extracted
6. Metadata indicates if new user

**Error Handling:**
- Popup closed by user → Ignored
- Popup blocked → Alert user
- Other errors → Log and show message

---

### 3. Save User to Firestore

```javascript
async function saveUserToFirestore(user) {
  if (!db) {
    console.error("Firestore not configured");
    return;
  }
  
  try {
    // Create reference to user document
    const userRef = db.collection('users').doc(user.uid);
    
    // Prepare user data
    const userData = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      provider: user.providerData[0]?.providerId || 'google.com',
      createdAt: new Date(),
      lastLogin: new Date(),
      isNewUser: false
    };
    
    // Check if user already exists
    const existingUser = await userRef.get();
    
    if (existingUser.exists) {
      // Update existing user (update lastLogin)
      await userRef.update({
        lastLogin: new Date()
      });
      console.log("✅ User updated in Firestore");
    } else {
      // Create new user document
      userData.isNewUser = true;
      userData.createdAt = new Date();
      await userRef.set(userData);
      console.log("✅ New user created in Firestore");
    }
    
  } catch (error) {
    console.error("Firestore save error:", error);
  }
}

// Called by: handleGoogleSignIn()
// Saves to: /users/{uid} collection in Firestore
```

**Data Structure Created:**
```
Collection: users
│
├── Document: {user.uid}
│   ├── uid: string
│   ├── email: string
│   ├── displayName: string
│   ├── photoURL: string
│   ├── provider: "google.com"
│   ├── createdAt: timestamp
│   ├── lastLogin: timestamp
│   └── isNewUser: boolean
```

---

### 4. Retrieve User from Firestore

```javascript
async function getUserFromFirestore(uid) {
  if (!db) return null;
  
  try {
    // Reference user document
    const userRef = db.collection('users').doc(uid);
    
    // Fetch document
    const doc = await userRef.get();
    
    if (doc.exists) {
      console.log("✅ User retrieved from Firestore:", doc.data());
      return doc.data();
    } else {
      console.log("❌ User not found in Firestore");
      return null;
    }
    
  } catch (error) {
    console.error("Firestore retrieval error:", error);
    return null;
  }
}

// Called by: initAuthStateListener()
// Returns: User data object or null
```

---

### 5. Handle Google Sign-Up

```javascript
async function handleGoogleSignUp() {
  // Note: Firebase auto-creates users on first Google OAuth sign-in
  // So sign-up is identical to sign-in
  
  try {
    await handleGoogleSignIn();
    console.log("✅ New account created");
  } catch (error) {
    console.error("Sign-up error:", error);
  }
}

// Bound to: "Sign up with Google" button
// Note: Uses same flow as sign-in (Firebase handles new account creation)
```

---

### 6. Handle Logout

```javascript
async function logout() {
  try {
    // Sign out from Firebase
    await auth.signOut();
    
    // Clear session
    clearUserSession();
    
    // Log result
    console.log("✅ User logged out");
    
    // Show notification
    showLogoutNotification();
    
  } catch (error) {
    console.error("Logout error:", error);
  }
}

// Called by: Logout button in user menu
// Actions:
// 1. Firebase.auth().signOut()
// 2. Clear localStorage
// 3. Clear sessionStorage
// 4. Update UI
```

---

## 💾 Session Management

### Set User Session

```javascript
function setUserSession(user) {
  // Store in localStorage for persistence
  localStorage.setItem('currentUserSession', JSON.stringify(user));
  
  // Update DOM
  const userNameNav = document.getElementById('userNameNav');
  const userMenuNav = document.getElementById('userMenuNav');
  const userProfileImg = document.getElementById('userProfileImg');
  
  if (user) {
    // Show user info
    if (userNameNav) userNameNav.textContent = user.displayName || user.email;
    if (userMenuNav) userMenuNav.style.display = 'flex';
    if (userProfileImg && user.photoURL) userProfileImg.src = user.photoURL;
    
    console.log("✅ Session set:", user.email);
  }
}

// Updates: localStorage + DOM elements
// Called by: initAuthStateListener(), handleGoogleSignIn()
```

### Get Stored User

```javascript
function getStoredUser() {
  const sessionData = localStorage.getItem('currentUserSession');
  
  if (sessionData) {
    try {
      return JSON.parse(sessionData);
    } catch (error) {
      console.error("Error parsing session data:", error);
      return null;
    }
  }
  
  return null;
}

// Returns: User object from localStorage or null
// Called by: Modal handlers, state checks
```

### Clear User Session

```javascript
function clearUserSession() {
  // Remove from localStorage
  localStorage.removeItem('currentUserSession');
  
  // Update DOM to logged-out state
  const userMenuNav = document.getElementById('userMenuNav');
  const userNameNav = document.getElementById('userNameNav');
  const userProfileImg = document.getElementById('userProfileImg');
  
  if (userMenuNav) userMenuNav.style.display = 'none';
  if (userNameNav) userNameNav.textContent = 'User';
  if (userProfileImg) userProfileImg.src = '';
  
  console.log("✅ Session cleared");
}

// Clears: localStorage + DOM state
// Called by: logout(), initAuthStateListener() (when no auth)
```

---

## 🎨 UI Integration

### Modal System

```html
<!-- Sign-In Modal -->
<div id="signInModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center hidden z-50">
  <div class="bg-white rounded-lg p-8 w-96">
    <!-- Google Sign-In Button -->
    <button onclick="handleGoogleSignIn()" class="w-full bg-white border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 flex items-center justify-center gap-2">
      <svg class="w-5 h-5" viewBox="0 0 24 24">
        <!-- Google logo SVG -->
      </svg>
      Sign in with Google
    </button>
  </div>
</div>
```

### User Profile Display

```html
<!-- Navbar User Section -->
<div id="userMenuNav" class="flex items-center gap-4 hidden">
  <!-- Profile Picture -->
  <img id="userProfileImg" src="" alt="User" class="w-10 h-10 rounded-full cursor-pointer" onclick="toggleUserMenu()">
  
  <!-- User Name -->
  <span id="userNameNav" class="text-gray-700">User</span>
  
  <!-- Dropdown Menu -->
  <div id="userDropdown" class="hidden absolute top-16 right-0 bg-white border rounded-lg shadow-lg">
    <a href="/profile" class="block px-4 py-2 hover:bg-gray-100">Profile</a>
    <button onclick="logout()" class="w-full text-left px-4 py-2 hover:bg-gray-100 text-red-600">Logout</button>
  </div>
</div>
```

---

## 📢 Notifications

### Login Notification

```javascript
function showLoginNotification(user, isNewUser) {
  // Create toast element
  const toast = document.createElement('div');
  toast.className = 'fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-4';
  
  // Add user info
  if (user.photoURL) {
    const img = document.createElement('img');
    img.src = user.photoURL;
    img.className = 'w-10 h-10 rounded-full';
    toast.appendChild(img);
  }
  
  // Add message
  const message = document.createElement('div');
  message.textContent = isNewUser ? `Welcome, ${user.displayName}!` : `Welcome back, ${user.displayName}!`;
  toast.appendChild(message);
  
  // Display
  document.body.appendChild(toast);
  
  // Auto-remove after 4 seconds
  setTimeout(() => toast.remove(), 4000);
}
```

### Logout Notification

```javascript
function showLogoutNotification() {
  const toast = document.createElement('div');
  toast.className = 'fixed bottom-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg';
  toast.textContent = 'You have been logged out.';
  
  document.body.appendChild(toast);
  
  setTimeout(() => toast.remove(), 3000);
}
```

---

## 🔒 Firestore Security Rules

### Development Rules (Test Mode)

```java
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

⚠️ **WARNING:** Only for development! Allows anyone to read/write all data.

### Production Rules

```java
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users - each user can only access their own data
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid;
      allow create: if request.auth.uid != null;
    }
    
    // Public places/reviews
    match /places/{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    // User trips
    match /trips/{uid}/trips/{tripId} {
      allow read, write: if request.auth.uid == uid;
    }
  }
}
```

✅ **PRODUCTION READY:** Enforces user data privacy and prevents unauthorized access.

---

## 🚦 Error Handling

### Common Error Codes

| Code | Meaning | Handling |
|------|---------|----------|
| `auth/popup-closed-by-user` | User closed popup | Silently ignore |
| `auth/popup-blocked` | Popup blocked by browser | Ask user to allow popups |
| `auth/network-request-failed` | Network error | Retry or show offline message |
| `permission-denied` | Firestore rules denied write | Check security rules |
| `invalid-firebase-config` | Missing config values | Verify config object |

### Error Handling Pattern

```javascript
try {
  // Attempt operation
  const result = await auth.signInWithPopup(provider);
  
} catch (error) {
  // Handle specific errors
  if (error.code === 'auth/popup-closed-by-user') {
    // Silently handle
    console.log("Popup closed");
  } else if (error.code === 'auth/popup-blocked') {
    // Ask for permission
    alert("Please allow popups");
  } else {
    // Generic error
    console.error("Error:", error.message);
  }
}
```

---

## 📊 Data Flow Diagram

### User Authentication Flow

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │
       ├─→ Click "Sign in"
       │
       ▼
┌──────────────────────┐
│ Google OAuth Popup   │
│  (popup.html)        │
└──────┬───────────────┘
       │
       ├─→ User enters credentials
       │
       ▼
┌──────────────────────┐
│   Google Servers     │
│  (Authenticate)      │
└──────┬───────────────┘
       │
       ├─→ Auth code/token
       │
       ▼
┌──────────────────────┐
│   Firebase SDK       │
│  (signInWithPopup)   │
└──────┬───────────────┘
       │
       ├─→ Validate token
       │
       ▼
┌──────────────────────┐
│  Firebase Backend    │
│  (Create Session)    │
└──────┬───────────────┘
       │
       ├─→ Session token
       │
       ▼
┌──────────────────────┐
│   Browser DOM        │
│  (Update UI)         │
└──────┬───────────────┘
       │
       ├─→ Show profile
       │
       ▼
┌──────────────────────┐
│ Firestore Database   │
│ (Save User Data)     │
└──────────────────────┘
```

---

## 🔧 Debugging Techniques

### Enable Firebase Logging

```javascript
// In browser console (F12 → Console tab)

// Enable Firestore debug logging
firebase.firestore.enableLogging(true);

// Check auth state
firebase.auth().currentUser;

// Check current token
firebase.auth().currentUser.getIdToken();

// Check user metadata
firebase.auth().currentUser.metadata;

// Monitor auth changes
firebase.auth().onAuthStateChanged(user => {
  console.log("Auth state changed:", user);
});
```

### Monitor Firestore Access

```javascript
// In browser console

// Check if Firestore connected
firebase.firestore();

// Query users collection
firebase.firestore().collection('users').get().then(snap => {
  snap.forEach(doc => console.log(doc.data()));
});
```

---

## 📈 Performance Considerations

### Optimization Tips

1. **Lazy Load Firebase SDK**
   - Currently loads synchronously
   - Consider dynamic import for better performance

2. **Cache User Data**
   - Firestore has free read quota (50k/day free tier)
   - Cache frequently accessed data in localStorage

3. **Minimize Database Calls**
   - Current: Gets user data once on sign-in
   - Consider: Cache and only fetch on activity

4. **Use Firebase Rules for Security**
   - Don't add extra validation client-side
   - Let Firestore rules enforce security

---

## 🚀 Scaling Considerations

### For Production

1. **Use Firebase Hosting**
   - Built-in SSL/TLS
   - Global CDN for speed
   - Easy deployment

2. **Enable Firestore Indexes**
   - For complex queries
   - Automatic for simple queries

3. **Set Up Monitoring**
   - Firebase Console → Metrics
   - Set alerts for quota usage
   - Monitor error rates

4. **Implement Rate Limiting**
   - Add Firestore rules for write frequency
   - Prevent abuse

---

## 📚 References

- [Firebase Authentication Docs](https://firebase.google.com/docs/auth/web/google-signin)
- [Firestore Data and Rules](https://firebase.google.com/docs/firestore)
- [Firebase SDK Reference](https://firebase.google.com/docs/reference/js)
- [Google OAuth 2.0 Protocol](https://developers.google.com/identity/protocols/oauth2)

---

**Last Updated:** April 9, 2024
**Firebase SDK Version:** 10.7.0
**Status:** ✅ Production Ready
