/* The three demos and the skills table. The rules themselves live in logic.js. */
{
  const $ = (id) => document.getElementById(id);

  /* StadiumPulse: which provider answers */
  const route = () => {
    const up = { gemini: $("gemini").checked, groq: $("groq").checked, offline: true };
    const who = Logic.route(up.gemini, up.groq);
    const seen = ["gemini", "groq", "offline"];
    for (const li of document.querySelectorAll("#route [data-node]")) {
      const node = li.dataset.node;
      const state = node === who ? "answered" : seen.indexOf(node) < seen.indexOf(who) ? "down" : "idle";
      li.className = state;
      li.querySelector("span").textContent = { answered: "Answered", down: "Failed, so moved on", idle: "Not needed" }[state];
    }
    $("answer").textContent = {
      gemini: "Gemini answers in the right role for whoever is asking.",
      groq: "Gemini failed, so the same question went to a model on Groq. The person asking never sees an error.",
      offline: `Both are down, and there’s still an answer: “${Logic.FALLBACKS[$("mode").value]}”`,
    }[who];
  };
  for (const id of ["gemini", "groq", "mode"]) $(id).addEventListener("change", route);
  route();

  /* BRICS Climate: who may do what, and when */
  let status = "submitted";
  const order = ["submitted", "corroborated", "awaiting_approval", "dispatched"];
  const steps = [...document.querySelectorAll("#chain button")];
  const show = (message) => {
    steps.forEach((b, i) => b.setAttribute("aria-disabled", order.indexOf(status) > i));
    $("verdict").textContent = message;
  };
  const role = () => document.querySelector("[name=role]:checked").value;
  steps.forEach((b) => b.addEventListener("click", () => {
    if (b.getAttribute("aria-disabled") === "true") return;
    const result = Logic.act(role(), status, b.dataset.step);
    status = result.status;
    show(result.ok ? result.message : `Refused: “${result.message}”`);
    b.classList.remove("refused");
    if (!result.ok) void b.offsetWidth, b.classList.add("refused");
  }));
  const fresh = () => { status = "submitted"; show("A new report is waiting. Try to push it all the way to an alert."); };
  $("again").addEventListener("click", fresh);
  fresh();

  /* Precision Agriculture: reading a messy reply */
  const SAMPLES = {
    chatty: 'Sure! Here are some ideas for tomato plants:\n\n{"natural": ["Rotate crops each season", "Prune crowded leaves"], "organic": ["Neem oil spray", "Copper spray"]}\n\nLet me know if you need more!',
    renamed: '{"Natural_methods": ["Water at soil level", "Space plants out"], "ORGANIC options": ["Compost tea", "Sulfur spray"]}',
    broken: '{"natural": ["Remove infected leaves", "Mulch around the st',
  };
  const read = () => {
    const found = Logic.readMethods($("reply").value), out = $("methods");
    out.replaceChildren(...[["Natural", found.natural], ["Organic", found.organic]].map(([name, items]) => {
      const box = document.createElement("div"), h = document.createElement("h4");
      h.textContent = name;
      box.append(h);
      if (items.length) {
        const ul = document.createElement("ul");
        for (const item of items) { const li = document.createElement("li"); li.textContent = typeof item === "string" ? item : JSON.stringify(item); ul.append(li); }
        box.append(ul);
      } else {
        const p = document.createElement("p");
        p.className = "none";
        p.textContent = "Nothing safe to show, so the list stays empty.";
        box.append(p);
      }
      return box;
    }));
  };
  const picks = [...document.querySelectorAll("[data-sample]")];
  const mark = (on) => picks.forEach((b) => b.setAttribute("aria-pressed", b === on));
  picks.forEach((b) => b.addEventListener("click", () => { $("reply").value = SAMPLES[b.dataset.sample]; mark(b); read(); }));
  $("reply").addEventListener("input", () => { mark(null); read(); });
  picks[0].click();

  /* Skills, each tied to the project that used it */
  const NAMES = ["StadiumPulse", "BRICS Climate", "Precision Agriculture"], PAINT = ["yellow", "orange", "green"];
  const SKILLS = [
    ["React", 1, 1, 1], ["Next.js", 1, 0, 0], ["TypeScript", 0, 1, 1], ["Tailwind CSS", 1, 1, 1],
    ["Node and Express", 0, 1, 1], ["MySQL", 0, 1, 1], ["Language model APIs", 1, 1, 1], ["Automated tests", 1, 1, 0],
  ];
  $("skills").innerHTML = SKILLS.map(([name, ...used]) => `<tr><th scope="row">${name}</th>${used.map((u, i) => `<td>${u ? `<svg viewBox="0 0 74 24" preserveAspectRatio="none" role="img" aria-label="Used in ${NAMES[i]}"><path d="M2 9C14 3 40 4 72 2l-5 5 6 3-9 4 5 5C44 19 20 23 5 21l5-4-9-2 6-3z" fill="var(--${PAINT[i]})"/></svg>` : ""}</td>`).join("")}</tr>`).join("");
}
