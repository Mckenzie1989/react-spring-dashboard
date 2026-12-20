package com.sample.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

/**
 * Entry point for the generic API-gateway learning sample.
 *
 * <p>This is a plain Spring Cloud Gateway application. It demonstrates the gateway concepts
 * (config-driven routes, predicates, filters, a token auth filter, a correlation-id global
 * filter, CORS, profiles, actuator, a circuit-breaker fallback) over a generic "orders" domain.
 * No proprietary routing, auth provider, vault or business logic is reproduced.
 */
@SpringBootApplication
@ConfigurationPropertiesScan
public class GatewayApplication {
    public static void main(String[] args) {
        SpringApplication.run(GatewayApplication.class, args);
    }
}
