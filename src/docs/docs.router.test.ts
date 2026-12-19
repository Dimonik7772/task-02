import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../app.ts";

describe("GET /docs", () => {
  it("opens the Swagger UI page without logging in", async () => {
    const res = await request(app).get("/docs");

    expect(res.status).toBe(200);
    expect(res.type).toBe("text/html");
    expect(res.text).toContain("/docs/openapi.yaml");
  });
});

describe("GET /docs/openapi.yaml", () => {
  it("returns the description without logging in", async () => {
    const res = await request(app).get("/docs/openapi.yaml");

    expect(res.status).toBe(200);
    expect(res.type).toBe("text/yaml");
    expect(res.text).toContain("openapi: 3.0.3");
  });

  // Swagger UI sends a default, and `order` without `sort` is a 400.
  it("gives the order parameter no default value", async () => {
    const res = await request(app).get("/docs/openapi.yaml");

    const order = /- name: order\b[\s\S]*?- name: page\b/.exec(res.text)?.[0];
    expect(order).toBeDefined();
    expect(order).not.toMatch(/^\s*default:/m);
  });
});
