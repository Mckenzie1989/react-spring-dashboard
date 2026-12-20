package com.sample.gateway.filter;

import com.sample.gateway.config.GatewayProperties;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.util.AntPathMatcher;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;

/**
 * A token-authentication {@link GlobalFilter}. Every routed request must carry a
 * {@code Authorization: Bearer <token>} header whose token equals the configured expected token,
 * unless its path matches one of {@code gateway.security.public-paths}.
 *
 * <p>This is the generic shape of a gateway auth filter. A real deployment would validate a JWT
 * / introspect the token with an identity provider here rather than compare a shared secret; the
 * filter position and 401 contract are the transferable concept.
 */
@Component
public class AuthenticationGlobalFilter implements GlobalFilter, Ordered {

    private final GatewayProperties props;
    private final AntPathMatcher pathMatcher = new AntPathMatcher();

    public AuthenticationGlobalFilter(GatewayProperties props) {
        this.props = props;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String path = exchange.getRequest().getURI().getPath();

        boolean isPublic = props.security().publicPaths().stream()
                .anyMatch(p -> pathMatcher.match(p, path));
        if (isPublic) {
            return chain.filter(exchange);
        }

        String auth = exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (auth == null || !auth.startsWith("Bearer ")) {
            return unauthorized(exchange, "Missing bearer token");
        }
        String token = auth.substring("Bearer ".length()).trim();
        if (!props.security().expectedToken().equals(token)) {
            return unauthorized(exchange, "Invalid token");
        }
        return chain.filter(exchange);
    }

    private Mono<Void> unauthorized(ServerWebExchange exchange, String reason) {
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(HttpStatus.UNAUTHORIZED);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
        String body = "{\"success\":false,\"data\":null,\"error\":\"" + reason + "\"}";
        DataBuffer buffer = response.bufferFactory().wrap(body.getBytes(StandardCharsets.UTF_8));
        return response.writeWith(Mono.just(buffer));
    }

    @Override
    public int getOrder() {
        // After the correlation-id filter, before routing.
        return Ordered.HIGHEST_PRECEDENCE + 1;
    }
}
