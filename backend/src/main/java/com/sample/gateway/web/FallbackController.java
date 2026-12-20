package com.sample.gateway.web;

import com.sample.gateway.domain.Model.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

/**
 * Circuit-breaker fallback. Routes configured with a {@code circuitBreaker} filter whose
 * {@code fallbackUri} is {@code forward:/fallback} land here when the downstream is open/slow,
 * returning a graceful typed response instead of an error.
 */
@RestController
public class FallbackController {

    @RequestMapping("/fallback")
    public Mono<ResponseEntity<ApiResponse<Object>>> fallback() {
        return Mono.just(ResponseEntity
                .status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(ApiResponse.fail("Service temporarily unavailable, please retry")));
    }
}
