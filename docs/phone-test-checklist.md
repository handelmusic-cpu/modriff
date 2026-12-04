# Phone test checklist

A running list of what only a phone can tell you. **It is a to-do list for the owner, not a gate.**
Sessions add one line per change and carry on; they never wait for a tick, and a box left empty
blocks nothing (shipping, the next change, the native cutover). The owner checks as they go, ticks
what is fine and says what is wrong; a session fixes that in the next batch.

How to use it
- **Session:** add one line under "Open" when a change has something only a phone shows (sound,
  timing, a thumb, leaving the app). `- [ ] 41. Title (version) — what to do → what you should see.`
  One line, two at most. No tables, no background paragraphs: the commit and the PR body carry those.
  Reuse the next free number.
- **Owner:** tick `[x]` when it is fine. Move ticked lines to "Done" whenever a session is tidying;
  nobody needs to.
- **Debugging a miss:** Settings > Look & feel > Copy diagnostics, paste it with the item number.

Phone: `git pull`, `npm run ios:device` (a Debug build; it also gives the Test as row in Settings >
Help & about). Settings > Help & about shows the version and `build <commit>`.

The full original text of every item below (tables, long steps, 4.9.x-era sections 1 to 11) is in
`docs/archive/phone-test-checklist-full.md`; `grep -n` it, never read it through.

## Open

Standing checks from the first device passes (sections 1 to 11 of the full list; skip any that have
been fine for a while):
- [ ] 1. Plugins are there — Settings > MIDI & keyboard lists inputs, Touch has a Haptics button,
  Import a chord sheet offers Files / Photos / Camera.
- [ ] 2. Haptics — taps tick under System; instruments tick per mode.
- [ ] 3. Chord-sheet pictures — photograph a chord sheet; the text it reads is usable.
- [ ] 4. MIDI (needs a controller) — notes, learn-by-tapping bindings, channels.
- [ ] 5. Native sound, the bounce and the clock — bounce a take; run `bounce-check.py` on it.
- [ ] 6. Packs and purchase — StoreKit test purchase, restore, Test as Free / Everything.
- [ ] 7. The older iPad — stress test only, not a target.
- [ ] 8. Key colours, the master EQ, iCloud — settings stick; iCloud sync across two devices (first build with the entitlement: confirm it signs, the switch turns on and a song arrives on the second device; then deploy the CloudKit schema to Production).
- [ ] 9. The rhythm and live-page batch — touch, layout and the clock on the Live page.
- [ ] 10. Native sound, all eight parts at once — clean status line, a recorded voice on the melody,
  a stem bounce, background. (The last step of the Web Audio removal is not waiting on this.)
- [ ] 11. Just notice — splash, first launch, permission prompts, anything slower than before.

Since 6.2:
- [ ] 12. Studio pages (6.2) — Drums, Arp and Chords pages each open and change the real control;
  the rhythm roll holds steps; Sampler Clear colours pads.
- [ ] 13. Dynamic Island light while bouncing (6.8; steps in `docs/dynamic-island.md`) — needs the
  widget extension added once in Xcode.
- [ ] 15. Engine restart and background test (6.9.4) — after a call, Siri, an alarm, headphones or
  Bluetooth in/out the engine restarts by itself; the background test is off unless turned on.
- [ ] 16. Closed Duo's right rail (6.9.5) — the rail is usable by thumb.
- [ ] 17. Open Duo, wide (6.9.6) — rail, top transport, Live beside a part.
- [ ] 18. Native scheduling slice 1 (6.9.7 to 6.9.9.9) — developer entry: engine clock and drums keep
  going with the page throttled; leaving the app mid-loop and returning stays on the beat.
- [ ] 19. Native bass line (6.9.9.7 and .8) — developer entry: staccato line, sampled bass voices,
  walking line, locks.
- [ ] 20. Drum hits start on the beat (6.9.9.9a).
- [ ] 21. Voice | Pattern widget and the tiered sound browser (6.9.9.9.1, .2) — try with a thumb.
- [ ] 22. Live: Voice | Pattern rows, no rolls by default (6.9.9.9.3) — thumb at 360 and 390 pt.
- [ ] 22b. Chord comp in the engine (6.9.9.9.4 to .6) — developer entry: gated hits, ratchets.
- [ ] 23. Engine tempo map (6.9.9.9.9.2) — developer entry: ritardando and ramps.
- [ ] 24. Engine steps the song (6.9.9.9.9.4) — developer entry.
- [ ] 25. Engine plays the song's chords (6.9.9.9.9.7) — developer entry.
- [ ] 26. Engine plays the song's comping (6.9.9.9.9.9) — developer entry.
- [ ] 27. Page writes the engine's bass lines (6.9.9.9.9.9.1) — developer entry.
- [ ] 28. Song screens follow the engine (6.9.9.9.9.9.4) — developer entry.
- [ ] 29. Practice trainer in the engine (6.9.9.9.9.9.6) — developer entry.
- [ ] 30. Endings in the engine (6.9.9.9.9.9.7) — developer entry.
- [ ] 31. More, the record ring, the Record widget, grouped styles (6.9.9.9.9.9.9) — look and tap.
- [ ] 32. Engine plays the arp (6.9.9.9.9.9.9.1) — developer entry.
- [ ] 33. Engine plays the melody generator (6.9.9.9.9.9.9.2) — developer entry.
- [ ] 34. Melody lines written ahead (6.9.9.9.9.9.9.3).
- [ ] 35. Navigation, selection feedback and saving (6.9.9.9.9.9.9.5a).
- [ ] 36. Melody key width and audio-session activation (6.9.9.9.9.9.9.6).
- [ ] 37. Pitch-specific native melody voices (6.9.9.9.9.9.9.7).
- [ ] 38. Factory recordings on native bass, arp and chords (6.9.9.9.9.9.9.7a) — gates release,
  sustain, ratchets; loading-then-retry; Pure tuning refuses with a reason.
- [ ] 39. Live chords for native followers (6.9.9.9.9.9.9.7b) — developer entry: pads, keyboard and
  chart taps move bass, melody and arp once each; leaving the app and returning keeps the chord.
- [ ] 40. Native sequencer patch voices (6.9.9.9.9.9.9.7c) — developer entry: bass, arp, melody
  patches; Stop releases; the free web page still uses its worklet.
- [ ] 41. Long bounce (6.9.9.9.9.9.9.7g) — bounce 15+ minutes with Stems and Native sound on: the app stays
  up after Stop, mix and stems hold the native parts and are the same length.
- [ ] 42. MIDI with every Bounce (6.9.9.9.9.9.9.7g) — the sheet's MIDI tile is a switch, lit by default; Bounce
  writes a `-live.mid` with a Pads track, and none when it is off (also Settings > Recording).
