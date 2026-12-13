CREATE TABLE lesson_resume (
  student_id TEXT NOT NULL REFERENCES students(id),
  lesson_id TEXT NOT NULL REFERENCES lessons(id),
  revision INTEGER NOT NULL,
  position INTEGER NOT NULL,
  drafts TEXT NOT NULL,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (student_id, lesson_id)
);

ALTER TABLE lesson_submissions ADD COLUMN feedback TEXT;
