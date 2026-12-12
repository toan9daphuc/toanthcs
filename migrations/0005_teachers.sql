CREATE TABLE teachers (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);

ALTER TABLE sessions RENAME TO previous_sessions;
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('student', 'admin', 'teacher')),
  student_id TEXT REFERENCES students(id),
  expires_at INTEGER NOT NULL,
  teacher_id TEXT REFERENCES teachers(id)
);
INSERT INTO sessions (token_hash, role, student_id, expires_at)
  SELECT token_hash, role, student_id, expires_at FROM previous_sessions;
DROP TABLE previous_sessions;
CREATE INDEX sessions_expires ON sessions(expires_at);
CREATE INDEX sessions_teacher ON sessions(teacher_id);

ALTER TABLE lessons ADD COLUMN teacher_id TEXT REFERENCES teachers(id);
ALTER TABLE questions ADD COLUMN teacher_id TEXT REFERENCES teachers(id);
ALTER TABLE exams ADD COLUMN teacher_id TEXT REFERENCES teachers(id);
ALTER TABLE exams ADD COLUMN published_questions TEXT;

CREATE TABLE admin_audit (
  id INTEGER PRIMARY KEY,
  action TEXT NOT NULL,
  target TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);