- [ ] 43. Panic reaches the engine (6.9.9.9.9.9.9.7g) — reload the page while a chord rings (or hold one with no
  finger on it): it fades out at start-up, or on Panic.
- [ ] 44. Resume keeps Song (6.9.9.9.9.9.9.7g) — Song on, leave, Resume: Song is lit and Play starts the chart.

- [ ] 45. Native patch chords/sub (6.9.9.9.9.9.9.7h) — compare patch trims, sub on/off, strums, short gates and Stop → every tone/sub sounds once, with no late or held note.
- [ ] 46. Native Pure/glide (6.9.9.9.9.9.9.7h) — compare synthesized/recorded voices, slash chords, held chords and zero/long glide → tuning and voice slides agree with the page.
- [ ] 47. Native MIDI/takes (6.9.9.9.9.9.9.7h) — Bounce all lanes through background/return, import MIDI, test external-only routing → notes/gates align, no local duplicate or stuck MIDI note.
- [ ] 48. Native chart edits (6.9.9.9.9.9.9.7h) — edit repeatedly around a bar with locks, Next/Prev, Hold and an ending → latest edit lands once, old generated replies never replace it.
- [ ] 49. Native transport owner (6.9.9.9.9.9.9.7h) — supported public Play/rapid Stop, lock/leave/return, interruptions/routes and fallback cases → one clock, no late notes; Copy diagnostics reports native/page ownership correctly.

- [ ] 50. Native sampler voices/patterns (6.9.9.9.9.9.9.7i) — compare trim/tune/loop edits, all instrument lanes, reversed/warped pads, gates/chokes, recording/hold erase and queued patterns through lock/return.
- [ ] 51. Native click/simple rhythm (6.9.9.9.9.9.9.7i) — compare accents and phase in simple/compound/odd meters; toggle while playing, lock/return and Stop.
- [ ] 52. Native standalone comp (6.9.9.9.9.9.9.7i) — use Vary/VoiceLead, slash chords, ratchets/gates and repeated taps; no flams or held old chord on a tap or Stop.
- [ ] 53. Native drum queue/chain (6.9.9.9.9.9.9.7i) — queue kits/templates/grooves/main/Aux patterns, unequal lengths and chains; hear each wrap once through lock/return, including cancellation.
- [ ] 54. Native practice/steering/voices (6.9.9.9.9.9.9.7i) — auto keys/tempo, repeated chart arrows/taps, hand BPM and live voice switches retain one clock; Stop restores the trainer's changes.
- [ ] 55. Rating card (6.9.9.9.9.9.9.9) — after a second clean bounce, close the share sheet and leave it alone for 20 s → the
  App Store rating card appears once, never while playing, recording or over a sheet (a Debug build always shows it).
- [ ] 55. Folds and order (6.9.9.9.9.9.9.7j) — Live mõdFX: shut caret hides the part chips, Mix and All-controls button; open, they sit under the pad. Studio Drums/Bass/Melody: Generate | Arrange | Play in, Kit | Aux and the pattern tools are over the grid. Song > Build: Line and section is one shut row under the timeline.
- [ ] 56. Text size and VoiceOver (6.9.9.9.9.9.9.9a) — set iOS Text Size to the largest and the smallest, reopen the app → text grows
  (to 1.15 at most) or shrinks, nothing clipped, pads and canvases still line up; VoiceOver reads Settings headers as buttons.
- [ ] 56. Sound > Voices pickers (6.9.9.9.9.9.9.7j) — each part is ‹ name ▾ ›: the name opens the sound browser, the carets step; a drum kit change waits for the next loop; the ◈ sampler badge still opens the sampler.
- [ ] 57. Ableton Link (6.9.9.9.9.9.9.9.1) — Settings > Ableton Link opens Ableton's pane; with it on and another Link app on the same Wi-Fi, the tempo is shared and Play lands on their bar line. **Needs Apple's multicast entitlement first (docs/link.md); without it an iPhone shows no peers.** The Mac app can be tried now.
- [ ] 58. Ableton Link by ear (6.9.9.9.9.9.9.9.1) — against another device the beats coincide through the speaker, wired headphones and Bluetooth; iOS asks for the local network once, with our text.
- [ ] 59. Background audio toggle (6.9.9.9.9.9.9.9.3) — Settings > Sound & response: ON keeps every part playing through lock/app switch; OFF pauses and resumes on return. Relaunch preserves either choice; check speaker and headphones.

- [ ] 60. Learn (6.9.9.9.9.9.9.9.4) — clean free install: Learn > Show me → hear the drums with no pack toast; play all four steps by thumb, keep both key rows readable, and close with Keep playing or ✕ → full Chords header.
- [ ] 61. Background audio, sampled chord voice (6.9.9.9.9.9.9.9.6) — right after launch set Chords to a sampled instrument, Song > Play, lock the phone → every part keeps playing. If it pauses, Copy diagnostics: `nativeTransport.last.why` now names the voice or pitch that was refused.
- [ ] 62. Background audio with Vary or a drop voicing (6.9.9.9.9.9.9.9.7) — piano chords, a song, Vary on, every part on, lock the phone → keeps playing. Copy diagnostics `nativeTransport.history` lists every refusal with its reason.
- [ ] 63. Background audio, held chords (6.9.9.9.9.9.9.9.8) — a song with sustained or gated chords, every part on, Play, lock the phone → keeps playing (this was the refusal in the 9.7 diagnostics: held-chord release read the real audio clock).
- [ ] 64. Chord quick card (1.9.9.1) — Song > Build, tap a chord in the timeline (and in Tiles) → a card opens beside it with Length, Rhythm, Type, Voicing; More shows Chord, Words, Bass, Plays, move, delete; any pick applies and shuts it; a tap elsewhere or the cross shuts it; no scrolling to the bottom needed.
- [ ] 65. Tuplet switches (2.4) — give kick and snare a 5:4 each, switch off opposite hits, play: five even hits shared between them;
  the narrow 7:4 switches are tappable, and a double tap opens the editor without pressing anything in it.
- [ ] 66. Guitar chord note names (2.4a) — Chord Forms on Guitar, then Uke, then the Song chart → every dot and open circle names its note and reads at arm's length.

## Done

- [x] 14. Leaving the app goes quiet (6.9.3) — heard on an iPhone 17 Pro Max, all pass.

### Audio output (6.9.9.9.9.9.9.9.2)

- [ ] iPhone/iPad: Settings > Sound & response > Audio output > Choose output;
  switch between device speaker, paired Bluetooth headphones and a wired/USB interface while
  the band plays. Sound resumes on the chosen route; Current output follows it. MIDI Bluetooth
  permission may remain denied while headphones play. Test returning from device settings too.
