package com.vault.inspo.client;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.net.InetAddress;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("PublicAddressPolicy")
class PublicAddressPolicyTest {

	private final PublicAddressPolicy policy = new PublicAddressPolicy();

	@ParameterizedTest(name = "{0} is not public")
	@ValueSource(strings = { "127.0.0.1", "10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.1", "169.254.169.254",
			"0.0.0.0", "100.64.0.1", "192.0.0.8", "198.18.0.1", "240.0.0.1", "255.255.255.255", "224.0.0.1", "::1",
			"::", "fe80::1", "fc00::1", "fd12:3456::1", "2001:db8::1", "::ffff:127.0.0.1", "::ffff:10.0.0.1" })
	void privateAndReservedAddressesAreRefused(String address) throws Exception {
		assertThat(policy.isPublic(InetAddress.getByName(address))).isFalse();
	}

	@ParameterizedTest(name = "{0} is public")
	@ValueSource(strings = { "93.184.216.34", "8.8.8.8", "1.1.1.1", "172.32.0.1", "100.128.0.1", "2606:4700:4700::1111",
			"2a00:1450:4009::200e" })
	void publicAddressesAreAllowed(String address) throws Exception {
		assertThat(policy.isPublic(InetAddress.getByName(address))).isTrue();
	}

}
