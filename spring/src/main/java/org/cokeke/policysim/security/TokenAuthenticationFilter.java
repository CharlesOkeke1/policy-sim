package org.cokeke.policysim.security;

import java.io.IOException;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

import org.cokeke.policysim.common.GlobalExceptionHandler;
import org.cokeke.policysim.components.RateLimitCategories;
import org.cokeke.policysim.components.ServerStatus;
import org.cokeke.policysim.exceptions.*;
import org.cokeke.policysim.external.RateLimitService;
import org.cokeke.policysim.models.User;
import org.cokeke.policysim.services.TokenService;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.servlet.HandlerExceptionResolver;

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

    public TokenAuthenticationFilter(
        TokenService tokenService,
        RateLimitService rateLimitService,
        ServerStatus status,
        HandlerExceptionResolver exceptionHandler
    ) {
        this.tokenService = tokenService;
        this.rateLimitService = rateLimitService;
        this.status = status;
        this.exceptionHandler = exceptionHandler;
    }

    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {

        String path = request.getServletPath();
        String method = request.getMethod();

        if (!status.isOnline()) {
            if (isOfflinePublicEndpoint(path, method)) {
                String category = requestCategory(request, response);

                if (!rateLimitService.isAllowedByIp(request.getRemoteAddr(), category)) {
                    int minutes = RateLimitCategories.WINDOW.toMinutesPart();

                    response.setHeader("Retry-After", String.valueOf(minutes * 60));
                    exceptionHandler.resolveException(
                        request,
                        response,
                        null,
                        new RateLimitException(
                            "Rate limit exceeded. Please retry after "
                            + RateLimitCategories.WINDOW.toMinutesPart()
                            + " minutes."
                        )
                    );
                }

                filterChain.doFilter(request, response);
                return;
            }

            if (path.equals("/api/pu/server/status")
                && HttpMethod.POST.matches(method)) {
                if (!authenticate(request, response)) return;

                filterChain.doFilter(request, response);
                return;
            }

            throw new InvalidRequestException("Server is currently down");
        }

        // If server status is online
        if (isOnlinePublicEndpoint(path, method)) {
            String category = requestCategory(request, response);
            if (!rateLimitService.isAllowedByIp(request.getRemoteAddr(), category)) {
                exceptionHandler.resolveException(
                    request,
                    response,
                    null,
                    new RateLimitException(
                        "Rate limit exceeded. Please retry after "
                        + RateLimitCategories.WINDOW.toMinutesPart() // This will be changed to the actual value soon
                        + " minutes."
                    )
                );
            }

            filterChain.doFilter(request, response);
            return;
        }

        if (!authenticate(request, response)) return;

        User user = (User) SecurityContextHolder.getContext()
            .getAuthentication()
            .getPrincipal();

        // if (isUserFacingOnlineEndpoint(path, method)) {
        //     String category = requestCategory(request, response);
        //     RateLimitState state = rateLimitService.isAllowed(
        //         user.getId(),
        //         category
        //     );

        //     if (state.triesLeft() <= 0) {
        //         Long seconds = Math.max(
        //             0,
        //             Duration.between(LocalDateTime.now(), state.expiry()).getSeconds()
        //         );

        //         response.setHeader("Retry-After", String.valueOf(seconds));
        //         exceptionHandler.resolveException(
        //             request,
        //             response,
        //             null,
        //             new RateLimitException(
        //                 "Rate limit exceeded. Please retry after " + seconds + " seconds."
        //             )
        //         );
        //         return;
        //     }

        //     filterChain.doFilter(request, response);
        //     return;
        // }

        String category = requestCategory(request, response);
        RateLimitState state = rateLimitService.isAllowed(
            user.getId(),
            category
        );

        if (state.triesLeft() <= 0) {
            Long seconds = Math.max(
                0,
                Duration.between(LocalDateTime.now(), state.expiry()).getSeconds()
            );

            response.setHeader("Retry-After", String.valueOf(seconds));
            exceptionHandler.resolveException(
                request,
                response,
                null,
                new RateLimitException(
                    "Rate limit exceeded. Please retry after " + seconds + " seconds."
                )
            );
            return;
        }

        filterChain.doFilter(request, response);
    }

    private boolean authenticate(
        HttpServletRequest request,
        HttpServletResponse response
    ) throws IOException {
        String tokenString = extractToken(request);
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
        }
    }

    private boolean isOfflinePublicEndpoint(String path, String method) {
        if (HttpMethod.GET.matches(method)) {
            return path.equals("/api/pu/server/status")
                || path.startsWith("/v3/api-docs")
                || path.startsWith("/swagger-ui/")
                || path.equals("/swagger-ui.html");
        }

        if (HttpMethod.POST.matches(method)) {
            return path.equals("/api/au/users/login");
        }

        return false;
    }

    // private boolean isUserFacingOnlineEndpoint(String path, String method) {
    //     if (HttpMethod.POST.matches(method)) {
    //         return path.equals("/api/au/users")
    //             || path.equals("/api/au/users/me")
    //             || path.equals("/api/au/users/login")
    //             || path.equals("/api/db/users/refresh");
    //     }

    //     if (HttpMethod.PUT.matches(method)) {
    //         return path.equals("/api/pw/users/reset-password");
    //     }

    //     return false;
    // }

    private boolean isOnlinePublicEndpoint(String path, String method) {
        if (HttpMethod.GET.matches(method)) {
            return path.startsWith("/v3/api-docs")
                || path.startsWith("/swagger-ui/")
                || path.equals("/swagger-ui.html")
                || path.startsWith("/webjars/")
                || path.startsWith("/h2-console/")
                || path.equals("/api/pu/server/status");
        }

        if (HttpMethod.POST.matches(method)) {
            return path.equals("/api/au/users")
                || path.equals("/api/au/users/me")
                || path.equals("/api/au/users/login")
                || path.equals("/api/db/users/refresh");
        }

        if (HttpMethod.PUT.matches(method)) {
            return path.equals("/api/pw/users/reset-password");
        }

        return false;
    }

    private String extractToken(HttpServletRequest request) {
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

        return ""; // This line will never be reached due to the exception handled above but Java requires a return statement here.
    }

    public String requestCategory(HttpServletRequest request, HttpServletResponse response) {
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

        exceptionHandler.resolveException(
            request,
            response,
            null,
            new InvalidRequestException(
                "Unknown request category for path: " + path
            )
        );
        return ""; // This line will never be reached due to the exception handled above but Java requires a return statement here.
    }
}