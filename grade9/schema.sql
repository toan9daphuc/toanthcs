CREATE TABLE students (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  class_name TEXT NOT NULL,
  salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);

CREATE TABLE lessons (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  topic TEXT NOT NULL,
  content TEXT NOT NULL,
  published INTEGER NOT NULL DEFAULT 0 CHECK (published IN (0, 1))
, volume INTEGER CHECK (volume IN (1, 2)), position INTEGER CHECK (position > 0), label TEXT, teacher_id TEXT REFERENCES teachers(id), revision INTEGER NOT NULL DEFAULT 0, deleted_at INTEGER, drawings TEXT NOT NULL DEFAULT '{}');

CREATE TABLE progress (
  student_id TEXT NOT NULL REFERENCES students(id),
  lesson_id TEXT NOT NULL REFERENCES lessons(id),
  completed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (student_id, lesson_id)
);

CREATE TABLE request_limits (
  key TEXT PRIMARY KEY,
  window INTEGER NOT NULL,
  hits INTEGER NOT NULL
);

CREATE TABLE questions (
  id TEXT PRIMARY KEY,
  topic TEXT NOT NULL,
  prompt TEXT NOT NULL,
  choices TEXT NOT NULL,
  correct INTEGER NOT NULL CHECK (correct BETWEEN 0 AND 3),
  explanation TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
, level INTEGER NOT NULL DEFAULT 1 CHECK (level BETWEEN 1 AND 3), short_answer TEXT, hint TEXT NOT NULL DEFAULT '', practice INTEGER NOT NULL DEFAULT 1 CHECK (practice IN (0, 1)), lesson_id TEXT REFERENCES lessons(id), teacher_id TEXT REFERENCES teachers(id), essay INTEGER NOT NULL DEFAULT 0 CHECK (essay IN (0, 1)), lesson_application INTEGER NOT NULL DEFAULT 0 CHECK (lesson_application IN (0, 1)), accepted_answers TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(accepted_answers)), deleted_at INTEGER, recognition INTEGER NOT NULL DEFAULT 0 CHECK (recognition IN (0, 1)), drawing TEXT NOT NULL DEFAULT '[]');

CREATE TABLE exams (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  minutes INTEGER NOT NULL CHECK (minutes BETWEEN 1 AND 180),
  question_ids TEXT NOT NULL,
  published INTEGER NOT NULL CHECK (published IN (0, 1))
, teacher_id TEXT REFERENCES teachers(id), published_questions TEXT, bank_only INTEGER NOT NULL DEFAULT 0 CHECK (bank_only IN (0, 1)), bank_revision INTEGER, bank_preview INTEGER NOT NULL DEFAULT 0, deleted_at INTEGER, paper_notes TEXT, drawings TEXT NOT NULL DEFAULT '{}');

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
, draft TEXT NOT NULL DEFAULT '{}', auto_score REAL, essay_max REAL NOT NULL DEFAULT 0, draft_drawings TEXT NOT NULL DEFAULT '{}', drawings TEXT NOT NULL DEFAULT '{}', essay_reviews TEXT NOT NULL DEFAULT '[]', grading_revision INTEGER NOT NULL DEFAULT 0, essay_ai_started_at INTEGER, essay_ai_reviews TEXT);

CREATE INDEX attempts_student ON attempts(student_id, exam_id, submitted_at);

CREATE UNIQUE INDEX attempts_open ON attempts(student_id, exam_id) WHERE submitted_at IS NULL;

CREATE TABLE teachers (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('student', 'admin', 'teacher')),
  student_id TEXT REFERENCES students(id),
  expires_at INTEGER NOT NULL,
  teacher_id TEXT REFERENCES teachers(id)
);

CREATE INDEX sessions_expires ON sessions(expires_at);

CREATE INDEX sessions_teacher ON sessions(teacher_id);

CREATE TABLE admin_audit (
  id INTEGER PRIMARY KEY,
  action TEXT NOT NULL,
  target TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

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

CREATE INDEX questions_lesson_practice ON questions(lesson_id, lesson_application) WHERE practice = 1 AND active = 1;

CREATE TABLE lesson_submissions (
  student_id TEXT NOT NULL REFERENCES students(id),
  lesson_id TEXT NOT NULL REFERENCES lessons(id),
  revision INTEGER NOT NULL,
  exercise TEXT NOT NULL,
  answer TEXT NOT NULL,
  submitted_at INTEGER NOT NULL DEFAULT (unixepoch()), feedback TEXT,
  PRIMARY KEY (student_id, lesson_id, revision, exercise)
);

CREATE TABLE lesson_resume (
  student_id TEXT NOT NULL REFERENCES students(id),
  lesson_id TEXT NOT NULL REFERENCES lessons(id),
  revision INTEGER NOT NULL,
  position INTEGER NOT NULL,
  drafts TEXT NOT NULL,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (student_id, lesson_id)
);
