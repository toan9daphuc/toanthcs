ALTER TABLE questions ADD COLUMN essay INTEGER NOT NULL DEFAULT 0 CHECK (essay IN (0, 1));
ALTER TABLE exams ADD COLUMN bank_only INTEGER NOT NULL DEFAULT 0 CHECK (bank_only IN (0, 1));

CREATE TABLE document_drafts (
  id TEXT PRIMARY KEY,
  teacher_id TEXT NOT NULL REFERENCES teachers(id),
  filename TEXT NOT NULL,
  mime TEXT NOT NULL,
  title TEXT NOT NULL,
  minutes INTEGER NOT NULL CHECK (minutes BETWEEN 1 AND 180),
  questions TEXT NOT NULL CHECK (json_valid(questions)),
  revision INTEGER NOT NULL DEFAULT 0,
  approved INTEGER NOT NULL DEFAULT 0 CHECK (approved IN (0, 1)),
  exam_id TEXT UNIQUE,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX document_drafts_teacher ON document_drafts(teacher_id, updated_at DESC);

CREATE TABLE document_file_parts (
  draft_id TEXT NOT NULL REFERENCES document_drafts(id),
  part INTEGER NOT NULL,
  content BLOB NOT NULL,
  PRIMARY KEY (draft_id, part)
);
