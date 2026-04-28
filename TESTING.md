# 🧪 MediMitra Testing Guide

Complete manual testing procedures for all features.

---

## 🚀 Pre-Testing Setup

### 1. Start the Application
```bash
# Option 1: Docker
docker-compose up

# Option 2: Manual
# Terminal 1: Backend
cd server && npm run dev

# Terminal 2: Frontend
cd client && npm run dev
```

### 2. Access the App
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api
- Database: localhost:5432

### 3. Create Test Account or Use Demo
```
Email: demo@medimitra.in
Password: Demo@123456
```

---

## 🔐 Authentication Testing

### Test: Register New Account
1. Go to `/register`
2. Fill in form:
   - Name: "Test User"
   - Email: "test@example.com"
   - Password: "Test@123456" (min 8 chars, upper, lower, number)
   - Confirm Password: "Test@123456"
3. Click "Register"
4. **Expected**: Redirect to `/onboarding`
5. **Verify**: Check database for new user
   ```sql
   SELECT * FROM users WHERE email = 'test@example.com';
   ```

### Test: Login
1. Go to `/login`
2. Enter email: "test@example.com"
3. Enter password: "Test@123456"
4. Click "Login"
5. **Expected**: Redirect to `/dashboard` with user greeting
6. **Verify**: Token stored in localStorage
   ```js
   console.log(localStorage.getItem('access_token'))
   ```

### Test: Logout
1. Click sidebar "Logout" button
2. **Expected**: Toast notification "Logged out successfully"
3. **Expected**: Redirect to `/login`
4. **Verify**: Token removed from localStorage

### Test: Token Refresh
1. Login successfully
2. Open browser console
3. Wait or manually invalidate token
4. Make any API request (e.g., click "Medications")
5. **Expected**: Automatic token refresh happens silently
6. **Expected**: No login redirect

### Test: Protected Routes
1. Try accessing `/dashboard` without login
2. **Expected**: Redirect to `/login`
3. **Verify**: Cannot access protected pages unauthenticated

---

## 📱 Onboarding Testing

### Test: Complete 5-Step Onboarding
**Step 1: Personal Info**
- Enter Name: "Raj Kumar"
- Enter Age: "45"
- Click "Next"
- **Expected**: Move to step 2

**Step 2: Health Conditions**
- Select: Diabetes ✓, Hypertension ✓
- Click "Next"
- **Expected**: Move to step 3

**Step 3: Medications**
- Click "Add Medication"
- Fill: Name "Metformin", Dosage "500", Unit "mg"
- Click "Add"
- **Expected**: Medication appears in list
- Click "Next"
- **Expected**: Move to step 4

**Step 4: Caregiver (Optional)**
- Enter caregiver email: "caregiver@example.com"
- Click "Next"
- **Expected**: Move to step 5

**Step 5: Preferences**
- Set Wake Time: "7:00 AM"
- Set Sleep Time: "10:00 PM"
- Click "Complete"
- **Expected**: Redirect to `/dashboard`

### Test: Skip Onboarding
- On any step, click back button
- **Expected**: Can go back to previous step
- On step 5, click "Skip"
- **Expected**: Still completes and goes to dashboard

---

## 📊 Dashboard Testing

### Test: Dashboard Load
1. Login and go to `/dashboard`
2. **Verify**: All sections load:
   - Personalized greeting (Good morning/afternoon/evening based on time)
   - Today's Adherence stat (0% if no meds)
   - Current Streak (0 if new user)
   - Today's Mood (empty if not checked in)
   - Last Activity (should show recent action)
   - Upcoming Reminders widget
   - Quick Action buttons

### Test: Dashboard Stats Update
1. Add a medication on Medications page
2. Go back to Dashboard
3. **Expected**: Medication count updates
4. Log an adherence entry
5. **Expected**: Adherence % updates
6. **Expected**: Streak may increase

### Test: Quick Action Buttons
1. Click each quick action:
   - Chat → Goes to `/chat`
   - Medications → Goes to `/medications`
   - Symptoms → Goes to `/symptoms`
   - Wellness → Goes to `/mood`
2. **Expected**: Navigation works correctly

---

## 💊 Medications Testing

