"""Optional measurement of version 55. Expects a sibling checkout named v55."""
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
if not (root.parent/'v55/dist/index.html').is_file():
    print('SKIP v55/dist/index.html missing')
    sys.exit(77)
harness=(root/'tests/hero54.py').read_text().split('    checks=[]')[0].replace("'dist/index.html'","'../v55/dist/index.html'").replace('life.v56.1','life.v55.1')
body=(root/'tests/ui56.py').read_text().split('browser(r"""')[1].split('    assert state()[\'war\']==initial')[0]
exec(harness.replace('out=release.parents[1]',"out=Path(__file__).resolve().parents[1]")+body.replace("shot(scene+", "shot('prior-'+scene+")+"""
    (Path(__file__).parent/'results56/base-ui.json').write_text(json.dumps(readings,ensure_ascii=False))
    assert not errors and not requests
    print('measured',len(readings))
""")
