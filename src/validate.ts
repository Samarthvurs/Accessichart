import { strings } from "./a11y/strings";
import type { ChartOptions } from "./types";

export const MAX_SERIES = 4;
export const MAX_POINTS = 200;

const E = strings.errors;
const TYPES = ["bar", "line"] as const;
const THEMES = ["auto", "light", "dark", "high-contrast"] as const;

/** Thrown for any problem with the data or options a developer passes in. */
export class ChartDataError extends Error {
  override name = "ChartDataError";
}

function describe(value: unknown): string {
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number") return String(value);
  if (value === null) return "null";
  if (Array.isArray(value)) return "an array";
  return typeof value;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sameX(a: string | number, b: string | number): boolean {
  return typeof a === typeof b && a === b;
}

/**
 * Checks options coming from untyped callers too, so every field is read as unknown.
 * Throws ChartDataError with a message that names the first problem found.
 */
export function validateOptions(input: unknown): asserts input is ChartOptions {
  if (!isRecord(input)) throw new ChartDataError(E.notObject);
  const o = input;

  if (!(TYPES as readonly unknown[]).includes(o.type)) {
    throw new ChartDataError(E.badType(describe(o.type)));
  }
  if (typeof o.title !== "string" || o.title.trim() === "") {
    throw new ChartDataError(E.badTitle);
  }
  for (const key of ["description", "xLabel", "yLabel", "unit", "locale"] as const) {
    if (o[key] !== undefined && typeof o[key] !== "string") {
      throw new ChartDataError(E.badOptionalString(key));
    }
  }
  for (const key of ["showDataTableToggle", "directLabels"] as const) {
    if (o[key] !== undefined && typeof o[key] !== "boolean") {
      throw new ChartDataError(E.badBoolean(key));
    }
  }
  if (o.theme !== undefined && !(THEMES as readonly unknown[]).includes(o.theme)) {
    throw new ChartDataError(E.badTheme(describe(o.theme)));
  }
  if (o.formatValue !== undefined && typeof o.formatValue !== "function") {
    throw new ChartDataError(E.badFormatValue);
  }

  const series = o.series;
  if (!Array.isArray(series) || series.length === 0) throw new ChartDataError(E.noSeries);
  if (series.length > MAX_SERIES) {
    throw new ChartDataError(E.tooManySeries(series.length, MAX_SERIES));
  }

  let first: { name: string; xs: (string | number)[] } | undefined;

  series.forEach((s: unknown, si) => {
    if (!isRecord(s)) throw new ChartDataError(E.badSeries(si));
    if (typeof s.name !== "string" || s.name.trim() === "") {
      throw new ChartDataError(E.badSeriesName(si));
    }
    const name = s.name;
    const values = s.values;
    if (!Array.isArray(values) || values.length === 0) throw new ChartDataError(E.noValues(name));
    if (values.length > MAX_POINTS) {
      throw new ChartDataError(E.tooManyPoints(name, values.length, MAX_POINTS));
    }

    const xs = values.map((p: unknown, pi) => {
      if (!isRecord(p)) throw new ChartDataError(E.badPoint(name, pi));
      const { x, y } = p;
      const xOk = typeof x === "string" || (typeof x === "number" && Number.isFinite(x));
      if (!xOk) throw new ChartDataError(E.badX(name, pi, describe(x)));
      if (typeof y !== "number" || !Number.isFinite(y)) {
        throw new ChartDataError(E.badY(name, pi, describe(y)));
      }
      return x;
    });

    if (!first) {
      first = { name, xs };
      return;
    }
    if (xs.length !== first.xs.length) {
      throw new ChartDataError(E.lengthMismatch(name, xs.length, first.name, first.xs.length));
    }
    xs.forEach((x, i) => {
      const expected = first?.xs[i];
      if (expected !== undefined && !sameX(x, expected)) {
        throw new ChartDataError(
          E.xMismatch(name, i, describe(x), first?.name ?? "", describe(expected)),
        );
      }
    });
  });
}
