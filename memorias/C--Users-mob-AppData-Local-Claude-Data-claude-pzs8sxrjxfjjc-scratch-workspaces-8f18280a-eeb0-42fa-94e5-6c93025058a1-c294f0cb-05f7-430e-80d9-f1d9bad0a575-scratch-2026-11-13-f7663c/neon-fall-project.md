---
name: neon-fall-project
description: "User's original Godot battle royale \"Neon Fall\" (inspired by Reborn Hunter mechanics), its scope rules and where Godot is installed"
metadata:
  node_type: memory
  type: project
  originSessionId: 1aa337a8-7109-4934-9411-b17827378ccc
  modified: 2026-11-13T18:59:48.207Z
---

On 2026-11-13 the user asked to "clone" Reborn Hunter (a NetEase shooter they have installed at C:\RebornHunter, launcher state in %LOCALAPPDATA%\RebornHunter) using the REA reverse-engineering tool. Agreed scope: an **original** game in their own style that replicates the *mechanics*, never the code, assets, names or encrypted .npk content.

Built "Neon Fall" v0.1 in Godot 4.7.2 (GDScript, everything generated in code): neon low-poly, solo vs 19 bots, carrier drop + freefall + glider, wall climbing, 5 weapons with levels 1–3 via Flux, scopes up to 8x, 6-phase zone, airdrops, 3 roles (Q ability), Prism core (cover cube / rock disguise). Spec in docs/SPEC.md; tests via tests/run_tests.gd; `-- --autotest` runs a headless bots-only match; `-- --shots=<dir>` saves screenshots.

v0.2 (same day) added CC0 assets, credited in CREDITS.md: Quaternius UAL mannequin + 46 anims (got via Godot Asset Store direct link), Kenney Blaster/Space Station kits (OpenGameArt mirrors), ambientCG 1K PBR textures, Poly Haven HDRI. itch.io downloads fail from scripts ("invalid key"); Universal Base Characters is itch-only, so the user must download it manually if wanted.

v0.3 (same day): renamed **Heptalon**; "clean retro-future / solar-brutalist" daylight art (no neon); 7 procedural islands in rotation (scripts/core/island_defs.gd, scripts/world/terrain.gd + builder.gd, world_gen.gd layouts); custom two-bone arm IK (scripts/game/arm_ik.gd) for two-handed guns, glider and climbing; slide and swim. Project moved to C:\Users\mob\Saved Games\Heptalon\neon-fall with a Desktop shortcut "Heptalon.lnk" — the user wants to launch it themselves.

Godot 4.7.2 lives at %LOCALAPPDATA%\Programs\Godot (console exe for headless runs). Bash sandbox writes outside the workspace are virtual — installs there need the sandbox disabled.

**Why:** user wants their own game in this genre; REA's disclaimer and copyright limits rule out copying the original.
**How to apply:** keep features original (names, art, numbers); next phases the user may ask for are vehicles, multiplayer, shop/skins, season pass, audio, animations. Project started in a session scratch folder — confirm its permanent location before resuming. Related: [[user-prefers-portuguese-jarvis]].
