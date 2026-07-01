-- =========================================
-- FILE: database/sql/01_schema.sql
-- PURPOSE: Create database schema for the Trello-like backend.
-- Run this AFTER creating the database itself.
-- =========================================

-- Enable the pgcrypto extension so we can use gen_random_uuid() if needed.
-- We use SERIAL (integer) primary keys here for simplicity (beginner friendly),
-- but this extension is left enabled in case you want to switch to UUIDs later.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =========================================
-- ENUM TYPES
-- =========================================

-- Status of a Task. Using an ENUM guarantees only these 3 values are allowed.
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'task_status') THEN
        CREATE TYPE task_status AS ENUM ('Pending', 'In Progress', 'Done');
    END IF;
END$$;

-- =========================================
-- TABLE: users
-- =========================================
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL, -- stores the bcrypt hash, never plain text
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- TABLE: boards
-- A board belongs to one user (the owner).
-- =========================================
CREATE TABLE IF NOT EXISTS boards (
    id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- TABLE: lists
-- A list belongs to one board.
-- =========================================
CREATE TABLE IF NOT EXISTS lists (
    id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    board_id INTEGER NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- TABLE: tasks
-- A task belongs to one list.
-- =========================================
CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    status task_status NOT NULL DEFAULT 'Pending',
    list_id INTEGER NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
    completed_at TIMESTAMP, -- set automatically by trigger when status = 'Done'
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- INDEXES
-- Speed up the most common lookups and filters.
-- =========================================
CREATE INDEX IF NOT EXISTS idx_boards_user_id ON boards(user_id);
CREATE INDEX IF NOT EXISTS idx_lists_board_id ON lists(board_id);
CREATE INDEX IF NOT EXISTS idx_tasks_list_id ON tasks(list_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);

-- The trigram index below requires the pg_trgm extension (must be created first).
CREATE EXTENSION IF NOT EXISTS pg_trgm;
-- Index to speed up ILIKE searches on task title
CREATE INDEX IF NOT EXISTS idx_tasks_title_trgm ON tasks USING gin (title gin_trgm_ops);
