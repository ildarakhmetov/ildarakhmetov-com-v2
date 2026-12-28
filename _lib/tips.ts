import { DOMParser } from "lume/deps/dom.ts";

// The RSS feed omits the tip number. The public index has it alongside
// the permalink and publication date, with the newest tip in a lead story.
export function recentTips(html: string) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const lead = doc.querySelector(".front-page");
  const archive = Array.from(doc.querySelectorAll("#archive-list li"));
  if (!lead || archive.length < 2) throw new Error("Incomplete tips index");

  return [lead, ...archive.slice(0, 2)].map((row) => {
    const link = row.querySelector(row === lead ? ".headline a" : "a");
    const path = link?.getAttribute("href") ?? "";
    const title = row.querySelector(".headline a, .tip-title")?.textContent
      .trim();
    const label = row.querySelector(".tip-label, .tip-number")?.textContent
      .trim();
    const date = row.querySelector("time")?.getAttribute("datetime") ?? "";
    if (
      !/^\/[a-z0-9-]+\/$/.test(path) || !title || !label ||
      !/^Tip \d+$/.test(label) || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      isNaN(Date.parse(date))
    ) throw new Error("Invalid tip in index");

    return { path, title, label, date };
  });
}
