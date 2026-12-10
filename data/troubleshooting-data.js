/*
 * TROUBLESHOOTING GUIDES  -  edit this file to match Bennington specs.
 *
 * Each guide is a yes/no decision tree:
 *   nodes: { id: ["Question?", "idIfYes", "idIfNo"] }      -> a question
 *          { id: ["!", "Fix / action text", "escalate note"] } -> an answer (leaf)
 *   start: id of the first question
 *   sections: E-Check section names that should open this guide
 *
 * STARTER CONTENT: these are general marine-electrical checks, written to
 * be edited. Replace/extend with your wiring prints, part numbers and specs.
 */
window.TROUBLE = [
{
 id: "nopower", title: "No power at helm / console dead",
 keywords: "battery switch pdc breaker fuse dead no power acc",
 sections: ["Battery Switches & Distribution Panel", "Console", "Pre-Rig"],
 start: "a",
 nodes: {
  a: ["Is the battery switch ON and the battery at ~12.4 V or higher (measured at the switch)?", "b", "x1"],
  b: ["Are battery leads correct at the PDC (red to red, black to black, tight) and, on dual battery boats, is each battery wired only to its own posts?", "c", "x2"],
  c: ["Are all main breakers / fuses at the PDC intact (not tripped or blown)?", "d", "x3"],
  d: ["Is there battery voltage at the PDC input terminal?", "e", "x4"],
  e: ["Has ACC been turned ON (Vessel screen > Controls tab) and is the helm key/ignition feed on?", "x5", "x6"],
  x1: ["!", "Charge or replace the battery, turn the battery switch to ON, clean/tighten terminals. Re-test.", "Switch ON but no voltage out: replace the battery switch."],
  x2: ["!", "Correct the polarity / tighten the connections BEFORE turning power on. Inspect for heat damage or blown fuses caused by reversed polarity.", "If any module was powered reversed, tag the boat and call a lead."],
  x3: ["!", "Find the cause of the trip/blow (short, pinched wire) BEFORE resetting or replacing. Replace only with the SAME rating.", "Repeated blow: stop and call a lead."],
  x4: ["!", "Fault is between the battery switch and the PDC: check the main cable, lugs and ring terminals for a loose or corroded connection.", "Escalate with the voltage readings you took."],
  x5: ["!", "Power is present at the PDC and ACC is on: trace the specific circuit/harness using the wiring print. Check the circuit fuse and the connector at the failing component.", "Escalate with the circuit name and what you measured."],
  x6: ["!", "Turn ACC on (Controls tab) / switch the helm key on, then re-test the failing item.", ""]
 }
},
{
 id: "horn", title: "Horn does not sound",
 keywords: "horn",
 sections: ["Horns"],
 start: "a",
 nodes: {
  a: ["Is there power at the helm (screens / switches come on)?", "b", "go:nopower"],
  b: ["Is the horn fuse/breaker intact?", "c", "x1"],
  c: ["Is there 12 V at the horn connector while the switch is pressed?", "d", "x2"],
  d: ["Is the horn's ground connection solid?", "x3", "x4"],
  x1: ["!", "Replace the fuse with the same rating after checking for a short.", ""],
  x2: ["!", "No voltage at the horn with the switch pressed: check the horn switch/button, its connector, and the wire between the switch and the horn.", "Escalate if the switch tests good."],
  x3: ["!", "Ground and power are good: replace the horn.", ""],
  x4: ["!", "Clean/tighten the horn ground and re-test.", ""]
 }
},
{
 id: "pumps", title: "Bilge / livewell / washdown / slide / porta-potty pump won't run",
 keywords: "pump bilge livewell washdown slide porta potty sink",
 sections: ["Bilge Pump", "Livewell Pump", "Washdown", "Porta-Potty Pump", "Slide Pump", "Sink", "Livewell"],
 start: "a",
 nodes: {
  a: ["Does the switch/breaker for that pump have power (other loads on the same panel work)?", "b", "go:nopower"],
  b: ["Is the pump's fuse / breaker intact?", "c", "x1"],
  c: ["Is there 12 V at the pump connector when the switch is ON?", "d", "x2"],
  d: ["Does the pump run when connected directly to 12 V (bench test)?", "e", "x3"],
  e: ["Is the pump plumbed correctly with no kinked hose, closed seacock or airlock?", "x4", "x5"],
  x1: ["!", "Replace the fuse (same rating) and look for a pinched wire/short first.", ""],
  x2: ["!", "No voltage at the pump: check the switch, switch connector, and the harness between the panel and the pump. For a float/auto bilge also check the float switch and its connector.", ""],
  x3: ["!", "Pump is dead: replace the pump.", ""],
  x4: ["!", "Pump and power are good: check pump orientation, prime, and the output for flow; escalate if still no flow.", ""],
  x5: ["!", "Clear the kink / open the valve / purge the air, then re-test.", ""]
 }
},
{
 id: "outlets", title: "USB or 12 V outlet dead",
 keywords: "usb 12 volt outlet charger wireless",
 sections: ["USB Outlet", "12 Volt Outlet"],
 start: "a",
 nodes: {
  a: ["Is the stereo/radio turned ON? (Console USB only works when the radio is on.)", "b", "x1"],
  b: ["Does a known-good 12 V / USB tester light up on a different outlet?", "c", "x2"],
  c: ["Does the tester read nothing on THIS outlet?", "d", "x3"],
  d: ["Is the outlet's fuse intact and is there 12 V at the back of the outlet?", "x4", "x5"],
  x1: ["!", "Turn the radio on and re-test (per process step 16).", ""],
  x2: ["!", "Your tester may be bad: try a second tester. If many outlets are dead, check the shared circuit fuse/breaker.", ""],
  x3: ["!", "Outlet works: the issue was the device or cable. Mark pass.", ""],
  x4: ["!", "12 V present but the outlet is dead: replace the outlet.", ""],
  x5: ["!", "Replace the fuse (same rating) if blown. If no voltage, trace the feed wire and connector back toward the panel.", ""]
 }
},
{
 id: "stereo", title: "Stereo / speakers / Bluetooth problem",
 keywords: "stereo radio speaker bluetooth audio subwoofer sound zone distortion",
 sections: ["Audio", "Stereo"],
 start: "a",
 nodes: {
  a: ["Does the stereo power up?", "b", "x1"],
  b: ["Is the Audio tab / source set correctly on the Vessel screen?", "c", "x2"],
  c: ["Is there sound from SOME speakers but not others?", "d", "e"],
  d: ["Are zone / balance settings correct (front port-to-starboard balance, interior vs exterior zone)?", "x3", "x4"],
  e: ["Is there no sound at all?", "x5", "f"],
  f: ["Does Bluetooth fail to pair or drop out?", "x6", "x7"],
  x1: ["!", "Check the radio's power and ground connector, the fuse, and that ACC is on. If power is OK, the head unit may be bad.", ""],
  x2: ["!", "Select the right source / zone in the Audio tab and re-test.", ""],
  x3: ["!", "Settings are right but a speaker is silent: swap the speaker wire to a known-good speaker to decide between a bad speaker and a bad wire/connector.", ""],
  x4: ["!", "Correct the zone/balance/EQ settings and re-test.", ""],
  x5: ["!", "Check mute/volume, the amp's remote-turn-on wire, the amp fuse, and the RCA/signal connections. For a subwoofer, check its own power and gain.", ""],
  x6: ["!", "Forget the pairing on the phone and re-pair. Check the radio software version; escalate if it still fails.", ""],
  x7: ["!", "No fault found for that symptom. Recheck the checklist item and note what is wrong.", ""]
 }
},
{
 id: "rgb", title: "RGB lights wrong color / zone not working",
 keywords: "rgb light color zone underwater arch interior exterior console binnacle",
 sections: ["RGB"],
 start: "a",
 nodes: {
  a: ["Is the RGB tab on the Vessel screen showing, and are the zones switched ON?", "b", "x1"],
  b: ["Is a whole zone (interior, exterior or console) not lighting?", "c", "d"],
  c: ["Is there 12 V at that zone's controller/connector?", "x2", "x3"],
  d: ["Is just one light or strip off or the wrong color?", "e", "x4"],
  e: ["Does it work when swapped to a neighbor's connector?", "x5", "x6"],
  x1: ["!", "Open the RGB tab and turn the zone(s) on (process steps 23-24).", ""],
  x2: ["!", "Power is present: check the data/signal connector between the controller and the first light, then the zone harness.", ""],
  x3: ["!", "No power: check the RGB controller fuse/breaker and its power/ground connector.", ""],
  x4: ["!", "No single-light fault found: re-run the red / green / blue / brightness / pulse / rotate checks (steps 25-33).", ""],
  x5: ["!", "The light/strip is at fault: replace it.", ""],
  x6: ["!", "The connector/harness section is at fault: re-seat or repair it. Underwater, arch and swing-back RGB are included in the exterior zone.", ""]
 }
},
{
 id: "lights", title: "Navigation / anchor / dock / courtesy / accent lights",
 keywords: "navigation nav anchor dock courtesy accent light gate glide toe kick cupholder",
 sections: ["Navigation", "Docking", "Courtesy", "Bimini Plug"],
 start: "a",
 nodes: {
  a: ["Is the anchor light plugged in at the bimini/arch (steps 9-10) and the switch ON?", "b", "x1"],
  b: ["Do the other lights on the same switch/breaker work?", "c", "d"],
  c: ["Is the failing bulb/LED the only one out?", "x2", "x3"],
  d: ["Is the switch/breaker for that circuit OK and is there 12 V at its output?", "x4", "x5"],
  x1: ["!", "Plug in the anchor light, check the Bimini Plug, and re-test.", ""],
  x2: ["!", "Replace the bulb/LED. Check its connector for corrosion.", ""],
  x3: ["!", "Multiple lights out on a good circuit: check the common ground and the connector joining that branch.", ""],
  x4: ["!", "Voltage present but the lights are off: check the splice/connector going to the lights, then the fixtures.", ""],
  x5: ["!", "No voltage: check the circuit fuse and the switch. Escalate if both are good.", ""]
 }
},
{
 id: "gauges", title: "Analog gauges / fuel sender / switches",
 keywords: "analog gauge fuel sender trim voltmeter hourmeter oil pressure switch digital",
 sections: ["Analog Gauges", "Digital Gauges", "Fuel Sender", "Analog Switches", "Digital Switches"],
 start: "a",
 nodes: {
  a: ["Do the gauges power up (lighting / needle sweep)?", "b", "x1"],
  b: ["Does only the FUEL gauge read wrong or stay at empty/full?", "c", "d"],
  c: ["Is the sender wiring secured, routed correctly and connected to the right terminals?", "e", "x2"],
  d: ["Does only one other gauge (trim, volt, hour, oil) read wrong?", "x3", "x4"],
  e: ["Does the sender's ohm reading change as the float moves?", "x5", "x6"],
  x1: ["!", "No gauge power: check the gauge fuse and the ignition/ACC feed. See the 'No power' guide.", ""],
  x2: ["!", "Fix the wiring (signal / ground / power on the correct terminals) and re-test.", ""],
  x3: ["!", "Check the signal wire to that gauge and its ground. Swap with a known-good gauge to see whether the gauge or the sender/input is at fault.", ""],
  x4: ["!", "No single-gauge fault found: check that the gauges are secure and straight and that the correct gauges are installed.", ""],
  x5: ["!", "Sender moves: the problem is in the wire/gauge. Check continuity of the signal wire, then the gauge.", ""],
  x6: ["!", "Sender reading does not change: replace the sender / reseat its seal and re-test.", ""]
 }
},
{
 id: "simrad", title: "Simrad / N2K / CanBus / Garmin electronics",
 keywords: "simrad garmin gps striker transducer n2k nmea canbus can bus splash screen auto source instrument fuel display",
 sections: ["Simrad", "Garmin GPS", "Garmin Striker 4"],
 start: "a",
 nodes: {
  a: ["Does the unit power up?", "b", "x1"],
  b: ["Is it missing engine/fuel data or other N2K data on the screen?", "c", "d"],
  c: ["Is the N2K backbone fully seated, with terminators at both ends and the power tee connected?", "e", "x2"],
  d: ["Is the transducer not reading (no depth/sonar)?", "x3", "f"],
  e: ["Is the engine's CanBus / gateway connected and the engine key on?", "x4", "x5"],
  f: ["Is the Bennington splash screen missing, or the Instrument Page / Instrument Bar fuel display wrong?", "x6", "x7"],
  x1: ["!", "Check the unit's power/ground connector and its fuse/breaker. Confirm ACC is on.", ""],
  x2: ["!", "Re-seat every N2K connector, confirm one terminator at each end of the backbone, and confirm the backbone has 12 V.", ""],
  x3: ["!", "Check that the CORRECT transducer cable/wire is used for that unit, that it is fully seated, and that the transducer is installed in the water path.", ""],
  x4: ["!", "Check the engine harness connection and the CAN network settings (Perform Auto Source). Escalate with screenshots.", ""],
  x5: ["!", "Re-seat the gateway/engine connection and cycle power; escalate if data does not appear.", ""],
  x6: ["!", "Reload the splash screen / check the fuel tank setup and the Instrument Page / Bar data source. Take a screenshot.", ""],
  x7: ["!", "No fault found. Record the exact symptom in the defect note.", ""]
 }
},
{
 id: "bimini", title: "Electric bimini / arch / arch lock",
 keywords: "bimini arch ept electric top lock lower raise",
 sections: ["Bimini Top", "Arch / Electric Bimini", "Bimini Plug"],
 start: "a",
 nodes: {
  a: ["Does the motor/actuator make any sound or movement when the switch is pressed?", "b", "c"],
  b: ["Is it moving slowly, binding, or stopping partway?", "x1", "x2"],
  c: ["Is the 12 V present at the actuator connector when the switch is pressed (UP and DOWN)?", "x3", "d"],
  d: ["Is the actuator's fuse/breaker intact?", "x4", "x5"],
  x1: ["!", "Look for a binding / pinch point or a tight latch. Check the battery voltage under load and the lock position.", ""],
  x2: ["!", "Movement is OK. Check limit/lock operation and position; re-test the Arch Lock.", ""],
  x3: ["!", "Voltage reaches the actuator: replace the actuator / motor.", ""],
  x4: ["!", "Replace the fuse (same rating) after checking for a short.", ""],
  x5: ["!", "No voltage at the actuator: check the switch/relay and harness connectors. Escalate if good.", ""]
 }
},
{
 id: "steering", title: "Steering (mechanical / hydraulic / power assist)",
 keywords: "steering hydraulic mechanical rotary pin nut cylinder bleed power assist pump",
 sections: ["Mechanical Steering", "Hydraulic Steering", "Power Assist Pump"],
 start: "a",
 nodes: {
  a: ["Is it a mechanical steering system?", "b", "c"],
  b: ["Is the rotary pin / nut installed correctly (clockwise direction, cable extended)?", "x1", "x2"],
  c: ["Has the hydraulic system been bled with no air in the lines?", "d", "x3"],
  d: ["Is the cylinder orientation correct and the hoses routed without kinks?", "e", "x4"],
  e: ["Is a power assist pump fitted and is it running with 12 V on its connector?", "x5", "x6"],
  x1: ["!", "Steering is installed correctly. Check the cable for binding and the helm for smooth travel; escalate if it is still stiff.", ""],
  x2: ["!", "Correct the rotary pin / nut and cable extension per the work instruction, then re-test.", ""],
  x3: ["!", "Bleed the system and re-check for a firm, non-spongy feel and no leaks.", ""],
  x4: ["!", "Correct the cylinder orientation / re-route the hoses and harnesses.", ""],
  x5: ["!", "Pump has power: check the hydraulic line connections and fluid level.", ""],
  x6: ["!", "No power at the pump: check its fuse/relay, harness and ground.", ""]
 }
},
{
 id: "pressure", title: "Fuel tank will not hold test pressure",
 keywords: "fuel tank pressure test leak psi hold soapy water",
 sections: ["Tank Pressure / Documentation", "Fill - Vent Hose"],
 start: "a",
 nodes: {
  a: ["Was the test done with AIR or INERT GAS only, at 3 PSI minimum and not over 5 PSI (or the tank label pressure)?", "b", "x1"],
  b: ["Was the pressure source isolated, with no air added during the hold?", "c", "x2"],
  c: ["Is the fill hose clamped at the infill (after the canister) and the fuel line clamped at the rear end?", "d", "x3"],
  d: ["With the system pressurized, did soapy water on ALL connections, fittings and seams show bubbles, wetness or hissing?", "x4", "x5"],
  x1: ["!", "Set the pressure within 3-5 PSI (or the label pressure) and restart the hold timer. Never use fuel or flammable gas.", ""],
  x2: ["!", "Isolate the source, note the start pressure/time, and re-run the full hold time.", ""],
  x3: ["!", "Install / re-tighten the clamps (two clamps each end on the fill hose, 1/2 in. band minimum), then retest.", ""],
  x4: ["!", "Log the leak location in the Leak Log, repair it, then RETEST. Common spots: hose barbs, clamps not tight, test plug seal, tank fittings, seams.", "Leak at a tank seam/weld: do not repair; call a lead."],
  x5: ["!", "No leak found with soapy water: re-check the gauge, the test fittings and the test plug seal. Retest with the gauge/hoses changed. Escalate if it still drops.", ""]
 }
},
{
 id: "bonding", title: "Fill-neck bonding wire fails ohm check",
 keywords: "bonding ground ohm resistance fill neck",
 sections: ["Bonding - Ground Wire"],
 start: "a",
 nodes: {
  a: ["Is the bonding wire tight on the fill neck, clean and connected to the ground point?", "b", "x1"],
  b: ["Is the reading under 1 ohm (company rule; the CFR limit is under 100 ohm)?", "x2", "c"],
  c: ["Are the meter leads on bare metal with good contact (and is the meter zeroed)?", "x3", "x4"],
  x1: ["!", "Clean the contact surfaces, tighten the terminals, and re-measure.", ""],
  x2: ["!", "Bonding passes. Record the reading on the form.", ""],
  x3: ["!", "Contact is good but the reading is high: check the continuity of the wire, its lug crimp and the ground point; replace the wire if needed.", ""],
  x4: ["!", "Re-measure with leads on clean bare metal.", ""]
 }
}
];
