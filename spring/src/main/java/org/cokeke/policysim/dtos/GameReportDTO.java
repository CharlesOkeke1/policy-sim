package org.cokeke.policysim.dtos;

import java.util.List;

public record GameReportDTO(List<PolicyCount> policyCount, ReportStats stats) {}
