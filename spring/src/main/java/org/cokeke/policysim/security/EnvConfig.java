package org.cokeke.policysim.security;

import io.github.cdimascio.dotenv.Dotenv;
import org.cokeke.policysim.common.Environment;

public class EnvConfig {
    public static final String DIR = Environment.IS_PRODUCTION ? "/app" : "./";
    private static final Dotenv dotenv = Dotenv.configure()
            .directory("/app")
            .filename(".env")
            .load();

    public static String get(String key) {
        return dotenv.get(key, System.getenv(key));
    }
}