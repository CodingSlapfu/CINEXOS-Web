# Device media handoff

After physical qualification, use only new actual device captures explicitly approved by the designated media reviewer for public use. Keep raw recordings and review notes outside this repository. Review every frame, audio track, caption and file metadata before adding anything to Git. Exclude identifiers, personal content, chats, credentials, package lists, vulnerability findings, third-party game footage and music. Recapture with clean demo data when needed.

All images should be 16:9 WebP, 1920 × 1080, ideally below 350 KB each. Suggested captions follow. Match all alt text and captions to the approved frames.

| File in this folder | Content |
| --- | --- |
| cortex.webp | Cortex system map |
| nexus.webp | Local conversation with Cori, using a public demo prompt |
| weather.webp | Weather and compact monitor with location hidden |
| tour.webp | Clean opening frame from the approved video |
| tour.mp4 | 16:9 H.264, 1080p, native cadence, fast start, about 25–35 seconds |
| tour.vtt | English WebVTT cues for actions, speech and meaningful sounds |

Suggested sequence in real time

1. Show the full map, then open a processor node and compact monitor.
2. Launch a safe first-party app without exposing a list. Return to Cortex and show the forecast.
3. Type a neutral question in NEXUS. Show the genuine response and mute control. Use silence or approved device output only. Preserve response timing.

After public-use approval, add only these six files. In index.html remove the hidden attribute from section#media and add a link to #media from the Cortex chapter. Update the template captions, video label and alt text. Include a descriptive transcript for important visual detail. Run both checks in the project README, verify playback, keyboard controls, mobile layout, captions and poster on the served site, then request final media review before merge or deployment. Never use website QA images as device captures.
