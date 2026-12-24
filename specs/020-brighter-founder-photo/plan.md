# Implementation Plan: Brighter founder photo

**Branch**: `020-brighter-founder-photo` | **Spec**: [spec.md](./spec.md)

- Run `npm run photo:founder -- "$HOME/Downloads/Foto de perfil - LinkedIn - luz corrigida.jpg"` (centre crop to 380:440, height capped at 880 → 760×880, WebP q80, metadata stripped, size check before writing).
- Check the result visually (face fully inside the frame) and with the unit tests.
- Decision 050 in `docs/decisions.md` (same script as 032/044, source with corrected light).
- No code, copy or constitution change.

## Constitution Check

No principle affected: same asset pipeline (decision 032), no new colours, copy or code.
