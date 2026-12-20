package com.sample.gateway.web;

import com.sample.gateway.domain.Model.Account;
import com.sample.gateway.domain.Model.Order;
import com.sample.gateway.domain.Model.OrderStatus;
import com.sample.gateway.domain.Model.UserDetails;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

/**
 * The "service layer" behind the local handlers: holds an in-memory generic dataset that mirrors
 * the frontend's mock seed, so the whole stack runs with no external database. A real service
 * here would call a repository (Spring Data JPA) instead of a map.
 */
@Service
public class OrderService {

    private static final String[] CUSTOMERS =
            {"Acme Co", "Globex", "Initech", "Umbrella", "Hooli", "Stark Ind", "Wayne LLC", "Soylent"};
    private static final OrderStatus[] STATUSES = OrderStatus.values();
    private static final String[] CURRENCIES = {"USD", "GBP", "EUR"};

    private final ConcurrentMap<String, Order> orders = new ConcurrentHashMap<>();
    private final List<String> order = new ArrayList<>(); // preserves seed ordering

    public OrderService() {
        for (int i = 0; i < 120; i++) {
            String id = "ORD-%04d".formatted(i + 1);
            Order o = new Order(
                    id,
                    CUSTOMERS[i % CUSTOMERS.length],
                    Math.round((50 + ((i * 97) % 9000)) * 100.0) / 100.0,
                    CURRENCIES[i % CURRENCIES.length],
                    STATUSES[(i * 7) % STATUSES.length],
                    Instant.now().minusSeconds(i * 60L).toString());
            orders.put(id, o);
            this.order.add(id);
        }
    }

    public List<Order> listOrders() {
        return order.stream().map(orders::get).toList();
    }

    public List<Account> listAccounts() {
        return List.of(
                new Account("A1", "Operating"),
                new Account("A2", "Treasury"),
                new Account("A3", "Settlement"));
    }

    public UserDetails currentUser() {
        return new UserDetails("u-1001", "Sample User", List.of("OPS", "FX_USER", "ADMIN"));
    }

    /** Approve the given ids that are not LOCKED; returns how many changed. */
    public int approve(List<String> ids) {
        int count = 0;
        for (String id : ids) {
            Order o = orders.get(id);
            if (o != null && o.status() != OrderStatus.LOCKED && o.status() != OrderStatus.APPROVED) {
                orders.put(id, new Order(o.id(), o.customer(), o.amount(), o.currency(),
                        OrderStatus.APPROVED, Instant.now().toString()));
                count++;
            }
        }
        return count;
    }
}
