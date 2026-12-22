package org.cokeke.policysim.services;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.cokeke.policysim.dtos.GameReportDTO;
import org.cokeke.policysim.dtos.MiniStats;
import org.cokeke.policysim.dtos.Policy;
import org.cokeke.policysim.dtos.PolicyCount;
import org.cokeke.policysim.dtos.ProfileInfo;
import org.cokeke.policysim.dtos.ProfileStats;
import org.cokeke.policysim.dtos.ReportStats;
import org.cokeke.policysim.dtos.ResumeGameSvcRes;
import org.cokeke.policysim.dtos.StatePreview;
import org.cokeke.policysim.exceptions.GameNotFoundException;
import org.cokeke.policysim.exceptions.GameSessionNotFoundException;
import org.cokeke.policysim.exceptions.InvalidRequestException;
import org.cokeke.policysim.exceptions.UserNotFoundException;
import org.cokeke.policysim.models.Game;
import org.cokeke.policysim.models.Round;
import org.cokeke.policysim.models.Session;
import org.cokeke.policysim.models.User;
import org.cokeke.policysim.repos.GameRepository;
import org.cokeke.policysim.repos.GameSessionRepository;
import org.cokeke.policysim.responses.DashboardStats;
import org.cokeke.policysim.responses.GameResponse;
import org.cokeke.policysim.responses.PaginatedGamesResponse;
import org.cokeke.policysim.security.GenerateSeed;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

/**
 * All user statistics will eventually be dated except where specified.
 * That is to say, statistics returned will be within a certain range of days provided by the user.
 */

@Service
public class GameService {
    private final GenerateSeed generateSeed;
    private final GameRepository repo;
    private final RoundService roundSvc;
    private final UserService userService;
    private final GameSessionRepository sessionRepo;
    private static final List<StatePreview> STATES = List.of(
        new StatePreview("birmingham", "Birmingham", 1.15, 1.00, 60, "Even start", "BHM"),
        new StatePreview("coventry", "Coventry", 0.35, 0.95, 60, "Tough start", "COV"),
        new StatePreview("edinburgh", "Edinburgh", 0.51, 1.15, 60, "Strong start", "EDI"),
        new StatePreview("glasgow", "Glasgow", 0.63, 0.95, 60, "Even start", "GLW"),
        new StatePreview("london", "London", 8.90, 1.30, 60, "Strong start", "LDN"),
        new StatePreview("manchester", "Manchester", 0.55, 1.05, 60, "Even start", "MAN"),
        new StatePreview("milton-keynes", "Milton Keynes", 0.29, 1.05, 60, "Even start", "MKC"),
        new StatePreview("plymouth", "Plymouth", 0.26, 0.90, 60, "Tough start", "PLY")
    );

    public static final List<Policy> POLICIES = List.of(
        new Policy("Hold", "HOLD", 0.0, 0.0, "None"),
        new Policy("Raise taxes", "RAISE_TAXES", -1.5, 1.0, "Tax rate"),
        new Policy("Cut taxes", "CUT_TAXES", 1.0, -1.0, "Tax rate"),
        new Policy("Expand spending", "EXPAND_SPENDING", 1.0, 5.0, "Spending"),
        new Policy("Austerity", "AUSTERITY", -2.0, -5.0, "Spending"),
        new Policy("Invest in infrastructure", "INVEST_INFRASTRUCTURE", 0.5, 5.0, "Investment"),
        new Policy("Household support", "HOUSEHOLD_SUPPORT", 1.5, 1.0, "Transfer"),
        new Policy("Debt restructuring", "DEBT_RESTRUCTURING", -3.0, -10.0, "Government debt")
    );

    private static final Map<String, String> STATES_MAP = Map.of(
        "birmingham", "Birmingham",
        "coventry", "Coventry",
        "edinburgh", "Edinburgh",
        "glasgow", "Glasgow",
        "london", "London",
        "manchester", "Manchester",
        "milton-keynes", "Milton Keynes",
        "plymouth", "Plymouth"
    );

