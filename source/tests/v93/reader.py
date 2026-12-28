"""Build the offline reader using Pandoc. No network or client libraries."""
import os, subprocess, sys, re, html
from pathlib import Path
root=Path(__file__).resolve().parents[2]
os.chdir(root)
sys.path.insert(0,str(root))
from release import docs
header="""<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>천하통일 · V1.0 Web Final · V0.9.3 개발 보고서</title>
<style>
*{box-sizing:border-box}body{margin:0;font:16px/1.78 system-ui,sans-serif;color:#253932;background:#f7f4eb;word-break:keep-all;overflow-wrap:anywhere}header{color:#faf8ef;background:#153d36;padding:38px max(5vw,calc(50vw - 540px));border-bottom:4px solid #cda65f}header b{letter-spacing:.16em;color:#f0cd87;font-size:.86em}header h1{margin:10px 0;font:700 clamp(26px,5vw,44px)/1.3 serif}main{max-width:1140px;padding:22px;margin:auto}a{color:#176355;text-underline-offset:4px}nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(290px,100%),1fr));gap:6px}nav a,.back,header a{display:flex;align-items:center;min-height:46px;padding:9px 12px;background:#fffefa;text-decoration:none;border-radius:5px;line-height:1.45}header a{display:inline-flex;margin:10px 8px 0 0}nav a:hover,header a:hover{background:#fbdea1}article{border-top:1px solid #b6a680;margin:38px 0;scroll-margin-top:12px}article h1{font:700 1.75em/1.3 serif}article h2{font-size:1.18rem;margin:26px 0 8px;color:#815425}article p{margin:9px 0}li{margin:5px 0}ul,ol{padding-left:24px}.tbl,pre{max-width:100%;overflow:auto;background:#fffefa;margin:14px 0;border-radius:5px}table{width:100%;border-collapse:collapse;font-size:.91em;line-height:1.6}td,th{border-bottom:1px solid #ddd7c9;padding:9px 12px;text-align:left;min-width:78px;max-width:430px;white-space:nowrap}th{background:#225449;color:#fffdf5}tr:nth-child(even){background:#f3f3e9}pre{padding:18px}.back{width:fit-content;font-size:.9rem}small{color:#695e48}summary{cursor:pointer}@media(max-width:520px){main{padding:16px}body{font-size:15px}}@media print{header a,.back,nav{display:none}article{page-break-before:always}.tbl{overflow:visible}td,th{white-space:normal;min-width:0;font-size:9px;padding:3px}}
</style></head><body><header id="top"><b>삼국지 생존기　/　V0.9.3</b><h1>천하통일 · V1.0 Web Final</h1>개발·검증 기록과 이식 안내<br>
<a href="https://sillygold.github.io/3king/SamgukjiSurvival-v0.9.3-reports.zip" download>보고서 ZIP ↓</a><a href="https://sillygold.github.io/3king/SamgukjiSurvival-v0.9.3-source-lite.zip" download>V0.9.3 소스 ↓</a><a href="https://sillygold.github.io/3king/">게임 열기 ↗</a><a href="SamgukjiSurvival-v1.0-WebFinal-source.zip">최종 소스 ↓</a><a href="SamgukjiSurvival-v1.0-UnityMigration.zip">Unity 자료 ↓</a><a href="SamgukjiSurvival-v0.9.3-screenshots.zip">실행 화면 ↓</a></header><main><nav>"""
toc=[];parts=[]
for i,f in enumerate(docs,1):
    md=Path(f).read_text()
    title=html.escape(md.splitlines()[0].lstrip('# '))
    if i==2:title='실행·저장·빌드 안내'
    toc.append(f'<a href="#r{i}">{i:02d}　{title}</a>')
    body=subprocess.check_output(['pandoc','-f','gfm','-t','html5','--wrap=none','--id-prefix='+f's{i}-'],input=md.encode()).decode()
    body=re.sub(r'<colgroup>.*?</colgroup>','',body,flags=re.S).replace('<table>','<div class="tbl" tabindex="0"><table>').replace('</table>','</table></div>')
    parts.append(f'<article id="r{i}"><small>{i:02d}　{f}</small>'+body+'<a class="back" href="#top">↑ 목차</a></article>')
Path('reports.html').write_text(header+''.join(toc)+'</nav><p>넓은 표는 좌우로 밀어 볼 수 있습니다. 검증 자료에는 결말이 포함됩니다.</p>'+''.join(parts)+'</main></body></html>')
