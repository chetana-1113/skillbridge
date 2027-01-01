# SkillBridge – Peer-to-Peer Skill Exchange Platform

SkillBridge is a full-stack **MERN** web application that connects learners and mentors for mutual, free peer-to-peer skill exchange.

For example, if **User A** can teach **Python** and wants to learn **Excel**, and **User B** can teach **Excel** and wants to learn **Python**, SkillBridge automatically detects the mutual match, calculates a deterministic compatibility score, and helps both users connect, schedule sessions, and leave verified reviews.

---

## 1. Project Name
**SkillBridge – Peer-to-Peer Skill Exchange Platform**

## 2. Project Description
SkillBridge enables students and professionals to trade knowledge directly without paywalls. Every user maintains a profile with skills they can teach, skills they want to learn, proficiency levels, bio, location, avatar, and availability. The Node.js/Express REST API stores all records in **MongoDB Atlas** via Mongoose and serves a responsive **React** frontend.

## 3. Problem Statement
Quality upskilling platforms are often expensive and one-directional, while students and early-career professionals already possess valuable skills they could exchange with peers. Finding a reliable peer with complementary teaching and learning goals is difficult without a structured matching platform.

## 4. Objectives
- Provide secure user registration, login, and role-based access control using JWT and bcrypt.
- Allow users to manage profiles, upload profile pictures, and organize teaching vs. learning skills.
- Implement a transparent, deterministic skill matching engine (mutual & partial matches).
- Support full exchange request workflows (send, accept, reject, cancel, mark completed).
- Enable scheduling learning sessions and submitting verified 1–5 star peer reviews.
- Provide an admin moderation dashboard with live platform analytics.
- Deploy cleanly using MongoDB Atlas, Render (backend), and Vercel (frontend).

## 5. Features
- **Authentication & Security:** Register, login, persistent JWT sessions across refresh, bcrypt password hashing, protected routes, duplicate email prevention, and role-based admin authorization.
- **User Profiles & Avatar Upload:** Editable bio, location, experience level, availability slots, and image upload (JPEG/PNG/WebP/GIF, max 2 MB, persisted reliably as a data URL in MongoDB).
- **Skill Management:** Add, edit, delete, search, filter by category/type/level, duplicate prevention per user/type, and separate Teaching & Learning displays.
- **Skill Matching Algorithm:** Separate backend service (`server/services/matchingService.js`) computing mutual and partial matches, deterministic 0–100 compatibility scores, score breakdown, and plain-English explanations.
- **Exchange Requests:** Send, receive, accept, reject, cancel pending requests, mark accepted exchanges completed, and view full history. Blocks self-requests and duplicates.
- **Learning Sessions:** Schedule sessions linked to accepted exchanges with date/time, duration, topic, meeting link, and notes.
- **Reviews & Ratings:** Submit 1–5 star ratings and feedback for completed exchanges only. Prevents duplicate reviews and updates each user's average rating in MongoDB.
- **Personalized Dashboard:** Live MongoDB counts for teaching/learning skills, matches, pending requests, accepted exchanges, upcoming sessions, and recent activities.
- **Admin Dashboard:** Protected admin panel to inspect platform KPIs, top skill categories, users (with activate/deactivate controls), skills, and exchange requests.

## 6. Technologies Used
| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, JavaScript (ES6+), HTML5, CSS3, React Router DOM v6, Axios, Lucide React |
| **Backend** | Node.js, Express.js, REST API, express-validator, Multer, CORS, dotenv |
| **Database** | MongoDB Atlas, Mongoose ODM |
| **Auth & Security** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| **Testing** | Node.js Test Runner (`node:test`), Supertest, MongoDB Memory Server |
| **Deployment** | MongoDB Atlas (Database), Render (Backend), Vercel (Frontend) |

## 7. Application Architecture
```
[ React + Vite Frontend (Vercel) ]
          │
          │ Axios (JSON + Bearer JWT)
          ▼
[ Node.js + Express REST API (Render) ]
   ├── Middleware: CORS, Auth (JWT), Role Guard, Validation, Upload, Error Handler
   ├── Routes & Controllers: Auth, Users, Skills, Matches, Requests, Sessions, Reviews, Dashboard, Admin
   ├── Service Layer: matchingService.js (deterministic scoring)
          │
          │ Mongoose ODM
          ▼
[ MongoDB Atlas Cloud Database ]
   └── Collections: users, skills, exchangerequests, learningsessions, reviews
```

