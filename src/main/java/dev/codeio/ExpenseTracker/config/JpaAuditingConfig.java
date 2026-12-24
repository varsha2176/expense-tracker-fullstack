package dev.codeio.ExpenseTracker.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * Turns on JPA auditing so that @CreatedDate and @LastModifiedDate
 * fields in entities are filled automatically.
 */
@Configuration
@EnableJpaAuditing
public class JpaAuditingConfig {
}