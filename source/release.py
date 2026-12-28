"""Make portable offline release archives from this directory, using only Python and Node."""
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
import subprocess, sys
ROOT=Path(__file__).resolve().parent
VERSION='SamgukjiSurvival-v0.8'
docs=['REPORT-v0.8.md', 'README.md', 'CHANGELOG.md', 'RETAINER-SYSTEM-REPORT.md', 'RETAINER-MISSION-REPORT.md', 'RELATIONSHIP-REPORT.md', 'FAMILY-SYSTEM-REPORT.md', 'CHILD-GROWTH-REPORT.md', 'CLAN-SYSTEM-REPORT.md', 'SUCCESSION-REPORT.md', 'ORIGINAL-OFFICER-CATALOG.md', 'EVENT-CATALOG-v0.8.md', 'EVENT-CHAIN-REPORT-v0.8.md', 'EQUIPMENT-MIGRATION-REPORT.md', 'AUTO-PROGRESSION-REPORT.md', 'BATTLE-REGRESSION-REPORT.md', 'SAVE-MIGRATION-REPORT.md', 'UI-TEST-REPORT.md', 'ASSET-LICENSES.md']
def pick():
    patterns=['js/**/*.js','data/**/*.js','css/*.css','tests/**/*.cjs','tests/**/*.py','tests/**/*.sh','tests/fixtures/*.html','tests/v0*.json','tests/end055.json','tests/results*/.gitkeep','evidence/*']
    fixed=['index.html','build.py','release.py','reports.html','THIRD-PARTY-NOTICES.md','CHARACTER-DATA-SOURCES.md','CHARACTER-DESIGN-REPORT.md','CHARACTER-BALANCE-REPORT.md']+docs
    return sorted(set(fixed+[f.relative_to(ROOT).as_posix() for pat in patterns for f in ROOT.glob(pat) if f.is_file()]))
def pack(suffix,files):
    output=ROOT/(VERSION+'-'+suffix+'.zip')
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
    pack('reports',docs+['reports.html'])
    if (ROOT/'screenshots').exists():
        pack('screenshots',[f.relative_to(ROOT).as_posix() for f in (ROOT/'screenshots').glob('*.png')])
