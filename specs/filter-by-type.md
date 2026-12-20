# Task 03: Filter the list by type

## Goal

A user can see only the items of one type in their media list.

## Behavior

Done when:

### Filtering

- `GET /media?type=…` returns only items of the given type: `book`, `movie`, `series` or `game`.
- One request filters by one type.
- Without `type`, the list includes items of every type.

### Together with other list options

- With `status`, an item must match both the type and the status.
- With sorting, the list is filtered first and then sorted by the same rules as without the filter.
- Pagination applies to the filtered list.
- `totalItems` and `totalPages` count only the filtered items.

### API description

- `docs/openapi.yaml` describes `type`, its allowed values, how it combines with the other list options and the errors.

## Edge cases

- More than one type in a request, such as `type=movie&type=series` or `type=movie,series`, returns `400` that names the `type` field.
- The same type given twice (`type=book&type=book`) returns `400` that names the `type` field.
- An unknown value (`type=podcast`), an empty value (`type=`) or a different letter case (`type=Book`) returns `400` that names the `type` field.
- When nothing matches, the response is `200` with an empty list, `totalItems: 0` and `totalPages: 0`.
- Unknown query parameters stay ignored, so `types=book` returns the list unfiltered.
- A user filters only their own items.

## Out of scope

- Search.
- Several types or several statuses in one request.
- Excluding a type.
- Counts of items for each type.
- Sorting by type or any other new field.
- Changing how unknown query parameters are handled.

## Open questions

None.
