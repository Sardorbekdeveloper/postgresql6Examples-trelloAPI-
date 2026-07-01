-- =========================================
-- FILE: database/seed/04_seed.sql
-- PURPOSE: Insert sample data so you can test the API immediately.
-- NOTE: The password hash below corresponds to the plain text password "Password123!"
--       hashed with bcrypt (10 salt rounds). You can log in with:
--       email: john@example.com
--       password: Password123!
-- =========================================

-- Clear existing data (useful when re-seeding during development)
TRUNCATE TABLE tasks, lists, boards, users RESTART IDENTITY CASCADE;

-- ---------- USERS ----------
INSERT INTO users (name, email, password) VALUES
('John Doe', 'john@example.com', '$2b$10$CwTycUXWue0Thq9StjUM0uJ8qFcXFAJiOd3sdcXINfb2sBM/G/Eyu'),
('Jane Smith', 'jane@example.com', '$2b$10$CwTycUXWue0Thq9StjUM0uJ8qFcXFAJiOd3sdcXINfb2sBM/G/Eyu');

-- ---------- BOARDS ----------
INSERT INTO boards (title, description, user_id) VALUES
('Website Redesign', 'Tasks related to redesigning the company website', 1),
('Mobile App Launch', 'Planning and tracking the new mobile app launch', 1),
('Marketing Campaign', 'Q3 marketing campaign planning board', 2);

-- ---------- LISTS ----------
INSERT INTO lists (title, board_id) VALUES
('Backlog', 1),
('In Development', 1),
('Done', 1),
('To Do', 2),
('Testing', 2),
('Released', 2),
('Ideas', 3);

-- ---------- TASKS ----------
INSERT INTO tasks (title, description, status, list_id) VALUES
('Design homepage mockup', 'Create a mockup for the new homepage in Figma', 'Done', 1),
('Set up CI/CD pipeline', 'Configure GitHub Actions for automatic deployment', 'In Progress', 2),
('Write unit tests for auth module', 'Cover register, login, and JWT logic', 'Pending', 2),
('Fix navbar responsiveness bug', 'Navbar breaks on screens smaller than 400px', 'Pending', 1),
('Deploy staging environment', 'Set up staging server for QA testing', 'Done', 3),
('Implement push notifications', 'Add Firebase push notification support', 'In Progress', 4),
('Write API documentation', 'Document all mobile API endpoints', 'Pending', 4),
('Test login flow on iOS', 'Manual QA pass for login on iOS devices', 'Pending', 5),
('Submit app to App Store', 'Final submission for review', 'Pending', 6),
('Brainstorm campaign slogans', 'Generate at least 10 slogan ideas', 'In Progress', 7);
