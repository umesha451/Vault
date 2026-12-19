package com.vault.user.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;

/**
 * A Vault account. Created by {@link #register}; a row without a password (the seeded
 * owner) becomes usable through {@link #claim}.
 */
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "app_user")
public class User {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id")
	private Long id;

	@Column(name = "name", nullable = false)
	private String name;

	@Column(name = "email", nullable = false, unique = true)
	private String email;

	@Column(name = "password_hash")
	private String passwordHash;

	@Column(name = "created_at", nullable = false, insertable = false, updatable = false)
	private OffsetDateTime createdAt;

	public static User register(String name, String email, String passwordHash) {
		User user = new User();
		user.name = name.strip();
		user.email = email;
		user.passwordHash = passwordHash;
		return user;
	}

	public boolean isClaimed() {
		return passwordHash != null;
	}

	/** Sets the first password on a row that has none, such as the seeded owner. */
	public void claim(String name, String passwordHash) {
		if (isClaimed()) {
			throw new IllegalStateException("User " + id + " already has a password");
		}
		this.name = name.strip();
		this.passwordHash = passwordHash;
	}

}
