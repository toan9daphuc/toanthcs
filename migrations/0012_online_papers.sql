ALTER TABLE attempts ADD COLUMN auto_score REAL;
ALTER TABLE attempts ADD COLUMN essay_max REAL NOT NULL DEFAULT 0;

UPDATE exams SET published = 1
WHERE bank_only = 1 AND deleted_at IS NULL AND EXISTS (
  SELECT 1 FROM document_drafts d WHERE d.exam_id = exams.id AND d.teacher_id = exams.teacher_id AND d.approved = 1
);
