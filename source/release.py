"""Make portable offline release archives from this directory, using only Python and Node."""
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
import subprocess, sys
ROOT=Path(__file__).resolve().parent
VERSION='SamgukjiSurvival-v0.9.3'
FINAL='SamgukjiSurvival-v1.0'
docs=[x+'.md' for x in '''FINAL-DEVELOPMENT-REPORT README CHANGELOG KNOWN-ISSUES FINAL-TEST-REPORT NATURAL-LIFE-PROGRESSION-REPORT UNIFICATION-REPORT MULTI-FRONT-WAR-REPORT ALLIANCE-ARMY-REPORT DELEGATED-BATTLE-REPORT AUTO-PROGRESSION-REPORT ENDING-REPORT POSTGAME-REPORT SAVE-MIGRATION-REPORT UI-TEST-REPORT ASSET-LICENSES FINAL-ASSET-AUDIT UNITY-MIGRATION-GUIDE'''.split()]
def pick():
    patterns=['unity/*.json','js/**/*.js','data/**/*.js','css/*.css','tests/**/*.cjs','tests/**/*.py','tests/**/*.sh','tests/fixtures/*.html','tests/v0*.json','tests/end055.json','tests/results*/.gitkeep','evidence/*']
    fixed=['index.html','build.py','release.py','reports.html','THIRD-PARTY-NOTICES.md','CHARACTER-DATA-SOURCES.md','CHARACTER-DESIGN-REPORT.md','CHARACTER-BALANCE-REPORT.md']+docs
    return sorted(set(fixed+[f.relative_to(ROOT).as_posix() for pat in patterns for f in ROOT.glob(pat) if f.is_file()]))
def pack(suffix,files,base=VERSION):
    output=ROOT/(base+'-'+suffix+'.zip')
    with ZipFile(output,'w') as z:
        for name in sorted(files):
            zi=ZipInfo(name)
            zi.external_attr=(0o100755 if name.endswith('.sh') else 0o100644)<<16
            z.writestr(zi,(ROOT/name).read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=9)
    with ZipFile(output) as z:
        bad=z.testzip()
        if bad: raise ValueError(bad)
        print(output.name,len(z.namelist()),output.stat().st_size)
if __name__=='__main__':
    subprocess.run([sys.executable,'build.py'],check=True,cwd=ROOT)
    pack('source-lite',pick()+['dist/index.html',VERSION+'.html'])
    subprocess.run([sys.executable,'build.py','--web-final'],check=True,cwd=ROOT)
    pack('WebFinal-source',pick()+['dist/index.html',VERSION+'.html',FINAL+'-WebFinal.html'],FINAL)
    if (ROOT/'UnityMigration/DATA-MANIFEST.json').exists():
        pack('UnityMigration',[p.relative_to(ROOT).as_posix() for p in (ROOT/'UnityMigration').rglob('*') if p.is_file()],FINAL)
    pack('reports',docs+['reports.html'])
    if (ROOT/'screenshots').exists():
        pack('screenshots',[f.relative_to(ROOT).as_posix() for f in (ROOT/'screenshots').glob('*.png')])
