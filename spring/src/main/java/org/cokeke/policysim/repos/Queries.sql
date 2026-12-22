-- Ranking function
CREATE OR REPLACE FUNCTION rankUsers()
RETURNS VOID
LANGUAGE plpgsql
AS $$
BEGIN
    WITH ranked_scores AS (
        SELECT
            g.user_id,
            g.global_score,
            ROW_NUMBER() OVER (
                PARTITION BY g.user_id
                ORDER BY g.global_score DESC
            ) AS rn,
            COUNT(*) OVER (
                PARTITION BY g.user_id
            ) AS total
        FROM games g
        WHERE g.server_issues_seed = TRUE
    ),
    score_groups AS (
        SELECT
            user_id,
            global_score,
            CASE
                WHEN rn <= CEIL(total * 0.20) THEN 1
                WHEN rn <= CEIL(total * 0.50) THEN 2
                ELSE 3
            END AS score_group
        FROM ranked_scores
    ),
    user_ratings AS (
        SELECT
            user_id,
            COALESCE(AVG(global_score) FILTER (WHERE score_group = 1), 0) * 0.33 +
            COALESCE(AVG(global_score) FILTER (WHERE score_group = 2), 0) * 0.33 +
            COALESCE(AVG(global_score) FILTER (WHERE score_group = 3), 0) * 0.33
            AS rating
        FROM score_groups
        GROUP BY user_id
    )
    UPDATE users u
    SET rating = COALESCE(ur.rating, 0)
    FROM user_ratings ur
    WHERE u.id = ur.user_id;

    UPDATE users
    SET rating = 0
    WHERE id NOT IN (
        SELECT DISTINCT user_id
        FROM games
        WHERE server_issues_seed = TRUE
    );
END;
$$;