import test, { afterEach } from "node:test";
import assert from "node:assert/strict";

import {
  getOpeningHours,
  updateOpeningHours,
} from "../src/controllers/openingHoursController.js";
import { openingHoursStore } from "../src/data/openingHoursStore.js";

const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function createSchedule() {
  return DAYS_OF_WEEK.map((dayOfWeek) => ({
    dayOfWeek,
    openTime: "09:00",
    closeTime: "17:00",
    isClosed: false,
  }));
}

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

afterEach(() => {
  openingHoursStore.clear();
});

test("successfully updates a branch schedule", () => {
  const schedule = createSchedule();
  const req = {
    params: { branchId: "patan-central" },
    body: { schedule },
  };
  const res = createResponse();

  updateOpeningHours(req, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.message, "Opening hours updated successfully");
  assert.deepEqual(res.body.schedule, schedule);
  assert.deepEqual(openingHoursStore.get("patan-central"), schedule);
});

test("successfully retrieves an existing branch schedule", () => {
  const schedule = createSchedule();
  openingHoursStore.set("patan-central", schedule);

  const req = { params: { branchId: "patan-central" } };
  const res = createResponse();

  getOpeningHours(req, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { schedule });
});

test("rejects an invalid schedule with HTTP 400", () => {
  const schedule = createSchedule().slice(0, 6);
  const req = {
    params: { branchId: "patan-central" },
    body: { schedule },
  };
  const res = createResponse();

  assert.throws(
    () => updateOpeningHours(req, res),
    (error) => error.status === 400
      && error.message === "Schedule must contain exactly seven days",
  );
});

test("returns HTTP 404 when a branch schedule is unknown", () => {
  const req = { params: { branchId: "unknown-branch" } };
  const res = createResponse();

  assert.throws(
    () => getOpeningHours(req, res),
    (error) => error.status === 404
      && error.message === "Opening hours schedule not found",
  );
});
