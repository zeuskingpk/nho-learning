"""Build a reproducible, public-code-only update for the Android WebView."""
import hashlib
import io
import json
import pathlib
import sys
import zipfile

ALLOWED = {'.html', '.js', '.mjs', '.css', '.json', '.png', '.webp', '.jpg', '.jpeg', '.svg', '.ico', '.woff', '.woff2', '.ttf', '.mp3', '.wav', '.ogg', '.webmanifest', '.txt'}
TEXT = {'.html', '.js', '.mjs', '.css', '.json', '.svg', '.webmanifest', '.txt'}

def build(root):
    root = pathlib.Path(root)
    buffer = io.BytesIO()
    count = 0
    with zipfile.ZipFile(buffer, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path in sorted(root.rglob('*')):
            if not path.is_file():
                continue
            name = path.relative_to(root).as_posix()
            if name.startswith(('downloads/', 'app-updates/', 'assets/widget/')) or name in {'widget.html', 'app-update.json'}:
                continue
            if name.startswith('assets/toeic-650/') and path.suffix not in {'.jpg', '.png'}:
                continue
            if (path.suffix not in ALLOWED and not path.name.endswith('LICENSE')) or any(part.startswith('.') for part in path.relative_to(root).parts):
                continue
            if path.is_symlink():
                raise ValueError('Symlinks are not permitted')
            data = path.read_bytes()
            if path.suffix in TEXT or path.name.endswith('LICENSE'):
                data = data.replace(b'\r\n', b'\n')
            info = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(info, data)
            count += 1
    data = buffer.getvalue()
    revision = hashlib.sha256(data).hexdigest()
    target = root / 'app-updates'
    target.mkdir(exist_ok=True)
    (target / (revision + '.zip')).write_bytes(data)
    manifest = dict(schema=1, nativeApi=1, minVersionCode=6, revision=revision, sha256=revision, bytes=len(data), files=count)
    (root / 'app-update.json').write_text(json.dumps(manifest) + '\n', encoding='utf-8')
    return manifest

if __name__ == '__main__':
    print(json.dumps(build(sys.argv[1] if len(sys.argv) > 1 else 'dist')))