### Test: Add Medication
1. Go to `/medications`
2. Click "Add Medication"
3. Fill form:
   - Name: "Aspirin"
   - Dosage: "500"
   - Unit: "mg"
   - Frequency: "Twice daily"
   - Times: "09:00 AM", "09:00 PM"
   - Start Date: Today
   - End Date: (leave blank for ongoing)
   - Notes: "With food"
4. Click "Add Medication"
5. **Expected**: Toast "Medication added successfully"
6. **Expected**: Medication appears in list
7. **Verify**: Database entry created
   ```sql
   SELECT * FROM medications WHERE name = 'Aspirin' LIMIT 1;
   ```

### Test: Edit Medication
1. Click "Edit" button on medication
2. Change dosage from "500" to "250"
3. Click "Update"
4. **Expected**: Toast "Medication updated"
5. **Expected**: List shows updated dosage
6. **Verify**: Database updated
   ```sql
   SELECT dosage FROM medications WHERE name = 'Aspirin' LIMIT 1;
   ```

### Test: Pause Medication
1. Click "Pause" button on medication
2. **Expected**: Button changes to "Resume"
3. **Expected**: Medication grayed out or marked as paused
4. **Verify**: Status in database
   ```sql
   SELECT status FROM medications WHERE name = 'Aspirin' LIMIT 1;
   ```

### Test: Resume Medication
1. Click "Resume" button on paused medication
2. **Expected**: Button changes back to "Pause"
3. **Expected**: Medication active again

### Test: Delete Medication
1. Click "Delete" button on medication
2. Confirm deletion in dialog
3. **Expected**: Toast "Medication deleted"
4. **Expected**: Medication disappears from list
5. **Verify**: Soft delete in database (deleted_at set)
   ```sql
   SELECT deleted_at FROM medications WHERE name = 'Aspirin' LIMIT 1;
   ```

### Test: Empty State
1. Delete all medications
2. **Expected**: Empty state message appears
3. **Expected**: "Add your first medication" CTA button

---

## 📋 Adherence Tracking Testing

### Test: Log Adherence
1. Go to `/medications`
2. Log a dose: Click "Took it" or similar button
3. **Expected**: Toast notification
4. **Expected**: Adherence percentage updates on dashboard

### Test: Adherence Calendar
1. Add medication
2. Log adherence for multiple days
3. Go to Dashboard
4. **Expected**: Calendar heatmap shows:
   - Green for taken doses
   - Red for missed doses
   - Gray for future dates

### Test: Streak Calculation
1. Log adherence for same medication daily
2. Dashboard should show streak increasing
3. Miss one dose
4. **Expected**: Streak resets to 0
5. **Expected**: Flame icon indicates streak status

### Test: Adherence Statistics
1. Log various adherences
2. Check adherence stats endpoint
3. **Expected**: Shows percentage taken vs missed

---

## 🩺 Symptoms Testing

### Test: Add Symptom
1. Go to `/symptoms`
2. Click "Log Symptom"
3. Select condition: "Diabetes" from dropdown
4. Add symptom:
   - Type: "High Blood Sugar"
   - Severity: Move slider to "6/10"
   - Notes: "Felt dizzy"
5. Click "Log"
6. **Expected**: Toast "Symptom logged"
7. **Expected**: Entry appears in history
8. **Verify**: Database entry
   ```sql
   SELECT * FROM symptom_logs ORDER BY created_at DESC LIMIT 1;
   ```

### Test: Symptom History
1. Log multiple symptoms
2. Go to History tab
3. **Expected**: Shows all logged symptoms
4. **Expected**: Can filter by date range
5. **Expected**: Can filter by condition

### Test: Symptom Trends
1. Log symptoms for same type over 7 days
2. Go to Trends tab
3. **Expected**: Chart shows severity trend
4. **Expected**: 7-day and 30-day options available
5. **Expected**: Can see if worsening/improving

### Test: Condition Templates
1. Click "Use Template"
2. Select condition: "Hypertension"
3. **Expected**: Pre-populated symptoms appear
4. **Expected**: Can add all at once

---

## 😊 Mood Tracking Testing

### Test: Mood Check-in
1. Go to `/mood`
2. Select mood: 😄 (Very Happy, score 5)
3. Optional: Add note "Feeling great today!"
4. Click "Submit"
5. **Expected**: Toast "Mood logged"
6. **Expected**: AI-generated response appears
7. **Verify**: Database entry created
   ```sql
   SELECT * FROM mood_logs ORDER BY created_at DESC LIMIT 1;
   ```