- [ ] Mac: choose each connected audio interface, then System default; music follows the choice
  without changing the Mac's default output. Restart audio and relaunch: the preference remains.
- [ ] Mac: unplug the selected interface while playing: sound resumes on the default; reconnect:
  the preferred interface returns. Change the Mac's default with System default selected.
- [ ] Switch during a sample recording and a bounce; playback recovers and the recording is usable.
- [ ] With tempo sync enabled, switch Mac outputs while playing: the session tempo and beat
  continue to follow; check alignment on Bluetooth and the wired interface by listening.
- [ ] Studio Bass, Melody, Drums: Generate | Arrange | Play in, the Generate and Clr row and Place | Edit sit at the top; the roll is under them, and the patch and pattern names under the roll.
- [ ] v6.9.9.9.9.9.9.9.9: Settings > About > Credits, the SoundFont entry now reads MIT with Frank Wen's notice; open it and check it scrolls and reads cleanly.
- [ ] v6.9.9.9.9.9.9.9.9a: Vibes, Nylon guitar, Tenor sax and Muted trumpet are now different (CC0) recordings and the Scratch pad is rebuilt from the new sax: play each over its whole range and the Scratch pad, and check the levels against the other voices and that no low note sounds strained.
- [ ] v6.9.9.9.9.9.9.9.9.4: Bass and Melody rolls with the phone on its side, in Fit and Large: all 16 steps are on screen at once, the roll runs edge to edge (no empty margin either side), and a 32-step roll still scrolls.
- [ ] v6.9.9.9.9.9.9.9.9.1: mõdFX Filter: Screamer, then Ladder, pad on Cutoff × Resonance. Push Resonance to the top: it should sing at the cutoff (Screamer harsher), not stay a gentle peak; sweep Cutoff with it up and listen for pops or a runaway level. Same on a synth voice (Sound menu > Edit sound > Filter) at 100% Resonance.
- [ ] v6.9.9.9.9.9.9.9.9.2: Live, mõdFX caret open: two Static knobs under X/Y (Delay time, Delay mix to start). Set both, then play the pad on Cutoff × Resonance: the delay stays while the pad moves. Quit and relaunch: the knobs are where you left them; Clear zeroes them. Try Cutoff and Resonance on the knobs with the pad on something else.
- [ ] v6.9.9.9.9.9.9.9.9.3: every step grid (Bass, Melody, Drums, Aux) has - 100% + in the Place | Edit row instead of Fit / Large / All, and pinches: on its side the drum grid fills the width with 16 steps too; zoom in to a few big cells, out to see every octave, pinch both ways, and check a tap after a pinch does not place a step.
- [ ] v6.9.9.9.9.9.9.9.9.5: the Real Analog 1 kit, Analog 1 pads, Sub Bass and Tape Stop are different (CC0) drums, and the Clay kit's darbuka lanes now play the Middle East files: play each lane of both kits, Sub Bass and Tape Stop, and check the levels against the other kits.
- [ ] v6.9.9.9.9.9.9.9.9.4: Studio > Drums: load Techno on the Digital 1 kit, then swap the kit through 909, Studio, Rock and Jazz: the kick, backbeat and time stay a kick, a backbeat and the hat or ride (no snare playing time); swap back and the pattern is exactly as it was.
- [ ] v6.9.9.9.9.9.9.9.9.4: Put Tabla (or Latin) on Drums and pick Teental or Son Clave: the percussion line plays on Drums; put a drum kit on Aux and pick 4/4 Rock: the beat plays there. Picking a pattern on either layer never changes its kit; Drums and Aux list the same patterns, by family.
- [ ] v6.9.9.9.9.9.9.9.9.6: Aux 12 against Drums 16: on Drums load 4/4 Basic, on Aux load Afro 6/8 (or Frame Drum 6/8): the bar becomes 48 steps and the two cycle against each other, three bars of the one to four of the other, both audible; load a 3/4 beat on Drums and the bar comes back to 12.
- [ ] v6.9.9.9.9.9.9.9.9.7: Macro Osc (iPhone and Mac only): on Melody and Bass open the patch list, the new Macro Osc category (12 patches), and play each over its whole range: none crackles, none is far louder or quieter than the patch you came from, Plucked String and Modal Bar ring when struck. In the synth editor's Mix & Sources the Macro Osc row picks a model and its Harmonics, Timbre, Morph knobs change the sound; Settings > About > Credits lists the code credit. The web page must not show the category or the row.
- [ ] v7.1: the World Loops set is gone from the Sampler Load sheet (its recordings were made on a Roland unit with no recorded redistribution terms): open Load and check only Samba Band and Samba Loops are listed, and that a song or pad saved earlier with a World Loops clip opens without an error.
- [ ] v7.1a: background audio with a recorded kit: pick Batá, Rock or any kit marked ◆, Play, lock the phone (also on Bluetooth) → every part keeps playing; Copy diagnostics `nativeTransport.state` reads `native`. The takes still alternate and a soft step still plays a softer recording.
- [ ] v7.2: on the phone, in Live scroll down the page: the tab row and the parts row fold away (Play, key and tempo stay) and a small pull tab shows; swipe up from the bottom centre (or tap the tab) and they return, with no Play press from the swipe. Tapping Studio, Song or Sound while already on it steps to that tab's next section.
- [ ] v7.2: switch Bass, Mel or Drums on over nothing: a starter line is written and the band starts at once; Studio > Chords reads pads, colour key, Chord voice (Sub switch with its ?, strum, glide), then the Rhythm builder; Studio > Drums has Kit | Aux above the grid.
- [ ] v7.3: delete and reinstall (no packs): the chords play on Piano, with no lock on Piano in the voice lists; Electric Piano, Organ, Pad and Vibes still preview twice and then open the Sounds Pack sheet.
- [ ] v1.9.9.9t: without the Studio Pack, bounce: it stops itself at 30 seconds, the .wav in Files > mõdRïff > Bounces is that 30 s plus the reverb tail with no fade, the toast names the Studio Pack and the 4-bar MIDI limit, and the Stems switch still opens the sheet. Then + Section, Keep (chords) and the song library's Add each stop at two sections with the same toast.
- [ ] v7.3: Settings > About > Packs > Store with Full Studio owned reads "Every pack listed is unlocked, and every update to them."; the Full Studio sheet lists "All seven packs, and every update to them".
- [ ] v7.4: with no packs, Studio > Bass: Arrange and Play in are dimmed with a lock and open the Studio Pack sheet; Generate works. Studio > Chords: Attack, Release, Reverb, Tone, Reso, Sweep, Width, Drift and every Filter (Off, Ladder, Screamer, Cutoff, Resonance) are dimmed and open the same sheet. With the Studio Pack all of it works.
- [ ] EQ filters: on the EQ card (Mix > Mixer, tap a channel name), switch a strip's and the master's high-pass and low-pass on and off over music, at 12 and 24 dB and at high resonance: no click or thump, and the resonance is a clean peak, not a whistle, on real speakers.
- [ ] v1.1: Settings > Look & feel > Colours > Monotone, in Dark and in Light, outdoors in daylight: the orange (what is sounding, armed, selected) and the grey/paper read at a glance, the labels and part switches are legible without their colours, and nothing is a hue except the orange; switch back to Colour and everything is as it was.
- [ ] v1.3: the tab that was Sound reads Mix. Mix > Voices on an iPhone SE or mini: every part's name is readable and tappable, and the Voice tone card (Tone, Reso, Sweep, Width, Drift) sits under the list; Chords, Melody and Arp each have a link row to it.
- [ ] v1.4: Mix > Mixer on an iPhone: nine rows, drag each fader with a thumb (the name at the left is its own button, the rest of the row is the fader); the Level / Pan / Rev / Dly / Drv / Mix switch changes what the faders control; tap a channel name for its strip (pan, four sends, EQ) and the master's (glue, room, bus, clip, EQ); mute and solo dim the row; the meters move. The Live page's Mixer widget still has the old strips.
- [ ] v1.5: each part page (Chords, Melody, Bass, Mel Seq, Arp) has a mõdSynth card under what you play: ‹ › step the patch, Random rolls one, the caret folds the card, Edit synth opens the editor over the page (patch card, all eight macros, Synth/Mod/FX) and Back returns to the same spot. Try it with a thumb on an iPhone SE, and with the part not on mõdSynth (the card offers to switch it).
- [ ] v1.6: the mõdSynth editor (Edit synth on a part page, or Mix > mõdSynth) has seven tabs: Osc (chips for Osc 1, 2, 3, Sources, Voice), FM, Filter, Env, LFO, Matrix, FX. Swipe the tab row on an iPhone SE to reach Matrix and FX; turn a few dials on each page; a part set on the greyed Attack/Release sliders lands on Env.
- [ ] v1.5a: Bounce responds near its padded edge on a narrow phone; Undo and chord-editor fold labels respond across their full height. With a keyboard attached, focus the tab bar: Left/Right/Home/End select tabs without changing the musical key.
- [ ] v1.8: the EQ card in each channel's strip and the master's (five bands, six on the master): drag the dots with a thumb on an iPhone SE, sweep the filters at 12 and 24 dB over music, Set EQ back to flat. On a free install the card is dimmed and a tap opens the Studio Pack sheet; an EQ saved earlier keeps sounding.
- [ ] v1.7: the wavetable view on each mõdSynth card and at the top of the editor's Osc page: the oscillator's frames stacked with the Shape setting in front; turn Shape, change Wave, tap the Osc 1/2/3 chips and watch it follow. It shows the saved setting only, it does not move with an LFO or the matrix.
- [ ] v1.9: Live on an iPhone: Chords have two rows of four positions (7th half above the triad on each playing pad); Touch Mod follows your finger up a Solo key; every widget has one three-dot button that opens its sheet (the rhythm bar, octave and Touch Mod, the sampler's rows, mõdFX's axes, then Arrange this widget); the Mixer widget is the Mix tab's rows. On a free install the Arrange rows are locked.
- [ ] v1.9.1: every Studio page on an iPhone SE: the pick row (voice and pattern) is the top of the Bass, Mel Seq, Melody-sequencer, Drums and Arp pages, as in the mock; every button, ? mark, slider row and the Sampler's and mõdFX's small buttons is at least 44 pt (try the Sampler's bank, pattern and chip rows and mõdFX's send chips with a thumb); the Filter and timing rows are cards.
- [ ] v1.9.2: the words: Find (type EQ, voice tone, mõdSynth, rearrange) lands on the right page; Settings > Tutorials > Levels, Chord rhythm, Sampler and Live & Studio read right and point at what is on screen; the Guide's Mixer, EQ, mõdSynth and Live widget paragraphs describe what you see.
- [ ] v1.9.3: a part switched to mõdSynth on Mix, then its Studio page opened: the mõdSynth card shows the wavetable at once (it was a black box until something else moved).
- [ ] v1.9.4: not heard on device — Song > Perform: altered chords and slash basses fit their tiles on a narrow phone; Chart puts a long song title below the heading without squeezing the controls.
- [ ] v1.9.4a: not heard on device — Studio: fold and reopen the section cards on every Studio page; switch pages and return; Find and tutorials reveal closed controls; Live pads, keys and widget sheets remain usable after Studio cards are closed.
- [ ] v1.9.4b: not heard on device — Mix has Mixer and Voices only; Edit synth and sound-picker/Find links open the full editor on the requested Studio part; an older saved Mix synth view returns to Mixer.
- [ ] v1.9.4c: not heard on device — Studio: two rows with larger labels and separate Drums/Aux entries; each opens its own drum layer with no Kit/Aux row. Scroll to tuck the selector away, restore it with Studio parts or a downward pull, and return to the top; the bottom part switches keep their on/off behavior.
- [ ] v1.9.4d: not heard on device — Tutorials > Aux drums opens the new Aux page, points at its kit picker, then shows Aux’s mute control in Mix.
- [ ] Launch previews: not heard on device — play the three layout-overhaul previews through the iPhone speaker and headphones; check clicks/crackle, readable grid/rolls and audio/visual timing. Upload the refreshed stills, eleven IAP shots and preview set in App Store Connect.

