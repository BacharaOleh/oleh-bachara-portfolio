import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  sanitizeTargetSlug,
  ensureUniqueSlug,
  resolveCodeVersion,
  orderProjectsForVersion,
  computeLeadTemperature,
  buildOrganicTargetUrl,
} from "./target-versioning-logic";
import {
  CODE_PORTFOLIO_VERSIONS,
  type TargetInviteLink,
} from "./target-versioning-contract";

describe("target-versioning-logic", () => {
  it("sanitizes company/target names into short organic slugs", () => {
    assert.equal(sanitizeTargetSlug("Siemens Mobility GmbH!"), "siemens-mobility-gmbh");
    assert.equal(sanitizeTargetSlug("  Beckhoff_PL  "), "beckhoff-pl");
    assert.equal(sanitizeTargetSlug("../../../etc/passwd"), "etc-passwd");
  });

  it("ensures unique slugs when duplicate company names are used", () => {
    const existing: TargetInviteLink[] = [
      {
        id: "lnk-1",
        slug: "siemens",
        versionId: "v1",
        label: "HR 1",
        defaultLang: "en",
        active: true,
        clicks: 0,
        createdAt: "2026-10-24T12:00:00Z",
      },
    ];

    const unique = ensureUniqueSlug("siemens", existing);
    assert.notEqual(unique, "siemens");
    assert.ok(unique.startsWith("siemens-"));
  });

  it("resolves code-defined versions (v1..v4) case-insensitively and returns null for unknown routes", () => {
    const v1 = resolveCodeVersion("v1");
    assert.ok(v1 !== null);
    assert.equal(v1.id, "v1");

    const v2Upper = resolveCodeVersion("V2");
    assert.ok(v2Upper !== null);
    assert.equal(v2Upper.id, "v2");

    assert.equal(resolveCodeVersion("unknown-route"), null);
  });

  it("orders projects according to version projectOrder while keeping all projects", () => {
    const sampleProjects = [
      { id: "san-pajda-automation" },
      { id: "goodvalley-automation" },
      { id: "wfm-industrial-mes" },
      { id: "embedded-mesh-iot" },
    ];

    const ordered = orderProjectsForVersion(sampleProjects, [
      "embedded-mesh-iot",
      "wfm-industrial-mes",
    ]);

    assert.deepEqual(
      ordered.map((p) => p.id),
      [
        "embedded-mesh-iot",
        "wfm-industrial-mes",
        "san-pajda-automation",
        "goodvalley-automation",
      ]
    );
  });

  it("computes lead temperature (waiting / viewed / hot) from target activity", () => {
    assert.equal(computeLeadTemperature(0, 0, false, 0), "waiting");
    assert.equal(computeLeadTemperature(1, 15, false, 1), "viewed");
    assert.equal(computeLeadTemperature(1, 65, false, 4), "hot");
    assert.equal(computeLeadTemperature(1, 10, true, 1), "hot");
  });

  it("builds clean organic URLs for versioned and default target links", () => {
    assert.equal(
      buildOrganicTargetUrl("https://nekorom.eu", "v1", "siemens"),
      "https://nekorom.eu/v1/siemens"
    );
    assert.equal(
      buildOrganicTargetUrl("https://nekorom.eu/", "v2", "beckhoff"),
      "https://nekorom.eu/v2/beckhoff"
    );
    assert.ok(CODE_PORTFOLIO_VERSIONS.length >= 4);
  });
});
