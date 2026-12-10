/*
 * GUIDED E-CHECK  -  edit this file to change the guided flow.
 *
 * STAGES   : run in order. "steps" = process step numbers (see data/echeck-data.js)
 *            shown as one "Do this" card; "items" = E-Check sheet item ids asked
 *            one at a time as YES / NO / N-A.
 * HINTS    : "Look at" bullets shown when a check is answered NO, by sheet section.
 * ITEM_HINTS: bullets for one specific item id (used instead of the section hint).
 *
 * STARTER CONTENT: written from general marine-electrical practice and your
 * written process. Replace/extend with your own wiring prints and part numbers.
 */
window.GUIDED = {
stages: [
 { name: "Power & PDC", steps: [1, 2, 3, 4], items: [44, 8, 1, 2, 13] },
 { name: "Screens & software", steps: [5, 6, 7, 8], items: [24, 11, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35] },
 { name: "Bimini, arch & lights", steps: [9, 10, 11, 12, 13, 14], items: [7, 41, 42, 43, 37, 12, 36, 38] },
 { name: "Pumps & water systems", steps: [15], items: [45, 5, 6, 46, 51, 52, 47, 48, 49, 50, 53, 54, 55] },
 { name: "Audio & outlets", steps: [16, 17, 18, 19, 20, 21, 22], items: [3, 4, 17, 14, 15, 16] },
 { name: "RGB lighting", steps: [23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33], items: [39, 40] },
 { name: "Switches & gauges", steps: [], items: [10, 18, 19, 20, 21, 22, 23] },
 { name: "Trolling motor & steering", steps: [], items: [56, 57, 69, 70, 71, 72, 73, 74] },
 { name: "Fuel system", steps: [], items: [58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68],
   intro: "The fuel system is checked on the Fuel Part 1 (pre-inspection) and Fuel Part 2 (pressure test) forms. Do those first, then confirm the E-Check items below.",
   links: [["f1", "Open Fuel Part 1"], ["f2", "Open Fuel Part 2"]] },
 { name: "Wrap-up", steps: [34, 35, 36, 37, 38], items: [9] }
],

hints: {
 "Console": ["Compare the console shell number to the production # on the order and the tag.", "For options, compare the console against the order sheet and drawing: note what is missing or extra.", "Do not swap a console without telling a lead."],
 "Audio": ["Speaker wire connectors seated at every speaker and at the radio/amp.", "Polarity: + and - not reversed on any speaker.", "Radio ON, right source and zone selected; check front/back and port/starboard balance.", "Compare speaker count and model to the order."],
 "Stereo": ["Radio power and ground connector seated; check the radio fuse.", "Antenna cable connected.", "Correct radio model per the order.", "Re-pair Bluetooth; recheck treble / mid / bass."],
 "Livewell": ["Pump, hoses and fittings installed per the drawing, clamps tight.", "Location matches the order and drawing.", "Drain and overflow connected, no kinks."],
 "Bimini Top": ["Top, boots and hardware installed per the drawing.", "Bimini plug seated and aligned.", "Anchor light plugged in."],
 "Pre-Rig": ["Compare the package on the order to what is installed: missing components, loose harness ends.", "Check harness labels against the drawing."],
 "Other Options?": ["Go down the options list written on the sheet one by one and find each item on the boat.", "Anything missing: log it as a defect with the option name."],
 "Analog Switches": ["Switch connector fully seated at the back of the switch.", "Circuit fuse/breaker at the PDC.", "Switch label matches the function it controls; test each one."],
 "Digital Switches": ["Switch panel connector and data/network cable fully seated.", "Panel has power: fuse/breaker, ACC on.", "Reboot the panel (power cycle) and retest."],
 "Horns": ["Horn connector seated at the horn; horn ground tight.", "Horn fuse/breaker at the PDC.", "Horn switch connector.", "12 V at the horn connector while the switch is pressed."],
 "USB Outlet": ["Radio must be ON for the console USB to work.", "Use the USB tester in every outlet; compare the count to the order.", "Connector on the back of the outlet; circuit fuse."],
 "12 Volt Outlet": ["Test with the 12 V tester.", "Connector / ring terminals on the back of the outlet.", "Circuit fuse/breaker."],
 "Analog Gauges": ["Gauge connector/harness seated behind the gauge.", "Gauge nut tight and gauge straight in the cut-out.", "Gauge power, ground and fuse."],
 "Digital Gauges": ["Gauge connector and network cable fully seated.", "Power and ground at the gauge.", "Engine harness connected."],
 "Simrad": ["Power/ground connector and fuse; ACC on.", "N2K backbone connectors fully seated; terminator at each end; power tee connected.", "Correct transducer cable for the unit, fully seated."],
 "Garmin GPS": ["Power connector and fuse.", "Correct transducer wire for this unit, fully seated.", "Antenna / network cable seated."],
 "Garmin Striker 4": ["Power connector and fuse.", "Correct transducer wire for this unit, fully seated."],
 "Docking": ["Dock light connectors seated at each light.", "Dock light switch and fuse.", "Turn them on from the switch, then off."],
 "Navigation": ["Anchor light plugged in at the bimini/arch.", "Navigation light connectors and bulbs/LEDs.", "Navigation switch and circuit fuse."],
 "Courtesy": ["Courtesy light connector seated.", "Light's ground connection.", "Switch / circuit fuse."],
 "RGB": ["Controller power/ground and fuse.", "Data/signal connector between the controller and the first light.", "Compare zone wiring to the drawing (interior, exterior, console, underwater, arch, swing back)."],
 "Bimini Plug": ["Bimini plug seated and not corroded.", "Check the bimini plug wiring against the drawing."],
 "Arch / Electric Bimini": ["Actuator/motor connector seated.", "Circuit fuse/breaker.", "Binding or pinch point while moving; arch lock latch aligned."],
 "Battery Switches & Distribution Panel": ["Battery leads: red to red, black to black, tight.", "Dual battery: each battery wired only to its own posts.", "All breakers and fuses in place; battery monitor present if on the order."],
 "Bilge Pump": ["Pump connector seated; fuse/breaker.", "Float switch connector and float moves freely.", "Run it individually: water must move."],
 "Livewell Pump": ["Pump connector seated; fuse/breaker.", "Hose to the pump not kinked, seacock/valve open.", "Pump primed."],
 "Refrigerator": ["Fridge power connector and fuse.", "Fridge power switch connector.", "Fridge secured; wiring not pinched."],
 "Sink": ["Sink pump connector and fuse.", "Sink power switch connector.", "Hose connections tight."],
 "Washdown": ["Pump connector and fuse.", "Washdown power switch connector.", "Hose connections tight; raw-water valve open."],
 "Electric Privacy": ["Motor/actuator connector seated.", "Circuit fuse and switch.", "Track clear of binding."],
 "Porta-Potty Pump": ["Pump connector and fuse.", "Hose connections tight.", "Switch connector."],
 "Slide Pump": ["Pump connector and fuse.", "Hose connections tight.", "Switch connector."],
 "Trolling Motor": ["All components present per the order.", "Harness routed per the drawing with no stress on the connectors.", "Plug / breaker location per the drawing."],
 "Tank Pressure / Documentation": ["Tank must hold 3 PSI for 5 min (50 gal or less; +1 min per extra 10 gal). Air or inert gas only.", "If it dropped: soapy water on every fitting and seam, fix, retest.", "Check the Fuel Part 2 form is filled out correctly and signed."],
 "Bonding - Ground Wire": ["Bonding wire tight on the fill neck, on clean metal.", "Measure: under 1 ohm to ground."],
 "Fill - Vent Hose": ["Look for kinks and bends in the fill and vent hoses.", "Fill hose: two clamps at EACH end, 1/2 in. band minimum, 1/4 in. from the hose end.", "Vent hose clamped at both ends; fuel feed hose clamped at the tank and the engine.", "Warning labels per the drawing."],
 "Fuel Sender": ["Sender installed and seated; wires on the correct terminals.", "Wires secured and routed, not under tension."],
 "Mechanical Steering": ["Rotary pin / nut installed correctly.", "Rotary pin clockwise direction and cable extended."],
 "Hydraulic Steering": ["Bleed the system until the helm feels firm, no air.", "Cylinder orientation per the drawing; no leaks at fittings."],
 "Power Assist Pump": ["Pump connector and fuse/relay.", "Harness and hoses routed per the drawing, not kinked or pinched."]
},

itemHints: {
 21: ["Fuel sender wires on the correct terminals, secured and routed.", "Sender ohm reading changes as the float moves.", "Gauge signal wire and ground."],
 22: ["Trim sender connection at the engine harness.", "Voltmeter and hourmeter power feed.", "Gauge signal wire and ground."],
 23: ["Inboard/outboard (I/O) only: mark N/A on an outboard boat.", "Oil pressure sender wire and gauge connection."],
 25: ["Power/ground connector at the back of the unit; fuse/breaker.", "ACC on (Controls tab)."],
 26: ["Cable must match the transducer model/connector type.", "Fully seated and locked."],
 27: ["Reload the Bennington splash screen on the unit.", "Check the file is on the card/unit and the display setting is on."],
 28: ["N2K backbone connectors fully seated, a terminator at each end, power tee connected."],
 29: ["Engine CAN connector or gateway seated.", "Key on so the engine is awake."],
 30: ["Check the network source setup / Perform Auto Source settings against the setup guide."],
 31: ["Fuel tank setup in the unit.", "Fuel sender data source and wiring."],
 12: ["Navigation switch connector seated.", "Nav light fuse.", "Anchor light plugged in."]
}
};
