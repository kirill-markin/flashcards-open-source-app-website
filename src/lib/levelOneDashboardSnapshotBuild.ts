import { readFileSync } from "fs";
import { join } from "path";
import {
  levelOneDashboardSchemaVersion,
  parseLevelOneDashboardSnapshot,
  type LevelOneDashboardSnapshot,
} from "./levelOneDashboardSnapshot";
import { PRODUCT_API_ORIGIN } from "./site";

export const levelOneDashboardSnapshotUrl = `${PRODUCT_API_ORIGIN}/v1/global/level-1-dashboard?schemaVersion=${levelOneDashboardSchemaVersion}`;
const fetchAttempts = 3;

function parseSnapshotJson(body: string, source: string): LevelOneDashboardSnapshot {
  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch {
    // JSON parser errors can quote the response body.
    throw new Error(`Expected JSON for the Level 1 dashboard snapshot from ${source}.`);
  }
  return parseLevelOneDashboardSnapshot(payload);
}

export async function fetchLevelOneDashboardSnapshot(): Promise<LevelOneDashboardSnapshot> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(levelOneDashboardSnapshotUrl, {
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) {
        await response.body?.cancel();
        throw new Error(`HTTP ${response.status}`);
      }
      return parseSnapshotJson(await response.text(), levelOneDashboardSnapshotUrl);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      if (attempt === fetchAttempts) {
        throw new Error(
          `Could not load Level 1 dashboard snapshot from ${levelOneDashboardSnapshotUrl} after ${attempt} attempts: ${reason}`,
        );
      }
      console.warn("level_one_dashboard_snapshot_fetch_retry", {
        attempt,
        url: levelOneDashboardSnapshotUrl,
        reason,
      });
      await new Promise<void>((resolve) => setTimeout(resolve, 350));
    }
  }
}

export function getGeneratedLevelOneDashboardSnapshotPath(cwd: string): string {
  return join(cwd, ".generated", "level-1-dashboard-snapshot.json");
}

export function readGeneratedLevelOneDashboardSnapshot(cwd: string): LevelOneDashboardSnapshot {
  const path = getGeneratedLevelOneDashboardSnapshotPath(cwd);
  let body: string;
  try {
    body = readFileSync(path, "utf-8");
  } catch (error) {
    throw new Error(`Could not read the Level 1 dashboard snapshot at ${path}. Run npm run generate:static-content.`, { cause: error });
  }
  return parseSnapshotJson(body, path);
}
