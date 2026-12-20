package com.sample.gateway.filter;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.UUID;

/**
 * A {@link GlobalFilter} that runs for every routed request: it ensures a correlation id
 * (reusing an inbound {@code X-Correlation-Id} or minting one), stamps it on the request and
 * response, and logs the method, path, resulting status and elapsed time.
 *
 * <p>This is the gateway equivalent of a servlet {@code OncePerRequestFilter} / MDC logging
 * filter — the one place cross-cutting request concerns live.
 */
@Component
public class CorrelationIdGlobalFilter implements GlobalFilter, Ordered {

    public static final String HEADER = "X-Correlation-Id";
    private static final Logger log = LoggerFactory.getLogger(CorrelationIdGlobalFilter.class);

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String correlationId = exchange.getRequest().getHeaders().getFirst(HEADER);
        if (correlationId == null || correlationId.isBlank()) {
            correlationId = UUID.randomUUID().toString();
        }
        final String cid = correlationId;
        final long start = System.nanoTime();

        ServerHttpRequest mutated = exchange.getRequest().mutate()
                .header(HEADER, cid)
                .build();
        exchange.getResponse().getHeaders().set(HEADER, cid);

        return chain.filter(exchange.mutate().request(mutated).build())
                .doOnEach(signal -> {
                    if (signal.isOnComplete() || signal.isOnError()) {
                        long ms = (System.nanoTime() - start) / 1_000_000;
                        var status = exchange.getResponse().getStatusCode();
                        log.info("[{}] {} {} -> {} ({} ms)",
                                cid,
                                exchange.getRequest().getMethod(),
                                exchange.getRequest().getURI().getRawPath(),
                                status,
                                ms);
                    }
                });
    }

    @Override
    public int getOrder() {
        // Run first so the correlation id is present for every downstream filter.
        return Ordered.HIGHEST_PRECEDENCE;
    }
}
