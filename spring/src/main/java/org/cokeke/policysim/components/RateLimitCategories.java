package org.cokeke.policysim.components;

import java.time.Duration;
import java.util.Map;

public class RateLimitCategories {
    public static final Duration WINDOW = Duration.ofMinutes(5);

    // Max requests for each category within the WINDOW duration
    public static final Map<String, Integer> categories = Map.of(
        "au", 1000, // Authentication 12
        "db", 3000, // Dashboard 30
        "gm", 1000, // Game Management 50
        "pr", 1000, // Profile 20
        "pw", 200, // Password 2
        "pu", 10000  // Public // 30
    );
}
