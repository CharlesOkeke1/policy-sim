package org.cokeke.policysim.repos;

import org.cokeke.policysim.dtos.PolicyCount;
import org.cokeke.policysim.dtos.ProfileStats;
import org.cokeke.policysim.dtos.ReportStats;
import org.cokeke.policysim.models.Game;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;

import io.lettuce.core.dynamic.annotation.Param;

@Repository
public interface GameRepository extends JpaRepository<Game, Long> {
    List<Game> findByCompleted(Boolean status);
    List<Game> findByUser_Id(Long userId);

    @Query(value = """
        SELECT
            state_id,
            COUNT(*) AS city_games,
            MIN(rank) AS best_rank,
            MAX(score) AS best_score
        FROM games
        WHERE user_id = :userId
        GROUP BY state_id;

    """, nativeQuery = true)
    Optional<List<ProfileStats>> getProfileStats(@Param ("userId") Long userId);

    @Query(value = """
        WITH state_id AS (
            SELECT games.state_id
            FROM games
            WHERE id = :gameId
        ),
        
        game_rounds AS (
            SELECT r.* FROM rounds r
            JOIN state_id si ON r.state_id = si.state_id
            WHERE game_id = :gameId
            AND r.state_id = si.state_id
        ),

        policies AS (
            SELECT gr.policy, COUNT(*) AS policy_count
            FROM game_rounds gr
            GROUP BY gr.policy
        )
        
        SELECT * FROM policies;
    """, nativeQuery = true)
    Optional<List<PolicyCount>> getPolicyCount(@Param ("gameId") Long gameId);

    @Query(value = """
        WITH state_id AS (
            SELECT state_id
            FROM games
            WHERE id = :gameId
        ),
        
        game_rounds AS (
            SELECT r.* FROM rounds r
            JOIN state_id si ON r.state_id = si.state_id
            WHERE game_id = :gameId
            AND r.state_id = si.state_id
        ),

        first_month AS (
            SELECT
                productivity AS first_productivity,
                last_inflation AS first_last_inflation,
                unemployment AS first_unemployment,
                COALESCE(government_debt, 0) / COALESCE(output, 1) AS first_debt_to_output,
                stability AS first_stability
            FROM game_rounds gr
            ORDER BY gr.current_month ASC
            LIMIT 1
        ),

        last_month AS (
            SELECT
                productivity AS last_productivity,
                last_inflation AS last_last_inflation,
                unemployment AS last_unemployment,
                COALESCE(government_debt, 0) / COALESCE(output, 1) AS last_debt_to_output,
                stability AS last_stability
            FROM game_rounds gr
            ORDER BY gr.current_month DESC
            LIMIT 1
        )

        SELECT * FROM first_month, last_month;

    """, nativeQuery = true)
    Optional<ReportStats> getReportStats(@Param ("gameId") Long gameId);

    @Query(value = """
        WITH like_games AS (
            SELECT DISTINCT ON (user_id) *
            FROM games
            WHERE state_id = :city
            AND difficulty = :difficulty
            ORDER BY user_id, score DESC
        ),
        no_like_games AS (
            SELECT COUNT(*) AS total 
            FROM like_games
        ),
        games_better AS (
            SELECT (COUNT(*) + 1) AS score
            FROM like_games lg
            WHERE lg.score > :score
        )
            
        SELECT ((nlg.total - gb.score)::DOUBLE PRECISION / nlg.total) AS score
        FROM no_like_games nlg, games_better gb;
        """, nativeQuery = true)
    Double rankGame(
        @Param("score") double score,
        @Param("difficulty") String difficulty,
        @Param("city") String city
    );
}
