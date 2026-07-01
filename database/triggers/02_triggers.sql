-- =========================================
-- FILE: database/triggers/02_triggers.sql
-- PURPOSE: Automatically manage timestamp columns.
-- =========================================

-- =========================================
-- FUNCTION: set_updated_at()
-- Generic function that sets updated_at = now() whenever a row is updated.
-- Reused by users, boards, lists, and tasks tables.
-- =========================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Attach the generic "updated_at" trigger to every table that has that column.
DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_boards_updated_at ON boards;
CREATE TRIGGER trg_boards_updated_at
    BEFORE UPDATE ON boards
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_lists_updated_at ON lists;
CREATE TRIGGER trg_lists_updated_at
    BEFORE UPDATE ON lists
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_tasks_updated_at ON tasks;
CREATE TRIGGER trg_tasks_updated_at
    BEFORE UPDATE ON tasks
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

-- =========================================
-- FUNCTION: set_task_completed_at()
-- Business rule:
--   - When a task's status changes TO 'Done', set completed_at = now().
--   - When a task's status changes FROM 'Done' to anything else,
--     reset completed_at back to NULL.
-- =========================================
CREATE OR REPLACE FUNCTION set_task_completed_at()
RETURNS TRIGGER AS $$
BEGIN
    -- Status just became "Done"
    IF NEW.status = 'Done' AND (OLD.status IS DISTINCT FROM 'Done') THEN
        NEW.completed_at = CURRENT_TIMESTAMP;
    END IF;

    -- Status moved away from "Done" to something else
    IF NEW.status <> 'Done' AND OLD.status = 'Done' THEN
        NEW.completed_at = NULL;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_tasks_completed_at ON tasks;
CREATE TRIGGER trg_tasks_completed_at
    BEFORE UPDATE ON tasks
    FOR EACH ROW
    EXECUTE FUNCTION set_task_completed_at();

-- Also handle the case where a task is INSERTED directly with status = 'Done'
CREATE OR REPLACE FUNCTION set_task_completed_at_on_insert()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'Done' THEN
        NEW.completed_at = CURRENT_TIMESTAMP;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_tasks_completed_at_insert ON tasks;
CREATE TRIGGER trg_tasks_completed_at_insert
    BEFORE INSERT ON tasks
    FOR EACH ROW
    EXECUTE FUNCTION set_task_completed_at_on_insert();