### Recorded instrument additions (1.9.5)

- On each pitched part, choose Grand, Upright, Old and Room under Samples >
  Keys. Play low and high notes and repeated chords; compare levels. Room
  must keep its previous sound when an older saved song is loaded.
- With each new piano, start a band and leave the app; check continuation,
  timing and return to the foreground. These changes are not heard on device.

- Choose Ukulele under Samples > Guitars on each pitched part. Check picked
  notes and strummed chords, then a band continuing in the background. Not
  heard on device.

- Choose FM EP and Digital EP in Samples > Keys on each pitched part. Compare
  their distinct tones and levels, soft/hard notes, strums and background
  band playback. Both are recorded FM patches. Not heard on device.

- Pick Garage in Recorded kits on Drums and Aux. Try a syncopated groove,
  all eight percussion pads, hat choking, and a kit swap while playing;
  check levels and background continuation. Not heard on device.

- [ ] v1.9.6: Studio > Chords — the rhythm row follows every chord row, including borrowed, secondary-dominant and My Chords pads.
- [ ] v1.9.6: Live > Melody and Chords > controls — tap the sound name, choose a patch, then close the sheet; the menu stays visible and responds to touch.

- [ ] v1.9.6a: Play Grand, Upright and Old on Chords and Melody with the synth Tone lowered, then reset it — the recorded piano stays clear; check deliberate Touch Mod, channel EQ and mõdFX still shape it. Not heard on device.

