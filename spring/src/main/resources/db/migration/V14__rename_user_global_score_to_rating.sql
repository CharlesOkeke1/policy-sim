BEGIN;
    ALTER TABLE users RENAME COLUMN global_score TO rating;
COMMIT;