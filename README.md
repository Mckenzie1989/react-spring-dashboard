# react-spring-dashboard

A **generic, self-contained full-stack learning sample**: a React 19 single-page app talking to a
Spring Cloud **API gateway**, over a made-up "orders" domain. It demonstrates React and
Spring-gateway **concepts** end to end. There is no business logic, data, screen, design-system or
backend from any real project here — only publicly documented techniques.

```
react-spring-dashboard/
├── backend/     Spring Boot 3.3 — Spring Cloud Gateway (Java 21, Maven, one module)
└── frontend/    React 19 + Vite + TypeScript
```

## Run it (two terminals)

**1 — backend (gateway), port 8080**
```bash
cd backend
mvn spring-boot:run           # or: mvn test  to run the gateway tests
```

**2 — frontend, port 5173**
```bash
cd frontend
npm install
npm run dev                   # Vite, proxies /api -> http://localhost:8080
```
Open http://localhost:5173. The browser calls same-origin `/api/...`; Vite proxies that
(`frontend/vite.config.ts`) to the gateway, which authenticates, logs, routes and rewrites the
request to its downstream handlers.

---

## Backend — API-gateway concepts (`backend/`)

| Concept | Where |
|---|---|
| Spring Cloud Gateway, **config-driven routes** (predicates + filters) | `resources/application.yml` |
| **Programmatic routes** (Java DSL) with circuit breaker + fallback | `config/RouteConfig.java` |
| **RewritePath** filter (`/api/**` → `/internal/**`) + AddRequestHeader | `application.yml`, `RouteConfig` |
| **Global filter**: correlation-id + request logging + timing | `filter/CorrelationIdGlobalFilter.java` |
| **Token auth** global filter (401 contract, public-path bypass) | `filter/AuthenticationGlobalFilter.java` |
| **Externalised config / secrets** via `@ConfigurationProperties` (vault seam) | `config/GatewayProperties.java` |
| **CORS** for the reactive gateway | `config/CorsConfig.java` |
| **Profiles** dev / sit / uat / prod | `resources/application-*.yml` |
| **Circuit breaker** (resilience4j) + fallback route | `RouteConfig.java`, `web/FallbackController.java` |
| Local handlers (WebFlux `@RestController`, reactive `Mono`) | `web/InternalController.java` |
| Service layer + in-memory data | `web/OrderService.java` |
| DTO/records matching the UI types | `domain/Model.java` |
| **Bean validation** (`@Valid`) on a request body | `InternalController`, `domain/Model.ApproveRequest` |
| **Global exception handling** (`@RestControllerAdvice`) → typed envelope | `error/GlobalExceptionHandler.java` |
| **Actuator** (health / info / gateway) | `application.yml` |
| Tests driving the running gateway (`WebTestClient`) | `test/.../GatewayRoutingTest.java` |

Run `mvn test` — 7 end-to-end tests cover routing, the rewrite, auth (401), validation (400),
the programmatic route and actuator.

---

## Frontend — React concepts (`frontend/src/`)

| Concept | Where |
|---|---|
| Typed API layer + one shared fetch helper (adds bearer token) | `api/GlobalApi.ts` |
| Generic typed response wrapper `ApiResponse<T>` | `models/domain.ts` |
| **Context** for shared state (app + user), loaded from the gateway | `state/AppContext.tsx`, `state/UserContext.tsx` |
| Hooks: `useState`/`useMemo`/`useEffect`/`useCallback` | pages + `components/` |
| **Custom hooks**: polling (ref pattern, cleanup), ResizeObserver → CSS var | `hooks/useAutoRefresh.ts`, `hooks/useResizeCssVar.ts` |
| React Router: config-driven routes + **role guard** + denied page | `App.tsx`, `pages/Denied.tsx` |
| Feature flags + entitlement check | `config/featureFlags.ts`, `util/auth.ts` |
| Config-driven navbar (entitlement-filtered) | `components/Navbar.tsx` |
| Design-system **Button** primitive (variant/size/loading) | `components/ui/Button.tsx` |
| Root-level **toast** provider (survives navigation) | `components/ui/Toast.tsx` |
| **Promise-based confirm** dialog (`await confirm()`) | `components/ui/ConfirmModal.tsx` |
| **Data grid**: 3 selection styles + pagination + cell renderer | `components/ui/DataGrid.tsx` |
| **Chart** click-to-drill + manual theme branch | `components/ui/MiniChart.tsx` |
| Light/dark theme via `<html>` class + CSS vars | `theme.ts`, `styles.css` |

> There is a sibling repo, **angular-spring-dashboard**, that re-implements the same app in
> Angular 20 and goes deeper on framework concepts (reactive forms, RxJS, interceptors, lazy
> routes, resolvers, directives, pipes, dynamic components). The two share the identical gateway.

### Not reproduced (and why)
Commercial libraries (AG-Grid, Highcharts) are replaced by generic equivalents that teach the same
concepts; a real identity provider / secrets vault is modelled only as a seam (the gateway
validates a shared dev token). Nothing proprietary — no real design system, domain, screens,
endpoints or infra.
