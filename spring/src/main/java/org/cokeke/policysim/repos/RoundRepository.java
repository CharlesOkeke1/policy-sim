package org.cokeke.policysim.repos;

import org.cokeke.policysim.dtos.MiniStats;
import org.cokeke.policysim.models.Round;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RoundRepository extends JpaRepository<Round, Long> {
    List<Round> findByGame_Id(Long gameId);
    
    @Query(value = "SELECT * FROM rounds WHERE game_id IN (SELECT id FROM games WHERE user_id = :userId)", nativeQuery = true)
    Optional<List<Round>> getUsersGamesWithTheirRounds(@Param ("userId") Long userId);

    @Query(value = """
    WITH rankedRounds AS (
        SELECT last_inflation, unemployment,
                household_wealth, government_debt,
                stability, round_rank, round_score,
                output,
                ROW_NUMBER() OVER (
                    PARTITION BY game_id
                    ORDER BY current_month DESC, id DESC
                ) AS rn
        FROM rounds
        WHERE game_id IN (
            SELECT id FROM games WHERE user_id = :userId AND start_date > CURRENT_TIMESTAMP - (:date * INTERVAL '1 day')
        )
        AND state_id IN (
            SELECT state_id FROM games WHERE user_id = :userId
        )
    ),
    lastVals AS (
        SELECT *
        FROM rankedRounds
        WHERE rn = 1
    )
    SELECT AVG(last_inflation) * 100 AS avg_inflation,
        AVG(unemployment) * 100 AS avg_unemployment,
        AVG(household_wealth) AS avg_household_wealth,
        AVG(government_debt) AS avg_government_debt,
        AVG(stability) AS avg_stability,
        AVG(round_rank) AS avg_round_rank,
        AVG(round_score) AS avg_round_score,
        AVG(output) AS avg_output
    FROM lastVals
    """, nativeQuery = true)
    Optional<MiniStats> getUserMiniStats(@Param ("userId") Long userId, @Param ("date") int date);
}
