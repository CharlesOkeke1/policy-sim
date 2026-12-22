package org.cokeke.policysim.services;

import java.time.LocalDateTime;
import java.util.List;

import org.apache.commons.codec.digest.DigestUtils;
import org.cokeke.policysim.common.ServletRequestWrapper;
import org.cokeke.policysim.common.ServletResponseWrapper;
import org.cokeke.policysim.exceptions.AppSessionExpiredException;
import org.cokeke.policysim.exceptions.AppSessionNotFoundException;
import org.cokeke.policysim.exceptions.EmailAlreadyUsedException;
import org.cokeke.policysim.exceptions.ExpiredRequestException;
import org.cokeke.policysim.exceptions.InvalidCredentialsException;
import org.cokeke.policysim.exceptions.InvalidTokenException;
import org.cokeke.policysim.exceptions.LoginFailedException;
import org.cokeke.policysim.exceptions.ProcessFailureException;
import org.cokeke.policysim.exceptions.TokenExpiredException;
import org.cokeke.policysim.exceptions.UserNotFoundException;
import org.cokeke.policysim.models.Token;
import org.cokeke.policysim.models.AppSession;
import org.cokeke.policysim.models.Email;
import org.cokeke.policysim.models.Session;
import org.cokeke.policysim.models.User;
import org.cokeke.policysim.repos.AppSessionRepository;
import org.cokeke.policysim.repos.EmailRepository;
import org.cokeke.policysim.repos.TokenRepository;
import org.cokeke.policysim.repos.UserRepository;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.servlet.HandlerExceptionResolver;

@Service
public class TokenService {
    private final TokenRepository repo;
    private final UserRepository userRepo;
    private final GameSessionService gameSessionSvc;
    private final AppSessionRepository sessionRepo;
    private final EmailRepository emailRepo;
    private final HandlerExceptionResolver resolver;

    public TokenService(TokenRepository repo, UserRepository userRepo, GameSessionService gameSessionSvc, AppSessionRepository s,
        EmailRepository emailRepo, @Qualifier ("handlerExceptionResolver") HandlerExceptionResolver exceptionHandler
    ) {
        this.repo = repo;
        this.userRepo = userRepo;
        this.gameSessionSvc = gameSessionSvc;
        this.sessionRepo = s;
        this.emailRepo = emailRepo;
        this.resolver = exceptionHandler;
    }       

    @Cacheable(value = "token", key = "#token.id")
    @Transactional
    public String saveToken(Token token) {
        Long id = token.getUserId();
        repo.deleteByUserId(id);
        return repo.save(token).getToken();
    }

    public void deleteUserToken(Long userId) {
        repo.deleteByUserId(userId);
    }

    @Cacheable (value = "token", key = "#token")
    public Token getToken(String token) {
        return repo.findByToken(token).orElseThrow(() -> new InvalidTokenException("Invalid token"));
    }

    @Cacheable (value = "token_by_user", key = "#id")
    public Token findByUserId(Long id) { 
        Token t = repo.findByUserId(id).orElse(null);
        if (t == null) throw new UserNotFoundException("User not found");
        return t;
    }

    @Cacheable (value = "allTokens", key = "'allTokens'")
    public List<Token> getAllTokens() {
        return repo.findAll();
    }

    public Boolean isTokenExpired(Token t) {
        return t.isExpired();
    }   
    
    @CacheEvict (value = "allTokens", key = "'allTokens'")
    public void deleteAllTokens() {
        repo.deleteAll();
    }

    public void inalidateToken(String tokenString) {
        Token token = getToken(tokenString);
        token.setExpirationTime(LocalDateTime.now());
    }

    @Cacheable (value = "authenticated_user", key = "#tokenString")
    public User getAuthenticatedUser(String tokenString) {
        Token token;
        if (tokenString.startsWith("engine")) {
            Session session = gameSessionSvc.getSessionByToken(tokenString);
            token = findByUserId(session.getUserId());
        } else {
            token = getToken(tokenString);
        }

        if (token == null || token.getToken().isBlank() || token.getToken() == null) {
            throw new InvalidTokenException("Token is invalid");
        }
        
        if (token.isExpired()) throw new TokenExpiredException("Token has expired");
        User user = userRepo.findById(token.getUserId()).orElseThrow(() -> new UserNotFoundException("User doesnt exist"));

        return user;
    }

    // Called inside the filter
    @Cacheable (value = "un_authenticated_user_refresh", key = "#tokenString")
    public User getUnauthenticatedUserByRefreshToken(ServletRequestWrapper request, ServletResponseWrapper response, String tokenString) {
        AppSession sess = sessionRepo.getByRefreshToken(tokenString).orElse(null);
        if (sess == null) {
            resolver.resolveException(
                request,
                response,
                null,
                new AppSessionNotFoundException("Session does not exist")
            );
            return null;
        }

        if (sess.isExpiredOrRevoked()) {
            resolver.resolveException(
                request,
                response,
                null,
                new AppSessionExpiredException("Session is expired, Unauth user identification failed")
            );
            return null;
        }

        User u = userRepo.findById(sess.getUserId()).orElse(null);
        if (u == null) {
            resolver.resolveException(
                request, 
                response, 
                null, 
                new UserNotFoundException("User cannot be identified"));
            return null;
        }

        return u;
    }

    // Called inside the filter
    @Cacheable (value = "un_authenticated_user_email", key = "#tokenString")
    public User getUnauthenticatedUserByEmail(ServletRequestWrapper request, ServletResponseWrapper response, String email) {
        User u = userRepo.findByEmail(email.toLowerCase()).orElse(null);
        if (u == null) {
            //Username is case sensitive
            u = userRepo.findByUsername(email).orElseThrow(() -> new ProcessFailureException("Unable to retrieve user with given username", 401));
        }

        if (u == null) {
            resolver.resolveException(request, response, null, new LoginFailedException("User not found"));
            return null;
        }

        return u;
    }

    // Called inside the filter
    public User getUserByEmailHash(ServletRequestWrapper request, ServletResponseWrapper response, String token) {
        String hash = DigestUtils.sha256Hex(token);
        Email email = emailRepo.findByTokenHash(hash).orElse(null);

        // The 43 char token generated that lasts 15 minutes as it's the source of truth
        if (email == null) {
            resolver.resolveException(
                request,
                response,
                null,
                new InvalidCredentialsException(
                    "Password reset request failed due to an invalid credential"
                )
            );
            return null;
        }

        if (LocalDateTime.now().isAfter(email.getExpiresAt())) {
            resolver.resolveException(
                request,
                response,
                null,
                new ExpiredRequestException(
                    "Reset password URL is expired"
                )
            );
            return null;
        }

        if (email.isUsed()) {
            resolver.resolveException(
                request,
                response,
                null,
                new EmailAlreadyUsedException(
                    "This password reset email has already been used"
                )
            );
            return null;
        }

        User user = userRepo.findById(email.getUserId()).orElse(null);

        if (email.getUserId() == null || user == null) {
            resolver.resolveException(
                request,
                response,
                null,
                new UserNotFoundException(
                    "User could not be found"
                )
            );
            return null;
        }

        return user;
    }

    // Not used at the moment
    @Cacheable (value = "token_expiry", key = "#tokenString")
    public LocalDateTime getTokenExpiryTime(String tokenString) {
        Token token = this.getToken(tokenString);
        return token.getExpirationTime();
    }
}