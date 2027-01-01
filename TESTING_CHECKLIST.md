# SkillBridge – Manual Testing Checklist

Use this checklist before your technical assessment and after deploying to Render + Vercel.

## 1. Environment & Health
- [ ] `GET <backend-url>/api/health` returns `200 OK` with `"database": "connected"`.
- [ ] No console errors in browser DevTools (F12).
- [ ] No unhandled errors in backend terminal / Render logs.
- [ ] Verify `.env` files are NOT committed to GitHub.

## 2. Authentication & Security
- [ ] Register a new user (User A) on `/register` → redirected to `/dashboard`.
- [ ] Attempt to register again with the same email → shows duplicate email error (`409`).
- [ ] Submit mismatched passwords or password `< 6` chars → shows validation error.
- [ ] Refresh browser on `/dashboard` → stays logged in (JWT restored via `/api/auth/me`).
- [ ] Log out → redirects to `/` and blocks `/dashboard` until logged in again.
- [ ] Log in with wrong password → shows clear error message (`401`).
- [ ] Visit `/admin` as a normal user → redirected to `/dashboard` (`GET /api/admin/dashboard` returns `403`).

## 3. Profile Management
- [ ] Go to `/profile/edit` → update name, location, bio, experience level, availability slots → save.
- [ ] Upload a profile photo (`< 2 MB`, PNG/JPG) → photo displays in topbar and profile.
- [ ] Refresh page → all profile updates and photo persist from MongoDB Atlas.
- [ ] Remove avatar → reverts cleanly to initials avatar.

## 4. Skill Management
- [ ] Add **Teaching** skill `Python` (`Programming`, `Advanced`).
- [ ] Add **Learning** skill `Excel` (`Data & Analytics`, `Beginner`).
- [ ] Attempt to add duplicate teaching skill `python` → blocked with error (`409`).
- [ ] Edit skill proficiency/description → updated in MongoDB.
- [ ] Filter skills on `/explore` by search text, category, type, and proficiency.
- [ ] Delete a temporary skill → removed from UI and MongoDB.

## 5. Skill Matching Algorithm
- [ ] Create/use User B who teaches `Excel` and wants to learn `Python`.
- [ ] Log in as User A → open `/matches`.
- [ ] Verify User B appears at the top with badge **Mutual Match**, high deterministic score, score breakdown, and clear explanation.
- [ ] Filter by `Mutual Only`, `Partial Only`, category, and minimum score.

## 6. Exchange Requests
- [ ] From `/matches`, send an exchange request from User A to User B.
- [ ] Attempt to send duplicate active request → blocked (`409`).
- [ ] Log in as User B → open `/requests` → **Received** tab → **Accept** the request.
- [ ] Verify cancel/reject flows on a separate pending request.
- [ ] Mark the accepted exchange as **Completed**.

## 7. Learning Sessions
- [ ] Open `/sessions` → schedule a session linked to an accepted exchange.
- [ ] Verify session appears for both User A and User B.
- [ ] Mark session **Completed** (or **Cancelled**) and test deleting a test session.

## 8. Reviews & Ratings
- [ ] Open `/reviews` → **Ready to Review** tab shows the completed exchange.
- [ ] Submit a rating (1–5) and written feedback.
- [ ] Verify the partner's average rating updates on their profile and `/reviews`.
- [ ] Verify you cannot submit a second review for the same completed exchange.

## 9. Dashboard
- [ ] Verify `/dashboard` counts match MongoDB (teaching skills, learning skills, matches, pending requests, accepted exchanges, recent activities).

## 10. Admin Panel
- [ ] Log in as admin account (created via seed script or directly in MongoDB with `role: "admin"`).
- [ ] Open `/admin` → verify KPI counts, top categories, users table, skills table, and requests table.
- [ ] Deactivate a test user → verify that user can no longer log in (`403`).
- [ ] Reactivate that test user → verify login works again.

## 11. Responsive Layout
- [ ] Resize browser to mobile width (~375px) and tablet (~768px).
- [ ] Confirm sidebar collapses into mobile menu drawer and forms/cards stack cleanly without horizontal overflow.
