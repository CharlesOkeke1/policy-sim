package org.cokeke.policysim.dtos;

import java.math.BigDecimal;

public record MiniStats(
    Double avgInflation,
    Double avgUnemployment,
    Double avgHouseholdWealth,
    Double avgGovernmentDebt,
    Double avgStability,
    BigDecimal avgRoundRank,
    Double avgRoundScore,
    Double avgOutput
) {}