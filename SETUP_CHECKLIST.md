# ✅ Firebase OAuth 2.0 Setup Checklist

## Pre-Setup Requirements
- [ ] Google account created
- [ ] Modern web browser installed
- [ ] VS Code or text editor open
- [ ] `index.html` accessible in editor

---

## Firebase Project Setup (15 minutes)

### Phase 1: Create Project
- [ ] Go to https://console.firebase.google.com
- [ ] Click "Create a new project"
- [ ] Enter project name: "TravelGuide-Auth"
- [ ] Accept terms and click "Create project"
- [ ] Wait for project to initialize (1-2 minutes)

### Phase 2: Enable Authentication
- [ ] Click "Build" in left sidebar
- [ ] Select "Authentication"
- [ ] Click "Get Started"
- [ ] Find and click "Google" provider
- [ ] Toggle switch to **ON**
- [ ] Enter Support Email (your email)
- [ ] Click "Save"

### Phase 3: Enable Database
- [ ] Click "Firestore Database" under Build
- [ ] Click "Create Database"
- [ ] Select "Test Mode" (for development)
- [ ] Choose server location closest to you
- [ ] Click "Create"
- [ ] Wait for initialization

### Phase 4: Get Firebase Config
- [ ] Click ⚙️ Settings (top-left, next to Project Overview)
- [ ] Select "Project Settings"
- [ ] Scroll down to "Your apps"
- [ ] Click Web icon `</>`
- [ ] If no app exists, click "Add app" 
- [ ] Register with name "TravelGuide Web"
- [ ] Check "Also set up Firebase Hosting"
- [ ] Click "Register app"
- [ ] **COPY the entire config object** (6 lines starting with `apiKey`)

---

## Code Integration (5 minutes)

### Step 1: Update Configuration
- [ ] Open `/projrect/index.html` in editor
- [ ] Go to line ~1578 (Ctrl+G → type 1578)
- [ ] Find the `firebaseConfig` object
- [ ] Replace `YOUR_FIREBASE_API_KEY` with actual `apiKey`
- [ ] Replace `your-project.firebaseapp.com` with actual `authDomain`
- [ ] Replace `your-project-id` with actual `projectId`
- [ ] Replace `your-project.appspot.com` with actual `storageBucket`
- [ ] Replace `YOUR_MESSAGING_SENDER_ID` with actual `messagingSenderId`
- [ ] Replace `YOUR_APP_ID` with actual `appId`
- [ ] Save file (Ctrl+S)

**Example (BEFORE):**
```javascript
const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  ...
};
```

