/* Fuel System forms (SOP-OPS-361). Edit text here, not in app.js. */
window.FUEL1 = [
 { group: "Hoses & Clamps", items: [
  { n: 1, t: "Fuel hoses marked USCG Type A1 (feed) or A1/A2 (fill, vent), SAE J1527; legible.", ref: "CFR 183.540, .558; H-24.6.1, 6.2" },
  { n: 2, t: "Fill and vent hoses free of kinks and restrictions.", ref: "Co. rule" },
  { n: 3, t: "Fill hose: two metallic clamps at EACH end, each 1/2\" band width min., clocked 180° apart (or as near as possible).", ref: "CFR 183.564(b),(d); H-24.11.7; Co. rule (clocking)" },
  { n: 4, t: "Vent hoses clamped as close to the ends as possible.", ref: "CFR 183.558, .560; H-24.11.8, 11.9" },
  { n: 5, t: "Fuel feed hose clamped at tank; does not move, rotate or spin when pulled by hand.", ref: "CFR 183.558, .560; H-24.11.9" },
  { n: 6, t: "ALL clamps (incl. separator): corrosion-resistant metal, tight, beyond bead/flare/serrations, 1/4\" min. from hose end; no spring-tension-only clamps.", ref: "CFR 183.532, .560; H-24.11.4-.6" } ]},
 { group: "Labels", items: [
  { n: 7, t: "Manufacturer tank label present, legible and readable from the inspection access area.", ref: "CFR 183.514", field: "labelPsi" } ]},
 { group: "Routing & Support", items: [
  { n: 8, t: "Fuel hoses secured and supported, no sagging; clips/straps not cutting hose.", ref: "CFR 183.532; H-24.7.1, 7.2; Co. rule (sag)" },
  { n: 9, t: "Fuel hoses protected from chafing at holes (carpet with two zip ties).", ref: "CFR 183.532; H-24.7.1; SOP-335" },
  { n: 10, t: "Fuel hoses secured separately from wiring.", ref: "Co. rule" },
  { n: 11, t: "Fuel hoses routed through crossmembers, never under (no P-traps).", ref: "Co. rule" } ]},
 { group: "Bonding & Engine Connection", items: [
  { n: 12, t: "Bonding wire tight on fill neck. Under 1 Ω to ground (ohmmeter). N/A if fill has zero metallic fuel contact.", ref: "CFR 183.572 (<100 Ω); H-24.15.1 (<1 Ω)", field: "ohms" },
  { n: 13, t: "Fuel line engine connection ends at the stern (spillage cannot enter the boat).", ref: "H-24.14.10.1.1" },
  { n: 14, t: "Anti-siphon valve / fuel demand valve present (visual). Required, no N/A.", ref: "H-24.14.10.1", noNA: true } ]},
 { group: "Fuel / Water Separator", items: [
  { n: 15, t: "Separator in correct location, supported by its mount (not by hoses).", ref: "CFR 183.570; H-24.14.6" },
  { n: 16, t: "Separator threaded snug onto filter head.", ref: "Mfr. instruction" },
  { n: 17, t: "Tank hose on separator inlet; engine feed hose on separator outlet.", ref: "Mfr. instruction" } ]}
];
window.FUEL2 = [
 { n: 1, t: "Fill hose clamped at the infill, after the canister, so the canister is pressure tested too.", ref: "Co. rule" },
 { n: 2, t: "Fuel line clamped at the rear end.", ref: "Co. rule" },
 { n: 3, t: "Air/inert gas at 3 P.S.I. min., NOT over 5 P.S.I. (or tank label pressure).", ref: "CFR 183.542; H-24.17.4; 5 max = Co. rule" },
 { n: 4, t: "Pressure source isolated; pressure held for full required time. No air added.", ref: "H-24.17.4.1" },
 { n: 5, t: "Pressure drop within limit (max per Bennington spec).", ref: "CFR 183.542 (suggested add)", field: "maxDrop" },
 { n: 6, t: "If pressure dropped: with system pressurized, soapy water on ALL connections and fittings (incl. tank fittings, seams); NO air bubbles, wetness or hissing. N/A if no pressure loss.", ref: "H-24.17.4.2; Co. rule (conditional)" },
 { n: 7, t: "Depressurized to 0 P.S.I.; equipment and test plug removed; caps/plugs/vent restored.", ref: "Co. rule" }
];
