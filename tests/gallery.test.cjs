const assert = require("node:assert");
const { createContext, runInContext } = require("node:vm");
const { build } = require("../shared/gallery.js");

const raw = "<script>alert(1)</script>";
const text = `hello ${raw} & "quote"`;
const screen = `bad${raw}&"`;
const folder = `fold${raw}&"`;
const html = build([{
  id: "1",
  text,
  screen_name: screen,
  folder,
  created_at: "Wed Sep 10 12:00:00 +0000 2025",
  url: "https://x.com/x/status/1",
  media: []
}], "https://example.com/tip");

assert.equal(html.includes(raw), false, "raw script tag in the file");
assert.equal(html.includes(text), false, "raw tweet text in the file");
assert.equal(html.includes(folder), false, "raw folder name in the file");

const parts = html.match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>\s*<script>([\s\S]*?)<\/script>/);
assert.ok(parts, "data and gallery script present");
assert.equal(parts[1].includes("<"), false, "a < in the JSON can close the script tag");

const els = {};
function el(id) {
  return {
    id,
    innerHTML: "",
    textContent: "",
    value: id === "filter" || id === "folderFilter" ? "all" : "",
    style: {},
    addEventListener() {}
  };
}
const document = {
  getElementById(id) {
    if (id === "data") return { textContent: parts[1] };
    return els[id] || (els[id] = el(id));
  }
};
runInContext(parts[2], createContext({ document }));

for (const [name, body] of [["list", els.list.innerHTML], ["folders", els.folderFilter.innerHTML]]) {
  assert.equal(body.includes(raw), false, name);
  assert.equal(body.includes("<script"), false, name);
  assert.ok(body.includes("&lt;script&gt;"), name);
  assert.ok(body.includes("&amp;"), name);
  assert.ok(body.includes("&quot;"), name);
}

console.log("gallery escape ok");
