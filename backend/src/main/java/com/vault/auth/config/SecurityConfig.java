package com.vault.auth.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.www.BasicAuthenticationFilter;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;

/**
 * Session-cookie auth for the single-page app. Every endpoint needs a signed-in user
 * except sign-up, sign-in and the API docs. CSRF uses the SPA pattern: the
 * {@code XSRF-TOKEN} cookie is echoed back in the {@code X-XSRF-TOKEN} header.
 */
@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

	private final AuthErrorHandler authErrorHandler;

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) {
		return http.csrf(csrf -> csrf.spa())
			.cors(Customizer.withDefaults())
			.authorizeHttpRequests(
					authorize -> authorize.requestMatchers(HttpMethod.POST, "/v1/auth/sign-up", "/v1/auth/sign-in")
						.permitAll()
						.requestMatchers("/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**", "/error")
						.permitAll()
						.anyRequest()
						.authenticated())
			.exceptionHandling(exceptions -> exceptions.authenticationEntryPoint(authErrorHandler)
				.accessDeniedHandler(authErrorHandler))
			.logout(logout -> logout.logoutUrl("/v1/auth/sign-out")
				.logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.OK))
				.deleteCookies("VAULT_SESSION"))
			.addFilterAfter(new CsrfCookieFilter(), BasicAuthenticationFilter.class)
			.formLogin(AbstractHttpConfigurer::disable)
			.httpBasic(AbstractHttpConfigurer::disable)
			.requestCache(AbstractHttpConfigurer::disable)
			.build();
	}

	@Bean
	public PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}

}
