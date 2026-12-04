# EONTRACE contributor instructions

Read README.md, CODING_STANDARD.md and docs/ARCHITECTURE.md before editing.

- Source of truth is src/, never manually patch generated HTML.
- Run npm run verify after changes. No npm dependencies are required for check/test/build.
- Keep the game offline-capable with no external runtime assets.
- Use seeded randomness for gameplay and preserve IDs, resource coordinates and saves.
- Materials and ecology modules must not depend on DOM, GPU, storage or the shared runtime.
- Route UI intent through gameplay commands. Failed recipes must not partially consume items.
- Update schema migrations and fixtures when persisted data changes.
- Keep both the native-module development entry and the self-contained release working.
- Add every source JS module exactly once to scripts/modules.json. The offline packer has a restricted syntax documented in CODING_STANDARD.md.
- Preserve winter resource limits; do not add respawn as an incidental visual change.
- Forest work: pineTree must consume exactly the 13 gameplay RNG steps the legacy worldgen used, and the trunk collider must keep the legacy radius formula; tests/trees.test.mjs pins both. Tree descriptors stay pure — no Math.random, Date.now, DOM, GPU or storage reads.
- This package ships as ONE html file. src/ was reconstructed by tools/tai_thao_v031.py from release/v0.3.1/EONTRACE_v0.3.1.html, and that file is the byte baseline: python3 tools/tai_thao_v031.py --verify must stay green. A deliberate visual change is a new version plus a new baseline capture, never a source edit tuned to fit a stale baseline.
- FILE_MANIFEST.json and SHA256SUMS.txt hash build output and qa artifacts: regenerate them with python3 tools/sinh_manifest.py games/v0.3.1 after the final build, then run npm run integrity.
- State test limitations accurately. Viewport emulation is not a physical-device test; software WebGL is not a hardware performance benchmark.
- Do not include secrets, player saves, node_modules or font files in a handoff.

App: 0.3.1. Save schema: 4 (unchanged since 0.3.0). Shared runtime is a documented prototype compromise, not an ECS.
