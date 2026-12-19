# Task 02: Sort the list by rating

## Goal

A user can see their media list ordered by rating, best first or worst first.

## Behavior

Done when:

### Sorting

- `GET /media?sort=rating` returns items from rating 5 to rating 1.
- `order=desc` gives the same order. `order=asc` returns items from rating 1 to rating 5.
- Items without a rating, completed or not, come last in both directions.
- Items with the same rating are ordered newest first in both directions. Items without a rating are ordered newest first among themselves.
- Without `sort`, the list stays newest first.

### Together with other list options

- Sorting works with the `status` filter.
- The whole list is sorted before it is split into pages.

### API description

- `docs/openapi.yaml` describes `sort`, `order`, their allowed values, the resulting order and the errors.

## Edge cases

- A value of `sort` other than `rating`, or of `order` other than `asc` and `desc`, returns `400` that names the field.
- `order` without `sort` returns `400`.
- A user sorts only their own items.

## Out of scope

- Sorting by title, date or any other field.
- Filtering by type.
- Search.

## Open questions

None.
