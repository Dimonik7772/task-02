import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../app.ts";
import { prisma } from "../db/prisma.ts";

// An agent keeps the session cookie between requests, like a browser.
let agent = request.agent(app);

beforeEach(async () => {
  // Sessions and media items are deleted together with their user.
  await prisma.user.deleteMany();

  agent = request.agent(app);
  await agent
    .post("/auth/register")
    .send({ email: "user@example.com", password: "password123" });
});

describe("POST /media", () => {
  it("returns 401, not 400, for broken JSON without a session", async () => {
    const res = await request(app)
      .post("/media")
      .set("Content-Type", "application/json")
      .send("{broken");

    expect(res.status).toBe(401);
  });

  it("returns 400 for broken JSON with a session", async () => {
    const res = await agent
      .post("/media")
      .set("Content-Type", "application/json")
      .send("{broken");

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("errors.body");
  });

  it("creates an item with the planned status by default", async () => {
    const res = await agent
      .post("/media")
      .send({ title: "Dune", type: "book" });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      title: "Dune",
      type: "book",
      status: "planned",
      rating: null,
      completedAt: null,
    });
  });

  it("sets the completion date when creating a completed item", async () => {
    await agent
      .post("/media")
      .send({ title: "Dune", type: "book", status: "completed", rating: 5 });

    const item = await prisma.mediaItem.findFirstOrThrow();
    expect(item.completedAt).toBeInstanceOf(Date);
  });

  it("rejects an item without a title", async () => {
    const res = await agent.post("/media").send({ type: "book" });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("errors.title");
  });
});

describe("GET /media/:id", () => {
  it("returns an item by id", async () => {
    await agent.post("/media").send({ title: "Dune", type: "book" });
    const item = await prisma.mediaItem.findFirstOrThrow();

    const res = await agent.get(`/media/${item.id}`);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: item.id, title: "Dune" });
  });

  it("returns 404 for an item that does not exist", async () => {
    const res = await agent.get("/media/999999");

    expect(res.status).toBe(404);
  });
});

describe("PATCH /media/:id", () => {
  it("updates the title of an item", async () => {
    await agent.post("/media").send({ title: "Dune", type: "book" });
    const item = await prisma.mediaItem.findFirstOrThrow();

    const res = await agent
      .patch(`/media/${item.id}`)
      .send({ title: "Dune Messiah" });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ title: "Dune Messiah", type: "book" });
  });

  it("rejects an empty update", async () => {
    await agent.post("/media").send({ title: "Dune", type: "book" });
    const item = await prisma.mediaItem.findFirstOrThrow();

    const res = await agent.patch(`/media/${item.id}`).send({});

    expect(res.status).toBe(400);
  });
});

describe("DELETE /media/:id", () => {
  it("deletes an item", async () => {
    await agent.post("/media").send({ title: "Dune", type: "book" });
    const item = await prisma.mediaItem.findFirstOrThrow();

    const res = await agent.delete(`/media/${item.id}`);

    expect(res.status).toBe(204);
    expect(await prisma.mediaItem.count()).toBe(0);
  });
});

describe("GET /media", () => {
  it("returns 401 without a session", async () => {
    const res = await request(app).get("/media");

    expect(res.status).toBe(401);
  });

  it("lists the newest items first by default", async () => {
    await agent.post("/media").send({ title: "First", type: "book" });
    await agent.post("/media").send({ title: "Second", type: "book" });
    await agent.post("/media").send({ title: "Third", type: "book" });

    const res = await agent.get("/media");

    expect(res.body).toMatchObject({
      items: [{ title: "Third" }, { title: "Second" }, { title: "First" }],
    });
  });

  it("filters items by status", async () => {
    await agent
      .post("/media")
      .send({ title: "Dune", type: "book", status: "completed" });
    await agent
      .post("/media")
      .send({ title: "Hades", type: "game", status: "planned" });

    const res = await agent.get("/media?status=completed");

    expect(res.body).toMatchObject({
      items: [{ title: "Dune" }],
      totalItems: 1,
    });
  });

  it("returns the requested page with the totals", async () => {
    await agent.post("/media").send({ title: "First", type: "book" });
    await agent.post("/media").send({ title: "Second", type: "book" });
    await agent.post("/media").send({ title: "Third", type: "book" });

    const res = await agent.get("/media?page=2&perPage=2");

    expect(res.body).toMatchObject({
      items: [{ title: "First" }],
      page: 2,
      perPage: 2,
      totalItems: 3,
      totalPages: 2,
    });
  });

  it("rejects an invalid page number", async () => {
    const res = await agent.get("/media?page=0");

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("errors.page");
  });
});

