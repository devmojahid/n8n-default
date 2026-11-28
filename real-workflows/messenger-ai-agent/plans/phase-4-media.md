# Phase 4 — Media Understanding (implemented 2026-10-22)

**Goal:** photos, voice notes, stickers/likes, videos/files/links are understood (or honestly acknowledged) instead of "unsupported".

**Architecture:** `scripts/v2/media.mjs`. Media becomes customer text **before** the burst buffer (`22b` new `media` output → `M1 · Plan Media` → `M2` switch → photo: `M3` download → `M4` OpenAI Analyze Image → `M5`; voice: `M6` download → `M7` OpenAI Transcribe → `M8`; other: `M9`) → `66 · Prepare Messenger Buffer`. Lease, memory, matcher, AI and send paths are unchanged.

**Proven on the instance (throwaway probe, deleted):** OpenAI `audio/transcribe` returns `{text}` and transcribed generated Bangla speech to Bangla script; `image/analyze` with `inputType: base64` on a downloaded JPEG returns a Responses-API message list (`content[].type=output_text`).

**Rules:** only Facebook CDN hosts are downloaded (`fbcdn.net`, `fbsbx.com`, `facebook.com`, `messenger.com`); every download/AI failure produces a polite "please describe/type it" turn; customer reactions are ignored silently; opt-out/pause/spam checks run before media work; photo/sticker turns never get canned FAQ answers (voice transcripts may); Config `mediaUnderstandingOn` (default on) and `visionModel` (default `gpt-5.4-mini`).

**Tests:** `node scripts/v2/test-media.mjs` (34 checks).

**Unverified until live:** Messenger attachment URLs downloadable without auth (expected per Meta docs, falls back gracefully if not); voice note container format (mp4/aac expected; Whisper accepts mp4/m4a).
