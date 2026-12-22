package org.cokeke.policysim.services;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.Instant;

import org.cokeke.policysim.common.Environment;
import org.cokeke.policysim.components.ServerStatus;
import org.cokeke.policysim.dtos.LeaderboardDTO;
import org.cokeke.policysim.dtos.LoginUserServiceRes;
import org.cokeke.policysim.dtos.PaginatedLeaderboardDTO;
import org.cokeke.policysim.dtos.UserRatingDTO;
import org.cokeke.policysim.exceptions.AppSessionExpiredException;
import org.cokeke.policysim.exceptions.EmailAlreadyUsedException;
import org.cokeke.policysim.exceptions.ExpiredRequestException;
import org.cokeke.policysim.exceptions.InsufficientPermissionsException;
import org.cokeke.policysim.exceptions.InvalidCredentialsException;
import org.cokeke.policysim.exceptions.LoginFailedException;
import org.cokeke.policysim.exceptions.ProcessFailureException;
import org.cokeke.policysim.exceptions.UserAlreadyExistsException;
import org.cokeke.policysim.exceptions.UserNotFoundException;
import org.cokeke.policysim.exceptions.InvalidRequestException;
import org.cokeke.policysim.external.SendEmail;
import org.cokeke.policysim.models.AppSession;
import org.cokeke.policysim.models.Email;
import org.cokeke.policysim.models.Token;
import org.cokeke.policysim.models.User;
import org.cokeke.policysim.models.Role;
import org.cokeke.policysim.repos.EmailRepository;
import org.cokeke.policysim.repos.UserRepository;
import org.cokeke.policysim.responses.GetThemeResponse;
import org.cokeke.policysim.responses.ServerStatusResponse;
import org.cokeke.policysim.responses.UserResponse;
import org.cokeke.policysim.security.EnvConfig;
import org.cokeke.policysim.security.TokenGenerator;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.scheduling.annotation.Scheduled;
import org.apache.commons.codec.digest.DigestUtils;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import jakarta.transaction.Transactional;


