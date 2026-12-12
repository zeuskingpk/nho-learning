import io
import json
from pathlib import Path
import tempfile
import unittest
import zipfile
from build_app_update import build

class PackagingTest(unittest.TestCase):
    def test_reproducible_code_only_package(self):
        with tempfile.TemporaryDirectory() as temp:
            root=Path(temp)
            (root/'app.js').write_bytes(b'console.log(1);\r\n')
            (root/'index.html').write_text('<html></html>')
            (root/'pdf.mjs').write_text('export const pdf=1;')
            (root/'pdf-LICENSE').write_text('License')
            for name in ['downloads/private.json','app-updates/old.zip','assets/widget/preview.png','.env','widget.html','assets/toeic-650/original.mp3','assets/toeic-650/original.pdf']:
                path=root/name;path.parent.mkdir(parents=True,exist_ok=True);path.write_text('excluded')
            (root/'assets/toeic-650/diagram.png').write_bytes(b'image')
            first=build(root)
            (root/'app.js').write_bytes(b'console.log(1);\n')
            self.assertEqual(first,build(root))
            data=(root/'app-updates'/f'{first["revision"]}.zip').read_bytes()
            with zipfile.ZipFile(io.BytesIO(data)) as z:
                self.assertEqual(set(z.namelist()),{'app.js','index.html','pdf.mjs','pdf-LICENSE','assets/toeic-650/diagram.png'})
            self.assertEqual(first['bytes'],len(data))
            (root/'app.js').write_text('console.log(2);')
            self.assertNotEqual(first['revision'],build(root)['revision'])

if __name__=='__main__':unittest.main()
