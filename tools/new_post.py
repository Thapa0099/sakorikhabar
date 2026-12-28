#!/usr/bin/env python3
"""SakoriKhabar naya post banane ka helper.
Example:
  python3 tools/new_post.py --type job --slug assam-police-constable-2027 --title "Assam Police Constable Recruitment 2027"
  python3 tools/new_post.py --type article --slug assam-news-example --title "Title"
Ye template copy karke jobs/ ya articles/ me file banata hai aur sitemap.xml me URL jodta hai.
Uske baad: file me {{...}} placeholders bharo, robots meta index,follow karo,
assets/posts.js me entry jodo, feed.xml me item jodo. Details: README-PUBLISHING.md
"""
import argparse, datetime, re, sys
from pathlib import Path
def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--type",choices=["job","article"],required=True)
    ap.add_argument("--slug",required=True,help="english slug, e.g. assam-police-constable-2027")
    ap.add_argument("--title",required=True)
    ap.add_argument("--root",default=str(Path(__file__).resolve().parent.parent))
    a=ap.parse_args()
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*",a.slug):
        sys.exit("Slug sirf chhote english akshar, number aur hyphen me rakho.")
    root=Path(a.root); today=datetime.date.today().isoformat()
    tpl=root/"templates"/("job-template.html" if a.type=="job" else "article-template.html")
    folder=root/("jobs" if a.type=="job" else "articles"); folder.mkdir(exist_ok=True)
    out=folder/f"{a.slug}.html"
    if out.exists(): sys.exit(f"File pehle se hai: {out} (duplicate mat banao)")
    text=tpl.read_text(encoding="utf-8").replace("{{SLUG}}",a.slug).replace("{{TITLE}}",a.title)
    text=text.replace("{{PUBLISHED_DATE_ISO}}",today).replace("{{UPDATED_DATE_ISO}}",today)
    text=text.replace("{{PUBLISHED_DATE}}",today).replace("{{UPDATED_DATE}}",today)
    out.write_text(text,encoding="utf-8")
    sm=root/"sitemap.xml"
    if sm.exists():
        s=sm.read_text(encoding="utf-8"); url=f"https://sakorikhabar.in/{folder.name}/{a.slug}.html"
        if url not in s:
            s=s.replace("</urlset>",f"  <url><loc>{url}</loc><lastmod>{today}</lastmod></url>\n</urlset>")
            sm.write_text(s,encoding="utf-8")
    print(f"Ban gaya: {out}")
    print("Ab karo: 1) {{...}} placeholders bharo 2) robots meta index,follow karo 3) assets/posts.js me entry jodo 4) feed.xml me item jodo 5) GitHub par push/upload karo")
if __name__=="__main__": main()
