import test from "node:test";
import assert from "node:assert/strict";

import { validateOpeningHours } from "../src/utils/openingHoursValidator.js";

const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function createSchedule(overrides = {}) {
  return DAYS_OF_WEEK.map((dayOfWeek) => ({
    dayOfWeek,
    openTime: overrides.openTime ?? "09:00",
    closeTime: overrides.closeTime ?? "17:00",
    isClosed: overrides.isClosed ?? false,
  }));
}

test("accepts a valid seven-day schedule", () => {
  const result = validateOpeningHours({ schedule: createSchedule() });

  assert.equal(result, null);
});

test("rejects a missing schedule", () => {
  const result = validateOpeningHours({});

  assert.equal(result, "Schedule must contain exactly seven days");
});

test("rejects a schedule with missing days", () => {
  const schedule = createSchedule().slice(0, 6);
  const result = validateOpeningHours({ schedule });

  assert.equal(result, "Schedule must contain exactly seven days");
});

test("rejects duplicate days", () => {
  const schedule = createSchedule();
  schedule[6] = { ...schedule[5] };

  const result = validateOpeningHours({ schedule });

  assert.equal(result, "Saturday appears more than once in the schedule");
});

test("rejects invalid opening time format", () => {
  const schedule = createSchedule();
  schedule[0].openTime = "9:00";

  const result = validateOpeningHours({ schedule });

  assert.equal(result, "Opening time for Monday must use HH:mm format");
});

test("rejects invalid closing time format", () => {
  const schedule = createSchedule();
  schedule[0].closeTime = "25:00";

  const result = validateOpeningHours({ schedule });

  assert.equal(result, "Closing time for Monday must use HH:mm format");
});

test("rejects closing time that is not later than opening time", () => {
  const schedule = createSchedule();
  schedule[0].openTime = "17:00";
  schedule[0].closeTime = "09:00";

  const result = validateOpeningHours({ schedule });

  assert.equal(result, "Closing time must be later than opening time for Monday");
});

test("rejects an equal opening and closing time", () => {
  const schedule = createSchedule();
  schedule[0].openTime = "12:00";
  schedule[0].closeTime = "12:00";

  const result = validateOpeningHours({ schedule });

  assert.equal(result, "Closing time must be later than opening time for Monday");
});

test("accepts closed days without opening or closing times", () => {
  const schedule = createSchedule();
  schedule[6] = {
    dayOfWeek: "Sunday",
    isClosed: true,
  };

  const result = validateOpeningHours({ schedule });

  assert.equal(result, null);
});

test("rejects a non-boolean isClosed value", () => {
  const schedule = createSchedule();
  schedule[0].isClosed = "false";

  const result = validateOpeningHours({ schedule });

  assert.equal(result, "isClosed must be a boolean for Monday");
});

test("rejects an unsupported day", () => {
  const schedule = createSchedule();
  schedule[6].dayOfWeek = "Funday";

  const result = validateOpeningHours({ schedule });

  assert.equal(result, "Day of week must be Monday through Sunday");
});

test("ignores time values for a closed day", () => {
  const schedule = createSchedule();
  schedule[6] = {
    dayOfWeek: "Sunday",
    openTime: "not-a-time",
    closeTime: "also-not-a-time",
    isClosed: true,
  };

  const result = validateOpeningHours({ schedule });

  assert.equal(result, null);
});
