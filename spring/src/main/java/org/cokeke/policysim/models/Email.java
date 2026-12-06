package org.cokeke.policysim.models;


import java.time.Instant;
import java.time.LocalDateTime;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "emails")
public class Email {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(example = "99", description = "Email ID")
    private Long id;

    @Column
    @Schema(example = "42", description = "Associated user ID, null if not associated with a user")
    private Long userId;

    @Column(nullable = false)
    private String senderEmail;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String subject;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(nullable = false)
    private String reason;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(unique = true, nullable = true)
    private String tokenHash;

    @Column(nullable = true, updatable = false)
    private LocalDateTime expiresAt;

    @Column(nullable = false)
    private boolean used;


    protected Email() {}

    public Email(Instant createdAt) {
        this.createdAt = createdAt;
        this.used = false;
    }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public String getSenderEmail() { return senderEmail; }
    public String getTitle() { return title; }
    public String getSubject() { return subject; }
    public String getContent() { return content; }
    public String getReason() { return reason; }
    public Instant getCreatedAt() { return createdAt; }
    public String getTokenHash() { return tokenHash; }
    public LocalDateTime getExpiresAt() { return expiresAt; }
    public boolean isUsed() { return this.used; }


    public void setId(Long id) { this.id = id; }
    public void setUserId(Long userId) { this.userId = userId; }
    public void setSenderEmail(String senderEmail) { this.senderEmail = senderEmail; }
    public void setTitle(String title) { this.title = title; }
    public void setSubject(String subject) { this.subject = subject; }
    public void setContent(String content) { this.content = content; }
    public void setReason(String reason) { this.reason = reason; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public void setTokenHash(String tokenHash) { this.tokenHash = tokenHash; }
    public void setExpiresAt(LocalDateTime expiresAt) { this.expiresAt = expiresAt; }
    public void toggleUsed(boolean val) { this.used = val; }

}