package org.cokeke.policysim.repos;

import org.springframework.boot.webmvc.autoconfigure.WebMvcProperties.Apiversion.Use;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import io.lettuce.core.dynamic.annotation.Param;
import jakarta.transaction.Transactional;

import java.util.List;
import java.util.Optional;

import org.cokeke.policysim.dtos.LeaderboardDTO;
import org.cokeke.policysim.dtos.UserRatingDTO;
import org.cokeke.policysim.models.User;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByUsername(String username);

    // Need to add delete on cascade to tokens and app sessions so that JPA delete by id does everything at once
    @Modifying
    @Transactional
    @Query(value = """
        WITH deleted_tokens AS (
            DELETE FROM tokens WHERE user_id = :userId
        ),
        deleted_sessions AS (
            DELETE FROM app_sessions WHERE user_id = :userId
        ),
        deleted_emails AS (
            DELETE FROM emails WHERE user_id = :userId
        )
        DELETE FROM users WHERE id = :userId
        """, nativeQuery = true)
    int deleteAccount(@Param("userId") Long userId);


    @Query(value = """
        WITH ranked_games AS (
            SELECT
                g.user_id,
                COUNT(*) AS no_ranked_games
            FROM games g
            WHERE g.server_issues_seed = TRUE
            GROUP BY g.user_id
        ),
        finished_first_games AS (
            SELECT
                g.user_id,
                COUNT(*) AS first_games
            FROM games g
            WHERE g.server_issues_seed = TRUE
            AND g.rank = 1
            GROUP BY g.user_id
        ),
        historical_ranked_scores AS (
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
            AND g.start_date <= NOW() - INTERVAL '7 days'
        ),
        historical_score_groups AS (
            SELECT
                user_id,
                global_score,
                CASE
                    WHEN rn <= CEIL(total * 0.20) THEN 1
                    WHEN rn <= CEIL(total * 0.50) THEN 2
                    ELSE 3
                END AS score_group
            FROM historical_ranked_scores
        ),
        historical_ratings AS (
            SELECT
                user_id,
                (
                    COALESCE(AVG(global_score) FILTER (WHERE score_group = 1), 0) * 0.33 +
                    COALESCE(AVG(global_score) FILTER (WHERE score_group = 2), 0) * 0.33 +
                    COALESCE(AVG(global_score) FILTER (WHERE score_group = 3), 0) * 0.33
                ) AS seven_days_ago
            FROM historical_score_groups
            GROUP BY user_id
        )
        SELECT
            u.id,
            u.username,
            u.rating,
            rg.no_ranked_games,
            ff.first_games,
            COALESCE(hr.seven_days_ago, 0) AS seven_days_ago,
            ROW_NUMBER() OVER (ORDER BY u.rating DESC) AS rank
        FROM users u
        LEFT JOIN ranked_games rg ON rg.user_id = u.id
        LEFT JOIN finished_first_games ff ON ff.user_id = u.id
        LEFT JOIN historical_ratings hr ON hr.user_id = u.id
        ORDER BY u.rating DESC;
    """, nativeQuery = true)
    Optional<List<LeaderboardDTO>> getRankedUsers();

    @Query(value = """
        SELECT rankUsers();
    """, nativeQuery = true)
    void rateUsers();

    @Query(value = """
        SELECT * FROM users u
        WHERE u.username ILIKE '%' || :search || '%'
        ORDER BY u.username ASC
        -- LIMIT 5
        ;
    """, nativeQuery = true)
    Optional<List<User>> searchUsers(@Param("search") String search);

    @Query(value = """
        SELECT global_score
        FROM games
        WHERE user_id = :userId 
    """, nativeQuery = true)
    Optional<List<Double>> getScores(@Param("userId") Long userId);
}