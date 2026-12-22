package org.cokeke.policysim.dtos;

import java.util.List;

public record PaginatedLeaderboardDTO(List<LeaderboardDTO> leaderboard, int users, LeaderboardDTO user, LeaderboardDTO previousUser){}
