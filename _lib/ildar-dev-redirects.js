// Cloudflare Worker for ildar.dev/* and www.ildar.dev/*.
// Normal HTTPS requests go straight to the GitHub Pages origin.
const links = {
  "/yt": "https://www.youtube.com/@256tipsdev",
  "/gh": "https://github.com/ildarakhmetov",
  "/li": "https://www.linkedin.com/in/ildar-akhmetov/",
  "/tips": "https://256tips.dev/",
};

export default {
  fetch(request) {
    const url = new URL(request.url);
    const key = url.pathname.replace(/\/+$/, "");
    if (links[key]) return Response.redirect(links[key], 301);

    if (key === "/256tipsdev" || key.startsWith("/256tipsdev/")) {
      const path = url.pathname.slice("/256tipsdev".length) || "/";
      return Response.redirect("https://256tips.dev" + path + url.search, 301);
    }

    if (url.origin !== "https://ildar.dev") {
      return Response.redirect(
        "https://ildar.dev" + url.pathname + url.search,
        301,
      );
    }

    return fetch(request);
  },
};
