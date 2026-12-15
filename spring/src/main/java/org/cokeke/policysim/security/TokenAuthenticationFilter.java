package org.cokeke.policysim.security;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

import org.cokeke.policysim.common.ApiResponse;
import org.cokeke.policysim.common.JacksonConfiguration;
import org.cokeke.policysim.common.ServletRequestWrapper;
import org.cokeke.policysim.common.ServletResponseWrapper;
import org.cokeke.policysim.components.RateLimitCategories;
import org.cokeke.policysim.components.ServerStatus;
import org.cokeke.policysim.exceptions.*;
import org.cokeke.policysim.external.RateLimitService;
import org.cokeke.policysim.models.User;
import org.cokeke.policysim.requests.LoginRequest;
import org.cokeke.policysim.requests.NewTokenRequest;
import org.cokeke.policysim.responses.UserResponse;
import org.cokeke.policysim.services.TokenService;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.servlet.HandlerExceptionResolver;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;


public class TokenAuthenticationFilter extends OncePerRequestFilter {
    private final TokenService tokenService;
    private final RateLimitService rateLimitService;
    private final ServerStatus status;
    private final HandlerExceptionResolver exceptionHandler;
    private final ObjectMapper mapper;

    public TokenAuthenticationFilter(
        TokenService tokenService,
        RateLimitService rateLimitService,
        ServerStatus status,
        @Qualifier ("handlerExceptionResolver") HandlerExceptionResolver exceptionHandler
    ) {
        this.tokenService = tokenService;
        this.rateLimitService = rateLimitService;
        this.status = status;
        this.exceptionHandler = exceptionHandler;
        this.mapper = JacksonConfiguration.objectMapper();
    }

    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {
        ServletRequestWrapper wrappedRequest = new ServletRequestWrapper(request);
        ServletResponseWrapper wrappedResponse = new ServletResponseWrapper(response);
        String wrappedPath = wrappedRequest.getServletPath();
        String method = wrappedRequest.getMethod();
        String category = requestCategory(wrappedRequest, wrappedResponse);

        if (RateLimitCategories.categories.get(category) == null) {
            exceptionHandler.resolveException(
                wrappedRequest, 
                response, 
                null,
                new InvalidRequestException("Invalid request")
            );

            return;
        }

        if (!status.isOnline()) {
            if (isOfflinePublicEndpoint(wrappedPath, method)) {
                

                if (!rateLimitService.isAllowedByIp(wrappedRequest.getRemoteAddr(), category)) {
                    int minutes = RateLimitCategories.WINDOW.toMinutesPart();

                    wrappedResponse.setHeader("Retry-After", String.valueOf(minutes * 60));
                    exceptionHandler.resolveException(
                        wrappedRequest,
                        wrappedResponse,
                        null,
                        new RateLimitException(
                            "Rate limit exceeded. Please retry after "
                            + RateLimitCategories.WINDOW.toMinutesPart()
                            + " minutes."
                        )
                    );
                    return;
                }

                filterChain.doFilter(wrappedRequest, wrappedResponse);
                wrappedResponse.copyBodyToResponse();
                return;
            }

            if (wrappedPath.equals("/api/pu/server/status")
                && HttpMethod.POST.matches(method)) {
                if (!authenticate(wrappedRequest, wrappedResponse)) return;

                filterChain.doFilter(wrappedRequest, wrappedResponse);
                wrappedResponse.copyBodyToResponse();
                return;
            }

            exceptionHandler.resolveException(
                wrappedRequest,
                wrappedResponse,
                null,
                new InvalidRequestException("Server is currently down")
            );
            return;
        }

        // If server status is online
        if (isOnlinePublicEndpoint(wrappedPath, method)) {
            if (!rateLimitService.isAllowedByIp(wrappedRequest.getRemoteAddr(), category)) {
                exceptionHandler.resolveException(
                    wrappedRequest,
                    wrappedResponse,
                    null,
                    new RateLimitException(
                        "Rate limit exceeded. Please retry after "
                        + RateLimitCategories.WINDOW.toMinutesPart() // This will be changed to the actual value soon
                        + " minutes."
                    )
                );
                return;
            }

            filterChain.doFilter(wrappedRequest, wrappedResponse);
            wrappedResponse.copyBodyToResponse();
            return;
        }

        // User facing public endpoints
        if (isUserFacingOnlineEndpoint(wrappedPath)) {
            User u = retrieveUserFacingAuth(wrappedRequest, wrappedResponse, wrappedPath);

            // Stop so that the appropriate exception is thrown and returned appropriately
            if (u == null) {
                wrappedResponse.copyBodyToResponse();
                return;
            }

            RateLimitState state = rateLimitService.isAllowed(
                u.getId(),
                category
            );
            
            if (state.triesLeft() <= 0) {
                Long seconds = Math.max(
                    0,
                    Duration.between(LocalDateTime.now(), state.expiry()).getSeconds()
                );

                wrappedResponse.setHeader("Retry-After", String.valueOf(seconds));
                exceptionHandler.resolveException(
                    wrappedRequest,
                    wrappedResponse,
                    null,
                    new RateLimitException(
                        "Rate limit exceeded. Please retry after " + seconds + " seconds."
                    )
                );
                return;
            }

            filterChain.doFilter(wrappedRequest, wrappedResponse);
            wrappedResponse.copyBodyToResponse();
            return;
        }

        // Sign up endpoints are allowed through
        // Then the response is used to initialize the user's AU limit
        if (wrappedPath.equals("/api/au/users") && HttpMethod.POST.matches(method)) {
            filterChain.doFilter(wrappedRequest, wrappedResponse);

            try {
                if (wrappedResponse.getStatus() == HttpServletResponse.SC_CREATED) {
                    byte[] responseBody = wrappedResponse.getContentAsByteArray();

                    String body = new String(
                        responseBody,
                        StandardCharsets.UTF_8
                    );

                    ApiResponse<UserResponse> res = mapper.readValue(
                        body,
                        new TypeReference<ApiResponse<UserResponse>>() {}
                    );

                    rateLimitService.registerUserAuLimit(res.result().id());
                }
            } finally {
                wrappedResponse.copyBodyToResponse();
            }

            return;
        }

        if (!authenticate(wrappedRequest, wrappedResponse)) {
            wrappedResponse.copyBodyToResponse();
            return;
        } 

        User user = (User) SecurityContextHolder.getContext()
            .getAuthentication()
            .getPrincipal();

        RateLimitState state = rateLimitService.isAllowed(
            user.getId(),
            category
        );

        if (state.triesLeft() <= 0) {
            Long seconds = Math.max(
                0,
                Duration.between(LocalDateTime.now(), state.expiry()).getSeconds()
            );

            wrappedResponse.setHeader("Retry-After", String.valueOf(seconds));
            exceptionHandler.resolveException(
                wrappedRequest,
                wrappedResponse,
                null,
                new RateLimitException(
                    "Rate limit exceeded. Please retry after " + seconds + " seconds."
                )
            );
            return;
        }

        filterChain.doFilter(wrappedRequest, wrappedResponse);
        wrappedResponse.copyBodyToResponse();
    }