describe("GET /media sorted by rating", () => {
  beforeEach(async () => {
    const items = [
      { title: "One", status: "completed", rating: 1 },
      { title: "Older three", status: "completed", rating: 3 },
      { title: "Unrated completed", status: "completed" },
      { title: "Five", status: "completed", rating: 5 },
      { title: "Newer three", status: "completed", rating: 3 },
      { title: "Planned", status: "planned" },
    ];
    for (const item of items) {
      await agent.post("/media").send({ ...item, type: "book" });
    }
  });

  async function titles(query: string): Promise<string[]> {
    const res = await agent.get(`/media?${query}`);
    expect(res.status).toBe(200);
    const body = res.body as { items: { title: string }[] };
    return body.items.map((item) => item.title);
  }

  const bestFirst = [
    "Five",
    "Newer three",
    "Older three",
    "One",
    "Planned",
    "Unrated completed",
  ];

  it("puts the highest rating first by default and with order=desc", async () => {
    expect(await titles("sort=rating")).toEqual(bestFirst);
    expect(await titles("sort=rating&order=desc")).toEqual(bestFirst);
  });

  it("puts the lowest rating first and unrated last with order=asc", async () => {
    expect(await titles("sort=rating&order=asc")).toEqual([
      "One",
      "Newer three",
      "Older three",
      "Five",
      "Planned",
      "Unrated completed",
    ]);
  });

  it("works with the status filter", async () => {
    expect(await titles("sort=rating&status=completed")).toEqual(
      bestFirst.filter((title) => title !== "Planned"),
    );
  });

  it("sorts the whole list before splitting it into pages", async () => {
    expect(await titles("sort=rating&perPage=3&page=1")).toEqual(
      bestFirst.slice(0, 3),
    );
    expect(await titles("sort=rating&perPage=3&page=2")).toEqual(
      bestFirst.slice(3),
    );
  });

  it.each([
    ["sort=title", "sort"],
    ["sort=rating&order=up", "order"],
    ["order=asc", "order"],
  ])("rejects %s", async (query, field) => {
    const res = await agent.get(`/media?${query}`);

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty(`errors.${field}`);
  });
});

describe("another user's items", () => {
  beforeEach(async () => {
    const otherAgent = request.agent(app);
    await otherAgent
      .post("/auth/register")
      .send({ email: "other@example.com", password: "password123" });
    await otherAgent.post("/media").send({ title: "Hades", type: "game" });
  });

  it("returns 404 when reading another user's item", async () => {
    const item = await prisma.mediaItem.findFirstOrThrow();

    const res = await agent.get(`/media/${item.id}`);

    expect(res.status).toBe(404);
  });

  it("returns 404 and changes nothing when updating another user's item", async () => {
    const item = await prisma.mediaItem.findFirstOrThrow();

    const res = await agent.patch(`/media/${item.id}`).send({ title: "Mine" });

    expect(res.status).toBe(404);
    expect(await prisma.mediaItem.findFirstOrThrow()).toEqual(item);
  });

  it("returns 404 and keeps the item when deleting another user's item", async () => {
    const item = await prisma.mediaItem.findFirstOrThrow();

    const res = await agent.delete(`/media/${item.id}`);

    expect(res.status).toBe(404);
    expect(await prisma.mediaItem.count()).toBe(1);
  });

  it("lists only the user's own items", async () => {
    await agent.post("/media").send({ title: "Dune", type: "book" });

    const res = await agent.get("/media");

    expect(res.body).toMatchObject({
      items: [{ title: "Dune" }],
      totalItems: 1,
    });
  });
});

describe("GET /media filtered by type", () => {
  beforeEach(async () => {
    const items = [
      { title: "Book five", type: "book", status: "completed", rating: 5 },
      { title: "Book three", type: "book", status: "completed", rating: 3 },
      { title: "Planned book", type: "book" },
      { title: "Movie", type: "movie", status: "completed" },
      { title: "Series", type: "series" },
      { title: "Game", type: "game" },
    ];
    for (const item of items) {
      await agent.post("/media").send(item);
    }
  });

  async function list(query: string) {
    const res = await agent.get(`/media?${query}`);
    expect(res.status).toBe(200);
    return res.body as {
      items: { title: string }[];
      totalItems: number;
      totalPages: number;
    };
  }

  async function titles(query: string): Promise<string[]> {
    const body = await list(query);
    return body.items.map((item) => item.title);
  }

  const books = ["Planned book", "Book three", "Book five"];

  it.each([
    ["book", books],
    ["movie", ["Movie"]],
    ["series", ["Series"]],
    ["game", ["Game"]],
  ])("returns only items of the type %s", async (type, expected) => {
    expect(await titles(`type=${type}`)).toEqual(expected);
  });

  it("includes every type without the filter", async () => {
    expect(await titles("")).toHaveLength(6);
  });

  it("ignores an unknown query parameter", async () => {
    expect(await titles("types=book")).toHaveLength(6);
  });

  it("works with the status filter", async () => {
    expect(await titles("type=book&status=completed")).toEqual([
      "Book three",
      "Book five",
    ]);
  });

  it("sorts the filtered list", async () => {
    expect(await titles("type=book&sort=rating&order=asc")).toEqual([
      "Book three",
      "Book five",
      "Planned book",
    ]);
  });

  it("splits the filtered list into pages and counts only it", async () => {
    expect(await list("type=book&perPage=2&page=2")).toMatchObject({
      items: [{ title: "Book five" }],
      totalItems: 3,
      totalPages: 2,
    });
  });

  it("returns an empty list when nothing matches", async () => {
    expect(await list("type=movie&status=planned")).toMatchObject({
      items: [],
      totalItems: 0,
      totalPages: 0,
    });
  });

  it("does not include another user's items", async () => {
    const otherAgent = request.agent(app);
    await otherAgent
      .post("/auth/register")
      .send({ email: "other@example.com", password: "password123" });
    await otherAgent.post("/media").send({ title: "Other", type: "book" });

    expect(await titles("type=book")).toEqual(books);
  });

  it.each([
    "type=movie&type=series",
    "type=movie,series",
    "type=book&type=book",
    "type=podcast",
    "type=",
    "type=Book",
  ])("rejects %s", async (query) => {
    const res = await agent.get(`/media?${query}`);

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("errors.type");
  });
});
