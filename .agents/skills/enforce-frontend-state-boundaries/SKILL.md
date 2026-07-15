---
name: enforce-frontend-state-boundaries
description: Design, implement, migrate, or review frontend state management by enforcing stable ownership boundaries independently of the current framework, folder taxonomy, or state libraries. Use when adding server queries or mutations, query keys, URL state, local component state, shared UI stores, browser persistence, workspace/account switching, logout reset, optimistic updates, cache invalidation, or when changing frontend architecture without losing the state-management conventions.
---

# Enforce Frontend State Boundaries

Treat state ownership as the invariant and the repository's folder structure as an adapter. Preserve the
rules below even when React Router, Vertical Slice, DDD, React Query, Zustand, or localStorage are replaced.

## 1. Inspect before choosing a location

1. Read the repository instructions, architecture docs, package manifest, routing, API, state, persistence,
   and test configuration.
2. Identify the installed equivalents of a router, server-state cache, component state, shared UI store,
   and browser persistence.
3. Find existing Public APIs, import boundaries, naming rules, and reset/session orchestration.
4. Record missing context instead of inventing user IDs, Workspace IDs, storage scopes, or API contracts.

Do not introduce a preferred folder taxonomy before understanding the current architecture.

## 2. Classify every state before coding

Create a short ownership table for each new or changed state.

| Question                                             | Owner                                              |
| ---------------------------------------------------- | -------------------------------------------------- |
| Is the backend authoritative?                        | Server-state cache after API mapping               |
| Must a URL be shareable or reopenable?               | Router params/search params                        |
| Is it used by one component or a nearby subtree?     | Component state                                    |
| Is it mutable UI state shared by distant components? | Shared UI store                                    |
| Must it survive reload or a later visit?             | Persistence snapshot attached to the runtime owner |
| Can it be calculated from existing state?            | Derive it; do not store a duplicate                |

Stop and resolve ownership when two mechanisms would both become authoritative.

## 3. Preserve the server-data boundary

Keep this semantic flow even if the concrete libraries change:

```text
GraphQL/REST operation
  -> API contract type
  -> mapper/adapter
  -> frontend model
  -> server-state cache
  -> UI
```

- Request only fields needed by the use case.
- Keep raw transport responses out of UI stores and components.
- Keep loading, error, retry, refetch, invalidation, and optimistic state in the server-state cache.
- Never copy the same server entity into a shared UI store, component state, persistence, and cache.

### Query key contract

- Define keys through one factory per domain/context; prohibit inline array literals.
- Order keys from broad to narrow: `context -> account/workspace -> collection/detail -> params/id`.
- Include every input that can change the response: filter, sort, pagination, locale, permissions scope.
- Normalize semantically equal parameters once, then use the normalized value for both the key and request.
- Include the authoritative account/Workspace scope for scoped data.
- Design prefixes so a mutation can invalidate the smallest correct collection or detail set.

For a command/mutation, list affected cache entries before implementation. On success, invalidate or update
the affected collection prefixes and changed details only. Add optimistic updates only with a rollback path.

## 4. Preserve the shared UI state boundary

Apply these rules to Zustand, Redux, Jotai, signals, context stores, or their replacement:

- Store only mutable UI state shared by distant components.
- Keep server state, URL state, raw API responses, and easily derived values out.
- Separate State and Action types where the language supports it.
- Name actions by intent: `set*`, `toggle*`, `clear*`, `reset*`.
- Subscribe through focused selectors; never subscribe a component to the entire store.
- Export repeated selectors next to the store and select the smallest value required.
- Use imperative reads such as `getState()` only at explicit orchestration boundaries, never during render.
- Provide reset actions for account- or Workspace-bound state.

Do not add a global store merely to avoid passing props through one nearby component boundary.

## 5. Keep persistence separate from runtime state

Persistence is a versioned snapshot, not a reactive state manager.

```text
Component
  <-> runtime UI store             single runtime source of truth
        <-> sync adapter           restore, allowlist mapping, cross-tab sync
              <-> persistence      versioned snapshot
```

- Keep the runtime store independent of localStorage, IndexedDB, cookies, or persistence middleware.
- Keep the persistence adapter independent of the runtime store.
- Compose them only in an application/provider/session adapter.
- Persist an explicit allowlist; never serialize a whole store by default.
- Define a runtime validator, current version, defaults, migration, and discard policy.
- Treat quota, privacy mode, corrupt JSON, and unavailable browser storage as non-fatal.
- Access browser APIs behind environment guards or client lifecycle hooks.
- Do not persist server entities, access tokens, secrets, sensitive personal data, or authorization decisions.

For user/Workspace-scoped values, require verified opaque IDs and build an isolated namespace such as:

```text
<app>:<schema-version>:user:<userId>:workspace:<workspaceId>:<resource>
```

Do not fall back to a shared bucket when scope is unavailable. On scope change, reset old runtime state before
restoring the new snapshot. On logout, clear server cache, shared UI state, and the active persistence scope.

## 6. Map the invariants to the current architecture

After classification, choose repository-native locations by responsibility:

- Put API mapping and server-cache configuration near the read/write use case.
- Put shared UI state near its owning product context or app shell.
- Put persistence in an infrastructure/shared adapter location.
- Put store-persistence composition and session reset in an application orchestration location.
- Expose state through the repository's existing Public API rules.

If the architecture changes, remap these responsibilities; do not weaken or duplicate them to preserve old
paths. Update the canonical architecture/instruction document when the mapping changes.

## 7. Enforce and verify

Add the nearest practical static rule or lint check for:

- inline query/mutation keys;
- whole-store subscriptions without selectors;
- direct imports between runtime UI state and persistence;
- imperative store reads outside approved orchestration boundaries.

Add proportional tests:

- query keys: scope isolation, parameter normalization, collection/detail prefixes;
- mutations: smallest correct invalidation/update set and optimistic rollback when used;
- UI stores: actions, focused selectors, derived values, reset;
- persistence: round trip, allowlist, malformed input, unavailable storage, migration/discard, scope isolation;
- lifecycle: Workspace/account switch and logout clear the correct runtime/cache/persistence state.

Run the repository's architecture, test, type, and production-build checks. Report commands, results, and
any unverified risk.

## 8. Review checklist

Before completion, answer all of these with evidence:

- Does each state have exactly one runtime owner?
- Could the value be URL state or derived instead of stored?
- Is backend data present only in the server-state cache after mapping?
- Are cache keys scoped, normalized, hierarchical, and factory-generated?
- Does each mutation touch only the cache entries it actually affects?
- Do components subscribe through focused selectors?
- Can account/Workspace changes leak state across scopes?
- Is persistence optional, versioned, validated, allowlisted, and non-sensitive?
- Are reset, migration/discard, failure, and cross-tab behavior explicit?
- Do tests and static checks protect the important invariants?

If any answer is unknown, leave it as a named risk or resolve it before claiming completion.