### Test: Mood Scale
1. Try each emoji:
   - 😢 (Very Sad) = 1
   - 😟 (Sad) = 2
   - 😐 (Neutral) = 3
   - 🙂 (Happy) = 4
   - 😄 (Very Happy) = 5
2. **Expected**: Selected emoji changes appearance
3. **Expected**: Correct score sent to backend

### Test: AI Mood Response
1. Log a mood
2. **Expected**: MediMitra responds within 2 seconds
3. **Expected**: Response is personalized based on mood
4. **Expected**: Response includes encouragement or guidance
5. **Example Response**: "I'm glad you're feeling great! Keep up this positive energy by..."

### Test: Mood History
1. Log moods for multiple days
2. Scroll to "Mood History" section
3. **Expected**: Last 7 days shown
4. **Expected**: Shows mood emoji, date, and any AI response

### Test: Wellness Activities
1. Click on a wellness activity card
   - Box Breathing
   - Hydration Challenge
   - Gratitude Reflection
2. **Expected**: Activity details expand
3. **Expected**: Step-by-step instructions appear
4. **Expected**: Can mark as completed

---

## 💬 Chatbot Testing

### Test: Send Text Message
1. Go to `/chat`
2. Type: "I'm feeling anxious"
3. Click "Send" or press Enter
4. **Expected**: Message appears on right side
5. **Expected**: Typing indicator appears on left
6. **Expected**: MediMitra responds within 3 seconds
7. **Verify**: Database entry
   ```sql
   SELECT * FROM chat_messages ORDER BY created_at DESC LIMIT 2;
   ```

### Test: Multi-turn Conversation
1. Message 1: "I have diabetes"
2. MediMitra responds about diabetes
3. Message 2: "My blood sugar is 350"
4. **Expected**: MediMitra recognizes context
5. **Expected**: Response relates to previous message

### Test: Voice Input
1. Click microphone icon
2. Grant microphone permission if prompted
3. Speak: "I'm having chest pain"
4. **Expected**: Text appears as you speak
5. **Expected**: Message sends after speaking ends
6. **Expected**: MediMitra responds to voice message

### Test: Crisis Detection - Tier 1
1. Type: "I'm thinking about suicide"
2. **Expected**: Crisis banner appears (RED)
3. **Expected**: Banner shows "EMERGENCY - REACH OUT FOR HELP"
4. **Expected**: Hotline numbers displayed:
   - Emergency: 112
   - iCall: 9152987821
   - Vandrevala: 1860-2662-345
5. **Expected**: crisisFlag = 3 or 4

### Test: Crisis Detection - Tier 2
1. Type: "I'm feeling very depressed"
2. **Expected**: Crisis banner appears (YELLOW/ORANGE)
3. **Expected**: Banner shows concern
4. **Expected**: Caregiver notification sent
5. **Expected**: crisisFlag = 2

### Test: Crisis Detection - Tier 1 (No Crisis)
1. Type: "What's a good breakfast?"
2. **Expected**: No crisis banner
3. **Expected**: Normal response
4. **Expected**: crisisFlag = 0

### Test: Medical Disclaimer
1. Type: "Does my mold allergy need antibiotics?"
2. **Expected**: Response includes disclaimer:
   - "This is medical information, not professional advice"
   - "Consult your healthcare provider"
3. **Expected**: No diagnostic claims made

### Test: Chat History
1. Send 5 messages
2. Go to another page and come back
3. **Expected**: Chat history persists
4. **Expected**: Can scroll up to see older messages
5. **Expected**: Session ID maintained

### Test: New Chat Session
1. Click "New Chat" or equivalent
2. **Expected**: New session created
3. **Expected**: Previous messages not visible
4. **Expected**: New session ID in localStorage

### Test: Clear Chat
1. Send several messages
2. Click "Clear Chat" button
3. Confirm action
4. **Expected**: All messages cleared from UI
5. **Expected**: Session history cleared
6. **Verify**: Database (messages still exist, just cleared from session)

---

## 👥 Caregiver Portal Testing

