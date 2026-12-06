package org.cokeke.policysim.repos;

import org.cokeke.policysim.models.Email;
import org.springframework.data.jpa.repository.JpaRepository;

import java.lang.classfile.ClassFile.Option;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;

@Repository
public interface EmailRepository extends JpaRepository<Email, Long> {
    List<Email> findByUserId(Long userId);
    Optional<Email> findByTokenHash(String tokenHash);
}