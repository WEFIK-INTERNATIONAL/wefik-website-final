import "server-only";
import { readRanges } from "./sheets";
import { cached, invalidate } from "@/lib/cache";

const SHEET_KEY = "prospects:sheet";
export const clearSheetCache = () => invalidate(SHEET_KEY);
import {
  CONFIG_RANGE,
  LEADS_RANGE,
  OUTREACH_RANGE,
  DNC_RANGE,
  parseConfig,
  parseLeads,
  parseOutreach,
} from "./model";

/** Everything the Prospects pages need, in one request to Google. */
export function loadLeadSheet() {
  return cached(SHEET_KEY, 30, readLeadSheet);
}

async function readLeadSheet() {
  const [leadValues, configValues, outreachValues, dncValues] =
    await readRanges([LEADS_RANGE, CONFIG_RANGE, OUTREACH_RANGE, DNC_RANGE]);
  const { headers, groups, leads } = parseLeads(leadValues);
  return {
    headers,
    groups,
    leads,
    lists: parseConfig(configValues),
    outreach: parseOutreach(outreachValues),
    dncCount: Math.max(0, dncValues.length - 1),
  };
}

/** Finds a real (not sample, not malformed) lead by its Lead ID. */
export const findLead = (leads, id) =>
  leads.find((l) => l["Lead ID"] === id && !l._sample && !l._malformed) ?? null;
