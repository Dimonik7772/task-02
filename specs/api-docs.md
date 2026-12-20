# Task 01: API documentation (OpenAPI and Swagger UI)

## Goal

Anyone working with the API can read what every endpoint accepts and returns, and can call it from a Swagger UI page.

## Behavior

Done when:

### Access

- The Swagger UI page opens at `/docs` without logging in.
- The OpenAPI description is available at `/docs/openapi.yaml` without logging in, so it can be downloaded or imported into another HTTP client.
- Both addresses are also available when the API runs in production mode.

### Calling the API from the page

- "Try it out" works for every endpoint and sends real requests to the API.
- After a user logs in from the page, later requests to protected endpoints work in that session.
- Deleting an item requires a logged-in user, as it does now.

### Content of the description

- It covers all nine existing endpoints: four under `/auth` and five under `/media`.
- Each endpoint lists its request fields with their constraints, and its successful response.
- Each endpoint lists its expected errors (`400`, `401`, `404`, `409`, where they apply) with the shape of the error body.
- Request bodies have examples, so "Try it out" starts with usable data.
- Responses, successful and error, have examples.
- Titles, descriptions and example values are in English.
- Business rules from `PRD.md` that affect a request are stated on that request, for example: only a completed item can have a rating.

### Keeping it current

- The description is updated together with the code whenever an endpoint changes, and `CLAUDE.md` states this rule.
- A test confirms that `/docs` and `/docs/openapi.yaml` open without logging in.

## Edge cases

- A protected endpoint called from the page without a valid session (never logged in, logged out, or older than 7 days) returns `401`.
- Deleting from the page is permanent: there is no archive or undo.
- The `/docs` page may require an internet connection.
- The description records how the API behaves now, including odd behavior. Example: `POST /auth/logout` returns `204` even without a session.
- A problem found in the API while describing it is reported to the user separately.

## Out of scope

- Changing API behavior. A later change is recorded in `specs/check-session-before-body.md`.
- An automatic check that the description matches the code.
- A general `500` error in the description.
- Other statuses the API can return, such as `413` for a request body that is too large.
- Planned features: sorting by rating, filtering by type, search.

## Open questions

None.
