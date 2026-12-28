import { recentTips } from "../_lib/tips.ts";

// Keep an offline build usable even if the other site is unavailable.
const fallback = [
  {
    path: "/a-linked-list-for-my-wife/",
    title: "A Linked List Is the Best Gift for Your Girlfriend",
    label: "Tip 236",
    date: "2026-12-23",
  },
  {
    path: "/build-your-own-x/",
    title: "Build Your Own ...",
    label: "Tip 108",
    date: "2026-12-19",
  },
  {
    path: "/teach-it-to-understand-it/",
    title: "Teach It to Understand It",
    label: "Tip 44",
    date: "2026-12-09",
  },
];

async function getTips() {
  try {
    const response = await fetch("https://256tips.dev/", {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return recentTips(await response.text());
  } catch (error) {
    console.warn("Using saved 256tips.dev links.", String(error));
    return fallback;
  }
}

export default await getTips();
