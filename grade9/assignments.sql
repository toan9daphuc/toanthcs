CREATE TABLE study_approvals (
  teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  unit INTEGER NOT NULL CHECK(unit BETWEEN 1 AND 44),
  version TEXT NOT NULL,
  approved_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY(teacher_id, unit)
);
CREATE TABLE study_assignments (
  teacher_id TEXT NOT NULL,
  unit INTEGER NOT NULL,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  assigned_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY(teacher_id, unit, student_id),
  FOREIGN KEY(teacher_id, unit) REFERENCES study_approvals(teacher_id, unit) ON DELETE CASCADE
);
CREATE INDEX assigned_student ON study_assignments(student_id, unit);
