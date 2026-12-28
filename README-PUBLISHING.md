# SakoriKhabar — Publishing Guide (Hinglish)

## Naya job post kaise add karein
1. Pehle official notification PDF verify karo: department, advt number, posts, eligibility, fee, last date. Duplicate check: wahi advt number pehle se site par to nahi?
2. Command chalao:
   `python3 tools/new_post.py --type job --slug assam-police-constable-2027 --title "Assam Police Constable Recruitment 2027 — অসম আৰক্ষী কনিষ্টবল চাকৰি"`
   Isse `jobs/<slug>.html` banega aur sitemap me URL jud jayega.
3. File kholkar saare `{{...}}` placeholders bharo. JobPosting schema me title sirf job title rakho (salary/date/location mat ghusao), `validThrough` me asli last date ISO format me do.
4. `<meta name="robots">` ko `index,follow` karo.
5. `assets/posts.js` me nayi entry jodo (homepage + jobs page par card apne aap aayega). Fields: id, title, url, type ("guide"/"article"/"example" — live job ke liye "guide" ki jagah apna type rakho to jobs filter me bhi option jodo), category, qualification, district, location, vacancies (sahi sankhya, "1 vacancy" grammar dhyaan), lastDate, tag, date, trending, summary, image.
6. `feed.xml` me naya `<item>` jodo (title, link, guid, pubDate, description).
7. GitHub repo me files upload/commit karo. GitHub Pages apne aap site update kar dega.

## Naya news/article kaise add karein
`python3 tools/new_post.py --type article --slug mera-article --title "..."` — phir upar wale step 3-7. Source link zaroor do, dusri site se copy-paste mat karo.

## Job expire ho jaye to
- Jobs listing (posts.js) se entry hatao ya "Application Closed" note jodo
- Job page par closed banner lagao, JobPosting schema ka validThrough past date rakho ya schema hatao
- Result/admit card update usi cluster me jodo aur internal link do

## Rules
- Fake vacancy, guess ki hui date/salary kabhi nahi
- Private job ho to "Private" badge saaf lagao, govt se alag rakho
- Har post par: Verified by SakoriKhabar, published + updated date, official link, breadcrumbs, featured image
- Ek notification = ek URL. Duplicate slug (-2, -3) mat banao

## English / Assamese toggle (28 Dec 2026 se)
- Header me অসমীয়া | English toggle hai, choice localStorage `sakori-lang` me save hoti hai, default Assamese.
- Purane pages `assets/i18n.js` dictionary se translate hote hain. Naya Assamese text jodo to uska English `assets/i18n.js` DICT me bhi jodo.
- Naye job/scheme posts me main content do blocks me rakho: `<div data-lang="as">...</div>` aur `<div data-lang="en" hidden>...</div>` (jobs/ ke existing posts dekho).
- `assets/posts.js` entry me titleEn, summaryEn, locationEn, vacanciesEn, lastDateEn, tagEn zaroor do.

## Assam / All India region (28 Dec 2026 se)
- `assets/posts.js` ki har entry me `"region": "assam"` ya `"region": "all-india"` zaroor do. Assam job = assam; SSC/Railway/Bank/Defence/UPSC jaise central job = all-india.
- All India post ki category inme se rakho: `ssc`, `railway`, `bank`, `defence`, `upsc` (tiles/filter counts apne aap live posts se bante hain).
- Homepage par Assam Jobs aur All India Jobs alag sections hain; card par region tag apne aap aata hai.