## 8. Folder Structure
```text
skillbridge/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/       # Avatar, Loader, EmptyState, StarRating, ProtectedRoute, SkillModal, RequestModal
│   │   ├── context/          # AuthContext, ToastContext
│   │   ├── hooks/            # useMeta
│   │   ├── layouts/          # AppLayout (responsive sidebar + topbar)
│   │   ├── pages/            # All 12 pages
│   │   ├── services/         # api.js (central Axios config), endpoints.js
│   │   ├── styles/           # index.css (Navy/White/Purple SaaS design system)
│   │   ├── utils/            # formatters.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── server/
│   ├── config/               # db.js
│   ├── controllers/          # 9 domain controllers
│   ├── middleware/           # auth, error, validate, upload
│   ├── models/               # User, Skill, ExchangeRequest, LearningSession, Review
│   ├── routes/               # 9 REST route modules
│   ├── services/             # matchingService.js
│   ├── tests/                # api.test.js
│   ├── utils/                # constants.js, generateToken.js, seed.js
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── CODE0_USAGE.md
├── TESTING_CHECKLIST.md
├── render.yaml
├── .gitignore
└── README.md
```

## 9. Database Schema Overview
1. **User** (`users`): `name`, `email` (unique, lowercase), `password` (bcrypt hashed, `select: false`), `role` (`user` | `admin`), `isActive`, `bio`, `location`, `experienceLevel`, `availability[]`, `avatar`, `averageRating`, `reviewCount`, timestamps.
2. **Skill** (`skills`): `user` (ref User), `name`, `nameNormalized`, `category`, `type` (`teach` | `learn`), `proficiency`, `description`, timestamps. Unique index on `{ user, nameNormalized, type }`.
3. **ExchangeRequest** (`exchangerequests`): `sender` (ref User), `receiver` (ref User), `offeredSkill` (ref Skill), `requestedSkill` (ref Skill), `message`, `status` (`pending` | `accepted` | `rejected` | `cancelled`), `isCompleted`, `completedAt`, `respondedAt`, timestamps.
4. **LearningSession** (`learningsessions`): `exchangeRequest` (ref ExchangeRequest), `participants[]` (ref User), `createdBy` (ref User), `title`, `topic`, `scheduledDate`, `durationMinutes`, `meetingLink`, `notes`, `status` (`scheduled` | `completed` | `cancelled`), timestamps.
5. **Review** (`reviews`): `exchangeRequest` (ref ExchangeRequest), `reviewer` (ref User), `reviewee` (ref User), `rating` (1–5), `comment`, timestamps. Unique index on `{ exchangeRequest, reviewer }`.

## 10. API Documentation

### Health
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Returns API and MongoDB connection status |

### Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register a new user account |
| POST | `/api/auth/login` | Public | Log in and receive a JWT |
| GET | `/api/auth/me` | Private | Fetch authenticated user profile & skill counts |

### Users & Profiles
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/users/profile` | Private | Get own profile, skills, and reviews |
| PUT | `/api/users/profile` | Private | Update profile details & optional avatar image (`multipart/form-data` or JSON) |
| GET | `/api/users` | Private | List active community members (filterable) |
| GET | `/api/users/:id` | Private | Get another user's public profile, skills, and reviews |

### Skills
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/skills/meta` | Public | Fetch skill categories, proficiency levels, and availability slots |
| POST | `/api/skills` | Private | Add a teaching or learning skill |
| GET | `/api/skills` | Private | Search/filter skills (`mine`, `excludeMe`, `userId`, `type`, `category`, `proficiency`, `search`) |
| PUT | `/api/skills/:id` | Private | Update an owned skill |
| DELETE | `/api/skills/:id` | Private | Delete an owned skill |

### Skill Matching
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/matches` | Private | Get ranked mutual & partial matches with score breakdowns (`type`, `category`, `search`, `minScore`) |

### Exchange Requests
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/requests` | Private | Send a skill exchange request |
| GET | `/api/requests/sent` | Private | View sent requests |
| GET | `/api/requests/received` | Private | View received requests |
| GET | `/api/requests/history` | Private | View full sent & received request history |
| PATCH | `/api/requests/:id/accept` | Private (Receiver) | Accept a pending request |
| PATCH | `/api/requests/:id/reject` | Private (Receiver) | Reject a pending request |
| PATCH | `/api/requests/:id/cancel` | Private (Sender) | Cancel a pending request |
| PATCH | `/api/requests/:id/complete` | Private (Participant) | Mark an accepted exchange as completed |

### Learning Sessions
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/sessions` | Private | Schedule a learning session for an accepted exchange |
| GET | `/api/sessions` | Private | List your learning sessions |
| PATCH | `/api/sessions/:id` | Private (Participant) | Update session details or status |
| DELETE | `/api/sessions/:id` | Private (Participant) | Delete a learning session |

### Dashboard
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/dashboard` | Private | Live dashboard KPIs, top matches, upcoming sessions & activities |

