#!/usr/bin/env python3
"""将拆分后的前端源码重新打包为单文件 dist/ny2027.html，方便离线分享。"""
import base64
import mimetypes
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'dist'
DIST.mkdir(exist_ok=True)

html = (ROOT / 'index.html').read_text(encoding='utf-8')

def to_data_uri(path: Path, mime: str) -> str:
    b64 = base64.b64encode(path.read_bytes()).decode('ascii')
    return f'data:{mime};base64,{b64}'

# 内联 CSS
html = re.sub(
    r'<link\s+rel="stylesheet"\s+href="(\./css/[^"]+)">',
    lambda m: f'<link rel="stylesheet" href="{to_data_uri(ROOT / m.group(1), "text/css")}">',
    html,
)

# 内联 JS
html = re.sub(
    r'<script\s+src="(\./(?:config\.js|js/[^"]+))"></script>',
    lambda m: f'<script src="{to_data_uri(ROOT / m.group(1), "text/javascript")}"></script>',
    html,
)

# 内联图片与音频
def inline_asset(m):
    attr, rel = m.group(1), m.group(2)
    p = ROOT / rel
    mime = mimetypes.guess_type(p.name)[0] or ('image/webp' if p.suffix == '.webp' else 'audio/mpeg')
    return f'{attr}{to_data_uri(p, mime)}"'

html = re.sub(r'((?:src|srcset)=")(\./assets/[^"]+)"', inline_asset, html)

out_file = DIST / 'ny2027.html'
out_file.write_text(html, encoding='utf-8')
print(f'Bundled -> {out_file} ({out_file.stat().st_size / 1024 / 1024:.2f} MB)')
