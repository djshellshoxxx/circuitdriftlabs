# Circuit Drift Labs

Circuit Drift Labs is a static GitHub Pages site for open-source audio tools, instruments, effects and browser utilities for producers and DJs, with selected experimental development wings.

Live site: https://djshellshoxxx.github.io/circuitdriftlabs/

## Browser tools

The homepage includes a persistent **Tools** dropdown and dedicated browser-tools section linking the current utility suite:

- TrackStats — local music-library analytics
- Transposition Calculator — key, pitch, BPM and sample calculations
- MIDItest — MIDI monitoring and controller diagnostics
- LoudnessBatch — batch loudness/reference analysis
- [WebMicrophone](https://djshellshoxxx.github.io/webmicrophone/) — microphone recording, parametric EQ, cleanup presets, live analysis and local audio rendering
- PartyPosterGen — fast rave, DJ and party-poster creation

A separate **Experiments** area links:

- Binaural Web Beats
- BabbleForge

## Complete audio project index

The homepage now includes a single project index linking every verified audio-related repository in the Circuit Drift Labs ecosystem, plus live GitHub Pages builds where they are known to exist.

Repositories currently indexed:

- trackstats
- TranspositionCalc
- Miditest
- loudnessbatch
- webmicrophone
- browsertonegen
- binauralwebeats
- babbleforge
- pluginchek
- websynth
- 3xoso
- visualsynth
- luthier
- shelloop
- snaircreator
- robodrummer
- ReverseVerb
- interfearance-vst
- reverseback
- groovescripting
- AUDIO-COMMAND-LINE-TOOLS
- SideForge
- GapFill
- PartyPosterGen

## Development wings

- [Crypto Libertarian](https://djshellshoxxx.github.io/circuitdriftlabs/development/crypto-libertarian/) — experimental privacy and civic software, featuring [QuietVote](https://github.com/djshellshoxxx/quietvote) and its [fictional-data concept demo](https://djshellshoxxx.github.io/quietvote/). QuietVote remains unaudited and is not ready for real votes.
- [PatchTrace showcase](https://djshellshoxxx.github.io/patchtrace/) · [source](https://github.com/djshellshoxxx/patchtrace) — a Windows desktop workspace for comparing Windows x64 binaries and investigating patches. The hosted page is a static product showcase, not a browser build.
- [ClassRupted](https://djshellshoxxx.github.io/CLASSifiedisRUPTed/) — local-first classifieds and cyclic barter development alpha. [Source repository](https://github.com/djshellshoxxx/CLASSifiedisRUPTed).

## Site design

The site uses a dark technical workbench aesthetic with a compact Circuit Drift Labs mark. The current mark uses dark blue, black and gray rather than the earlier orange/teal icon treatment, while the rest of the existing typography and site structure are preserved.

Everything is static: no package manager, framework, build step or account system is required.

## Preview locally

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`. To preview pages that use absolute `/circuitdriftlabs/` asset paths, serve the parent directory of a checkout named `circuitdriftlabs` and open `http://localhost:8000/circuitdriftlabs/`.

## Adding releases

Edit `products.js` to add published plugin/instrument releases. Browser utilities are maintained separately in the Tools section in `index.html` so they remain clearly distinguished from instruments/effects.

## Files

- `index.html` — page structure, browser-tools section, development-wing feature and shared navigation
- `styles.css` — original site layout/theme
- `tools.css` — tools dropdown and utility-card styling
- `site.js` — release cards plus accessible Tools dropdown behavior
- `products.js` — optional instrument/effect release cards
- `assets/*.svg` — original technical vector drawings and Circuit Drift Labs mark
- `development/crypto-libertarian/index.html` — experimental privacy/civic software development wing
- `docs/superpowers/specs/` — ecosystem design specifications
- `.nojekyll` — direct GitHub Pages serving

## Related repositories

- https://github.com/djshellshoxxx/trackstats
- https://github.com/djshellshoxxx/TranspositionCalc
- https://github.com/djshellshoxxx/Miditest
- https://github.com/djshellshoxxx/loudnessbatch
- https://github.com/djshellshoxxx/webmicrophone
- https://github.com/djshellshoxxx/PartyPosterGen

The project remains open-source-focused. Before commercial use of branding, perform the appropriate domain/trademark checks for the relevant markets.

## Site screenshots

These views were captured on the documentation branch dated 2026-10-28.

- [Home page](docs/screenshots/home.png)
- [Divisions](docs/screenshots/divisions.png)
- [Institute](docs/screenshots/institute.png)