### Reviews
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/reviews/my-overview` | Private | Pending completed exchanges to review, received & written reviews |
| POST | `/api/reviews` | Private | Submit a 1–5 rating and comment for a completed exchange |
| GET | `/api/reviews/:userId` | Private | Fetch reviews and average rating for a user |

### Admin
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/admin/dashboard` | Admin | Platform KPIs, top categories, and recent signups |
| GET | `/api/admin/users` | Admin | Searchable list of all registered users |
| PATCH | `/api/admin/users/:id/status` | Admin | Activate or deactivate a user account |
| GET | `/api/admin/skills` | Admin | View all skills across the platform |
| GET | `/api/admin/requests` | Admin | View all exchange requests across the platform |

## 11. Installation Instructions
Prerequisites: **Node.js v18+**, **npm**, and a **MongoDB Atlas** account.

```bash
git clone <your-github-repo-url>
cd skillbridge

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

## 12. Environment Variable Setup

### MongoDB Atlas Setup (Step-by-Step)
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a new **M0 Free Cluster** in your nearest region.
3. Under **Database Access**, add a database user with **Read and write to any database** permissions (save the username and password).
4. Under **Network Access**, add IP Address `0.0.0.0/0` (for Render cloud hosting) or your current IP for local-only testing.
5. Click **Connect → Drivers → Node.js** and copy the connection string.
6. Replace `<username>`, `<password>`, and append `/skillbridge` before the `?`.

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env`:
```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/skillbridge?retryWrites=true&w=majority
JWT_SECRET=your_long_random_secret_at_least_32_characters
PORT=5000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

> Never commit `.env` files, database passwords, or JWT secrets to GitHub.

## 13. How to Run Backend
```bash
cd server
npm run dev       # Development with nodemon (or: npm start)
```
Verify: open `http://localhost:5000/api/health` in your browser.

Optional — populate realistic demo accounts and matches into MongoDB Atlas:
```bash
cd server
npm run seed
```
Demo credentials created by the seed script (for local testing only):
- Admin: `admin@skillbridge.dev` / `Password@123`
- Users: `aarav@skillbridge.dev`, `priya@skillbridge.dev`, `rohan@skillbridge.dev`, `meera@skillbridge.dev`, `karthik@skillbridge.dev` / `Password@123`

## 14. How to Run Frontend
```bash
cd client
npm run dev
```
Open `http://localhost:5173` in your browser.

## 15. Testing Instructions
Run the automated backend integration tests (uses `mongodb-memory-server`, no Atlas credentials needed):
```bash
cd server
npm test
```
Build the frontend for production to check for syntax or bundling issues:
```bash
cd client
npm run build
```
For full end-to-end manual QA steps, see [TESTING_CHECKLIST.md](./TESTING_CHECKLIST.md).

## 16. Screenshots

### Landing Page (Desktop)
![SkillBridge Landing Page – Desktop](./screenshots/landing-desktop.png)

### Landing Page (Responsive / Mobile)
![SkillBridge Landing Page – Responsive](./screenshots/landing-mobile.png)

### User Dashboard
![SkillBridge User Dashboard](./screenshots/dashboard.png)

### Explore Skills
![SkillBridge Explore Skills](./screenshots/explore-skills.png)

### Skill Matching Engine
![SkillBridge Skill Matching Engine](./screenshots/skill-matching.png)

### User Profile (Live MongoDB Skills)
![SkillBridge User Profile](./screenshots/user-profile.png)

### Learning Sessions
![SkillBridge Learning Sessions](./screenshots/learning-sessions.png)

### Reviews & Ratings
![SkillBridge Reviews and Ratings](./screenshots/reviews-ratings.png)

## 17. Live Application URL
- **Frontend (Vercel):** _[Add your deployed Vercel URL after deployment]_
- **Backend API (Render):** _[Add your deployed Render URL after deployment]_
- **Health Check:** _[Add `<render-url>/api/health` after deployment]_

## 18. Known Limitations
- Profile pictures are stored as Base64 data URLs inside MongoDB (limited to 2 MB) to avoid ephemeral disk loss on free hosting; high-scale apps should use S3/Cloudinary.
- Exchange requests and notifications update on page load/refresh or action (no WebSocket push yet).
- Password reset via email (SMTP) is not yet implemented.
- Free-tier Render backend instances may sleep after inactivity, causing a 20–40s cold start on the first request.

## 19. Future Enhancements
- Real-time peer chat and live notifications using Socket.IO.
- Forgot/reset password email flow and email verification.
- Cloud object storage (Cloudinary / AWS S3) for profile images and session resources.
- Calendar export (`.ics`) and Google Calendar / Zoom API integration.
- Automated frontend component & E2E tests (Vitest + Playwright).
