package com.sample.gateway;

import com.sample.gateway.filter.CorrelationIdGlobalFilter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.reactive.server.WebTestClient;

import java.util.List;
import java.util.Map;

/**
 * End-to-end tests that drive the running gateway over HTTP, so routing, the RewritePath filter,
 * the auth filter and the correlation-id filter all execute exactly as in production.
 */
// DEFINED_PORT so the co-hosted downstream (http://localhost:${server.port}) resolves to the
// same running server and the HTTP proxy hop works end to end.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.DEFINED_PORT)
@ActiveProfiles("dev")
class GatewayRoutingTest {

    private static final String TOKEN = "dev-token-123";

    @LocalServerPort
    int port;

    WebTestClient client;

    @BeforeEach
    void setUp() {
        client = WebTestClient.bindToServer()
                .baseUrl("http://localhost:" + port)
                .build();
    }

    @Test
    void routesOrdersThroughGatewayWithValidToken() {
        client.get().uri("/api/orders")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + TOKEN)
                .exchange()
                .expectStatus().isOk()
                .expectHeader().exists(CorrelationIdGlobalFilter.HEADER)
                .expectBody()
                .jsonPath("$.success").isEqualTo(true)
                .jsonPath("$.data.length()").isEqualTo(120)
                .jsonPath("$.data[0].id").isEqualTo("ORD-0001");
    }

    @Test
    void rejectsMissingToken() {
        client.get().uri("/api/orders")
                .exchange()
                .expectStatus().isUnauthorized()
                .expectBody()
                .jsonPath("$.success").isEqualTo(false);
    }

    @Test
    void rejectsInvalidToken() {
        client.get().uri("/api/accounts")
                .header(HttpHeaders.AUTHORIZATION, "Bearer wrong")
                .exchange()
                .expectStatus().isUnauthorized();
    }

    @Test
    void routesUserThroughProgrammaticRoute() {
        client.get().uri("/api/user")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + TOKEN)
                .exchange()
                .expectStatus().isOk()
                .expectBody()
                .jsonPath("$.success").isEqualTo(true)
                .jsonPath("$.data.roles").isArray();
    }

    @Test
    void actuatorHealthIsPublic() {
        client.get().uri("/actuator/health")
                .exchange()
                .expectStatus().isOk()
                .expectBody().jsonPath("$.status").isEqualTo("UP");
    }

    @Test
    void approveValidatesEmptyIds() {
        client.post().uri("/api/orders/approve")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + TOKEN)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(Map.of("ids", List.of()))
                .exchange()
                .expectStatus().isBadRequest()
                .expectBody().jsonPath("$.success").isEqualTo(false);
    }

    @Test
    void approveChangesStatusForValidIds() {
        client.post().uri("/api/orders/approve")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + TOKEN)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(Map.of("ids", List.of("ORD-0001", "ORD-0002")))
                .exchange()
                .expectStatus().isOk()
                .expectBody().jsonPath("$.success").isEqualTo(true);
    }
}
