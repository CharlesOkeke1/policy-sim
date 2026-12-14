package org.cokeke.policysim.common;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class JacksonConfiguration {

    @Bean
    public static ObjectMapper objectMapper() {
        return new ObjectMapper();
    }
}

