package com.sample.gateway.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

/**
 * Externalised configuration bound from the {@code gateway.*} keys in application.yml
 * (and overridden per profile / by environment variables).
 *
 * <p>This is the generic stand-in for the "secrets vault" concept: in a real deployment
 * {@code gateway.security.expected-token} would not be hard-coded — it would be injected from a
 * secrets manager (e.g. via an environment variable or a config-server/vault lookup). Binding it
 * through {@code @ConfigurationProperties} is exactly the seam that makes that swap a config-only
 * change with no code change.
 */
@ConfigurationProperties(prefix = "gateway")
public record GatewayProperties(Security security, Cors cors) {

    public record Security(
            /** Paths that bypass the auth filter (e.g. the login/health endpoints). */
            List<String> publicPaths,
            /** The bearer token the gateway accepts. Sourced from config/env (vault in prod). */
            String expectedToken) {
    }

    public record Cors(List<String> allowedOrigins) {
    }
}
