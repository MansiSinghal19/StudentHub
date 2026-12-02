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

-- Login Din 6 mein banega. Tab tak ek temporary user se kaam chalayenge.
INSERT INTO users (name, email, password_hash)
VALUES ('Dev User', 'dev@studenthub.local', 'placeholder');