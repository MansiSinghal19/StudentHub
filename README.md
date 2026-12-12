# StudentHub

A full-stack web app that helps students manage **tasks, courses, timetable, attendance, notes and calendar events** in one place. Each student has a private account and only sees their own data.

**Live demo:**  https://studenthub-qzb9.onrender.com

## Features

- Sign up and log in with JWT authentication, with per-user private data
- Tasks with priority, due date, search and filters
- Courses with code, instructor, credits and semester
- Weekly timetable and daily attendance (Present / Absent / No Class) with per-course percentage
- Subject and personal notes with search
- Calendar with events and reminders
- Analytics dashboard
- Responsive layout with a slide-in menu on mobile

## Tech stack

- **Frontend:** HTML, CSS, vanilla JavaScript
- **Backend:** Node.js, Express, REST API
- **Database:** PostgreSQL (Neon)
- **Security:** JWT, bcrypt, Helmet, rate limiting, parameterized SQL queries
- **Hosting:** Render

## Run locally

Requires Node.js 20+ and a PostgreSQL database (a free [Neon](https://neon.tech) database works).

```bash
git clone https://github.com/MansiSinghal19/StudentHub.git
cd StudentHub/backend
npm install
```

1. Create `backend/.env` with:
   ```
   DATABASE_URL=your-postgresql-connection-string
   JWT_SECRET=any-long-random-text
   ```
2. Run `backend/schema.sql` in your database to create the tables.
3. Start the app with `npm run dev` and open http://localhost:3000.

## Known limitations

- No password reset or email verification yet
- No automated tests, testing was done manually
- Attendance can only be marked for classes in the timetable

## Author

Built by **Mansi Singhal** · [GitHub](https://github.com/MansiSinghal19)