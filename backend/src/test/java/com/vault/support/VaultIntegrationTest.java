package com.vault.support;

import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Integration test against the test database where every MockMvc request is signed in as
 * the seeded user and carries a CSRF token ({@link SignedInMockMvcConfig}). A request can
 * override this with {@code .with(authentication(...))} or {@code .with(anonymous())}.
 */
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@ActiveProfiles("test")
@Import(SignedInMockMvcConfig.class)
public @interface VaultIntegrationTest {

}
