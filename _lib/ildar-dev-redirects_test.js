import { assertEquals } from "jsr:@std/assert@^1";
import worker from "./ildar-dev-redirects.js";

Deno.test("normal site requests pass through to Pages without a redirect", async () => {
  const request = new Request("https://ildar.dev/teaching/?term=winter");
  const original = globalThis.fetch;
  try {
    globalThis.fetch = (input) => {
      assertEquals(input.url, request.url);
      return Promise.resolve(new Response("Pages"));
    };
    assertEquals(await (await worker.fetch(request)).text(), "Pages");
  } finally {
    globalThis.fetch = original;
  }
});

Deno.test("HTTP and www redirect to HTTPS with the original path and query", async () => {
  const path = "/blog/2026/example/?q=test%20me&via=abc";
  for (
    const host of [
      "http://ildar.dev",
      "http://www.ildar.dev",
      "https://www.ildar.dev",
    ]
  ) {
    const result = await worker.fetch(new Request(host + path));
    assertEquals(result.status, 301);
    assertEquals(result.headers.get("location"), "https://ildar.dev" + path);
  }
});

Deno.test("short links and legacy tip URLs keep their destinations", async () => {
  for (
    const [path, target] of [
      ["/gh", "https://github.com/ildarakhmetov"],
      ["/li/", "https://www.linkedin.com/in/ildar-akhmetov/"],
      ["/yt", "https://www.youtube.com/@256tipsdev"],
      ["/tips", "https://256tips.dev/"],
      ["/256tipsdev", "https://256tips.dev/"],
      [
        "/256tipsdev/build-your-own-x/?via=blog",
        "https://256tips.dev/build-your-own-x/?via=blog",
      ],
    ]
  ) {
    const result = await worker.fetch(new Request("https://ildar.dev" + path));
    assertEquals(result.status, 301);
    assertEquals(result.headers.get("location"), target);
  }
});
