import type { QueryResult } from "pg";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/db.js", () => ({
  query: vi.fn(),
  pool: { on: vi.fn(), end: vi.fn() },
}));

import { app } from "../src/app.js";
import { query } from "../src/db.js";

const mockedQuery = vi.mocked(query);

beforeEach(() => {
  mockedQuery.mockReset();
  mockedQuery.mockResolvedValue({ rows: [{ id: 7 }], rowCount: 1 } as unknown as QueryResult);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("public read-only demo", () => {
  it("rejects create, update, and delete without touching the database", async () => {
    vi.stubEnv("VERCEL", "1");
    const responses = [
      await request(app)
        .post("/api/performances")
        .send({ player_id: "P00055", match_id: "M00009" }),
      await request(app).put("/api/performances/7").send({ goals: 1 }),
      await request(app).delete("/api/performances/7"),
    ];
    for (const res of responses) {
      expect(res.status).toBe(403);
      expect(res.body.error).toBe("This public demo is read-only");
    }
    expect(mockedQuery).not.toHaveBeenCalled();
  });

  it("still serves reads", async () => {
    vi.stubEnv("VERCEL", "1");
    const res = await request(app).get("/api/performances/7");
    expect(res.status).toBe(200);
  });

  it("allows writes outside the public deployment", async () => {
    vi.stubEnv("VERCEL", "");
    const res = await request(app).put("/api/performances/7").send({ goals: 1 });
    expect(res.status).toBe(200);
  });
});
