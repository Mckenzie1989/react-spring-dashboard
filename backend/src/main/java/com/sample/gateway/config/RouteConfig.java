package com.sample.gateway.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Programmatic (Java DSL) route, shown alongside the YAML routes in application.yml so both
 * styles are visible. Most routes here live in YAML; this one demonstrates the fluent builder,
 * a path predicate, a RewritePath filter, an added header and a circuit-breaker with a fallback.
 */
@Configuration
public class RouteConfig {

    private final String downstreamBaseUri;

    public RouteConfig(@Value("${downstream.base-uri}") String downstreamBaseUri) {
        this.downstreamBaseUri = downstreamBaseUri;
    }

    @Bean
    public RouteLocator programmaticRoutes(RouteLocatorBuilder builder) {
        return builder.routes()
                // GET /api/user/**  ->  rewritten to /internal/user/** and proxied downstream,
                // wrapped in a circuit breaker that falls back to /fallback if the hop fails.
                .route("user-route", r -> r
                        .path("/api/user/**")
                        .filters(f -> f
                                .rewritePath("/api/(?<segment>.*)", "/internal/${segment}")
                                .addRequestHeader("X-Gateway", "sample-gateway")
                                .circuitBreaker(c -> c.setName("userCb").setFallbackUri("forward:/fallback")))
                        .uri(downstreamBaseUri))
                .build();
    }
}
