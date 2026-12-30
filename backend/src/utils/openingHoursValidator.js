const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

function getMinutes(time) {
  if (typeof time !== "string") {
    return null;
  }

  const match = TIME_REGEX.exec(time);
  if (!match) {
    return null;
  }

  return Number(match[1]) * 60 + Number(match[2]);
}

export function validateOpeningHours(body) {
  const schedule = body?.schedule;

  if (!Array.isArray(schedule)) {
    return "Schedule must contain exactly seven days";
  }

  if (schedule.length !== 7) {
    return "Schedule must contain exactly seven days";
  }

  const seenDays = new Set();

  for (const entry of schedule) {
    if (!entry || typeof entry !== "object") {
      return "Each schedule entry must be a valid day";
    }

    const { dayOfWeek, openTime, closeTime, isClosed } = entry;

    if (!DAYS_OF_WEEK.includes(dayOfWeek)) {
      return "Day of week must be Monday through Sunday";
    }

    if (seenDays.has(dayOfWeek)) {
      return `${dayOfWeek} appears more than once in the schedule`;
    }

    seenDays.add(dayOfWeek);

    if (typeof isClosed !== "boolean") {
      return `isClosed must be a boolean for ${dayOfWeek}`;
    }

    if (isClosed) {
      continue;
    }

    const openingMinutes = getMinutes(openTime);
    const closingMinutes = getMinutes(closeTime);

    if (openingMinutes === null) {
      return `Opening time for ${dayOfWeek} must use HH:mm format`;
    }

    if (closingMinutes === null) {
      return `Closing time for ${dayOfWeek} must use HH:mm format`;
    }

    if (closingMinutes <= openingMinutes) {
      return `Closing time must be later than opening time for ${dayOfWeek}`;
    }
  }

  if (seenDays.size !== 7) {
    return "Schedule must contain each day Monday through Sunday exactly once";
  }

  return null;
}
