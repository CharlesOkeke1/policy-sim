package org.cokeke.policysim.controllers;

import java.net.URI;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

import org.cokeke.policysim.common.ApiResponse;
import org.cokeke.policysim.common.Environment;
import org.cokeke.policysim.dtos.LeaderboardDTO;
import org.cokeke.policysim.dtos.LoginUserServiceRes;
import org.cokeke.policysim.dtos.PaginatedLeaderboardDTO;
import org.cokeke.policysim.models.AppSession;
import org.cokeke.policysim.models.Email;
import org.cokeke.policysim.models.Token;
import org.cokeke.policysim.models.User;
import org.cokeke.policysim.requests.ChangePasswordRequest;
import org.cokeke.policysim.requests.CreateUserRequest;
import org.cokeke.policysim.requests.LoginRequest;
import org.cokeke.policysim.requests.LogoutRequest;
import org.cokeke.policysim.requests.NewTokenRequest;
import org.cokeke.policysim.requests.SendEmailRequest;
import org.cokeke.policysim.requests.SetThemeRequest;
import org.cokeke.policysim.requests.SuperUserRequest;
import org.cokeke.policysim.responses.ChangePasswordResponse;
import org.cokeke.policysim.responses.GetThemeResponse;
import org.cokeke.policysim.responses.LoginResponse;
import org.cokeke.policysim.responses.MeResponse;
import org.cokeke.policysim.responses.NewTokenResponse;
import org.cokeke.policysim.responses.UserResponse;
import org.cokeke.policysim.security.AuthContextHolder;
import org.cokeke.policysim.security.TokenGenerator;
import org.cokeke.policysim.responses.ServerStatusResponse;
import org.cokeke.policysim.services.AppSessionService;
import org.cokeke.policysim.services.TokenService;
import org.cokeke.policysim.services.UserService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Hidden;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping ("/api")
@Tag(name = "Users", description = "Handles all user authentication endpoints, along with some user data")
public class UserController {
    private final UserService userSvc;
    private final TokenService tokenSvc;
    private final AppSessionService sessionSvc;
    private final AuthContextHolder holder;

    public UserController(UserService userSvc, TokenService tokenSvc, 
        AuthContextHolder holder, AppSessionService sessionSvc) {
        this.userSvc = userSvc;
        this.tokenSvc = tokenSvc;
        this.holder = holder;
        this.sessionSvc = sessionSvc;
    }

    @PostMapping(Environment.LOGIN)
    public ResponseEntity<ApiResponse<LoginResponse>> loginUser(@RequestBody LoginRequest req) {
        LoginUserServiceRes res = userSvc.loginUser(req.email(), req.password(), req.ipAddress(), req.deviceInfo());
        User u = res.user();
        AppSession session = res.session();

        String tokenString = TokenGenerator.generateTokenString();
        Token tokenObj = new Token(tokenString, u.getId());
        tokenSvc.saveToken(tokenObj);

        ResponseCookie cookie = ResponseCookie.from("auth_token", tokenObj.getToken())
                .httpOnly(true)
                .secure(Environment.IS_PRODUCTION)
                .path("/")
                .maxAge(Duration.between(
                    LocalDateTime.now(),
                    tokenObj.getExpirationTime()
                ))
                .sameSite("Strict")
                .build();

        LocalDateTime expTime = session.getRefreshTokenExpiryTime();
        LoginResponse userResponse = new LoginResponse(u.getId(), u.getEmail(),
        u.getUserName(), session.getSessionHash(), expTime, session.getRefreshToken(), 
        session.getCreatedAt(), session.getId(), u.getUserRole());

        return ResponseEntity.ok()
            .header(HttpHeaders.SET_COOKIE, cookie.toString())
            .body(ApiResponse.ok(userResponse));
    }

