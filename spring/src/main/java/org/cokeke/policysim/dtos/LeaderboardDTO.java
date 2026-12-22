package org.cokeke.policysim.dtos;

public record LeaderboardDTO(
    Long id,
    String username,
    Double rating,
    Long noRankedGames,
    Long firstGames,
    Double sevenDaysAgo,
    Long rank
) {}