    public static final Map<String, String> POLICY_NAMES = Map.of(
        "HOLD", "Hold",
        "RAISE_TAXES", "Raise taxes",
        "CUT_TAXES", "Cut taxes",
        "EXPAND_SPENDING", "Expand spending",
        "AUSTERITY", "Austerity",
        "INVEST_INFRASTRUCTURE", "Invest in infrastructure",
        "HOUSEHOLD_SUPPORT", "Household support",
        "DEBT_RESTRUCTURING", "Debt restructuring"
    );

    public GameService(GameRepository gameRepository, UserService userService, RoundService roundSvc,
        GameSessionRepository sessionRepo, GenerateSeed generateSeed
    ) {
        this.repo = gameRepository;
        this.userService = userService;
        this.roundSvc = roundSvc;
        this.sessionRepo = sessionRepo;
        this.generateSeed = generateSeed;
    }

    @Cacheable(value = "game", key = "#result.id")
    public Game createGame(String stateName, Long userId, int totalRounds, int seed, String difficulty) {
        User user = userService.getUserById(userId);
        Game game = new Game(stateName, user, totalRounds, seed, difficulty);

        if (seed == 0) {
            game.setSeed(GenerateSeed.getRandomSeed());
            game.setServerIssuesSeed(true);
        }

        return repo.save(game);
    }

    public void saveGameContractId(Long gameId, String contractId) {
        Game game = getGameById(gameId);
        game.setContractId(contractId);

        repo.save(game);
    }

    @Cacheable(value = "game", key = "#id")
    public Game getGameById(Long id) {
        return repo.findById(id).orElseThrow(() -> new GameNotFoundException("We cannot find game with specified id"));
    }

    @CacheEvict (value = "game", key = "#id")
    public void deleteById(Long id) {
        Game game = this.getGameById(id);
        repo.deleteById(game.getId());
    }

    @Cacheable (value = "games", key ="'allGames'")
    public List<Game> getAllGames() {
        return repo.findAll();
    }

    // public List<Game> getGamesByStatus(Boolean status) {
    //     return repo.findByCompleted(status);
    // }

    @Cacheable (value = "userGames", key = "#userId")
    public List<Game> getUserGames(Long userId) {
        User user = userService.getUserById(userId);
        if (user == null) {
            throw new UserNotFoundException("User not found");
        }

        List<Game> games = repo.findByUser_Id(userId);

        // Remove dead games if any slipped by
        games.removeIf((game) -> game.getStartDate() == null);

        // Return a sorted list
        games.sort((a,b) -> b.getStartDate().compareTo(a.getStartDate()));
        return games;
    }

    @Cacheable (value = "noOfUserGames", key = "#userId")
    public int getUserGameCount(Long userId) {
        return getUserGames(userId).size();
    }

    @Cacheable(value = "gameRounds", key = "#gameId")
    public List<Round> getAGamesRounds(Long gameId) {
        List<Round> rounds = roundSvc.getRoundsByGameId(gameId);
        return rounds;
    }

    @CachePut(value = "game", key = "#gameId")
    public Game finishGame(Long gameId, double score, int rank) {
        Game game = repo.findById(gameId).orElse(null);
        if (game == null) {
            throw new GameNotFoundException("Game not found");
        }  

        game.setCompleted(true);
        game.setEndDate(Instant.now());
        game.setScore(score);
        game.setRank(rank);
        game.setGlobalScore(repo.rankGame(score, game.getDifficulty(), game.getStateId()));

        Session gSession = sessionRepo.findById(game.getSessionId()).orElseThrow(() -> new GameSessionNotFoundException("Game session not found"));
        gSession.setEndTime(Instant.now());
        return repo.save(game);
    }

    @CachePut(value = "game", key = "#gameId")
    public Game saveGame(Long gameId, double score, int rank) {
        Game game = repo.findById(gameId).orElse(null);
        if (game == null) {
            throw new GameNotFoundException("Game not found");
        }  

        game.setScore(score);
        game.setRank(rank);
        return repo.save(game);
    }

    @Cacheable(value = "states", key = "'allStates'")
    public List<StatePreview> getStates() {
        return STATES;
    } 

    // Unnecessary function. Can be replaced by storing the stateName as a field in the game Obj
    // Though it doesn't hit the DB but the function is inherently unnecessary.
    @Cacheable(value = "stateName", key = "#stateId")
    public String getStateName(String stateId) {
        return STATES_MAP.get(stateId);
    }

