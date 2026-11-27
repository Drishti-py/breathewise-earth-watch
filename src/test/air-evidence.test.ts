import { afterEach, describe, expect, it, vi } from "vitest";
import { getAssistantEvidence } from "@/lib/assistant-context";
import { getEarthStage } from "@/lib/breathewise-data";
import { fetchAirQualityForCity } from "@/lib/air-quality";

afterEach(() => vi.unstubAllGlobals());

describe("Air evidence", () => {
  it("never passes demo indoor or outdoor values as measured evidence", () => {
    const evidence = getAssistantEvidence({ outdoorIsLive: false, outdoorAqi: 164, indoorSource: "demo", indoorPm25: 32 });
    expect(evidence).toEqual({ outdoor: null, indoor: null, indoorEstimate: null });
  });
  it("keeps manual estimates separate from sensor measurements", () => {
    const evidence = getAssistantEvidence({ indoorSource: "manual", indoorPm25: 28 });
    expect(evidence.indoor).toBeNull();
    expect(evidence.indoorEstimate?.pm25).toBe(28);
  });
  it("preserves sensor values and their recorded time", () => {
    const evidence = getAssistantEvidence({ indoorSource: "sensor", indoorPm25: 45, indoorRecordedAt: "2026-11-27T18:00:00Z" });
    expect(evidence.indoor?.pm25).toBe(45);
    expect(evidence.indoor?.recordedAt).toBe("2026-11-27T18:00:00Z");
  });
  it("labels incomplete API responses as demo instead of inventing live measurements", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ current: {} }))));
    const data = await fetchAirQualityForCity();
    expect(data.isLive).toBe(false);
  });
});

describe("Earth recovery stages", () => {
  it.each([[0, 1], [25, 1], [26, 2], [50, 2], [51, 3], [75, 3], [76, 4], [100, 4]])("uses score %i for stage %i", (score, stage) => {
    expect(getEarthStage(score).stage).toBe(stage);
  });
});