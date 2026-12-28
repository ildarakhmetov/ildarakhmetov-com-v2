import { assertEquals, assertThrows } from "jsr:@std/assert@^1";
import { recentTips } from "./tips.ts";

const html = `
<div class="front-page">
  <span class="tip-label">Tip 52</span>
  <time datetime="2026-12-01"></time>
  <h1 class="headline"><a href="/learn/">Learn &amp; teach</a></h1>
  <a href="/learn/">Read the tip</a>
</div>
<ol id="archive-list">
  ${
  [234, 2, 177].map((number) => `
    <li><a href="/example-${number}/">
      <span class="tip-number">Tip ${number}</span>
      <span class="tip-title">Example ${number}</span>
      <time datetime="2026-11-01"></time>
      <span class="artist">Illustrator credit</span>
    </a></li>`).join("")
}
</ol>`;

Deno.test("tips follow publication order and exclude action labels and credits", () => {
  const tips = recentTips(html);
  assertEquals(tips.map((tip) => tip.label), ["Tip 52", "Tip 234", "Tip 2"]);
  assertEquals(tips[0], {
    label: "Tip 52",
    title: "Learn & teach",
    path: "/learn/",
    date: "2026-12-01",
  });
  assertEquals(tips[1].title, "Example 234");
});

Deno.test("unavailable, incomplete or unsafe tip data triggers the fallback", () => {
  assertThrows(() => recentTips("<h1>Unavailable</h1>"));
  assertThrows(() => recentTips(html.replace("/learn/", "//other.site/")));
  assertThrows(() => recentTips(html.replace("2026-12-01", "invalid")));
  assertThrows(() => recentTips(html.replace("Tip 52", "")));
});
