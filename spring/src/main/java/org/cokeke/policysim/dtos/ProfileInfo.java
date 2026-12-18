package org.cokeke.policysim.dtos;

import java.time.LocalDateTime;
import java.util.List;

public record ProfileInfo(LocalDateTime createdAt, List<ProfileStats> stats) {}
