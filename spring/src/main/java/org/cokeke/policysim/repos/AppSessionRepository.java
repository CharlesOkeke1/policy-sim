package org.cokeke.policysim.repos;

import java.util.Optional;
import java.util.List;

import org.cokeke.policysim.models.AppSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import io.lettuce.core.dynamic.annotation.Param;

public interface AppSessionRepository extends JpaRepository<AppSession, Long>{
    Optional<AppSession> getByRefreshToken(String token);
    Optional<List<AppSession>> getByUserId(Long id);

    @Modifying
    @Query("DELETE FROM AppSession s WHERE s.userId = :userId")
    int deleteByUserId(@Param ("userId") Long userId);
}