- [ ] v1.9.7: Live and Studio Solo keys are the same shorter height (128 pt); slide up a held key and release it to check Touch Mod and note release by ear.
- [ ] v1.9.7: Solo three-dot sheet: Width cycles AUTO / S / M / L / XL and survives relaunch; Glide, Mod and Slide Depth / Speed share one row, and every control responds.
- [ ] v1.9.7: rotate Live both landscape directions: instruments use the width between the safe areas, all eight chord pads stay in one row, and the notch and home indicator cover no playing targets.
- [ ] v1.9.9: with only chords playing (chord rhythm on, drums off), switch Melody on: it starts at once; switch Arp on: it sounds; Generate on Melody lands and plays within a bar or two.
- [ ] Studio strip (5 + 4): tap each of the nine pages on a phone; the solid, muted and on states read by eye.
- [ ] Mix > Voices: a long patch name wraps to two lines and every row's colour bar is the part's colour (not black).
- [ ] Studio > Bass and > Melody: the roll starts right under the header on SE, Pro and Pro Max; ··· opens timing, sound and saved patterns.
- [ ] v1.9.9.9.9: In Live, open More chords in portrait and both landscape directions. Pick Borrowed, Dominants, Mine and Off directly, check that the menu marks the current choice and closes on an outside tap, then relaunch to check the choice is saved. Listen for silence when opening and choosing and play a chord from a revealed shelf.
- [ ] v1.9.9.9.9a: Leave mõdRïff stopped in the iPhone app switcher without force-quitting. Play a YouTube video and swipe through Facebook Reels. Playback should stay audible and uninterrupted. Return to mõdRïff and play a pad. Repeat while the native transport is playing with Background audio on and off, and make a sampler microphone take after allowing the permission.
- [ ] Live: The Solo keys show a pastel bar on every root. The landscape prompt is a frosted pill at mid-right that fades by itself and lets taps through.
- [ ] Live bottom row: a long hold (about half a second) on Drums, Aux, Bass, Melody, Chords or Sampler opens that part's Studio page without switching the part; a quick tap still switches it.
- [ ] Vary picker (Settings > Chords & timing, and the Chords page): with Vary on, a Vary through row appears; untick some voicings and tap one chord repeatedly in Live (and play a song) and only the ticked ones come round; the last one cannot be unticked; the choice survives saving and reloading a setup.
- [ ] v1.9.9.4b: open Studio on Drums upright: the landscape pill shows once; tap Bass and it is gone at once; leave Studio and come back on Drums and it does not show again until the app is relaunched.
- [ ] v1.9.9.5: Live bottom row has Arp and the arp rate chip again; start Bass or Melody from its own Studio page Play, then switch Drums, Melody or Bass on (bottom row or Active/Mute) and each one joins on the next bar at once.
- [ ] v1.9.9.6: no Active/Mute button on any Studio page or on Live; the bottom row's keys still switch the parts.
- [ ] v1.9.9.7: Studio pages (Chords, Melody, Sampler, mõdFX, Drums, Bass, Melody seq) show the bottom part keys; scrolling down folds them with the Studio strip, scrolling to the top or the pull tab brings both back; Song, Mix and Settings still show no part keys.
- [ ] v1.9.9.8: Studio > Drums: Kit | Groove, then the step grid right under it, then one toolbar (Fill, Duplicate x2, Tuplets, Audition, CLR, Place | Edit, zoom) below the grid, as on Bass and Melody; the grid shows on the first screen.
- [ ] v1.9.9.9: play chords with Play running, then switch Bass, Melody or Arp on: it sounds at once and follows the chord you are holding (before, it ran unfollowed until your next tap, and a melody could stay silent).
- [ ] v1.9.9.9a/b: a fresh session opens with the 4/4 Basic drum pattern already on the Drums grid (Drums stays off until switched on); switch Drums on while chords play and the beat comes in; this holds even with Starter patterns off in Settings.
- [ ] v1.9.9.9c: Starter patterns was saved OFF on the phone, so Bass, Melody and Drums switched on over an empty part stayed silent; it is back ON once. Press Play, play chords, then switch Drums, Bass, Melody and Arp on one after another: each sounds within a bar.
- [ ] v1.9.9.9d: with Song on and playing, switch Melody and then Arp on: each starts at once and follows the song's chords (before, they only started if they were lit when the song began).
- [ ] v1.9.9.9e: archive with `MODRIFF_TESTERS=1 ios/archive-ios-store.sh`, upload that build to TestFlight: Settings > About > Packs shows the Test as row (Free, Everything, each pack) and it works; an App Store or plain-script build has no row.
- [ ] v1.9.9.9f: Solo's Width control is a bordered 44 pt button now (it read as a heading); tap it in Studio and it steps Auto, S, M, L, XL and the keys resize.
- [ ] v1.9.9.9g: TestFlight tester build: Settings > About > Packs > Test as now has a Purchases button (the real store answer). Tap it, buy a pack with the sandbox account: it unlocks (before, a saved Free or pack choice masked real purchases). A pack toggled on in Test as shows Owned and cannot be bought until Purchases is tapped.
- [ ] v1.9.9.9h: Song and Mix draw the bottom part row (Drums, Bass, Melody, Arp, Chords) whether you came from Live or from Studio; it used to vanish on the way from Studio.
- [ ] v1.9.9.9i: Studio parts strip is the first thing in the Studio page, not pinned: scroll down and it goes with the page, leaving no empty bar; the bottom part row stays. Check on a phone, in landscape and on iPad.
- [ ] v1.9.9.9j: Studio > Bass and Melody: the Generate / Clear row sits above the Generate | Arrange | Play in switch (they were the other way round).
- [ ] v1.9.9.9k: on the phone, with Kit and Aux both playing, open Studio > Aux, pick a different Aux kit from the chooser: only Aux changes sound (before, the Kit changed); then tap Drums at once while it says Next loop: Aux still gets it. On Live with the Drum grid and Aux grid widgets, pick an Aux kit in Styles: the Drum grid still shows and edits the Kit.
- [ ] v1.9.9.9l: on Live, Chords, Solo, Sampler and mõdFX each have a caret beside the ··· that opens a short panel of that widget's most used controls right under it (keys and pads stay on screen); it ends in an Open … in Studio button, and stays open when you leave and come back. The ··· is now a half-screen sheet (the page above still shows) instead of covering Live.
- [ ] v1.9.9.9m: Dark is a deep navy (not near-black) and Light is a lavender-grey page with lighter cards (not white): look at Live, Studio, Mix and Song in Colour and Monotone, Dark and Light; panels should stand off the page and no text should wash out.
- [ ] v1.9.9.9n: the pack store is redesigned: Settings > About > Packs & purchases shows the state, a seven-cell meter and Store / Restore Purchases buttons; Store opens a bottom sheet (a centred dialog in landscape, on iPad and on Mac) with the Full Studio (or Complete Your Studio) offer on top, the seven packs as rows (tap a name for what is inside, the price button buys), Owned ticks, and Restore Purchases always visible; try Colour and Monotone, Dark and Light, and rotate the phone.
- [ ] v1.9.9.9o: Studio > Chords and Solo open with the same Voice card as Arp, Bass and Melody (name, where it lives, caret); tap it, pick a voice, and Mix > Voices and the Live row show the same one. The small voice picker lower on those two pages is gone.
- [ ] v1.9.9.9p: Mac window only: the nine Studio parts are one row, and Bass, Melody, Arp and Chords sit in a centred column (Chords' reference is under its grid, not beside it). The phone layouts are unchanged.
- [ ] v1.9.9.9q: Mac app only: every screen is 15% larger (the web view's page zoom, like Cmd-+), and the window cannot be shrunk below 884 x 690 pt. Check Live, Studio, Mix, Song and the More sheet at that size, and that lists opened from a button (Voice, Arp pattern, Key) sit under their button. If it is too much or too little, change macPageZoom in ModRiffViewController.swift.
- [ ] v1.9.9.9r: not heard on device — Studio on an iPhone: the two rows of part chips are gone; the module name at the top ("Bass ▾") opens a picker with all nine in three groups, and a pick opens that editor. Bass and Melody have Pattern / Sound / Timing under the name, Solo has Keys / Sound / Touch, and each opens on its roll or keys. With a groove playing: Bass > Sound, change the voice, tap Pattern: the roll is back and the groove never stopped. The bottom part switches only turn parts on and off: toggling Drums or Arp leaves the open editor and its tab alone. The Mac app keeps its single row of nine.
- [ ] v1.9.9.9u: free tempo is six stops (70, 88, 100, 110, 128, 150): drag the readout and the slider detents between them, + and - step stop to stop, four taps say tap tempo is the Groove Pack's; with Ableton Link on, any tempo works.
- [ ] v1.9.9.9v: without the mõdSynth Engine, open a drum's Shape sheet (tap the lane name): the note is at the top, every slider is heard, and closing it puts the kit's drum back; a song saved with a shaped drum still plays it.
- [ ] v1.9.9.9w: without the mõdSynth Engine, tap a locked mõdFX patch with the band playing: it is on the pad for 20 seconds with the toast, then the pad goes back to the patch it was on; the third tap on the same patch opens the sheet.
- [ ] v1.9.9.9s: not heard on device — Spread voicing no longer climbs: chords on Vibes (and any voice) top out near G5 instead of reaching D#6; play a I-vi-IV-V on Spread and check the top of the chord sits like Close and Drop 2, and that clipping is gone or say which part and setting still clips.
- [ ] v1.9.9.9t: not heard on device — Song > Build on an iPhone: the Length row (½ · 1 beat · 2 beats · 1 bar · 2 bars · 4 bars) and the −⅛ / +⅛ nudge are easy to hit with a thumb and every label fits; Words, Rhythm, Voicing, Bass and Plays start shut (one line each) and open on a tap and stay open; Add a chord sits under the timeline
- [ ] v1.9.9.9t: not heard on device — Song > Build, Timeline view: a finger can drag the join between two chords onto an eighth, the readout says "beat 3 and a half", and a drag that is too small changes nothing
- [ ] v1.9.9.9u: Mac app (and any mouse or trackpad): scrolling Settings, Studio or the mixer with the pointer over a knob or slider now scrolls the page and changes nothing; hold Option while scrolling to turn the control. Dragging is unchanged. Check Settings > Sounds > Sound & response: scroll past Tone, Reso, Sweep, Drive, Width and Drift and confirm none move.
- [ ] v1.9.9.9v: Mac app: the 15% page zoom (v1.9.9.9q) is off again, so Studio, Live, Song and Mix fill the window, centred, with the top strip and the bottom bar and nav in view. It cut the right and bottom off on macOS 27. Open Studio > Chords and scroll to the bottom, then resize the window.
- [ ] v1.9.9.9w: not heard on device — Song on an iPhone: the page's name at the top ("Perform ▾") opens Build / Perform / Library and every choice is easy to hit; Perform opens on the song, the Tiles / Chart / Timeline tabs with Stage, then Prev, Play song, Next and Save in one row, and the chart is one tap from the top; the nudge buttons under Length on Build are easy to hit
- [ ] v1.9.9.9w: not heard on device — Perform’s widgets (Endings, Practice, key and settings, Setlist) sit under the chart; "Show or hide widgets" hides and brings them back and the choice stays after closing the app; an armed ending stays armed while its widget is hidden
- [ ] v1.9.9.9x: Mac app: every page is zoomed up to 30% (the iPad's browser zoom, capped where the page would drop under 1100 px) and fits the window with its top strip and bottom bar in view. Check Studio, Live, Song and Mix, then drag the window narrower: the zoom eases down, and under about 1170 pt wide it is 100%.
- [ ] v1.9.9.9y: Mac app: the Bass and Melody rolls fill 90% of the page (16 wide steps, taller rows) with a strip of page each side; scroll over the strip, or past the roll, to move the page. Try both rolls, placing and dragging notes, and a narrower window.
- [ ] v1.9.9.9z: web page (modriff.com/play) on a desktop browser 1000+ px wide: the Bass and Melody rolls fill 90% of the page like the Mac app (wide steps, taller rows, a strip of page each side). Phones and touch tablets unchanged.
- [ ] v1.9.9.9z: not heard on device — Song > Perform: the arrows above the tabs say "song" and the arrows beside Play say "section" in small type, and both pairs are easy to tell apart and to hit
- [ ] v1.9.9.9.1: Mac app and the web page (1000+ px wide): Studio without scrolling. Bass and Melody: roll on top, Sound left and Timing right, no tabs. Drums and Aux: grid on top, Timing and Patterns in two columns. Arp, Sampler and mõdFX: cards in two columns. The web page also gets the Mac's row of nine module chips. Narrow the window under 1000 px: the tabs and single column come back. Not captured in the real Mac window (the screen was locked): look at every page there.
- [ ] v1.9.9.9.3: Song on a desktop browser (and modriff.com/play at 1000 px and wider): the page name at the top ("Perform ▾") is drawn and opens Build / Perform / Library; before this it was hidden there and so was the old switch
- [ ] v1.9.9.9.4: open iPhone Duo (Studio tab, 951 x 669): Arp, Sampler, mõdFX, Drums and Aux flow in two columns; the Sampler pattern row (1 to 8) fits its column; Bass and Melody keep their Pattern / Sound / Timing tabs. Closed Duo and phones unchanged.
- [ ] v1.9.9.9.5: on the phone, chord shapes (Play tab chord forms, Song > Perform > Chart) read right: guitar/uke dots are plain with one number at the left of the lowest fret, piano keys name their notes (no R or B), and a minor chord's quality under each Play pad is a lowercase m, never M.
- [ ] v1.9.9.9.5: iPhone app: Song > Perform > Chart > Print / Save PDF (and Song > Build > File > Print / Save PDF) opens the share sheet with a PDF of the chart; check Print and Save to Files are on it, the pages read right, and the guitar/uke/piano choice is what prints. It used to open a pop-up the app blocks.
- [ ] v1.9.9.9.6: a plain build (Release from Xcode, or the App Store archive) has no Test as row in Settings > About > Packs; the tester archive (`MODRIFF_TESTERS=1`) and a Debug build still do. Before, every iPhone build showed it, and in a plain one it did nothing.
- [ ] v1.9.9.9.7: transport key box on the phone: the scale name (Major, Mixolydian, Maj Pent on two lines) is over half the box and shown whole, not folded to "Maj"; the ‹ › steppers are still easy to hit, and tapping the key letter steps down on its left half, up on its right.
- [ ] v1.9.9.9.8: iPhone (an App Store or TestFlight build, not a Debug run): Settings > Ableton Link on, with the Mac app or another Link app on the same Wi-Fi → iOS asks for the local network once, the tempo is shared and Play lands on their bar line.
- [ ] v2.0b: iPhone app: a Bounce ends about when the sound dies away (a reverb tail, not a fixed 8 s): stop a take on a held chord with reverb up, then with drums only; the file ends cleanly, nothing cut off early. (Headless Chrome measured 2.2 s on drums; the host-engine meter path is only on the phone.)
- [ ] v2.0c: iPhone app: the arp rate chip beside Play/Record shows only while Arp is on; switching Arp on and off does not move anything else in the bar. (Measured in headless Chrome at 390 wide.)
- [ ] v2.0d: Settings > About: each artist link (Spotify, Apple Music, YouTube, Dut Dut Records) opens that artist's own page, not a search. (Checked in headless Chrome.)
- [ ] v2.0e: iPhone app: hold a mõdFX pad (or mute a part): the FX / MUTE chip hangs off the top edge of the tempo and does not sit on Play; Play does not move when it appears; tapping the chip still releases the pad / clears the mute. (Measured in headless Chrome at 360, 375, 390, 402 and 430 wide.)
- [ ] v2.0f: Settings > About: the mõdScore and Music Playground links open modriff.com/score/ and /playground/ in the browser. (Checked in headless Chrome.)
- [ ] v2.0g: iPhone app: Song > File > Open in mõdScore opens Safari on modriff.com/score/ with the chart's chords as a new song, in the song's key. (Measured in headless Chrome: tests/suite/handoff.test.js.)
- [ ] v2.0h: iPhone app: after a Bounce with MIDI on, the toast's Open in mõdScore opens Safari with the take as sheet music (one staff a part, drums left out, in the song's key). (Measured in headless Chrome: tests/suite/handoff.test.js.)
- [ ] v2.0h: a song link (#prog=) opens at the tempo it was sent with; it opened at 130 before. (Measured in headless Chrome.)
- [ ] v2.1: iPhone app: Song > Share a link opens the iPhone share sheet; send it to yourself in Messages and tap it: Safari opens modriff.com/play and the splash offers to open the song. (Link and share-sheet logic measured in headless Chrome: tests/share/link.test.cjs; the sheet itself is not.)
- [ ] v2.1a: iPhone app, first launch (fresh install): the splash shows one big green Learn button with Start and Random as quiet words under it; Learn opens the walkthrough, Start opens a blank page. (Measured in headless Chrome at four sizes: tests/learn/splash.test.cjs.)
- [ ] v2.1b: iPhone app: finish the first-install walkthrough, then try each ending: Record it starts a take (red button stops it, then the share sheet); Send it to a friend opens the share sheet with a modriff.com/play link; Save this setup adds a setup. (Logic measured in headless Chrome: tests/learn/ending.test.cjs; the sheets and a real take on the phone are not.)
- [ ] v2.1c: iPhone app, nothing bought yet: tap a locked control (a drum kit): the sheet leads with Full Studio and its price, then "Or just this pack" with the list; the single pack is still the button at the bottom. After buying one pack, the pack comes first again with Complete Your Studio under it. The v2.4 review screenshots show the current sheets. (Order and both buy buttons measured in headless Chrome: tests/tier/lead.test.cjs.)
- [ ] v2.2: iPhone app: Library > Chord charts: paste the address of a forum thread page (any page with chart links) and tap Import: "Reading the page…", then a list of the charts on it. Free picks one; with the Practice Pack tick several or Select all; Next page adds the following page. The page is read through the native HTTP plugin, which headless Chrome cannot exercise: if it says "Could not read that page", tell me which site. (List, filter, dedupe and import measured in headless Chrome: tests/import/page.test.cjs.)
- [ ] v2.3: iPhone app: a Bounce with drums, then Open in mõdScore: the drums arrive as a Drum Set staff (kick, snare, toms in place, hats and cymbals as x), starting on a bar line even if Record was pressed mid-bar. (Measured in headless Chrome: tests/suite/handoff.test.js.)
- [ ] v2.5: iPhone app, playing: press ✦ Generate on Melody, then on Bass: the new line is heard and shown from the next time the loop comes round (it waited for Stop before). (Measured with a fake engine in headless Chrome: tests/gen/handoff.test.js.)
- [ ] v2.5: Generate a few times per style, with and without a drum beat and at a slow and a fast tempo: every press is a new idea, bass sits on the kick, Arrange gives one hook through the chart. Tell me any style that sounds wrong. (Measured: tests/gen/phrasegen.test.js, tests/gen/page.test.js.)
- [ ] v2.6: iPhone app, Live: Chord Forms sits under Chords. Tap pads: the held chord lights and its neighbours stay on screen; turn on Piano or Uke beside Guitar and each card stacks both; with Song on and playing, Now / Next / Then move with the song. Tell me if the shapes are too small to read at arm's length. (Measured in headless Chrome: tests/forms/probe.js.)
- [ ] v2.7: Mac app and modriff.com/play in a Mac browser, window 1000+ wide: Play and the key are across the top, the tabs and the five part switches down the left, no strip at the bottom; resize narrower than 1000 and it goes back to the bottom bar. (Measured in Chrome at 1470x800, 1000x640, 900x800, 1000x520.)
- [ ] v2.8: Mac app / Mac browser, window 1000+ wide and 640+ tall: no bar across the top; Play, Record + tempo and a key caret (C Maj ▾) sit in the left rail under the tabs; the caret opens the key box beside it (‹ ›, scale list) and closes on a second click, Escape or a click outside; with a song loaded ‹ Song › sits under the caret. (Measured in Chrome at 1470x800, 1300x640 worst case, 1200x660; Duo and iPad unchanged.)
- [ ] v2.8.1: iPhone on its side: tabs, Play and Record down the left; key caret, tempo and part switches (two columns) down the right; the page between them full height. Rails clear the notch / Dynamic Island on both rotations; caret opens the key box left of the right rail; tempo popover opens beside it. (Measured in headless Chrome with safe-area insets at 667x375, 844x390, 852x393, 932x430.)
- [ ] v2.8.2: iPhone on its side: a PARTS handle sits between the tabs and Play, its bars lit for parts that play; tap it and the part switches slide out beside Play over the page's edge; switch a few, then tap PARTS or swipe left to tuck them away; it remembers open or shut. (Measured in headless Chrome at 667x375, 844x390, 852x393, 932x430, both rotations, seven parts, open and shut.)
- [ ] v2.8.3: iPhone on its side: no right rail; the page runs to the right edge. Turn the phone both ways: the side away from the Dynamic Island has almost no margin, the island's side keeps clear of it (if content or the rail sits under the island, the rotation sides are swapped). The handle shows the key; open it and key, tempo and ‹ Song › sit beside the part switches; the key box and tempo pop out to the right of the drawer.
- [ ] v2.8.4: iPhone on its side: the parts are tiles in the rail (Dr, Bs, Me…; dot filled = playing), the tabs and ‹ Song › are a drawer the page button at the top opens. Tap a tab: you go there and it shuts; tap the page or swipe left: it shuts. Tiles easy to hit and read mid-song?
- [ ] v2.8.5: Drums at 16 steps with Aux at 12: all 16 drum steps play every bar. On Live, Chord Forms' three switches and the chord editor's folded rows are easy to tap one at a time. (Measured: tests/drums/roles.test.js; touch sizes in headless Chrome.)
- [ ] v2.8.5b: More › Help › tutorials, phone upright and on its side: each step lights its control (on its side the tab steps open the drawer, and it shuts when the tour ends); Live's tabs stay put while a tour scrolls. (Measured in headless Chrome at 430x932, 932x430, 1280x800.)
- [ ] v2.8.6: Solo keys: slide sideways across keys without lifting, the note carries on into each key; Glide starts off; Live's solo caret has Keys | Strip beside the octave; the range bar above the keys scrolls them.
- [ ] v2.8.7: Touch Mod on Morph: hold a note and slide up, the filter climbs the note's harmonics (sounds the same on every key, chords too), and in the warm band at the top of the key it pops into drive; the band lights under your finger. Try the default patch and Sine. (Measured offline: tests/mel/touch-tuned.test.js, tests/mel/slide-touch.test.js.)
- [ ] v2.8.8: without the Studio Pack, Studio > Chords' Glide shows the lock and a tap names the pack; a song saved with chord Glide on plays without the slide; with the pack (Settings > Packs, or the test switch) it slides again with nothing touched. The solo's Glide is free.
- [ ] v2.8.8a: Mac app and iPhone, first start after an install or an update: the app opens and is still up after 30 s, no restart. (Measured: two Mac crash reports of 28 Nov, two threads inside ModBilling.loadProducts; reproduced as a Dictionary race, SIGSEGV unlocked and clean locked; the crash itself is not reproducible in the simulator.)
- [ ] v2.8.8b: iPhone and Mac, first start after an install or update: sound comes up with no "Restart audio" and no tap beyond Start. If it is ever silent, it should mend itself within about 5 s (Settings shows "mended 1×" under the audio state); and if the page had to rebuild, it returns to your session on its own. Lock the phone and unlock it, take a call or open Control Center mid-play: audio returns, the app does not reload. (Measured: the native watchdog restarts a silently stopped engine in about 1 s and a frozen render in 3 s in the simulator; the page ladder against a frozen fake clock, tests/audio/self-heal.test.cjs. Not measured: a real deaf context on a phone.)
- [ ] v2.8.8c: Mac app, Sampler › record from the microphone: macOS asks for the microphone the first time (Allow), then the take records with a moving level meter. Before this it said "this device will not open a microphone" even with the permission on, because the Mac had no working input; a refusal now names its reason in the toast. (Measured on this Mac with a debug hook: opens at 48 kHz, 100,352 frames in 2 s, peak above zero. Not tried through the page, and the iPhone path is unchanged.)
- [ ] v2.8.9: Mac app, window not full screen (drag it to about 1000 x 700, then 800 x 600): Live's three columns stay readable (no overlapping Save/Open, no squeezed Voice/Pattern) and nothing drops out; Studio keeps its rail at 1000 wide and 640 tall or more, the bottom bar below that. (Measured in headless Chrome at 1000x700, 1100x600, 900x640, 800x600; tests/mac-layout/live.cjs.)
- [ ] v2.8.9.1: Mac app: hold ⌘ and press 1–8 to hear the Borrowed & Modal chords, ⌘⌥ and 1–5 for the Secondary Dominants (Shift for 7ths); the chord stops when you let go of the number or ⌘. Not heard on device: whether Catalyst delivers ⌘+number to the page.
- [ ] v2.8.9.2: Mac app in a window (not full screen): the Studio part chips and Live's columns start below the title bar, and in the left rail Play sits under MORE with nothing overlapping. (Measured: the real app's rail rows with the inset, headless Chrome with --sat=41px; tests/mac-layout/live.cjs.)
- [ ] v2.8.9.3: Mac app, melody on a mõdSynth patch, Mode Auto, Glide on (try 300 ms): played legato on the computer keyboard or a MIDI keyboard (next key down before the last comes up), each note slides into the next; two keys struck together still play as a chord. (Measured: tests/mel/mono.test.js, 200 ms overlap is legato, 40 ms a chord.)
- [ ] v2.8.9.3: Mac app and iPhone, a dense song on mõdSynth patches: the mõdSynth panel's "Synth load" line reads the engine's own load (low, a few %), and "up to 6 notes per part" no longer appears unless the engine really is busy. (Measured: hosttest, six notes on one part 0.7% of real time on this Mac; tests/modsynth/governor-native.test.js.)
