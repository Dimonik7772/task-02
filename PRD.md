# PRD: mediateka-api

## Product

A REST API for keeping a personal list of books, movies, series and games. It is a local learning project with fictional data. Deployment is not planned. No web or mobile client is planned: the user works through an HTTP client.

## Users

A registered user who manages their own list. There are no other roles, and no administrator role is planned.

## Main features

- Register, log in, log out, view the current account.
- Add, view, edit and delete media items.
- List own items, newest first, with pagination and a filter by status.

## Business rules

### Privacy

- Each list is private. A user never sees or changes another user's items.

### Items

- An item has a title (1 to 100 characters), a type (`book`, `movie`, `series`, `game`) and a status (`planned`, `in_progress`, `completed`).
- A new item is `planned` unless another status is given.
- Any status can change to any other. No more statuses or transition limits are needed.
- Changing an item's type keeps its status and rating.
- No further fields (author, year, notes and so on) are needed now.
- Duplicates are allowed.
- A series is tracked as a whole, without seasons or episodes.
- Deletion is permanent. There is no archive or undo.

### Completion and rating

- Rating is a whole number from 1 to 5.
- Only a completed item can have a rating.
- Rating is optional, including on completed items.
- The completion date is set by the server when an item becomes completed. The user cannot set or backdate it.
- Editing a completed item keeps its completion date, and its rating unless a new one is given.
- Leaving `completed` erases the rating and the completion date permanently.

### Accounts

- Email is unique and case-insensitive.
- A password has at least 8 characters.
- A session lasts 7 days from login. A user can have several sessions; logout ends the current one.
- Account and session rules stay as they are for now.

## Planned

- Sorting by rating (required by the course assignment). Items without a rating, completed or not, come last in both directions.
- Filtering by type and search.
