"""Make portable offline release archives from this directory, using only Python and Node."""
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
import subprocess, sys
ROOT=Path(__file__).resolve().parent
VERSION='SamgukjiSurvival-v1.0.1'
docs=[k+'.md' for k in '''GROWTH-BALANCE-REPORT GROWTH-SIMULATION-REPORT SAVE-MIGRATION-REPORT REGRESSION-REPORT CHANGELOG README UNITY-MIGRATION-GUIDE ASSET-LICENSES FINAL-ASSET-AUDIT'''.split()]
legacy=[k+'.md' for k in '''FINAL-DEVELOPMENT-REPORT KNOWN-ISSUES FINAL-TEST-REPORT NATURAL-LIFE-PROGRESSION-REPORT UNIFICATION-REPORT MULTI-FRONT-WAR-REPORT ALLIANCE-ARMY-REPORT DELEGATED-BATTLE-REPORT AUTO-PROGRESSION-REPORT ENDING-REPORT POSTGAME-REPORT UI-TEST-REPORT'''.split()]
def pick():
    patterns=['unity/*.json','js/**/*.js','data/**/*.js','css/*.css','tests/**/*.cjs','tests/**/*.py','tests/**/*.sh','tests/fixtures/*.html','tests/v0*.json','tests/end055.json','tests/results*/.gitkeep','evidence/*']
    fixed=['index.html','build.py','release.py','reports.html','THIRD-PARTY-NOTICES.md','CHARACTER-DATA-SOURCES.md','CHARACTER-DESIGN-REPORT.md','CHARACTER-BALANCE-REPORT.md']+docs+legacy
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
    pack('WebFinal-source',pick()+['dist/index.html',VERSION+'-WebFinal.html'])
    assert (ROOT/'UnityMigration/DATA-MANIFEST.json').exists()
    pack('UnityMigration',[f.relative_to(ROOT).as_posix() for f in (ROOT/'UnityMigration').rglob('*') if f.is_file()])
    pack('reports',docs+['reports.html'])