    @Cacheable(value="gameResponse", key = "#g.id")
    public GameResponse gameToGameResponse(Game g) {
        List<Round> gRounds = roundSvc.getRoundsByGameId(g.getId());
        GameResponse res = new GameResponse(g.getId(), g.getSeed(), 
        g.getTotalRounds(), g.getStateId(), g.getStartDate(), g.getEndDate(),
        userService.userToUserResponse(g.getUser()), roundSvc.roundListToRoundListWithoutGameObject(gRounds), 
        g.isCompleted(), g.getScore(), g.getRank(), g.getDifficulty());

        return res;
    }

    @Cacheable(value = "policies", key = "'allPolicies'")
    public List<Policy> getPolicies() {
        return POLICIES;
    }

    @CachePut(value = "userDashboardStats1", key = "#id")
    public DashboardStats getUserDashboardStats(Long id) {
        List<Game> games = getUserGames(id);

        if (games.isEmpty()) {
            return new DashboardStats(id, 0, 0, 0, new HashMap<>(), 0, 0, 0);
        }

        List<Round> allRounds = roundSvc.getUsersGamesWithTheirRouns(id);
        double totalScore = 0;
        int totalMonths = allRounds.size()/8;
        int completed = 0; int abandoned = 0; int inProgress = 0;
        Map<Integer, Integer> positionMap = new HashMap<>();

        Map<Long, Integer> gamesMap = new HashMap<>();

        for (Round r : allRounds) {
            Long gameId = r.getGame().getId();
            gamesMap.merge(gameId, 1, Integer::sum);
        }

        for (Game g : games) {
            // Tally up scores
            totalScore += g.getScore();

            //Compute Positions
            if (positionMap.containsKey(g.getRank())) {
                positionMap.put(g.getRank(), positionMap.get(g.getRank()) + 1);
            } else {
                positionMap.put(g.getRank(), 1);
            }

            // Tally up completion
            if (g.isCompleted()) {
                if (gamesMap.getOrDefault(g.getId(), 0) == g.getTotalRounds() * 8) {
                    completed += 1;
                } else {
                    abandoned += 1;
                }
            } else {
                inProgress += 1;
            }
        }

        for (int i = 1; i <= STATES.size(); i++)  {
            if (!positionMap.containsKey(i)) { positionMap.put(i,0); }
        }

        return new DashboardStats(id, totalScore/games.size(), positionMap.get(1), totalMonths,
        positionMap, completed, abandoned, inProgress);
    }

    public ResumeGameSvcRes resumeGame(Long gameId) {
        Game game = getGameById(gameId);
        
        if (game.isCompleted()) {
            throw new IllegalStateException("Cannot resume a completed game");
        }
        Session session = sessionRepo.findById(game.getSessionId()).orElseThrow(() -> new GameSessionNotFoundException("No active session found for this game"));
        return new ResumeGameSvcRes(gameId, game.getSeed(), game.getDifficulty(), game.getTotalRounds(), game.getUser().getId(), session.getEngineToken());
    }

    public ProfileInfo getUserProfileStats(Long userId) {
        User u = userService.getUserById(userId);
        List<ProfileStats> stats = repo.getProfileStats(userId).orElse(new ArrayList<>());

        if (stats.isEmpty()) {
            for (String id : STATES_MAP.values()) {
                stats.add(new ProfileStats(id, 0L, 0.0, 0.0));            
            }

            return new ProfileInfo(u.getCreatedAt(), stats);
        }

        List<String> ids = stats.stream().map(entry -> entry.stateId()).toList();
        for (String id : STATES_MAP.keySet()) {
            if (!ids.contains(id)) {
                stats.add(new ProfileStats(id, 0L, 0.0, 0.0));
            }
        }
        
        stats = stats.stream()
        .map(entry -> new ProfileStats(
            STATES_MAP.get(entry.stateId()),
            entry.cityGames(),
            entry.bestRank(),
            entry.bestScore()
        ))
        .toList();
        return new ProfileInfo(u.getCreatedAt(), stats);
    }

