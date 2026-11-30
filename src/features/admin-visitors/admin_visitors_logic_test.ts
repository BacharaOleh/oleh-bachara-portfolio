import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  filterJourneys,
  computeJourneyStats,
  generateVisitorsCsv,
  generateVisitorsJsonPayload,
} from "./admin_visitors_logic";
import type { VisitorJourney } from "./admin_visitors_contract";

const mockJourneys: VisitorJourney[] = [
  {
    id: "sess-1",
    visitorId: "vis-1",
    visitCount: 1,
    startedAt: "2026-10-27T10:00:00.000Z",
    lastActiveAt: "2026-10-27T10:05:00.000Z",
    totalDurationSec: 300,
    entryPath: "/",
    currentPath: "/projects/mesh",
    referrer: "https://google.com",
    isAdminDevice: false,
    ip: "198.51.100.1",
    country: "Poland",
    city: "Warsaw",
    networkType: "corporate",
    org: "TechCorp Poland",
    deviceType: "desktop",
    browser: "Chrome",
    os: "macOS",
    converted: true,
    steps: [
      { path: "/", timestamp: "2026-10-27T10:00:00.000Z", durationSec: 60, action: "Viewed Hero" },
      { path: "/projects/mesh", timestamp: "2026-10-27T10:01:00.000Z", durationSec: 240, action: "Скопійовано email" },
    ],
  },
  {
    id: "sess-2",
    visitorId: "vis-2",
    visitCount: 2,
    startedAt: "2026-10-27T11:00:00.000Z",
    lastActiveAt: "2026-10-27T11:02:00.000Z",
    totalDurationSec: 120,
    entryPath: "/cv",
    currentPath: "/cv",
    referrer: "https://linkedin.com",
    isAdminDevice: true,
    ip: "198.51.100.2",
    country: "Ukraine",
    city: "Kyiv",
    networkType: "residential",
    deviceType: "mobile",
    browser: "Safari",
    os: "iOS",
    converted: false,
    steps: [],
  },
  {
    id: "sess-3",
    visitorId: "vis-3",
    visitCount: 1,
    startedAt: "2026-10-27T12:00:00.000Z",
    lastActiveAt: "2026-10-27T12:00:10.000Z",
    totalDurationSec: 10,
    entryPath: "/",
    currentPath: "/",
    referrer: "",
    isAdminDevice: false,
    ip: "198.51.100.3",
    country: "Germany",
    city: "Frankfurt",
    networkType: "datacenter",
    deviceType: "desktop",
    browser: "HeadlessChrome",
    os: "Linux",
    converted: false,
    system: {
      os: "Linux",
      osVersion: "x86_64",
      browser: "HeadlessChrome",
      browserVersion: "120.0",
      userAgent: "Mozilla/5.0 HeadlessChrome",
      language: "en-US",
      languages: ["en-US"],
      timezone: "Europe/Berlin",
      timezoneOffset: "+01:00",
      colorScheme: "dark",
      reducedMotion: false,
      cookiesEnabled: true,
      pdfViewerEnabled: false,
      doNotTrack: false,
      isBotOrHeadless: true,
    },
    redirectTriggered: {
      from: "/",
      to: "/v2",
      rule: "Geo Router DE",
      timestamp: "2026-10-27T12:00:05.000Z",
    },
    steps: [],
  },
];

describe("admin_visitors_logic", () => {
  it("filters journeys correctly by role and attributes", () => {
    const external = filterJourneys(mockJourneys, "external", "");
    assert.equal(external.length, 2);
    assert.deepEqual(external.map((j) => j.id), ["sess-1", "sess-3"]);

    const admin = filterJourneys(mockJourneys, "admin", "");
    assert.equal(admin.length, 1);
    assert.equal(admin[0].id, "sess-2");

    const corporate = filterJourneys(mockJourneys, "corporate", "");
    assert.equal(corporate.length, 1);
    assert.equal(corporate[0].id, "sess-1");

    const converted = filterJourneys(mockJourneys, "converted", "");
    assert.equal(converted.length, 1);
    assert.equal(converted[0].id, "sess-1");

    const redirected = filterJourneys(mockJourneys, "redirected", "");
    assert.equal(redirected.length, 1);
    assert.equal(redirected[0].id, "sess-3");

    const bots = filterJourneys(mockJourneys, "bots", "");
    assert.equal(bots.length, 1);
    assert.equal(bots[0].id, "sess-3");
  });

  it("filters journeys by search query", () => {
    const searchWarsaw = filterJourneys(mockJourneys, "all", "warsaw");
    assert.equal(searchWarsaw.length, 1);
    assert.equal(searchWarsaw[0].city, "Warsaw");

    const searchIp = filterJourneys(mockJourneys, "all", "198.51.100.2");
    assert.equal(searchIp.length, 1);
    assert.equal(searchIp[0].id, "sess-2");
  });

  it("computes accurate aggregate stats across journeys", () => {
    const stats = computeJourneyStats(mockJourneys);
    assert.equal(stats.total, 3);
    assert.equal(stats.external, 2);
    assert.equal(stats.admin, 1);
    assert.equal(stats.corporate, 1);
    assert.equal(stats.converted, 1);
    assert.equal(stats.redirected, 1);
    assert.equal(stats.desktop, 2);
    assert.equal(stats.mobile, 1);
    assert.equal(stats.bots, 1);

    assert.ok(stats.topCountries?.some((c) => c.country === "Poland" && c.count === 1));
  });

  it("generates RFC-compliant CSV with UTF-8 BOM", () => {
    const csv = generateVisitorsCsv(mockJourneys);
    assert.ok(csv.startsWith("\uFEFF"));
    assert.ok(csv.includes("Session ID"));
    assert.ok(csv.includes('"sess-1"'));
    assert.ok(csv.includes('"TechCorp Poland"'));
  });

  it("generates valid JSON export payload", () => {
    const stats = computeJourneyStats(mockJourneys);
    const jsonStr = generateVisitorsJsonPayload(mockJourneys, stats);
    const parsed = JSON.parse(jsonStr) as { totalDurationSec?: number; journeys: VisitorJourney[] };
    assert.equal(parsed.journeys.length, 3);
  });
});
