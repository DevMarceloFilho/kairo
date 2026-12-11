---
name: filmcraft-cli-automation
description: "How to drive FilmCraft video editor from the CLI on the user's PC, and its limits (no whisper, token for bridge)"
metadata:
  node_type: memory
  type: reference
  originSessionId: a0be8ab1-c696-40b7-ac38-6147988e3926
  modified: 2026-12-02T19:13:09.367Z
---

FilmCraft 0.21 (ArtCraft) at `C:\Program Files\ArtCraft\FilmCraft\` has `filmcraft-cli.exe` (~740 commands, Premiere-like: timeline.place, effects.setParam w/ keyframes, graphics.newText/setCharStyle, lumetri, mixer, export).

- Headless: `--project p.fcproj --save run script.jsonl` works well; item/clip ids are dynamic, so build in stages and read ids from results.
- Live app: launch `filmcraft.exe --control PORT` with env `FILMCRAFT_CONTROL_TOKEN` (64 hex) set on both sides, then `--bridge 127.0.0.1:PORT`.
- This build has NO speech-to-text (transcript.generate fails in app and CLI). Use faster-whisper in Python instead (installed 2026-12-02; decode audio with ffmpeg to numpy, `av` package is incompatible).
- Export H.264 1080x1920 60fps renders ~7 fps (~9 min per minute of video) on this machine.

User machine: Xeon E5-2680 v2 (no AVX2) — ffmpeg's whisper filter crashes with "Illegal instruction". See [[user-machine-limits]].
