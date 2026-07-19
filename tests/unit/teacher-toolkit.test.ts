import { describe, expect, it } from "vitest";
import {
  isTeacherAssignment,
  resetAllLifeLensBrowserData,
  teacherAssignments,
} from "@/src/teacher/teacher-toolkit";

function storageWith(values: Record<string, string>): Storage {
  const data = new Map(Object.entries(values));
  return {
    get length() { return data.size; },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => { data.delete(key); },
    setItem: (key, value) => { data.set(key, value); },
  };
}

describe("teacher toolkit contracts", () => {
  it("ships only local, released assignment presets and never encodes 3.1.7", () => {
    expect(teacherAssignments.length).toBeGreaterThanOrEqual(6);
    for (const assignment of teacherAssignments) {
      expect(isTeacherAssignment(assignment.id)).toBe(true);
      expect(assignment.activityPath).toMatch(/^\//);
      expect(assignment.activityPath).not.toMatch(/3\.1\.7|cultural/i);
      expect(assignment.outcomeCodes.join(" ")).not.toContain("3.1.7");
      expect(assignment.suggestedQuestion.trim()).not.toBe("");
      expect(assignment.sheetSections.length).toBeGreaterThanOrEqual(4);
    }
    expect(isTeacherAssignment("not-a-preset")).toBe(false);
  });

  it("resets only LifeLens browser keys and leaves unrelated browser data alone", () => {
    const storage = storageWith({
      "lifelens:v1:progress": "one",
      "lifelens:v2:session": "two",
      unrelated: "keep",
    });
    resetAllLifeLensBrowserData(storage);
    expect(storage.getItem("lifelens:v1:progress")).toBeNull();
    expect(storage.getItem("lifelens:v2:session")).toBeNull();
    expect(storage.getItem("unrelated")).toBe("keep");
  });
});
