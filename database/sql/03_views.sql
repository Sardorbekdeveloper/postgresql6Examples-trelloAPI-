-- =========================================
-- FILE: database/sql/03_views.sql
-- PURPOSE: Helpful views used by the statistics endpoints.
-- =========================================

-- View: board_task_stats
-- Aggregates task counts and percentages per board.
CREATE OR REPLACE VIEW board_task_stats AS
SELECT
    b.id AS board_id,
    b.title AS board_title,
    COUNT(t.id) AS total_tasks,
    COUNT(t.id) FILTER (WHERE t.status = 'Pending') AS pending_tasks,
    COUNT(t.id) FILTER (WHERE t.status = 'In Progress') AS in_progress_tasks,
    COUNT(t.id) FILTER (WHERE t.status = 'Done') AS done_tasks
FROM boards b
LEFT JOIN lists l ON l.board_id = b.id
LEFT JOIN tasks t ON t.list_id = l.id
GROUP BY b.id, b.title;

-- View: list_task_stats
-- Aggregates task counts and percentages per list.
CREATE OR REPLACE VIEW list_task_stats AS
SELECT
    l.id AS list_id,
    l.title AS list_title,
    l.board_id AS board_id,
    COUNT(t.id) AS total_tasks,
    COUNT(t.id) FILTER (WHERE t.status = 'Pending') AS pending_tasks,
    COUNT(t.id) FILTER (WHERE t.status = 'In Progress') AS in_progress_tasks,
    COUNT(t.id) FILTER (WHERE t.status = 'Done') AS done_tasks
FROM lists l
LEFT JOIN tasks t ON t.list_id = l.id
GROUP BY l.id, l.title, l.board_id;