@Service
public class UserService {
    private final UserRepository repo;
    private final PasswordEncoder encoder;
    private final AppSessionService sessionSvc;
    private final TokenService tokenSvc;
    private final EmailRepository emailRepo;
    private final ServerStatus serverStatus;
    private final DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder,
        AppSessionService sessionSvc, TokenService tokenSvc, EmailRepository emailRepo,
        ServerStatus serverStatus
    ) {
        this.repo = userRepository;
        this.encoder = passwordEncoder;
        this.sessionSvc = sessionSvc;
        this.tokenSvc = tokenSvc;
        this.emailRepo = emailRepo;
        this.serverStatus = serverStatus;
    }

    @CachePut (value = "user", key="#result.id")
    public User createUser(String name, String email, String password) {
        User existingUser = repo.findByEmail(email).orElse(null);
        User existingUserByUserName = repo.findByUsername(name).orElse(null);

        if (existingUser != null) {
            throw new UserAlreadyExistsException("User with this email already exists");
        }

        if (existingUserByUserName != null) {
            throw new UserAlreadyExistsException("User with this username already exists");
        }

        String passwordHash = encoder.encode(password.trim());
        User user = new User(email.trim().toLowerCase(), passwordHash, name);

        if (email.equals("me@charlesokeke.com")) {
            user.setUserRole(Role.SUPER_USER);
        }

        if (!email.endsWith("@example.com")) SendEmail.signUp(email, name);
        return repo.save(user);
    }

    @Cacheable (value = "user", key="#id")
    public User getUserById(Long id) {
        User user = this.getUser(id, "User with ID: " + id + " does not exist");
        return user;
    }

    @Cacheable (value = "user", key="#email")
    public User getUserByEmail(String email) {
        User user = this.getUser(email);
        return user;
    }

    @Cacheable (value = "allUsers", key="'allUsers'")
    public List<User> getAllUsers() {
        return repo.findAll();
    }

    @CachePut (value = "user", key="#id")
    public User updateUser(Long id, String email, String name) {
        User user = repo.findById(id).orElse(null);
        if (user == null) {
            throw new UserNotFoundException("User not found");
        }

        if (email != null && !email.isEmpty()) {
            user.setEmail(email);
        }
        if (name != null && !name.isEmpty()) {
            user.setUserName(name);
        }

        return repo.save(user);
    }

    @Transactional
    public String requestPasswordChange(Long userId) {
        User user = getUser(userId);
        Email email = new Email(Instant.now());
        email.setSenderEmail(EnvConfig.get("SUPPORT_EMAIL"));
        email.setTitle("Reset your Policysim password");
        email.setSubject("Reset your password");
        email.setContent("Password reset info. View at mailtrap template");
        email.setReason("Password Reset");
        email.setUserId(userId);

        String token = TokenGenerator.generateTokenString();
        String hash = DigestUtils.sha256Hex(token);
        email.setTokenHash(hash);
        email.setExpiresAt(LocalDateTime.now().plusSeconds(Environment.AUTH_RESET_TIMEOUT_ms/1000));
        String url = "https://policysim.charlesokeke.com/reset-password/" + token + "/" + Environment.AUTH_RESET_TIMEOUT_ms;

        SendEmail.resetPassword(user.getEmail(), url, user.getUserName(), "15 minutes");

        emailRepo.save(email);        
        return "Password reset request successfully initiated";
    }

    public User getUserByEmailHash(String token) {
        String hash = DigestUtils.sha256Hex(token);
        Email email = emailRepo.findByTokenHash(hash).orElse(null);

        // The 43 char token generated that lasts 15 minutes as its the source of truth
        if (email == null) throw new InvalidCredentialsException("Password reset request failed due to an invalid credential");
        if (LocalDateTime.now().isAfter(email.getExpiresAt())) throw new ExpiredRequestException("Reset password URL is expired");

        if (email.isUsed()) throw new EmailAlreadyUsedException("This password reset email has already been used");

        User user = this.getUser(email.getUserId(), "User with ID: " + email.getUserId() + " does not exist");
        return user;
    }

    @Transactional 
    public String changePassword(String newPassword, String token, String deviceInfo, String location) {
        String hash = DigestUtils.sha256Hex(token);
        Email email = emailRepo.findByTokenHash(hash).orElse(null);
        User user = getUserByEmailHash(token);

        String passwordHash = encoder.encode(newPassword);
        user.setHash(passwordHash);
        repo.save(user);

        sessionSvc.revokeAllUsersSession(user.getId());
        tokenSvc.deleteUserToken(user.getId());

        SendEmail.confirmResetPassword(user.getEmail(), user.getUserName(), deviceInfo, location, LocalDateTime.now().format(formatter));
        email.toggleUsed(true);
        emailRepo.delete(email);
        return "Password changed successfully";
    }

    @CacheEvict (value = "user", key="#user.id")
    public void deleteUser(Long id) {
        User user = getUser(id);
        int numdel = repo.deleteAccount(user.getId());

        if (numdel <= 0) throw new ProcessFailureException("Unable to delete user account. Account not found", 400);
    }

    public List<LeaderboardDTO> getRankedUsers() {
        repo.rateUsers();
        List<LeaderboardDTO> users = repo.getRankedUsers().orElse(new ArrayList<>());
        return users;
    }

    public PaginatedLeaderboardDTO getRankedUsers(int start, int stop, Long userId) {
        repo.rateUsers();
        List<LeaderboardDTO> users = repo.getRankedUsers().orElse(new ArrayList<>());
        LeaderboardDTO user = users.stream()
        .filter(u -> u.id().equals(userId))
        .findFirst()
        .orElse(null);
        LeaderboardDTO previousUser = users.stream()
        .filter(u -> u.rank() == user.rank() - 1)
        .findFirst()
        .orElse(null);
        int count = users.size();
        return new PaginatedLeaderboardDTO(
            users.subList(
                start < 0 ? 0 : start, stop > users.size() ? users.size() : stop
            ), count, user, previousUser);
    }

    public List<LeaderboardDTO> searchForUsers(String content) {
        List<User> users = repo.searchUsers(content).orElse(new ArrayList<>());
        List<LeaderboardDTO> leaderboard = getRankedUsers();

        Map<Long, LeaderboardDTO> leaderboardMap = leaderboard.stream()
            .collect(Collectors.toMap(LeaderboardDTO::id, dto -> dto));

        List<LeaderboardDTO> data = new ArrayList<>();

        for (User u : users) {
            LeaderboardDTO dto = leaderboardMap.get(u.getId());

            if (dto != null) {
                data.add(dto);
            }
        }

        return data;
    }

    @CachePut (value = "login_res", key="#result.user.id")
    public LoginUserServiceRes loginUser(String email, String password, String ipAddress, String deviceInfo) {
        // Find user by email first, if not found, try finding by username
        User user = repo.findByEmail(email.toLowerCase()).orElse(null);
        if (user == null) {
            //Username is case sensitive
            user = repo.findByUsername(email).orElseThrow(() -> new ProcessFailureException("Unable to retrieve user with given username", 401));
        }

        if (user == null || !encoder.matches(password, user.getHash())) {
            throw new LoginFailedException("Invalid username or password");
        }      

        AppSession session = sessionSvc.createNewSession(user.getId(), ipAddress, deviceInfo);
        user.setLastLogin(Instant.now());
        return new LoginUserServiceRes(user, session);
    }

    public boolean logoutUser(String refreshToken) {
        AppSession session = sessionSvc.getBySessionRefreshToken(refreshToken);
        Token token = tokenSvc.findByUserId(session.getUserId());
        User user = tokenSvc.getAuthenticatedUser(token.getToken());
        if (user == null) return false;
        tokenSvc.inalidateToken(token.getToken());
        sessionSvc.revokeSession(refreshToken);
        return true;
    }

    @Cacheable (value = "user", key="#email")
    private User getUser(String email) {
        User user = repo.findByEmail(email).orElseThrow(() -> 
        new UserNotFoundException("User with Email: " + email + " does not exist"));

        return user;
    }

    @Cacheable (value = "user", key="#id")
    private User getUser(Long id) {
        User user = repo.findById(id).orElseThrow(() -> 
        new UserNotFoundException("User with ID: " + id + " does not exist"));

        return user;
    }

    @Cacheable (value = "user", key="#id")
    private User getUser(Long id, String failureMsg) {
        User user = repo.findById(id).orElseThrow(() -> 
        new UserNotFoundException(failureMsg));

        return user;
    }

    public UserResponse userToUserResponse(User u) {
        return new UserResponse(u.getId(), u.getEmail(), u.getUserName(), null);
    }

    @Cacheable (value = "usernames", key = "'allUsernames'")
    public List<String> getAllUserNames() {
        List<String> usernames = repo.findAll().stream().map(user -> user.getUserName()).toList();
        return usernames;
    }

    @Scheduled(cron = "0 0 0 * * *") // At midnight
    public void rateAllUsers() {
        List<Double> scores = repo.getScores(null).orElse(new ArrayList<>());
    }

    @CachePut (value = "login_res", key="#result.user.id")
    public LoginUserServiceRes me(String refreshToken) {
        AppSession session = sessionSvc.getBySessionRefreshToken(refreshToken);

        if (session.isExpiredOrRevoked()) {
            throw new AppSessionExpiredException("Session has expired");
        }

        User u = getUserById(session.getUserId());        
        return new LoginUserServiceRes(u, session);
    }

    @CachePut (value = "email", key="#userId")
    public Email contactSupport(Long userId, String senderEmail, 
        String title, String subject, String content) {
        SendEmail.contactSupoort(senderEmail, title, subject, content);
        Email newEmail = new Email(Instant.now());
        newEmail.setSenderEmail(senderEmail);
        newEmail.setTitle(title);
        newEmail.setContent(content);
        newEmail.setSubject(subject);
        newEmail.setReason("support");

        if (userId != null) {
            newEmail.setUserId(userId);
        }
        return emailRepo.save(newEmail);
    }

    @Cacheable(value = "server_status", key = "'server_status'")
    public ServerStatusResponse getServerStatus() {
        return new ServerStatusResponse(serverStatus.isOnline(), serverStatus.getServerReadyTime());
    }

    @Cacheable (value = "is_super_user", key="#userId")
    public boolean isUserSuperUser(Long userId, String secret, boolean status) {
        User user = getUser(userId);

        if (user == null) throw new UserNotFoundException("User with ID: " + userId + " does not exist");
        if (!user.isSuperUser()) throw new InsufficientPermissionsException("You lack the appropriate permissions to use this function");

        String envSecret = EnvConfig.get("SUPER_USER_TOKEN");
        if (!envSecret.equals(secret)) throw new InsufficientPermissionsException("Super user authenticated access denied");

        return true;
    }

    @CachePut (value = "server_status", key = "'server_status'")
    public String setServerStatus(Long userId, String secret, boolean status, LocalDateTime readyTime) {
        if (isUserSuperUser(userId, secret, status)) {
            if (!readyTime.isAfter(LocalDateTime.now())) {
                throw new InvalidRequestException("Expected server uptime is invalid");
            }

            serverStatus.setOnline(status);            
            serverStatus.setServerReadyTime(readyTime);
            return "Server status successfully updated";
        }
        return "Failed to update server status";
    }

    @Cacheable(value = "user_theme", key = "#userId")
    public void setPreferredTheme(Long userId, String theme) {
        User u = getUser(userId);
        u.setTheme(theme);
        u.setThemeChangedLast(LocalDateTime.now());
    }

    @CachePut(value = "user_theme", key = "#userId")
    public GetThemeResponse getPreferredTheme(Long userId) {
        User u = getUser(userId);
        return new GetThemeResponse(u.getTheme(), u.getThemeChangedLast());
    }
}