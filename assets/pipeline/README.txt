Place source sprite sheets and expression assets here.
Recommended layout:
- raw/: original exports from artist tools
- processed/: trimmed and optimized frame sheets
- manifests/: frame timing and state mappings

Live2D packaging conventions for v1:
- assets/live2d/<character>/model3.json
- assets/live2d/<character>/textures/*.png
- assets/live2d/<character>/motions/*.motion3.json
- assets/live2d/<character>/expressions/*.exp3.json
- Keep model names stable to preserve motion/expression binding in renderer.
