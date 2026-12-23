CREATE TABLE study_photos (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  teacher_id TEXT NOT NULL REFERENCES teachers(id),
  unit INTEGER NOT NULL,
  question INTEGER NOT NULL,
  prompt TEXT NOT NULL,
  rubric TEXT NOT NULL,
  maximum REAL NOT NULL,
  image TEXT NOT NULL,
  created INTEGER NOT NULL DEFAULT (unixepoch()),
  ai_state TEXT NOT NULL DEFAULT 'pending',
  ai_score REAL,
  ai_feedback TEXT,
  score REAL,
  feedback TEXT,
  reviewed INTEGER,
  revision INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX study_photo_teacher ON study_photos(teacher_id, reviewed, created);
CREATE INDEX study_photo_student ON study_photos(student_id, created);
