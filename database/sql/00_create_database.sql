-- =========================================
-- FILE: database/sql/00_create_database.sql
-- PURPOSE: Create the database itself.
-- NOTE: Run this file while connected to the default "postgres" database,
--       NOT while connected to "trello_clone" (you cannot create a database
--       you are currently connected to).
--
-- Example:
--   psql -U postgres -f database/sql/00_create_database.sql
-- =========================================

-- Drop the database first if you want a totally clean start (optional).
-- DROP DATABASE IF EXISTS trello_clone;

CREATE DATABASE trello_clone;
