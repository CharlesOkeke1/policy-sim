package org.cokeke.policysim.common;

public class Environment {
    // UserController.java
    public static boolean IS_PRODUCTION = false;
    public static final String LOGIN = "/au/users/login";
    public static final String GET_TOKENS = "/gm/tokens"; //
    public static final String GET_USER_TOKEN = "/gm/tokens/current-user"; //
    public static final String USERS = "/au/users";
    public static final String GET_USERNAMES = "/pr/usernames";
    public static final String LOGOUT = "/au/users/logout";
    public static final String USER_BY_ID = "/pr/users/{id}";
    public static final String USER_THEME = "/pr/users/{id}/theme";
    public static final String CHANGE_PASSWORD = "/pw/users/reset-password";
    public static final String REQUEST_CHANGE_PASSWORD = "/pw/users/reset-password/request";
    public static final String REFRESH = "/db/users/refresh"; //
    public static final String ME = "/au/users/me";
    public static final String EMAIL_SUPPORT = "/pu/users/support";
    public static final String SERVER_STATUS = "/pu/server/status";
    public static final int AUTH_RESET_TIMEOUT_ms = 900000;
    public static final String PROFILE_STATS = "/pr/users/profile-stats";
    public static final String DELETE_ACCOUNT = "/au/users/delete";
    public static final String LEADERBOARD = "/db/users/global-ranking";
    public static final String SEARCH_USER = "/db/users/search";


    // GameController.java
    public static final String GET_USERS_GAMES = "/db/users/{userId}/games";
    public static final String GAMES = "/gm/games";
    public static final String GAME_SESSION = "/gm/games/session";
    public static final String GAME_BY_ID = "/db/games/{gameId:\\d+}";
    public static final String SAVE_GAME = "/gm/games/save/{gameId}";
    public static final String PAGINATED_GAMES_BY_ID = "/db/games/{userId}/paginated";
    public static final String ABANDON_GAME = "/gm/games/abandon-game/{gameId}";
    public static final String STATES = "/gm/games/states";
    public static final String DIFFICULTY = "/gm/games/difficulty";
    public static final String POLICY = "/gm/games/policies";
    public static final String DASHBOARD_STATS = "/db/games/{id}/stats";
    public static final String MINI_STATS = "/db/games/stats2";
    public static final String SESSION_BY_TOKEN = "/gm/games/session/{sessionToken}";
    public static final String RESUME_GAME = "/gm/games/{gameId}/resume";
    public static final String WIN_TO_LOSS_RATIO = "/db/games/win-to-loss-ratio";
    public static final String GAME_REPORT = "/db/games/report";


    // RoundController.java
    public static final String ROUNDS_BY_GAME_ID = "/db/games/{gameId}/rounds";
    public static final String BATCH_UPLOAD_ROUNDS = "/gm/games/rounds/batchUpload";
    public static final String ROUND_BY_ID = "/gm/games/rounds/{roundId}";


    public Environment() {}
}
