# CINEX PURE — official showcase
Static website for the Android-based evolution of CINEX OS. The current main page presents measured development milestones and clearly separates physical baselines, emulation, host tests and source-model results. The historical Aurora Edition site is under `legacy/`; its original asset remains intact.

Preview locally: `python3 -m http.server 8000` then open http://localhost:8000/. No framework, package install, network telemetry, firmware download or background request is required. Existing GitHub Pages hosting is retained. The hero uses the recovered actual ALLPHOENIX Aura GLSL geometry with the exact ALLPRISM palette replacement from the approved Android engineering record. Its WebGL port retains the 800×450 surface, 400 mesh columns, particles and color vectors. Browser presentation is not a device screenshot; fallback is a still computed from the same shader. The browser limits animation to 30 FPS, and sleeps when hidden/offscreen or reduced motion is active.

Reduced motion uses the system preference, and motion can also be paused from the header. Animations pause outside the viewport or when the tab is hidden. The Reactor presentation is explicitly illustrative, not live telemetry; transformation labels and cadence ranges are based on approved visual checkpoints.

No unsigned lab ROMs are available to download. See the engineering status and historical site for conditions and limitations.
