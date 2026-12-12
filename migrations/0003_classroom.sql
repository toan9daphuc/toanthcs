ALTER TABLE lessons ADD COLUMN volume INTEGER CHECK (volume IN (1, 2));
ALTER TABLE lessons ADD COLUMN position INTEGER CHECK (position > 0);

CREATE TABLE questions (
  id TEXT PRIMARY KEY,
  topic TEXT NOT NULL,
  prompt TEXT NOT NULL,
  choices TEXT NOT NULL,
  correct INTEGER NOT NULL CHECK (correct BETWEEN 0 AND 3),
  explanation TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);

CREATE TABLE exams (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  minutes INTEGER NOT NULL CHECK (minutes BETWEEN 1 AND 180),
  question_ids TEXT NOT NULL,
  published INTEGER NOT NULL CHECK (published IN (0, 1))
);

CREATE TABLE attempts (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(id),
  exam_id TEXT NOT NULL REFERENCES exams(id),
  title TEXT NOT NULL,
  questions TEXT NOT NULL,
  deadline INTEGER NOT NULL,
  submitted_at INTEGER,
  score INTEGER,
  answers TEXT
);
CREATE INDEX attempts_student ON attempts(student_id, exam_id, submitted_at);
CREATE UNIQUE INDEX attempts_open ON attempts(student_id, exam_id) WHERE submitted_at IS NULL;
