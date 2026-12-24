/* The rules the three demos run. Each one mirrors the project's own code. */
const Logic = (() => {
  // Stadium-Pulse: lib/personas.js and app/api/assistant/route.js
  const FALLBACKS = {
    navigate: "Head to the main concourse and follow the gold signage toward Gate C — it's the shortest route from most upper-tier sections.",
    crowd: "Recommend opening auxiliary Gate C4 and holding entry at B2 for 6 minutes to relieve concourse density.",
    accessibility: "The nearest accessible entrance is Gate A2, with a lift to all accessible seating blocks. A volunteer escort can meet you there.",
    transport: "Shuttle Line 3 departs every 8 minutes from the North Transit Hub; ride-share pickup is at Lot D to avoid post-match backup.",
    sustainability: "Sort recyclables at the blue bins near every concourse — the stadium is diverting over 70% of match-day waste today.",
    ops: "Standard protocol: 1) Alert control room via radio channel 2, 2) Stay with the individual, 3) Log the incident in the shift app.",
  };
  const route = (gemini, groq) => (gemini ? "gemini" : groq ? "groq" : "offline");

  // brics-climate-intelligence: server/authorization.ts and server/routers/evidence.ts
  const PERMISSIONS = {
    review_evidence: ["verifier", "city_desk", "national_desk", "admin"],
    dispatch_alert: ["national_desk", "admin"],
  };
  const STEPS = {
    corroborate: { needs: "review_evidence", from: "submitted", to: "corroborated", ok: "Evidence corroborated. It can now become an alert briefing." },
    prepare: { needs: "review_evidence", from: "corroborated", to: "awaiting_approval", ok: "Briefing prepared. It waits here until a national desk approves it.", bad: "Only corroborated evidence can be formed into an alert briefing." },
    dispatch: { needs: "dispatch_alert", from: "awaiting_approval", to: "dispatched", ok: "Dispatched. The approval is recorded and the project owner is notified.", bad: "Only an approval-ready briefing can be dispatched." },
  };
  function act(role, status, step) {
    const s = STEPS[step];
    if (!PERMISSIONS[s.needs].includes(role)) return { ok: false, status, message: "This operational role is required for the requested action." };
    if (status !== s.from) return { ok: false, status, message: s.bad };
    return { ok: true, status: s.to, message: s.ok };
  }

  // Precision-Agriculture: fetchControlMethodsFromHF in src/components/ImageAnalysis.tsx
  function readMethods(reply) {
    try {
      const jsonText = (reply || "").match(/\{[\s\S]*\}/)?.[0] || "{}";
      const parsed = JSON.parse(jsonText);
      const pick = (word) => {
        const key = Object.keys(parsed).find((k) => k.toLowerCase().includes(word));
        return key && Array.isArray(parsed[key]) ? parsed[key] : [];
      };
      return { natural: pick("natural"), organic: pick("organic") };
    } catch {
      return { natural: [], organic: [] };
    }
  }
  return { FALLBACKS, route, STEPS, act, readMethods };
})();
if (typeof module !== "undefined") module.exports = Logic;
