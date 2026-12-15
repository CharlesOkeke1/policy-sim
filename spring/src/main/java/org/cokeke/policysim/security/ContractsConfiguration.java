package org.cokeke.policysim.security;

import org.cokeke.policysim.common.JacksonConfiguration;
import org.cokeke.policysimcontracts.GameContractService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.util.Base64;


@Configuration
public class ContractsConfiguration {
    @Bean
    public GameContractService gameContractService() {
        byte[] secret = Base64.getDecoder()
                .decode(EnvConfig.get("CONTRACTS_SECRET"));

        return new GameContractService(
            secret,
            JacksonConfiguration.objectMapper(),
            "spring-backend",
            "game-engine",
            300
        );
    }
}