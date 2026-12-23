CREATE TABLE study_2027 (
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  unit INTEGER NOT NULL CHECK (unit BETWEEN 1 AND 44),
  score REAL CHECK (score BETWEEN 0 AND 10),
  note TEXT NOT NULL,
  completed INTEGER NOT NULL,
  review INTEGER NOT NULL,
  PRIMARY KEY (student_id, unit)
);
