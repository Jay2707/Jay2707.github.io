/* What the brushes paint in the hero. Each scene is layers of [colour, width, points, quick?] on a 1360 x 600 board. */
const SCENES = (() => {
  const C = { yellow: "#e3c88f", orange: "#c9785f", green: "#a9bb95", blue: "#6e1f2c", black: "#2a2020", white: "#fdf9f0", leaf: "#5f7d58", deep: "#40593f", brown: "#8a4b1f" };
  const ground = (c, skew = 0) => Array.from({ length: 6 }, (_, i) => {
    const y = 46 + i * 102, row = [[-60, y + skew], [450, y - 8], [900, y + 10], [1420, y - skew]];
    return [c, 146, i % 2 ? row.reverse() : row];
  });
  const arc = (cx, cy, rx, ry, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => {
    const t = a + ((b - a) * i) / n;
    return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry];
  });
  const dab = (c, w, x, y) => [c, w * 0.62, arc(x, y, w * 0.2, w * 0.2, 0, 6.4, 8), true];

  return {
    me: {
      name: "Jay Prajapati", href: "#about",
      alt: "A painted portrait of Jay Prajapati, smiling, in clear-framed glasses and a navy top",
      // both are 1360 x 600, so a stroke can use them as its paint
      images: { sketch: "img/jay-sketch.webp", photo: "img/jay.webp?v=first" },
      strokes({ sketch, photo }) {
        const rows = (c, wet, n) => Array.from({ length: n }, (_, i) => {
          const h = 600 / n, y = h * (i + 0.5), half = 235 + 200 * Math.max(0, (y - 380) / 220);
          const row = [[790 - half, y + 8], [790, y - 6], [790 + half, y + 8]];
          return [c, h * 1.6, i % 2 ? row.reverse() : row, true, wet];
        });
        return [
          ground(C.yellow, 14),
          [[C.green, 250, arc(790, 290, 175, 165, -2, 4.6, 30)]],
          rows(sketch, C.black, 12),
          rows(photo, C.orange, 9),
        ];
      },
    },
    stadium: {
      name: "StadiumPulse", href: "#stadiumpulse",
      alt: "A painting of a floodlit stadium, its stands coloured by how full each gate is",
      strokes() {
        const cx = 690, cy = 322, T = Math.PI * 2;
        // gate loads from the project's sample data: A1, A2, B2, C4, D1, D3
        const loads = [62, 38, 91, 74, 55, 68];
        const heat = (n) => (n > 85 ? C.orange : n > 70 ? C.white : C.green);
        const stands = [];
        for (const ring of [0, 1, 2]) loads.forEach((n, i) => {
          const a = (T * i) / 6 - 1.9 + 0.05, b = a + T / 6 - 0.1;
          stands.push([heat(n), 34, arc(cx, cy, 330 + ring * 56, 136 + ring * 38, a, b), true]);
        });
        const mast = (x, y) => [
          [C.black, 13, [[x, 640], [x, y]], true],
          [C.black, 40, [[x - 44, y], [x + 44, y]], true],
          ...[-28, 0, 28].map((o) => dab(C.white, 20, x + o, y)),
        ];
        return [
          ground(C.yellow, 14),
          [[C.blue, 250, arc(cx, cy + 6, 385, 172, -2, T - 1.9, 30)]],
          stands,
          [[C.deep, 150, [[430, cy - 42], [950, cy - 42]]], [C.deep, 150, [[950, cy + 42], [430, cy + 42]]]],
          [-54, -18, 18, 54].map((o, i) => [i % 2 ? C.leaf : C.green, 37, i % 2 ? [[908, cy + o], [472, cy + o]] : [[472, cy + o], [908, cy + o]]]),
          [
            [C.white, 7, [[472, cy - 73], [908, cy - 73]], true], [C.white, 7, [[908, cy - 76], [908, cy + 76]], true],
            [C.white, 7, [[908, cy + 73], [472, cy + 73]], true], [C.white, 7, [[472, cy + 76], [472, cy - 76]], true],
            [C.white, 7, [[cx, cy - 73], [cx, cy + 73]], true], [C.white, 7, arc(cx, cy, 46, 30, 0, 6.4), true],
          ],
          [...mast(120, 96), ...mast(1262, 190)],
        ];
      },
    },
    air: {
      name: "BRICS Climate", href: "#brics",
      alt: "A painting of wind carrying smoke in ribbons past five cities",
      strokes() {
        const ribbon = (y, amp, ph) => Array.from({ length: 23 }, (_, i) => {
          const x = -60 + i * 68;
          return [x, y + Math.sin(i * 0.38 + ph) * amp + Math.sin(i * 0.17 + ph * 2) * amp * 0.7];
        });
        const tint = [C.white, C.yellow, C.black, C.white, C.blue, C.yellow, C.white, C.black];
        const wide = [46, 30, 16, 26, 54, 18, 34, 14];
        // Moscow, Beijing, New Delhi, São Paulo, Johannesburg, by longitude and latitude
        const cities = [[37.6, 55.8], [116.4, 39.9], [77.2, 28.6], [-46.6, -23.6], [28, -26.2]].map(([lon, lat]) => [180 + (lon + 47) * 6.1, 92 + (56 - lat) * 5]);
        return [
          ground(C.orange, -16),
          tint.map((c, i) => [c, wide[i], ribbon(20 + i * 78, 42, 0.4 + i * 0.26)]),
          cities.map(([x, y]) => [C.black, 38, arc(x, y, 16, 16, 0, 6.6), true]),
          cities.map(([x, y]) => dab(C.white, 34, x, y)),
        ];
      },
    },
    leaf: {
      name: "Precision Agriculture", href: "#agriculture",
      alt: "A painting of a large leaf with brown spots of disease",
      strokes() {
        const x0 = 190, x1 = 1230, at = (x) => (x - x0) / (x1 - x0);
        const y = (x) => 330 - Math.sin(at(x) * Math.PI) * 40;
        const half = (x) => Math.sin(Math.max(0, Math.min(1, at(x))) ** 0.8 * Math.PI) ** 0.85 * 232;
        // long strokes from stalk to tip give the leaf its outline
        const blade = (t, w, c) => [c, w, Array.from({ length: 13 }, (_, i) => { const inset = 4 + Math.abs(t) * 80, x = x0 + inset + ((x1 - x0 - inset * 2) * i) / 12; return [x, y(x) + t * half(x)]; })];
        const rib = (x, up) => [0, 0.35, 0.7, 1].map((t) => { const px = x + 118 * t; return [px, y(px) + up * half(px) * 0.9 * t ** 0.85]; });
        const ribs = Array.from({ length: 9 }, (_, i) => x0 + 90 + i * 92);
        const spots = [[500, 196, 60], [640, 452, 46], [800, 226, 70], [930, 392, 42], [410, 396, 36], [655, 130, 32]];
        return [
          ground(C.green, 12),
          [-0.82, 0.82, -0.5, 0.5, -0.17, 0.17].map((t, i) => blade(t, 86, i < 2 ? C.deep : C.leaf)),
          ribs.flatMap((x) => [[C.white, 8, rib(x, -1), true], [C.white, 8, rib(x, 1), true]]),
          [[C.white, 20, [[60, 430], [130, 372], [x0, y(x0)], [450, y(450)], [700, y(700)], [950, y(950)], [x1 - 40, y(x1 - 40)]]]],
          spots.map(([x, sy, r]) => [C.yellow, r * 0.9, arc(x, sy, r * 0.5, r * 0.44, 0, 6.6), true]),
          spots.map(([x, sy, r]) => [C.brown, r * 0.6, arc(x, sy, r * 0.18, r * 0.16, 0, 6.6), true]),
        ];
      },
    },
  };
})();