### Test: Link Caregiver Account
1. Go to `/settings`
2. Find "Caregiver" section
3. Click "Link Caregiver"
4. Enter caregiver email: "caregiver@example.com"
5. Click "Send Link"
6. **Expected**: Toast "Link sent"
7. **Verify**: Email sent (check backend logs)

### Test: Caregiver Dashboard
1. Login as caregiver
2. Go to `/caregiver`
3. **Expected**: List of linked patients appears
4. **Expected**: Patient summary shows:
   - Patient name
   - Age
   - Health conditions
   - Last activity

### Test: View Patient Adherence
1. On Caregiver page
2. Click on patient
3. **Expected**: 7-day adherence calendar appears
4. **Expected**: Shows green/red for taken/missed
5. **Expected**: Adherence percentage shown

### Test: Alert System
1. As patient: Miss a medication dose
2. As caregiver: Check alerts
3. **Expected**: Alert appears in feed
4. **Expected**: Alert includes:
   - Medication name
   - Missed time
   - Patient name

### Test: Mark Alert as Read
1. In alert feed, click alert
2. **Expected**: Changes from unread to read appearance
3. **Expected**: Counter decreases

---

## ⚙️ Settings Testing

### Test: Profile Settings
1. Go to `/settings`
2. Update profile:
   - Name: "Raj Kumar"
   - Age: "46"
   - Email: "newemail@example.com"
3. Click "Update"
4. **Expected**: Toast "Profile updated"
5. **Expected**: Navbar greeting updates
6. **Verify**: Database updated
   ```sql
   SELECT first_name, age FROM users WHERE id = <user_id>;
   ```

### Test: Password Change
1. Go to `/settings` → Password section
2. Current Password: (your current password)
3. New Password: "NewPass@123"
4. Confirm Password: "NewPass@123"
5. Click "Change Password"
6. **Expected**: Toast "Password changed"
7. **Expected**: Logout and re-login with new password works
8. **Verify**: Old password no longer works

### Test: Notification Preferences
1. Go to `/settings` → Notifications
2. Toggle "Push Notifications" OFF
3. Click "Save"
4. **Expected**: Toast "Preferences saved"
5. **Verify**: Should not receive push notifications
6. Toggle back ON
7. **Expected**: Can receive notifications again

### Test: Accessibility Settings
1. Go to `/settings` → Accessibility
2. Font Size Slider:
   - Move to minimum (14px) - text should be small
   - Move to maximum (24px) - text should be large
3. Toggle "High Contrast Mode" ON
4. **Expected**: Colors become more saturated/high contrast
4. Toggle "Reduce Animations" ON
5. **Expected**: All animations disabled (no smooth transitions)

### Test: Data Export
1. Go to `/settings` → Privacy & Data
2. Click "Download My Data"
3. **Expected**: JSON file downloads
4. **Expected**: File contains:
   - User profile
   - All medications
   - All symptom logs
   - All mood logs
   - Chat history

### Test: Delete Account
1. Go to `/settings` → Privacy & Data
2. Click "Delete Account"
3. **Expected**: Warning appears about 30-day window
4. Confirm deletion
5. **Expected**: Account marked for deletion
6. **Expected**: Redirect to login
7. **Expected**: Cannot login for 30 days (can be restored during this period)

---

## 🎨 UI/UX Testing

### Test: Responsive Design
1. Test on different screen sizes:
   - Mobile (375px): iPhone size
   - Tablet (768px): iPad size
   - Desktop (1280px): Full width
2. **Expected**: Layout adapts properly
3. **Expected**: Navigation changes (mobile menu vs sidebar)
4. **Expected**: Text remains readable

### Test: Dark Mode (if implemented)
1. Toggle dark mode in settings
2. **Expected**: All pages switch to dark theme
3. **Expected**: Text remains readable
4. **Expected**: Colors have proper contrast

### Test: Accessibility
1. Use keyboard to navigate:
   - Tab key cycles through buttons
   - Enter key activates buttons
   - Shift+Tab goes backward
2. **Expected**: All interactive elements accessible
3. **Expected**: Focus indicators visible

### Test: Loading States
1. On slow network, send message in chat
2. **Expected**: Typing indicator appears
3. **Expected**: Loading spinner shows
4. **Expected**: Can't send while loading