**Example (AFTER):**
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyDa1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p",
  authDomain: "travelguide-abc123.firebaseapp.com",
  ...
};
```

---

## Testing Setup (10 minutes)

### Phase 1: Open Application
- [ ] Open `index.html` in a web browser
- [ ] You should see the TravelGuide app
- [ ] No error messages in console (F12 → Console)

### Phase 2: Test Google Sign-In
- [ ] Click the **"Sign in with Google"** button (top-right)
- [ ] A popup should appear with Google login
- [ ] Enter your Google credentials
- [ ] Give permission when asked
- [ ] You should see a **green notification** with your name and photo
- [ ] Your profile picture should appear in the navbar

### Phase 3: Verify Database
- [ ] Go back to Firebase Console
- [ ] Click "Firestore Database"
- [ ] Click "Collections" panel
- [ ] You should see "users" collection
- [ ] Click to expand "users"
- [ ] Look for document with your email
- [ ] Verify your user data is stored:
  - [ ] uid (unique ID)
  - [ ] email
  - [ ] displayName
  - [ ] photoURL
  - [ ] createdAt timestamp

### Phase 4: Test Session Persistence
- [ ] Refresh the page (F5 or Ctrl+R)
- [ ] You should still be logged in (no green notification needed, just navbar shows user)
- [ ] If not logged in on refresh, it's normal (depends on timing)
- [ ] Click the user profile in navbar
- [ ] A dropdown menu should appear with "Logout" option

### Phase 5: Test Logout
- [ ] Click "Logout" in dropdown menu
- [ ] Profile should disappear from navbar
- [ ] You should see "Sign in" buttons again
- [ ] localStorage should be cleared (use console to verify)

### Phase 6: Test Multiple Accounts
- [ ] Sign in again with your Google account
- [ ] Logout
- [ ] Sign in with a **different** Google account
- [ ] Verify new user in Firestore
- [ ] Should have different uid, email, displayName, photoURL

---

## Security Configuration (10 minutes)

### Phase 1: Set Up Firestore Rules
- [ ] Go to Firebase Console → Firestore Database
- [ ] Click "Rules" tab at top
- [ ] Clear existing rules
- [ ] Paste production rules:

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

- [ ] Click "Publish" button
- [ ] Confirm in popup

### Phase 2: Restrict API Keys
- [ ] Go to Settings ⚙️ → Project Settings
- [ ] Click "API Keys" section
- [ ] Click on your browser API key
- [ ] Under "API restrictions", select "Restrict to specific APIs"
- [ ] Search for "Cloud Firestore API"
- [ ] Select it
- [ ] Search for "Firebase Auth API"
- [ ] Select it
- [ ] Click "Save"

### Phase 3: Add Authorized Domains
- [ ] Go to Build → Authentication → Settings
- [ ] Scroll to "Authorized domains"
- [ ] Add your production domain when ready
- [ ] Default `localhost` should already be there

---

## Deployment Preparation (Optional)

- [ ] Review all 6 Firebase config values are correct
- [ ] Test across 2+ different browsers (Chrome, Firefox, Edge, Safari)
- [ ] Test on mobile device with different Google account
- [ ] Verify localStorage is working (F12 → Application → LocalStorage)
- [ ] Confirm Firestore has test data from each account
- [ ] Review Firestore Rules are production ready
- [ ] Set up analytics dashboard in Firebase Console
- [ ] Enable backup for Firestore (optional)
- [ ] Configure usage alerts to prevent unexpected charges

---

## Troubleshooting During Setup

### ❌ Google popup won't open
- [ ] Disable browser popup blockers
- [ ] Check console (F12) for errors
- [ ] Clear browser cache (Ctrl+Shift+Delete)
- [ ] Try private/incognito window
- [ ] Try different browser

### ❌ "Firebase not configured" error
- [ ] Verify `firebaseConfig` values are not still "YOUR_..."
- [ ] Check API key is 39+ characters
- [ ] Verify authDomain has correct domain format
- [ ] Check browser console for specific error

### ❌ User data not in Firestore
- [ ] Verify you clicked "Create Database" and chose location
- [ ] Check Firestore Rules allow user creation (should allow for authenticated users)
- [ ] Look in correct Firestore "database" (default is main one)
- [ ] Try signing in again after setting up rules
- [ ] Check browser console for Firestore write errors

### ❌ Session doesn't persist across refresh
- [ ] Verify `initAuthStateListener()` is called on page load
- [ ] Check localStorage is enabled in browser
- [ ] Clear browser cache and try again
- [ ] Check if private browsing mode (disables localStorage)

### ❌ Can't sign in second time with same account
- [ ] Normal behavior - Firebase caches auth state
- [ ] Refresh page to see auto-login
- [ ] Or clear localStorage: F12 → Application → LocalStorage → Clear All

---

## Performance & Monitoring Setup (Optional)

### Enable Detailed Logging
```javascript
// Add to console in F12 DevTools:
firebase.firestore.enableLogging(true);
firebase.firestore.setLoggingEnabled(true);
```

### Check Firestore Usage
- [ ] Firebase Console → Storage → Firestore Database
- [ ] Click "Usage" tab
- [ ] Monitor reads/writes per day
- [ ] Set up alerts for usage spikes

### Monitor Authentication Events
- [ ] Firebase Console → Build → Authentication
- [ ] Click "Logs" tab at top
- [ ] Monitor sign-in attempts
- [ ] Check for failed logins

---

## Success Criteria Checklist

You'll know setup is complete when:

1. ✅ Firebase project created and accessible in console
2. ✅ Google authentication enabled
3. ✅ Firestore database created
4. ✅ Firebase config updated in HTML
5. ✅ "Sign in with Google" button opens popup
6. ✅ Can sign in with Google account
7. ✅ Green notification shows with user profile
8. ✅ User data appears in Firestore
9. ✅ Session persists on page refresh
10. ✅ Logout button clears session
11. ✅ Can sign in with multiple accounts
12. ✅ No errors in browser console
13. ✅ Firestore rules are production-ready
14. ✅ API keys are restricted to necessary APIs

---

## Post-Setup Tasks

### Immediate (This Week)
- [ ] Test thoroughly with different Google accounts
- [ ] Verify error handling works (turn internet off, refresh)
- [ ] Review Firestore data structure
- [ ] Test on mobile devices
- [ ] Get team feedback on sign-in flow

### Short-term (This Month)
- [ ] Implement user profile editing
- [ ] Add account deletion functionality
- [ ] Set up user preferences storage
- [ ] Create user profile page
- [ ] Add email verification (optional)

### Long-term (Future Releases)
- [ ] Add additional OAuth providers (Facebook, GitHub)
- [ ] Implement end-to-end encryption
- [ ] Add two-factor authentication (2FA)
- [ ] Create user analytics dashboard
- [ ] Implement user data export

---

## Quick Command Reference

### Browser Console Commands
```javascript
// Check if Firebase loaded
firebase

// See current user
firebase.auth().currentUser

// See login history
firebase.auth().currentUser.metadata

// Check Firestore connection
firebase.firestore()

// Enable detailed logging
firebase.firestore.enableLogging(true)

// Sign out programmatically
firebase.auth().signOut()

// List available auth providers
firebase.auth().tenantId
```

---

## Support Resources

### Firebase Documentation
- [Full Setup Guide](https://firebase.google.com/docs/auth/web/google-signin)
- [Firestore Documentation](https://firebase.google.com/docs/firestore)
- [Security Rules Guide](https://firebase.google.com/docs/firestore/security/start)

### Common Issues
- [Firebase Troubleshooting](https://firebase.google.com/docs/auth/troubleshoot)
- [Firestore Quotas](https://firebase.google.com/docs/firestore/quotas)
- [Google OAuth Errors](https://developers.google.com/identity/protocols/oauth2/troubleshooting)

### Community Support
- [Stack Overflow - Firebase](https://stackoverflow.com/questions/tagged/firebase)
- [Firebase GitHub Issues](https://github.com/firebase/firebase-js-sdk/issues)
- [Firebase Community Slack](https://firebase-community.appspot.com/)

---

**Estimated Total Setup Time: 40 minutes**

**Last Updated:** April 9, 2024
**Status:** ✅ Ready for Production Use
