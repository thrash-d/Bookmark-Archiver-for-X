import assert from "node:assert/strict";
import { isExpiredStatus, jobsForFailures } from "../archive.mjs";

assert.equal(isExpiredStatus(404), true);
assert.equal(isExpiredStatus(410), true);
assert.equal(isExpiredStatus(403), false);
assert.equal(isExpiredStatus(200), false);

const records = [{
  id: "1",
  media: [
    { type: "photo", url: "https://cdn.example/a.jpg" },
    { type: "video", url: "https://cdn.example/b.mp4" },
    { type: "video_hls", url: "https://cdn.example/c.m3u8" }
  ]
}];
const failures = [
  { id: "1", url: "https://cdn.example/b.mp4" },
  { id: "1", url: "https://cdn.example/c.m3u8" },
  { id: "1", url: "https://cdn.example/gone.jpg", expired: true },
  { id: "9", url: "https://cdn.example/nope.jpg" }
];
const { jobs, unmatched, skippedExpired } = jobsForFailures(records, failures);
assert.equal(jobs.length, 1);
assert.equal(jobs[0].i, 2);
assert.equal(jobs[0].m.url, "https://cdn.example/b.mp4");
assert.equal(unmatched, 2);
assert.equal(skippedExpired, 1);

console.log("retry selection ok");
