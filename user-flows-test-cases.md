# Environment Management Tool - User Flow Test Cases

## User Flows for Testing

### 1. First-Time User Setup

**Flow: Initial app visit**
1. User opens app for first time
2. System shows welcome/setup screen
3. User enters email address
4. User enters display name
5. System saves to localStorage
6. System redirects to main dashboard
7. User sees all environments

**Edge Cases:**
- Empty email → Show error
- Empty display name → Show error
- Duplicate email → Allow (same person, different browser)
- Very long display name → Truncate display
- Special characters in name → Allow and display correctly

---

### 2. View Environment Status

**Flow: Check what's available**
1. User opens app
2. System loads environment grid
3. User sees color-coded status for each environment
   - Green/FREE environments
   - Yellow/OCCUPIED environments
   - Shows who's using occupied ones
   - Shows how long they've been occupied

**Edge Cases:**
- First load with no data → Show all as FREE
- Corrupted localStorage → Reset to default state
- Multiple projects → Show filtered view
- All environments occupied → Display clearly

---

### 3. Simple Reserve - No Context

**Flow: Quick reservation without any details**
1. User clicks "Reserve" on FREE environment
2. Environment immediately changes to OCCUPIED
3. Shows user's name on the card
4. Shows "just now" as time
5. Other users see this change when they refresh

**Edge Cases:**
- Double-click reserve → Should not double-reserve
- Reserve while offline → Show error
- Someone else reserves at same time → First one wins

---

### 4. Reserve with Optional Context

**Flow: Reserve with description**
1. User clicks "Reserve" on FREE environment
2. Modal opens with optional fields
3. User enters description: "Working on payment feature"
4. User leaves ticket and pipeline fields empty
5. User clicks "Confirm"
6. Environment shows as OCCUPIED with description
7. Description visible to all users

**Edge Cases:**
- Very long description → Truncate with "..."
- Only spaces in description → Treat as empty
- Cancel modal → Environment stays FREE
- Close modal with X → Environment stays FREE

---

### 5. Release Environment

**Flow: Manual release**
1. User clicks "Release" on their OCCUPIED environment
2. Confirmation dialog: "Release DEV environment?"
3. User confirms
4. Environment changes to FREE
5. History log updated
6. User's name removed from card

**Edge Cases:**
- Release someone else's environment → Not allowed
- Release already free environment → No action
- Accidental click → Confirmation prevents mistake

---

### 6. Release All My Environments

**Flow: Bulk release**
1. User has multiple environments reserved
2. User clicks "Release All My Environments" button
3. Confirmation: "Release all 3 environments?"
4. User confirms
5. All user's environments become FREE
6. History updated for each

**Edge Cases:**
- User has no environments → Button disabled
- Only 1 environment → Still works
- Mixed projects → Releases across all projects

---

### 7. Extend Reservation (Still Working)

**Flow: Prevent auto-release**
1. User has environment for 2+ hours
2. System shows warning: "Still using?"
3. User clicks "Yes, extend 30 min"
4. Timer resets
5. Environment stays OCCUPIED

**Edge Cases:**
- Ignore warning → Auto-release after timeout
- Multiple extends → Allow unlimited
- Extend at 11:45 PM → Still resets at midnight

---

### 8. View History Log

**Flow: Check past usage**
1. User clicks "History" tab/button
2. System shows chronological list
3. Each entry shows:
   - Who used what environment
   - When (from-to times)
   - Description if provided
4. User can scroll through past entries

**Edge Cases:**
- No history → Show "No activity yet"
- Very old history → Limit to last 7 days
- Today's ongoing → Show "Still active"

---

### 9. Search/Filter History

**Flow: Find specific activity**
1. User opens History
2. User types person's name in search
3. System filters to show only their activity
4. User can clear search to see all

**Alternative Flow:**
1. User filters by environment (DEV only)
2. System shows only DEV history

**Edge Cases:**
- No matches → "No results found"
- Partial name match → Show all matches
- Case sensitivity → Ignore case

---

### 10. Project Switching

**Flow: Change between PRA, RFA, etc.**
1. User sees project selector (dropdown/tabs)
2. User selects "RFA" (was viewing "PRA")
3. System loads RFA environments
4. Different environments shown (maybe no PROD)
5. User can reserve in new project

**Edge Cases:**
- Project with no environments → Show message
- Same person in multiple projects → Allow
- Quick switch back and forth → Maintain state

---

### 11. Midnight Auto-Reset

