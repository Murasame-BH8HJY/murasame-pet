# Manual Test Matrix

## Windows
- Drag and drop pet near all screen edges and across monitors.
- Restart app; verify position persistence.
- Simulate network outage; verify graceful DeepSeek error bubble.
- Use invalid API key; verify status indicator and no crash.
- Validate Chinese IME composition in chat input (Pinyin typing should not submit mid-composition).
- Validate Japanese TTS playback and mute toggle behavior.

## macOS
- Verify transparent topmost window and click/drag behavior.
- Verify tray interactions and mute toggle.
- Validate DPI scaling on retina and external displays.
- Validate zh-CN/zh-TW switch updates UI input/output behavior.

## Linux
- Validate behavior on GNOME/KDE with compositing enabled.
- Confirm graceful fallback when click-through is not supported.
- Validate notification and autostart fallback messaging.
- Validate speech synthesis fallback path when no Japanese voice is available.

## Performance
- Idle for 10 minutes and track CPU/memory baseline.
- Trigger 30 chat requests with cooldown behavior and cancellation.
- Validate Live2D placeholder/fallback does not increase idle CPU usage significantly.
