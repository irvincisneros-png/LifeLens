import type { Metadata } from "next";
import { MicroscopeWorkspace } from "@/src/components/MicroscopeWorkspace";

export const metadata: Metadata = {
  title: "Virtual microscope",
  description: "Operate a model microscope and compare authentic microscope evidence.",
};

type MicroscopePageProps = Readonly<{
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>;

export default async function MicroscopePage({ searchParams }: MicroscopePageProps) {
  const query = await searchParams;
  const preset = typeof query.preset === "string" ? query.preset : "onion";
  const initialAssetFailed = query.fixture === "asset-error";
  return <MicroscopeWorkspace initialPreset={preset} initialAssetFailed={initialAssetFailed} />;
}
