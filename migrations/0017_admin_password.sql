CREATE TABLE admin_password (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  salt TEXT,
  password_hash TEXT,
  CHECK ((salt IS NULL) = (password_hash IS NULL))
);
INSERT INTO admin_password (id) VALUES (1);
