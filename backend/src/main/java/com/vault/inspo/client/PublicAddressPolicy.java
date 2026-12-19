package com.vault.inspo.client;

import org.springframework.stereotype.Component;

import java.net.Inet6Address;
import java.net.InetAddress;

/**
 * Decides whether an address is on the public internet. Link previews only connect to
 * public addresses, so a pasted URL cannot make the server call itself, the cloud
 * metadata service or anything on a private network (SSRF).
 */
@Component
public class PublicAddressPolicy {

	public boolean isPublic(InetAddress address) {
		if (address.isAnyLocalAddress() || address.isLoopbackAddress() || address.isLinkLocalAddress()
				|| address.isSiteLocalAddress() || address.isMulticastAddress()) {
			return false;
		}
		byte[] bytes = address.getAddress();
		if (address instanceof Inet6Address) {
			// fc00::/7 unique local, and 2001:db8::/32 documentation.
			boolean uniqueLocal = (bytes[0] & 0xFE) == 0xFC;
			boolean documentation = (bytes[0] & 0xFF) == 0x20 && (bytes[1] & 0xFF) == 0x01 && (bytes[2] & 0xFF) == 0x0D
					&& (bytes[3] & 0xFF) == 0xB8;
			return !uniqueLocal && !documentation;
		}
		int first = bytes[0] & 0xFF;
		int second = bytes[1] & 0xFF;
		boolean thisNetwork = first == 0;
		boolean carrierGradeNat = first == 100 && second >= 64 && second <= 127;
		boolean ietfProtocol = first == 192 && second == 0 && (bytes[2] & 0xFF) == 0;
		boolean benchmarking = first == 198 && (second == 18 || second == 19);
		boolean reserved = first >= 240;
		return !thisNetwork && !carrierGradeNat && !ietfProtocol && !benchmarking && !reserved;
	}

}
