# Skateboard version

One of my portfolios. A 3D skateboard rides past my projects as you scroll, does tricks between them, slides down a white edge and ends up as a layer on a design canvas. Plain HTML, CSS and JavaScript, with no build step.

- **Run it:** `python3 -m http.server 8126`, then open http://localhost:8126
- **Change the words:** projects and tools are in `data.js`, competitions and facts at the top of `main.js`, the rest in `index.html`
- **The board:** built from code in `board.js`. On a computer without a graphics card the page shows without it; add `?board=1` to the address to force it
- **Check it:** `node tools/check.js` (needs Playwright)

The design follows [konrad.design](https://konrad.design/) by Konrad Makowski. The board, pictures and code here are my own versions. It uses [three.js](https://threejs.org/) (MIT licence, in `vendor`) and the open source fonts Host Grotesk and DM Mono.

To put this version online, open the repository's Settings, then Pages, and change the branch to `skateboard-version`.
