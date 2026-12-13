CREATE TABLE IF NOT EXISTS lesson_submissions (
  student_id TEXT NOT NULL REFERENCES students(id),
  lesson_id TEXT NOT NULL REFERENCES lessons(id),
  revision INTEGER NOT NULL,
  exercise TEXT NOT NULL,
  answer TEXT NOT NULL,
  submitted_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (student_id, lesson_id, revision, exercise)
);
