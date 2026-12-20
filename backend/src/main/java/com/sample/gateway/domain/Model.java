package com.sample.gateway.domain;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

/**
 * Generic domain records. These intentionally match the frontend's TypeScript interfaces
 * 1:1 (Order, Account, UserDetails, ApiResponse&lt;T&gt;) so the UI deserialises the gateway's
 * JSON with no mapping layer.
 */
public final class Model {

    private Model() {
    }

    public enum OrderStatus {NEW, APPROVED, PROCESSING, PAID, FAILED, LOCKED}

    /** Matches the TS {@code Order} interface. */
    public record Order(
            String id,
            String customer,
            double amount,
            String currency,
            OrderStatus status,
            String updatedAt) {
    }

    /** Matches the TS {@code Account} interface. */
    public record Account(String id, String name) {
    }

    /** Matches the TS {@code UserDetails} interface. */
    public record UserDetails(String userId, String displayName, List<String> roles) {
    }

    /**
     * Generic typed response wrapper. Matches the TS {@code ApiResponse<T>}:
     * {@code { success, data, error? }}. A null {@code error} is omitted from the JSON.
     */
    public record ApiResponse<T>(boolean success, T data, String error) {
        public static <T> ApiResponse<T> ok(T data) {
            return new ApiResponse<>(true, data, null);
        }

        public static <T> ApiResponse<T> fail(String error) {
            return new ApiResponse<>(false, null, error);
        }
    }

    /** Request body for the approve endpoint — demonstrates bean validation (@Valid). */
    public record ApproveRequest(
            @NotNull @NotEmpty(message = "ids must not be empty") List<String> ids) {
    }
}
