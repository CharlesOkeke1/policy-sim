package org.cokeke.policysim.dtos;

public record ReportStats(
    double firstProductivity,
    double firstLastInflation,
    double firstUnemployment,
    double firstDebtToOutput,
    double firstStability,
    double lastProductivity,
    double lastLastInflation,
    double lastUnemployment,
    double lastDebtToOutput,
    double lastStability
) {}