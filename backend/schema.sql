CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE courses (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(150) NOT NULL,
  code VARCHAR(30),
  instructor VARCHAR(100),
  credits NUMERIC(4,1),
  semester VARCHAR(20)
);

CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  priority VARCHAR(10) DEFAULT 'medium',
  due_date DATE,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE timetable_entries (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day VARCHAR(15) NOT NULL,
  course VARCHAR(150) NOT NULL,
  teacher VARCHAR(100),
  start_time TIME,
  end_time TIME,
  room VARCHAR(50)
);

CREATE TABLE attendance_records (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  record_id VARCHAR(100) NOT NULL,
  date DATE NOT NULL,
  course VARCHAR(150) NOT NULL,
  status VARCHAR(15) NOT NULL CHECK (status IN ('Present', 'Absent', 'No Class')),
  UNIQUE (user_id, record_id)
);

CREATE TABLE notes (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(20) NOT NULL,
  course_id INT REFERENCES courses(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  content TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE calendar_events (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  event_date DATE NOT NULL,
  reminder INT DEFAULT 1
);

-- Indexes keep per-user queries fast as data grows
CREATE INDEX idx_tasks_user ON tasks(user_id);
CREATE INDEX idx_courses_user ON courses(user_id);
CREATE INDEX idx_timetable_user ON timetable_entries(user_id);
CREATE INDEX idx_attendance_user_date ON attendance_records(user_id, date);
CREATE INDEX idx_notes_user ON notes(user_id);
CREATE INDEX idx_events_user_date ON calendar_events(user_id, event_date);