    private boolean authenticate(
        ServletRequestWrapper request,
        ServletResponseWrapper response
    ) throws IOException {
        String tokenString = extractToken(request);

        if (tokenString == null) {
            exceptionHandler.resolveException(
                request, 
                response, 
                null,
                new InvalidTokenException("No authentication token provided.")
            );
            return false;
        }

        try {
            User user = tokenService.getAuthenticatedUser(tokenString);

            var authentication = new UsernamePasswordAuthenticationToken(
                user,
                null,
                List.of()
            );

            SecurityContext context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(authentication);

            SecurityContextHolder.setContext(context);
            return true;
        } catch (TokenExpiredException ex) {
            SecurityContextHolder.clearContext();
            exceptionHandler.resolveException(
                request,
                response,
                null,
                new TokenExpiredException(
                    "Token has expired."
                )
            );
            return false;
        } catch (UserNotFoundException ex) {
            SecurityContextHolder.clearContext();
            exceptionHandler.resolveException(
                request,
                response,
                null,
                new UserNotFoundException(
                    "User does not exist."
                )
            );
            return false;
        } catch (UnauthorizedRequestException ex) {
            SecurityContextHolder.clearContext();
            exceptionHandler.resolveException(
                request,
                response,
                null,
                new UnauthorizedRequestException(
                    "Insufficient authorization."
                )
            );
            return false;
        } catch (InvalidTokenException ex) {
            SecurityContextHolder.clearContext();
            exceptionHandler.resolveException(
                request,
                response,
                null,
                new InvalidTokenException(
                    "Invalid authentication token."
                )
            );
            return false;
        }
    }

