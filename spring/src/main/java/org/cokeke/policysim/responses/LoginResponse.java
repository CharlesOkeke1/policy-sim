package org.cokeke.policysim.responses;

import java.time.LocalDateTime;
import org.cokeke.policysim.models.Role;

public record LoginResponse(Long id, String email, String name, String sessionHash, LocalDateTime sessionExpirationTime,
    String refreshToken, LocalDateTime sessionStartTime, Long sessionId, Role role
) {}