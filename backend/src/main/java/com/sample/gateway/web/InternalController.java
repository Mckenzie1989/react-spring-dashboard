package com.sample.gateway.web;

import com.sample.gateway.domain.Model.Account;
import com.sample.gateway.domain.Model.ApiResponse;
import com.sample.gateway.domain.Model.ApproveRequest;
import com.sample.gateway.domain.Model.Order;
import com.sample.gateway.domain.Model.UserDetails;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

import java.util.List;

/**
 * The local handlers the gateway forwards to (external {@code /api/**} is rewritten to
 * {@code /internal/**}). Keeping them here means the sample is a single runnable process yet still
 * exercises real routing, rewrite and filters on the way in. Return types are reactive
 * ({@link Mono}) to match the WebFlux stack the gateway runs on.
 */
@RestController
@RequestMapping("/internal")
public class InternalController {

    private final OrderService service;

    public InternalController(OrderService service) {
        this.service = service;
    }

    @GetMapping("/orders")
    public Mono<ApiResponse<List<Order>>> orders() {
        return Mono.just(ApiResponse.ok(service.listOrders()));
    }

    @GetMapping("/accounts")
    public Mono<ApiResponse<List<Account>>> accounts() {
        return Mono.just(ApiResponse.ok(service.listAccounts()));
    }

    @GetMapping("/user")
    public Mono<ApiResponse<UserDetails>> user() {
        return Mono.just(ApiResponse.ok(service.currentUser()));
    }

    @PostMapping("/orders/approve")
    public Mono<ApiResponse<Integer>> approve(@Valid @RequestBody ApproveRequest request) {
        return Mono.just(ApiResponse.ok(service.approve(request.ids())));
    }
}
