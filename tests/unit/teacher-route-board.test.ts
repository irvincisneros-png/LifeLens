import { describe, expect, it } from "vitest";
import { exposedRoutes } from "@/src/app/route-manifest";
import {
  teacherBoardTopics,
  teacherRouteBoardEntries,
  teacherRouteBoardEntriesFor,
} from "@/src/teacher/released-route-board";

describe("released teacher route board", () => {
  it("contains unique, non-empty metadata for exposed student routes only", () => {
    const exposedPaths = new Set(exposedRoutes.map((route) => route.path));
    expect(
      new Set(teacherRouteBoardEntries.map((entry) => entry.path)).size,
    ).toBe(teacherRouteBoardEntries.length);
    expect(
      new Set(teacherRouteBoardEntries.map((entry) => entry.controlSuffix))
        .size,
    ).toBe(teacherRouteBoardEntries.length);

    for (const entry of teacherRouteBoardEntries) {
      expect(
        exposedPaths.has(entry.path as (typeof exposedRoutes)[number]["path"]),
      ).toBe(true);
      expect(["/", "/about", "/progress", "/teacher"]).not.toContain(
        entry.path,
      );
      expect(entry.path).not.toContain("3.1.7");
      expect(entry.path).not.toMatch(/cultural|culture/i);
      expect(entry.label.trim()).not.toBe("");
      expect(entry.learningFocus.trim()).not.toBe("");
      expect(entry.sourceBoundary.trim()).not.toBe("");
      expect(entry.reviewBoundary.trim()).not.toBe("");
      expect(teacherBoardTopics).toContain(entry.topic);
    }
  });

  it("filters only declared topics and refuses an unknown topic", () => {
    expect(teacherRouteBoardEntriesFor("All released topics")).toEqual(
      teacherRouteBoardEntries,
    );
    expect(
      teacherRouteBoardEntriesFor("Cells").every(
        (entry) => entry.topic === "Cells",
      ),
    ).toBe(true);
    expect(teacherRouteBoardEntriesFor("not-a-topic")).toEqual([]);
  });
});