    private boolean isOfflinePublicEndpoint(String path, String method) {
        if (HttpMethod.GET.matches(method)) {
            return path.equals("/api/pu/server/status")
                || path.startsWith("/v3/api-docs")
                || path.startsWith("/swagger-ui/")
                || path.equals("/api/au/users")
                || path.equals("/swagger-ui.html");
        }

        if (HttpMethod.POST.matches(method)) {
            return path.equals("/api/au/users/login");
        }

        return false;
    }

    private boolean isUserFacingOnlineEndpoint(String path) {
        return path.equals("/api/au/users/me")
            || path.equals("/api/au/users/login")
            || path.equals("/api/db/users/refresh")
            || path.equals("/api/pw/users/reset-password");
    }

    private boolean isOnlinePublicEndpoint(String path, String method) {
        if (HttpMethod.GET.matches(method)) {
            return path.startsWith("/v3/api-docs")
                || path.startsWith("/swagger-ui/")
                || path.equals("/swagger-ui.html")
                || path.startsWith("/webjars/")
                || path.startsWith("/h2-console/")
                || path.equals("/api/pu/server/status");
        }

        return false;
    }

    private String extractToken(ServletRequestWrapper request) {
        String authHeader = request.getHeader("Authorization");

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7).trim();

            if (!token.isBlank()) {
                return token;
            }
        }

        Cookie[] cookies = request.getCookies();

        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if ("auth_token".equals(cookie.getName())) {
                    String token = cookie.getValue();

                    if (token != null && !token.isBlank()) {
                        return token;
                    }
                }
            }
        }

        return null;
    }

    public String requestCategory(ServletRequestWrapper request, ServletResponseWrapper response) {
        String path = request.getServletPath();

        if (path.startsWith("/v3/api-docs")
            || path.startsWith("/swagger-ui/")
            || path.equals("/swagger-ui.html")
            || path.startsWith("/webjars/")
            || path.startsWith("/h2-console/")) return "pu";

        if (path.startsWith("/api/au/")) {
            return "au";
        } else if (path.startsWith("/api/db/")) {
            return "db";
        } else if (path.startsWith("/api/gm/")) {
            return "gm";
        } else if (path.startsWith("/api/pr/")) {
            return "pr";
        } else if (path.startsWith("/api/pw/")) {
            return "pw";
        } else if (path.startsWith("/api/pu/")) {
            return "pu";
        }

        return "";
    }

    public User retrieveUserFacingAuth(ServletRequestWrapper wrappedRequest, ServletResponseWrapper response, String path) {
        String body = "";
        try {
            body = new String(
                wrappedRequest.getInputStream().readAllBytes(),
                StandardCharsets.UTF_8
            );

            switch (path) {
                case "/api/db/users/refresh": 
                    NewTokenRequest refreshReq = mapper.readValue(body, new TypeReference<NewTokenRequest>(){});
                    return tokenService.getUnauthenticatedUserByRefreshToken(wrappedRequest, response, refreshReq.refreshToken());
                case "/api/au/users/me":
                    NewTokenRequest meReq = mapper.readValue(body, new TypeReference<NewTokenRequest>(){});
                    return tokenService.getUnauthenticatedUserByRefreshToken(wrappedRequest, response, meReq.refreshToken());
                case "/api/au/users/login":
                    LoginRequest loginRequest = mapper.readValue(body, new TypeReference<LoginRequest>(){});
                    return tokenService.getUnauthenticatedUserByEmail(wrappedRequest, response, loginRequest.email());
            }

            if (path.startsWith("/api/pw/users/reset-password")) {
                String token = wrappedRequest.getParameter("token");
                return tokenService.getUserByEmailHash(wrappedRequest, response, token);
            }
        } catch (IOException e) {
            e.printStackTrace();
            exceptionHandler.resolveException(
                wrappedRequest, 
                response, 
                null,
                new InvalidRequestException("Invalid request")
            );

            return null;
        }

        return null;
    }
}