package org.cokeke.policysim.services;

import java.time.LocalDateTime;
import java.util.List;

import org.cokeke.policysim.exceptions.AppSessionExpiredException;
import org.cokeke.policysim.exceptions.AppSessionNotFoundException;
import org.cokeke.policysim.exceptions.InvalidTokenException;
import org.cokeke.policysim.exceptions.TokenExpiredException;
import org.cokeke.policysim.exceptions.UserNotFoundException;
import org.cokeke.policysim.models.Token;
import org.cokeke.policysim.models.AppSession;
import org.cokeke.policysim.models.Session;
import org.cokeke.policysim.models.User;
import org.cokeke.policysim.repos.AppSessionRepository;
import org.cokeke.policysim.repos.TokenRepository;
import org.cokeke.policysim.repos.UserRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TokenService {
    private final TokenRepository repo;
    private final UserRepository userRepo;
    private final GameSessionService gameSessionSvc;
    private final AppSessionRepository sessionRepo;

    public TokenService(TokenRepository repo, UserRepository userRepo, GameSessionService gameSessionSvc, AppSessionRepository s) {
        this.repo = repo;
        this.userRepo = userRepo;
        this.gameSessionSvc = gameSessionSvc;
        this.sessionRepo = s;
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

    @Cacheable (value = "token_by__user", key = "#id")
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

    @Cacheable (value = "un_authenticated_user_refresh", key = "#tokenString")
    public User getUnauthenticatedUserByRefreshToken(String tokenString) {
        AppSession sess = sessionRepo.getByRefreshToken(tokenString).orElseThrow(() -> new AppSessionNotFoundException("Session does not exist"));

        if (sess.isExpiredOrRevoked()) throw new AppSessionExpiredException("Session is expired, Unauth user identification failed");
        User u = userRepo.findById(sess.getUserId()).orElseThrow(() -> new UserNotFoundException("User cannot be identified"));

        return u;
    }

    @Cacheable (value = "un_authenticated_user_email", key = "#tokenString")
    public User getUnauthenticatedUserByEmail(String email) {
        User u = userRepo.findByEmail(email).orElseThrow(() -> new UserNotFoundException("User cannot be identified, unauth user identification failed"));
        return u;
    }

    // Not used at the moment
    @Cacheable (value = "token_expiry", key = "#tokenString")
    public LocalDateTime getTokenExpiryTime(String tokenString) {
        Token token = this.getToken(tokenString);
        return token.getExpirationTime();
    }
}