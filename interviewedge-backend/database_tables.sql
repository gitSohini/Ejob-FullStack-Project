-- ============================================================
-- InterviewEdge AI — Database Setup
-- Step 1: Open phpMyAdmin
-- Step 2: Create database: interviewedge
-- Step 3: Paste this entire file into the SQL tab → click Go
-- ============================================================

-- ── Table 1: users ───────────────────────────────────────────
CREATE TABLE users (
    id             BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name           VARCHAR(255)                              NOT NULL,
    email          VARCHAR(255)                              NOT NULL UNIQUE,
    password       VARCHAR(255)                              NOT NULL,
    role           ENUM('user','admin')     NOT NULL DEFAULT 'user',
    status         ENUM('active','disabled') NOT NULL DEFAULT 'active',
    plan           ENUM('free','pro','enterprise') NOT NULL DEFAULT 'free',
    remember_token VARCHAR(100)                              NULL,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Seed a default admin account (password: Admin@1234)
INSERT INTO users (name, email, password, role, status, plan) VALUES
('Admin', 'admin@interviewedge.com', '$2y$12$rBNEpGh5A6/r8HqNbVyMueVGQ/L8EFyv8xCPRidJG.jmBjdnCuHsS', 'admin', 'active', 'enterprise');

-- ── Table 2: personal_access_tokens (Sanctum) ────────────────
CREATE TABLE personal_access_tokens (
    id             BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tokenable_type VARCHAR(255)  NOT NULL,
    tokenable_id   BIGINT UNSIGNED NOT NULL,
    name           VARCHAR(255)  NOT NULL,
    token          VARCHAR(64)   NOT NULL UNIQUE,
    abilities      TEXT          NULL,
    last_used_at   TIMESTAMP     NULL,
    expires_at     TIMESTAMP     NULL,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX personal_access_tokens_tokenable_index (tokenable_type, tokenable_id)
);

-- ── Table 3: interview_sessions ──────────────────────────────
CREATE TABLE interview_sessions (
    id                     BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id                BIGINT UNSIGNED NOT NULL,
    role                   VARCHAR(100)    NOT NULL,
    sections               TEXT            NOT NULL,
    current_section_index  INT             NOT NULL DEFAULT 0,
    total_score            INT             NOT NULL DEFAULT 0,
    questions_answered     INT             NOT NULL DEFAULT 0,
    status                 VARCHAR(20)     NOT NULL DEFAULT 'active',
    weak_area_report       TEXT            NULL,
    created_at             TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at             TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ── Table 4: questions ───────────────────────────────────────
CREATE TABLE questions (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    session_id      BIGINT UNSIGNED NOT NULL,
    section         VARCHAR(100)    NOT NULL,
    section_index   INT             NOT NULL DEFAULT 0,
    question_number INT             NOT NULL DEFAULT 1,
    question_text   TEXT            NOT NULL,
    user_answer     TEXT            NULL,
    score           INT             NULL,
    grade           VARCHAR(50)     NULL,
    feedback        TEXT            NULL,
    strengths       TEXT            NULL,
    improvements    TEXT            NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES interview_sessions(id) ON DELETE CASCADE
);

-- ── Table 5: profiles ────────────────────────────────────────
CREATE TABLE profiles (
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id     BIGINT UNSIGNED NOT NULL UNIQUE,
    bio         TEXT            NULL,
    target_role VARCHAR(100)    NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ── Table 6: experience_feedback ──────────────────────────────
-- Stores the user's feedback about their experience using the app
-- (separate from the AI's per-answer interview scoring/feedback).
CREATE TABLE experience_feedback (
    id           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id      BIGINT UNSIGNED NOT NULL,
    session_id   BIGINT UNSIGNED NULL,
    rating       TINYINT UNSIGNED NOT NULL,   -- 1 to 5 stars
    comments     TEXT            NULL,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (session_id) REFERENCES interview_sessions(id) ON DELETE SET NULL
);

-- ============================================================
-- If upgrading an existing database (already has users table):
-- Run these ALTER statements instead of CREATE TABLE users:
-- ============================================================
-- ALTER TABLE users ADD COLUMN role   ENUM('user','admin')          NOT NULL DEFAULT 'user'   AFTER email;
-- ALTER TABLE users ADD COLUMN status ENUM('active','disabled')     NOT NULL DEFAULT 'active' AFTER role;
-- ALTER TABLE users ADD COLUMN plan   ENUM('free','pro','enterprise') NOT NULL DEFAULT 'free'  AFTER status;

-- ── Table 7: resumes ──────────────────────────────────────────
CREATE TABLE resumes (
    id             BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id        BIGINT UNSIGNED NOT NULL,
    file_name      VARCHAR(255)    NOT NULL,
    file_path      VARCHAR(500)    NOT NULL,
    extracted_text LONGTEXT        NULL,
    overall_score  TINYINT UNSIGNED NULL,
    analysis       JSON            NULL,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ── Table 7: resume_analyses ──────────────────────────────────────
CREATE TABLE resume_analyses (
    id             BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id        BIGINT UNSIGNED NOT NULL,
    filename       VARCHAR(255)    NOT NULL,
    role           VARCHAR(100)    NOT NULL DEFAULT 'Software Developer',
    overall_score  TINYINT UNSIGNED NOT NULL DEFAULT 0,
    summary        TEXT            NULL,
    result         LONGTEXT        NOT NULL,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
