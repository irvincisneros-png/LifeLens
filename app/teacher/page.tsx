import type { Metadata } from "next";
import { TeacherPresentationWorkspace } from "@/src/components/TeacherPresentationWorkspace";
import { isTeacherAssignment } from "@/src/teacher/teacher-toolkit";

export const metadata: Metadata = {
  title: "Teacher presentation",
  description:
    "A read-only released-route board and microscope presentation view with configured display presets.",
};

type TeacherPageProps = Readonly<{
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>;

export default async function TeacherPage({ searchParams }: TeacherPageProps) {
  const query = await searchParams;
  const requestedPreset =
    typeof query.preset === "string" ? query.preset : undefined;
  const requestedAssignment =
    typeof query.assignment === "string" ? query.assignment : undefined;
  const isKnownPreset =
    requestedPreset !== undefined &&
    ["onion-orient", "onion-labels", "scale-practice", "model-limits"].includes(
      requestedPreset,
    );

  return (
    <TeacherPresentationWorkspace
      initialPreset={
        isKnownPreset
          ? (requestedPreset as
              | "onion-orient"
              | "onion-labels"
              | "scale-practice"
              | "model-limits")
          : "onion-orient"
      }
      invalidPreset={requestedPreset !== undefined && !isKnownPreset}
      {...(isTeacherAssignment(requestedAssignment)
        ? { initialAssignment: requestedAssignment }
        : {})}
      invalidAssignment={
        requestedAssignment !== undefined && !isTeacherAssignment(requestedAssignment)
      }
      initialAssetFailed={query.fixture === "asset-error"}
    />
  );
}