    public GameReportDTO getGameReport(Long gameId) {
        List<PolicyCount> counts = repo.getPolicyCount(gameId).orElse(new ArrayList<>());
        ReportStats report = repo.getReportStats(gameId).orElse(null);

        if (counts.isEmpty()) {
            for (String id : POLICY_NAMES.values()) {
                counts.add(new PolicyCount(id, 0L));            
            }

            return new GameReportDTO(counts, report);
        }

        List<String> ids = counts.stream().map(entry -> entry.policy()).toList();
        for (String id : POLICY_NAMES.keySet()) {
            if (!ids.contains(id)) {
                counts.add(new PolicyCount(id, 0L));   
            }
        }
        
        counts = counts.stream()
        .map(entry -> new PolicyCount(
            POLICY_NAMES.get(entry.policy()),
            entry.count()
        ))
        .toList();
        
        return new GameReportDTO(counts, report);
    }

    @Cacheable(value = "userPaginatedGames", key = "#userId + '-' + #start + '-' + #stop")
    public PaginatedGamesResponse getPaginatedGames(int start, int stop, Long userId) {
        List<Game> games = getUserGames(userId);

        if (start < 0 || start > games.size()) {
            throw new InvalidRequestException("Paginated start index is invalid");
        }
        games.sort((a,b) -> b.getStartDate().compareTo(a.getStartDate()));
        List<GameResponse> outRes = new ArrayList<>();

        if (stop > games.size()) {
            stop = games.size();
        }

        for (int i = start; i < stop; i++) {
            outRes.add(gameToGameResponse(games.get(i)));
        }

        int count = games.size();
        return new PaginatedGamesResponse(outRes, count);
    }

    @Cacheable (value = "ministats", key = "#userId + '-' + #date")
    public MiniStats getUserDashboardStats(Long userId, int date) {
        return roundSvc.getUserMiniStats(userId, date);
    }
    
    // @Cacheable(value = "gamesFromXDaysAgo", key = "#userId + '-' + #days")
    // public List<Game> getMostRecentGamesFromXDaysAgo(Long userId, int days) {
    //     List<Game> games = getUserGames(userId);
    //     Set<Long> gamesIdSet = new HashSet<>();
        
    //     games.sort((a,b) -> b.getStartDate().compareTo(a.getStartDate()));
    //     Instant daysAgo = Instant.now().minusSeconds(60 * 60 * 24 * days); 
    //     games.removeIf((game) -> game.getStartDate().isBefore(daysAgo));

    //     gamesIdSet.addAll(games.stream().map(Game::getId).toList());

    //     List<Round> allRounds = roundSvc.getUsersGamesWithTheirRouns(userId);
    //     allRounds.removeIf((round) -> gamesIdSet.contains(round.getGame().getId()));

    //     return games.subList(0, 12);
    // }

    @Cacheable (value = "userWinRate", key = "#userId + '-' + #daysAgo")
    public List<Double> getWinToLossRatioOverTime(Long userId, int daysAgo) {
        List<Game> games = new ArrayList<>(getUserGames(userId).reversed());
        List<Double> out = new ArrayList<>();

        games.removeIf((game) -> game.getStartDate().isBefore(Instant.now().minusSeconds(60 * 60 * 24  * daysAgo)));

        // Compute the wins
        List<Integer> wins = new ArrayList<>();
        for (int i = 0; i < games.size(); i++) {
            Game g = games.get(i);

            if (i == 0) {
                if (g.getRank() == 1) wins.add(1);
                else wins.add(0);
                continue;
            }

            if (g.getRank() == 1) wins.add(1 + wins.get(i-1));
            else wins.add(wins.get(i-1));            
        }

        // Populate the ratio list
        for (int i = 0; i < wins.size(); i++) {
            double ratio = (double)wins.get(i)/(i+1);
            out.add(ratio);
        }

        return out;
    }

    /**
     * Unemployment, inflation, debt, output, avg final rank, real growth (annual),
     * stability, houehold wealth
     */

    // public DashboardStats2 getDashboardStats2(Long userId, LocalDateT) {
    //     List<Game> games = getUserGames(userId);

    //     //DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd-MM-yyyy");
    //     Instant daysAgo30 = Instant.now().minusSeconds(60 * 60 * 24 * 30L); // 3o days ago. Potentially be adjusted for user to provide how long they want
    //     games.removeIf((game) -> game.getStartDate().isBefore(daysAgo30));

    //     for (Game game : games) {
    //         List<Round> rounds = getAGamesRounds(game.getId());
    //     }

    // }
}