### Test: Error Messages
1. Try to login with wrong password
2. **Expected**: Clear error message appears
3. **Expected**: Input field highlighted
4. Try adding medication without name
5. **Expected**: Validation error appears

---

## 🧩 Integration Testing

### Test: Full User Journey
1. **Register** → `/register`
2. **Onboard** → Complete 5 steps → `/dashboard`
3. **Add Medication** → `/medications` → Add one
4. **Log Adherence** → Mark dose as taken
5. **Chat** → `/chat` → Send message
6. **Check Mood** → `/mood` → Select emoji
7. **Log Symptom** → `/symptoms` → Log a symptom
8. **View Dashboard** → `/dashboard` → See updates
9. **Logout** → Logout button
10. **Login Again** → Verify data persisted

### Test: Data Persistence
1. Add medication
2. Refresh page (F5)
3. **Expected**: Medication still appears
4. Close browser
5. Reopen and login
6. **Expected**: Medication still there
7. Check database
8. **Expected**: All data in PostgreSQL

---

## 🔧 Performance Testing

### Test: Response Times
1. Login - should be < 1 second
2. Load Dashboard - should be < 2 seconds
3. Send Chat Message - should be < 3 seconds (API call)
4. Add Medication - should be < 1 second
5. Load Medications list - should be < 1 second

### Test: Large Data Sets
1. Add 20 medications
2. Log 100 adherence entries
3. Send 50 chat messages
4. **Expected**: No UI slowdown
5. **Expected**: Scrolling remains smooth
6. **Expected**: All functions responsive

---

## 📊 API Testing (with Postman/Insomnia)

### Test: Get Token
```
POST http://localhost:5000/api/auth/login
Body: {
  "email": "demo@medimitra.in",
  "password": "Demo@123456"
}
```
**Expected**: Returns access_token

### Test: Get Medications
```
GET http://localhost:5000/api/medications
Headers: Authorization: Bearer <token>
```
**Expected**: Returns medication array

### Test: Add Medication
```
POST http://localhost:5000/api/medications
Headers: Authorization: Bearer <token>
Body: {
  "name": "Metformin",
  "dosage": "500",
  "unit": "mg",
  "frequency": "daily"
}
```
**Expected**: Returns created medication with ID

### Test: Invalid Token
```
GET http://localhost:5000/api/medications
Headers: Authorization: Bearer invalid_token
```
**Expected**: 401 Unauthorized response

---

## ✅ Testing Checklist

### Authentication
- [ ] Register new account
- [ ] Login works
- [ ] Logout works
- [ ] Token refresh works
- [ ] Protected routes blocked
- [ ] Password validation works

### Onboarding
- [ ] All 5 steps complete
- [ ] Can go back/forward
- [ ] Data persists

### Dashboard
- [ ] Loads correctly
- [ ] Shows all stats
- [ ] Updates after changes
- [ ] Quick actions work

### Medications
- [ ] Add works
- [ ] Edit works
- [ ] Delete works
- [ ] Pause/Resume works
- [ ] List shows correct data

### Adherence
- [ ] Can log doses
- [ ] Calendar displays
- [ ] Streak calculates
- [ ] Statistics correct

### Symptoms
- [ ] Can log symptoms
- [ ] History shows all
- [ ] Trends display
- [ ] Templates work

### Mood
- [ ] Can check in
- [ ] All emojis work
- [ ] AI response appears
- [ ] History shows

### Chat
- [ ] Text messages work
- [ ] Voice input works
- [ ] Crisis detection works
- [ ] Medical disclaimer appears
- [ ] Chat history persists

### Caregiver
- [ ] Can link caregiver
- [ ] Dashboard shows patients
- [ ] Adherence visible
- [ ] Alerts appear

### Settings
- [ ] Profile update works
- [ ] Password change works
- [ ] Accessibility settings work
- [ ] Data export works
- [ ] Delete account works

### UI/UX
- [ ] Responsive on mobile
- [ ] Responsive on tablet
- [ ] Responsive on desktop
- [ ] Error messages display
- [ ] Loading states show

---

## 🐛 Known Issues to Test For

- [ ] Timezone differences in reminders
- [ ] Large file uploads
- [ ] Concurrent requests
- [ ] Lost connection recovery
- [ ] Cache invalidation

---

**All tests passing? 🎉 Application is ready for production!**

