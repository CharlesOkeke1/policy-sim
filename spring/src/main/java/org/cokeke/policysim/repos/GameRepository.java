package org.cokeke.policysim.repos;

import org.cokeke.policysim.dtos.ProfileStats;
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
}