    @PostMapping(Environment.LOGOUT)
    public ResponseEntity<ApiResponse<String>> logoutUser(@RequestBody LogoutRequest req) {
        boolean logout = userSvc.logoutUser(req.refreshToken());
        ResponseCookie cookie = ResponseCookie.from("auth_token", "")
            .httpOnly(true)
            .secure(Environment.IS_PRODUCTION)
            .path("/")
            .maxAge(0)
            .sameSite("Strict")
            .build();

        return ResponseEntity.ok()
        .header(HttpHeaders.SET_COOKIE, cookie.toString())
        .body(ApiResponse.ok(logout ? "Logout successful" : "Logout failed"));
    }

    @PostMapping(Environment.USERS)
    public ResponseEntity<ApiResponse<UserResponse>> createUser(@RequestBody CreateUserRequest req) {
        User u = userSvc.createUser(req.username(), req.email(), req.password());
        UserResponse userResponse = new UserResponse(u.getId(), u.getEmail(), u.getUserName(), null);
        ApiResponse<UserResponse> body = ApiResponse.ok(201, userResponse);
        return ResponseEntity
            .created(URI.create("/api/au/users/" + userResponse.id()))
            .body(body);
    }

    @GetMapping(Environment.USERS)
    public ResponseEntity<ApiResponse<List<UserResponse>>> getAllUsers() {
        List<User> users = userSvc.getAllUsers();
        List<UserResponse> userResponses = users.stream()
                .map(u -> new UserResponse(u.getId(), u.getEmail(), u.getUserName(), null))
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(userResponses));
    }

    @GetMapping(Environment.GET_USERNAMES)
    public ResponseEntity<ApiResponse<List<String>>> getAllUserNames() {
        List<String> usernames = userSvc.getAllUserNames();
        return ResponseEntity.ok(ApiResponse.ok(usernames));
    }

    @GetMapping(Environment.USER_BY_ID)
    public ResponseEntity<ApiResponse<UserResponse>> getUser(@PathVariable Long id) {
        User u = userSvc.getUserById(id);
        UserResponse resp = new UserResponse(u.getId(), u.getEmail(), u.getUserName(), null);
        return ResponseEntity.ok(ApiResponse.ok(resp));
    }

    @PutMapping(Environment.CHANGE_PASSWORD)
    public ResponseEntity<ApiResponse<ChangePasswordResponse>> changePassword(@RequestBody ChangePasswordRequest request, @RequestParam String token) {
        ChangePasswordResponse response = new ChangePasswordResponse(userSvc.changePassword(request.newPassword(), token, request.deviceInfo() ,request.location()));
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PostMapping(Environment.REQUEST_CHANGE_PASSWORD)
    public ResponseEntity<ApiResponse<String>> requestChangePassword() {
        String response = userSvc.requestPasswordChange(holder.getCurrentUserId());
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PostMapping(Environment.REFRESH)
    public ResponseEntity<ApiResponse<NewTokenResponse>> getNewAuthToken(@RequestBody NewTokenRequest req) {
        Token newToken = sessionSvc.getNewAuthToken(req.refreshToken());

        ResponseCookie cookie = ResponseCookie.from("auth_token", newToken.getToken())
            .httpOnly(true)
            .secure(Environment.IS_PRODUCTION)
            .path("/")
            .maxAge(Duration.between(
                LocalDateTime.now(),
                newToken.getExpirationTime()
            ))
            .sameSite("Strict")
            .build();

        return ResponseEntity.ok()
        .header(HttpHeaders.SET_COOKIE, cookie.toString())
        .body(ApiResponse.ok(new NewTokenResponse(newToken.getToken(), req.refreshToken())));

    }

    @PostMapping(Environment.ME)
    public ResponseEntity<ApiResponse<MeResponse>> me(@RequestBody NewTokenRequest req) {
        LoginUserServiceRes loginRes = userSvc.me(req.refreshToken());
        User u = loginRes.user();
        AppSession session = loginRes.session();

        // Get the users existing token
        Token t = tokenSvc.findByUserId(u.getId());
        Token tokenObj;

        // Generate a string for a potential new token
        String tokenString = TokenGenerator.generateTokenString();

        // If existing token is expired, make a new token and save it, else set the returned token string as the old one that hasnt expired
        if (t.isExpired()) {
            tokenObj = new Token(tokenString, u.getId());
            tokenSvc.saveToken(tokenObj);
        } else {
            tokenString = t.getToken();
        }

        ResponseCookie cookie = ResponseCookie.from("auth_token", tokenString)
            .httpOnly(true)
            .secure(Environment.IS_PRODUCTION)
            .path("/")
            .maxAge(Duration.between(
                LocalDateTime.now(),
                LocalDateTime.now().plusMinutes(30)
            ))
            .sameSite("Strict")
            .build();

        MeResponse res = new MeResponse(u.getId(), u.getEmail(),
        u.getUserName(), session.getSessionHash(), session.getSessionExpiryTime(), 
        session.getRefreshToken(), session.getCreatedAt(), 
        session.getId(), u.getUserRole());

        return ResponseEntity.ok()
        .header(HttpHeaders.SET_COOKIE, cookie.toString())
        .body(ApiResponse.ok(res));
    }

    @Hidden
    @DeleteMapping(Environment.USER_BY_ID)
    public ResponseEntity<ApiResponse<String>> deleteAccount(@PathVariable Long id) {
        userSvc.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.ok("Account deleted successfully"));
    }

    @PostMapping(Environment.EMAIL_SUPPORT)
    public ResponseEntity<ApiResponse<Email>> contactSupport(@RequestBody SendEmailRequest req) {
        Email email = userSvc.contactSupport(req.userId(), req.senderEmail(), req.title(), 
        req.subject(), req.content());

        return ResponseEntity.ok(ApiResponse.ok(201, email));
    }

    @GetMapping(Environment.SERVER_STATUS)
    public ResponseEntity<ApiResponse<ServerStatusResponse>> getServerStatus() {
        return ResponseEntity.ok(ApiResponse.ok(userSvc.getServerStatus()));
    }

    @PostMapping(Environment.SERVER_STATUS)
    public ResponseEntity<ApiResponse<String>> setServerStatus(@RequestBody SuperUserRequest req) {
        String message = userSvc.setServerStatus(req.userId(), req.secret(), req.status(), req.expectedUpTime());
        return ResponseEntity.ok(ApiResponse.ok(message));
    }
    
    @PostMapping(Environment.USER_THEME)
    public ResponseEntity<ApiResponse<String>> setTheme(@RequestBody SetThemeRequest req) {
        userSvc.setPreferredTheme(req.userId(), req.preferredTheme());
        return ResponseEntity.ok(ApiResponse.ok("success"));
    }

    @GetMapping(Environment.USER_THEME)
    public ResponseEntity<ApiResponse<GetThemeResponse>> getTheme(@PathVariable Long id) {
        GetThemeResponse theme = userSvc.getPreferredTheme(id);
        return ResponseEntity.ok(ApiResponse.ok(theme));
    }

    @PostMapping(Environment.DELETE_ACCOUNT) 
    public ResponseEntity<ApiResponse<String>> deleteAccount() {
        userSvc.deleteUser(holder.getCurrentUserId());
        return ResponseEntity.ok(ApiResponse.ok("Account successfully deleted")); // TEMP
    }

    // @GetMapping(Environment.LEADERBOARD)
    // public ResponseEntity<ApiResponse<List<LeaderboardDTO>>> getLeaderboard() {
    //     List<LeaderboardDTO> lead = userSvc.getRankedUsers();
    //     return ResponseEntity.ok(ApiResponse.ok(lead));
    // }

    @GetMapping(value = Environment.LEADERBOARD, params = {"start", "stop"})
    public ResponseEntity<ApiResponse<PaginatedLeaderboardDTO>> getLeaderboard(
            @RequestParam int start,
            @RequestParam int stop
    ) {
        PaginatedLeaderboardDTO lead = userSvc.getRankedUsers(start, stop, holder.getCurrentUserId());
        return ResponseEntity.ok(ApiResponse.ok(lead));
    }

    @GetMapping(Environment.SEARCH_USER)
    public ResponseEntity<ApiResponse<List<LeaderboardDTO>>> searchForUsers(@RequestParam String search) {
        List<LeaderboardDTO> data = userSvc.searchForUsers(search);
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

}