package org.cokeke.policysim.models;

import java.time.Instant;

import org.hibernate.engine.profile.Fetch;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "games", indexes = {
    @Index(name = "games_idx_user_id", columnList = "user_id"),
    @Index(name = "games_idx_completed", columnList = "completed"),
    @Index(name = "games_idx_difficulty", columnList = "difficulty"),
    @Index(name = "games_idx_stateId", columnList = "state_id"),
    @Index(name = "games_idx_startDate", columnList = "start_date"),
    @Index(name = "games_idx_sessionId", columnList = "session_id"),
})
public class Game {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(example = "99", description = "User ID")
    private Long id;

    @Column(nullable = false)
    @Schema(example = "london", description = "ID of chosen state")
    private String stateId;

    @Column(nullable = false)
    @Schema(example = "99", description = "Game seed")
    private int seed;

    @Column(nullable = true)
    @Schema(example = "2026-01-01T00:00:00Z", description = "Game start time")
    private Instant startDate;

    @Column()
    @Schema(example = "2026-02-01T00:00:00Z", description = "Game end time")
    private Instant endDate;

    @Column(nullable = false)
    @Schema(example = "false", description = "Has the game been completed")
    private boolean completed;

    @Column(nullable = false)
    @Schema(example = "24", description = "Number of rounds")
    private int totalRounds;

    @Column(nullable = true)
    @Schema(example = "88.29", description = "Game Score")
    private double score;           
    
    @Column(nullable = true)
    @Schema(example = "3", description = "Game Rank")
    private int rank;                

    @Column(nullable = true)
    @Schema(example = "Easy", description = "Game Difficulty")
    private String difficulty; 

    @Column(nullable = true)
    @Schema(hidden = true)
    private String contractId; 

    @Column(nullable = true)
    @Schema(example = "1", description = "Game session unique id")
    private Long sessionId;

    @Column(nullable = true)
    @Schema(example = "1", description = "Game session unique id")
    private double globalScore;

    @Column(nullable = false)
    private boolean serverIssuesSeed;

    @ManyToOne //fetch = FetchType.LAZY
    @JoinColumn(name = "user_id", nullable = false)
    private User user;


    public Long getId() { return this.id; }
    public String getStateId() { return this.stateId; }
    public Instant getStartDate() { return this.startDate; }
    public Instant getEndDate() { return this.endDate; }
    public boolean isCompleted() { return this.completed; }
    public int getSeed() { return this.seed; }
    public double getScore() { return this.score; }
    public int getRank() { return this.rank; }
    public int getTotalRounds() { return this.totalRounds; }
    public User getUser() { return this.user; }
    public String getDifficulty() { return this.difficulty; }
    public String getContractId() { return this.contractId; }
    public Long getSessionId() { return this.sessionId; }
    public double getGlobalScore() { return this.globalScore; }
    public boolean isServerIssuesSeed() { return serverIssuesSeed; }


    public void setStateId(String stateName) { this.stateId = stateName; }
    public void setStartDate(Instant startDate) { this.startDate = startDate; }
    public void setEndDate(Instant endDate) { this.endDate = endDate; }
    public void setCompleted(boolean completed) { this.completed = completed; }
    public void setUser(User user) { this.user = user; }
    public void setSeed(int seed) { this.seed = seed; }
    public void setScore(double score) { this.score = score; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public void setRank(int rank) { this.rank = rank; }
    public void setContractId(String id) { this.contractId = id; }
    public void setSessionId(Long id) { this.sessionId = id; }
    public void setServerIssuesSeed(boolean serverIssuesSeed) { this.serverIssuesSeed = serverIssuesSeed; }
    public void setGlobalScore(double val) { this.globalScore = val; }

    protected Game() {}

    public Game(String stateName, User user, 
        int total, int seed, String diff) {
        this.stateId = stateName;
        this.startDate = null;
        this.endDate = null;
        this.score = 0;
        this.rank = 0;
        this.completed = false;
        this.user = user;
        this.totalRounds = total;
        this.seed = seed;
        this.difficulty = diff;
        this.sessionId = null;
        this.contractId = null;
        this.globalScore = 0.0;
        this.serverIssuesSeed = false;
    }
}