**Flow: Automatic cleanup (Irish time)**
1. Environment occupied at 11:59 PM
2. Clock hits midnight Irish time
3. System automatically releases ALL environments
4. All become FREE
5. History shows "Auto-released at midnight"
6. Users see fresh board in morning

**Edge Cases:**
- User actively using at midnight → Still resets
- Different timezones → Always use Irish time
- Weekend midnight → Still resets
- Daylight saving time → Handle correctly

---

### 12. Concurrent Usage Conflict

**Flow: Two people try to reserve same environment**
1. User A and User B both see ENV as FREE
2. User A clicks Reserve
3. User B clicks Reserve 1 second later
4. User A gets it (first come, first served)
5. User B sees error: "Already reserved by User A"
6. User B sees updated status

**Edge Cases:**
- Exact same millisecond → Random winner
- Offline conflict → Online user wins
- Page not refreshed → Show stale state warning

---

### 13. Copy Previous Deployment

**Flow: Repeat last reservation details**
1. User previously deployed with description
2. User clicks "Copy Last" button
3. Modal pre-fills with previous description
4. User can modify or just confirm
5. New reservation with copied details

**Edge Cases:**
- No previous deployment → Button disabled
- Very old previous → Only show last 24 hours
- Different environment → Still allow copy

---

### 14. Mobile Responsive Usage

**Flow: Use on phone**
1. User opens on mobile device
2. System shows single column layout
3. User taps environment card
4. Modal is mobile-optimized
5. User can reserve/release with touch
6. Swipe to see more if needed

**Edge Cases:**
- Landscape orientation → Adjust layout
- Very small screen → Ensure buttons are tappable
- Touch vs click → Both work
- Zoom in/out → Maintain usability

---

### 15. Add Release Information

**Flow: Track deployment to production**
1. User reserves PROD environment
2. User adds optional release info:
   - Version number
   - Pipeline URL
3. User completes deployment
4. User updates status to "Deployed v2.3.4"
5. This shows as "Last Release" on PROD card

**Edge Cases:**
- No version provided → Don't show last release
- Multiple releases same day → Show most recent
- Failed deployment → Allow marking as failed

---

### 16. Browser Refresh/Session

**Flow: Maintain state across refresh**
1. User reserves environment
2. User refreshes browser (F5)
3. User still logged in (localStorage)
4. Environments show current state
5. User's reservations still active

**Edge Cases:**
- Clear browser data → Lose user info
- Different browser → Need to setup again
- Incognito mode → Works but doesn't persist
- Back button → Maintain correct state

---

### 17. Network Issues

**Flow: Handle offline scenario**
1. User loses internet connection
2. User tries to reserve environment
3. System shows "You're offline" message
4. User regains connection
5. User can now reserve
6. System syncs state

**Edge Cases:**
- Offline for hours → Show last known state
- Intermittent connection → Queue actions
- Timeout on requests → Show appropriate error

---

### 18. Export History

**Flow: Download activity data**
1. User clicks "Export" in History
2. System generates CSV file
3. Browser downloads file
4. File contains all history data
5. User can open in Excel

**Edge Cases:**
- No history → Empty CSV with headers
- Special characters → Proper CSV escaping
- Large history → Limit to reasonable size

---

### 19. Environment Health Status

**Flow: Mark environment as broken**
1. User notices DEV is broken
2. User clicks health indicator
3. User selects "Mark as Broken"
4. Environment shows red indicator
5. Others see warning before reserving

**Edge Cases:**
- Already broken → Can mark as fixed
- Reserve broken environment → Show warning
- Auto-reset at midnight → Also reset health

---

### 20. Quick Status Check (Read-only)

**Flow: Just looking, not reserving**
1. User opens app
2. User sees all statuses at a glance
3. User closes app
4. No interaction needed

**Edge Cases:**
- Slow load → Show loading state
- Error loading → Show cached data if available
- Auto-refresh → Update every 30 seconds

---

## Priority Testing Order

### Critical (Test First)
- First-time setup (#1)
- Simple reserve (#3)
- Release environment (#5)
- View status (#2)
- Midnight reset (#11)

### Important (Test Second)
- Reserve with context (#4)
- Project switching (#10)
- Concurrent conflicts (#12)
- Browser refresh (#16)

### Nice to Have (Test Last)
- History features (#8, #9)
- Mobile usage (#14)
- Export (#18)
- Health status (#19)

---

## Notes

These flows cover all major user interactions without the ticket ID auto-generation feature. Focus on the critical paths first to ensure core functionality works perfectly.