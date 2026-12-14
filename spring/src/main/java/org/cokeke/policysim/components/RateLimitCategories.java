package org.cokeke.policysim.components;

import java.time.Duration;
import java.util.Map;

public class RateLimitCategories {
    public static final Duration WINDOW = Duration.ofMinutes(5);

    // Max requests for each category within the WINDOW duration
    public static final Map<String, Integer> categories = Map.of(
        "au", 10, // Authentication
        "db", 30, // Dashboard
        "gm", 60, // Game Management
        "pr", 20, // Profile
        "pw", 2, // Password 
        "pu", 10000  // Public
    );
}
