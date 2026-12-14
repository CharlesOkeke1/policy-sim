package org.cokeke.policysim.external;

import java.time.Duration;
import java.time.LocalDateTime;

import org.cokeke.policysim.common.JacksonConfiguration;
import org.cokeke.policysim.components.RateLimitCategories;
import org.cokeke.policysim.security.EnvConfig;
import org.cokeke.policysim.security.RateLimitState;
import org.springframework.beans.factory.DisposableBean;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import io.lettuce.core.RedisClient;
import io.lettuce.core.api.StatefulRedisConnection;
import io.lettuce.core.api.sync.RedisCommands;
import jakarta.annotation.PreDestroy;

@Service 
public class RateLimitService implements DisposableBean {
    private static final Duration WINDOW = RateLimitCategories.WINDOW;
    private final RedisClient redisClient;
    private final StatefulRedisConnection<String, String> connection;
    private final ObjectMapper mapper;
    private final RedisCommands<String, String> commands;

    public RateLimitService() {
        redisClient = RedisClient.create(
            "redis://:" + EnvConfig.get("SPRING_REDIS_PASSWORD") + "@redis-spring:6380"
        );

        connection = redisClient.connect();
        commands = connection.sync();
        this.mapper = JacksonConfiguration.objectMapper();
        this.mapper.findAndRegisterModules();
    }

    public void registerUserAuLimit(Long userId) {
        String key = "rate_limit:au" + ":" + userId;
        RateLimitState state = new RateLimitState(RateLimitCategories.categories.get("au") - 1, LocalDateTime.now().plus(WINDOW));

        try {
            String payload = mapper.writeValueAsString(state);
            commands.setex(
                key,
                Duration.between(LocalDateTime.now(), LocalDateTime.now().plus(WINDOW)).toSeconds(),
                String.valueOf(payload)
            );
        } catch (JsonProcessingException e) {
            e.printStackTrace();
        }
    }

    public RateLimitState isAllowed(Long userId, String group) {
        String key = "rate_limit:" + group + ":" + userId;
        String stateJson = commands.get(key);
        RateLimitState state = null;

        try {
            if (stateJson != null) {
                state = mapper.readValue(
                    stateJson,
                    new TypeReference<RateLimitState>() {}
                );
            } else {
                if (state == null) {
                    commands.setex(
                        key,
                        Duration.between(LocalDateTime.now(), LocalDateTime.now().plus(WINDOW)).toSeconds(),
                        String.valueOf(mapper.writeValueAsString(new RateLimitState(RateLimitCategories.categories.get(group) - 1, LocalDateTime.now().plus(WINDOW))))
                    );

                    return new RateLimitState(RateLimitCategories.categories.get(group) - 1, LocalDateTime.now().plus(WINDOW));
                }
            }

            LocalDateTime now = LocalDateTime.now();
            LocalDateTime expiry = state.expiry();

            if (state.triesLeft() > 0 && now.isBefore(expiry)) {
                long remainingSeconds = Math.max(1, Duration.between(now, expiry).toSeconds());

                RateLimitState updatedState = new RateLimitState(
                    state.triesLeft() - 1,
                    expiry
                );

                commands.setex(
                    key,
                    remainingSeconds,
                    mapper.writeValueAsString(updatedState)
                );

                return updatedState;
            }
        } catch (JsonProcessingException e) {
            e.printStackTrace();
        }

        return new RateLimitState(0, state.expiry());
    }

    public boolean isAllowedByIp(String ip, String group) {
        String key = "rate_limit:" + group + ":" + ip;
        String stateJson = commands.get(key);
        RateLimitState state = null;

        try {
            if (stateJson != null) {
                state = mapper.readValue(
                    stateJson,
                    new TypeReference<RateLimitState>() {}
                );
                
            } else {
                if (state == null) {
                    commands.setex(
                        key,
                        Duration.between(LocalDateTime.now(), LocalDateTime.now().plus(WINDOW)).toSeconds(),
                        String.valueOf(mapper.writeValueAsString(new RateLimitState(RateLimitCategories.categories.get(group) - 1, LocalDateTime.now().plus(WINDOW))))
                    );
                    return true;
                }
            }

            if (state.triesLeft() > 0 && LocalDateTime.now().isBefore(state.expiry())) {
                long remainingSeconds = Math.max(
                    1,
                    Duration.between(LocalDateTime.now(), state.expiry()).toSeconds()
                );

                commands.setex(
                    key,
                    remainingSeconds,
                    mapper.writeValueAsString(
                        new RateLimitState(state.triesLeft() - 1, state.expiry())
                    )
                );

                return true;
            }
        } catch (JsonProcessingException e) {
            e.printStackTrace();
        }
        return false;
    }

    @PreDestroy
    public void destroy() {
        connection.close();
        redisClient.shutdown();
    }
}