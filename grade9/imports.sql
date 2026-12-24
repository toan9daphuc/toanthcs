CREATE TABLE study_imports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  tasks TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1,
  approved INTEGER
);
CREATE INDEX import_owner ON study_imports(teacher_id, id);
CREATE TABLE study_recipients (
  paper INTEGER NOT NULL REFERENCES study_imports(id) ON DELETE CASCADE,
  student TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  revision INTEGER NOT NULL,
  PRIMARY KEY(paper, student)
);
CREATE INDEX import_student ON study_recipients(student, paper);
ALTER TABLE study_photos ADD COLUMN imported_title TEXT;
