# Check the session before parsing the body

## Goal

A request without a valid session learns only that it is not logged in, whatever its body contains.

This change was made after the task in `specs/api-docs.md`, which excludes changes to API behavior. It is implemented in commit `a768ede`; this spec was written afterwards to record the decision.

## Behavior

Done when:

### Protected endpoints

- A protected endpoint returns `401` for a request without a valid session, also when the body is not valid JSON. Before the change it returned `400`.
- An endpoint under `/media` returns `400` for a body that is not valid JSON sent as `application/json` with a valid session, as before.

### Endpoints that read no body

- `POST /auth/logout` and `GET /auth/me` ignore the body. A body that is not valid JSON no longer causes `400`: logout returns `204`, and `/auth/me` answers according to the session.

### Registration and login

- `POST /auth/register` and `POST /auth/login` return `400` for a body that is not valid JSON, as before.

### API description

- `docs/openapi.yaml` describes the order of the two checks and no longer lists `400` for `POST /auth/logout`.

## Out of scope

- Other changes to the session rules or to the shape of errors.

## Open questions

None.
