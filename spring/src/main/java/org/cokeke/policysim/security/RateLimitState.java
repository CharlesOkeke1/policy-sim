package org.cokeke.policysim.security;

import java.time.LocalDateTime;
public record RateLimitState(int triesLeft, LocalDateTime expiry) {}
