"""Offline release from the modular source. Python 3.9+, Node 20+."""
import re, subprocess, sys
from pathlib import Path
root = Path(__file__).resolve().parent

def build():
    final = '--web-final' in sys.argv
    if final:
        import hashlib, json
        subprocess.run([sys.executable,str(root/'tests/v93/gates.py')],cwd=root,check=True)
        expected = json.loads((root/'evidence/gates93.json').read_text())['sha']
    seen = set()

    def read(name):
        path = root / name
        if name in seen:
            raise ValueError(f'Duplicate module {name}')
        seen.add(name)
        if name.endswith('.js'):
            subprocess.run(['node','--check',str(path)],check=True)
        return path.read_text(encoding='utf8')

    def bundle(match):
        files = re.findall('src="([^"]+)"', match[0])
        js = '\n;\n'.join(read(name) for name in files)
        if len(files)>1:
            js += '\n'
        return '<script>'+js.replace('</script>', r'<\/script>')+'</script>'

    # Preserve the inline grouping of V0.6 for the historical harness.
    def compose():
        html = read('index.html')
        html = re.sub(r'<link rel="stylesheet" href="(css/base.css)">\n<link rel="stylesheet" href="css/hero.css">',lambda m:'<style>'+read(m[1])+read('css/hero.css')+'\n</style>',html)
        html = re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+read(m[1])+'</style>',html)
        html = re.sub(r'<script src="[^"]+"></script>(?:\n<script src="(?:js/hero|js/v7|data/v7|js/v8|data/v8|js/v9|data/v9|data/v92|js/v92|data/v93|js/v93)/[^"]+"></script>)*',bundle,html)
        if '<script src' in html or 'rel="stylesheet"' in html:
            raise ValueError('Unresolved dependency')
        return html
    html=compose()
    if final:
        if hashlib.sha256(html.encode()).hexdigest()!=expected:
            raise ValueError('Candidate source changed. Revalidate this build first.')
        # The only edition-specific content is the title label in the UI module.
        seen.clear()
        read_base = read
        def read(name):
            content = read_base(name)
            if name=='js/ui-manager.js':
                label='V0.9.3 · 천하통일'
                if content.count(label)!=1:raise ValueError('UI edition label missing or ambiguous')
                return content.replace(label,'V1.0 Web Final · 천하통일')
            return content
        html=compose()
        names=['SamgukjiSurvival-v1.0-WebFinal.html']
    else:
        names=['dist/index.html','SamgukjiSurvival-v0.9.3.html']
    for name in names:
        out = root / name
        out.parent.mkdir(exist_ok=True)
        out.write_bytes(html.encode())
        print(name,out.stat().st_size)

if __name__ == '__main__':
    try:
        build()
    except Exception as exc:
        sys.exit(f'Build failed: {exc}')
