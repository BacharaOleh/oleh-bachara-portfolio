import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  getPublishedClips,
  getNextClipIndex,
  sanitizeVideoFilename,
  validateVideoUploadMeta,
  reorderVideoClips,
} from "./video-feed-logic";
import { INITIAL_VIDEO_CLIPS, type VideoClip } from "./video-feed-contract";

describe("video-feed-logic", () => {
  it("filters only published clips and sorts by order ascending", () => {
    const sample: VideoClip[] = [
      { ...INITIAL_VIDEO_CLIPS[0], id: "c2", order: 2, published: true, category: "hardware" },
      { ...INITIAL_VIDEO_CLIPS[0], id: "c1", order: 1, published: true, category: "plc-scada" },
      { ...INITIAL_VIDEO_CLIPS[0], id: "c3", order: 0, published: false, category: "hardware" },
    ];

    const allPublished = getPublishedClips(sample, "all");
    assert.deepEqual(
      allPublished.map((c) => c.id),
      ["c1", "c2"]
    );

    const hardwareOnly = getPublishedClips(sample, "hardware");
    assert.deepEqual(
      hardwareOnly.map((c) => c.id),
      ["c2"]
    );
  });

  it("wraps around clip index for next and prev navigation and handles empty lists safely", () => {
    assert.equal(getNextClipIndex(0, 0, "next"), 0);
    assert.equal(getNextClipIndex(0, 4, "prev"), 3);
    assert.equal(getNextClipIndex(3, 4, "next"), 0);
    assert.equal(getNextClipIndex(1, 4, "next"), 2);
  });

  it("rejects path traversal and unsafe extensions in sanitizeVideoFilename", () => {
    assert.equal(sanitizeVideoFilename("../admin-security.json"), null);
    assert.equal(sanitizeVideoFilename("../../secret.sh"), null);
    assert.equal(sanitizeVideoFilename("malware.exe"), null);

    const valid = sanitizeVideoFilename("ESP32 Mesh Test #1!.MP4");
    assert.ok(valid !== null);
    assert.ok(valid.endsWith(".mp4"));
    assert.ok(!valid.includes(".."));
    assert.ok(!valid.includes("/"));
  });

  it("validates upload extension and maximum file size (100 MB)", () => {
    const valid = validateVideoUploadMeta("demo_clip.mp4", 15 * 1024 * 1024);
    assert.equal(valid.ok, true);

    const tooLarge = validateVideoUploadMeta("huge.mp4", 105 * 1024 * 1024);
    assert.equal(tooLarge.ok, false);

    const badExt = validateVideoUploadMeta("script.js", 1024);
    assert.equal(badExt.ok, false);
  });

  it("reorders clips deterministically while preserving unlisted clips at the end", () => {
    const sample: VideoClip[] = [
      { ...INITIAL_VIDEO_CLIPS[0], id: "a", order: 0 },
      { ...INITIAL_VIDEO_CLIPS[0], id: "b", order: 1 },
      { ...INITIAL_VIDEO_CLIPS[0], id: "c", order: 2 },
    ];

    const reordered = reorderVideoClips(sample, ["c", "a"]);
    assert.deepEqual(
      reordered.map((c) => ({ id: c.id, order: c.order })),
      [
        { id: "c", order: 0 },
        { id: "a", order: 1 },
        { id: "b", order: 2 },
      ]
    );
  });
});
