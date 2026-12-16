import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

test("homepage footer identifies the current and former 4chan tripcodes", async () => {
  const html = await read("public/index.html");
  assert.match(html, /<footer>[\s\S]*<p class="footer-tripcode">4chan · <strong>MAO-TLs !!mvGN4FlTteu<\/strong> <span>\(formerly !!y4htn59qE5G\)<\/span><\/p>[\s\S]*<\/footer>/);
  assert.doesNotMatch(html.split('<footer>')[0], /mvGN4FlTteu|y4htn59qE5G/);
  assert.match(html, /<p class="footer-email"><a href="mailto:mao-tls@proton\.me">mao-tls@proton\.me<\/a><\/p>\s*<p class="footer-tripcode">/);
});

test("release labels refresh safely and preserve fallback versions", async () => {
  const script = await read("public/release-versions.js");
  async function run(release, cached = null, fail = false) {
    const label = {dataset:{releaseRepo:"fate-stay-night"},textContent:"English translation · v1.2.1"};
    let calls = 0;
    vm.runInNewContext(script, {
      document:{querySelectorAll:()=>[label]},
      localStorage:{getItem:()=>JSON.stringify(cached),setItem:()=>{}},
      AbortSignal, Date,
      fetch:async url=>{calls++; assert.equal(url,"https://api.github.com/repos/MAO-TLs/fate-stay-night/releases/latest"); if(fail)throw Error(); return {ok:true,json:async()=>release};},
    });
    await new Promise(resolve=>setImmediate(resolve));
    return {text:label.textContent,calls};
  }
  assert.equal((await run({tag_name:"v1.1.2"})).text,"English translation · v1.2.1");
  assert.equal((await run({tag_name:"fate-stay-night-v1.2.3"})).text,"English translation · v1.2.3");
  assert.equal((await run({tag_name:"other-v1.2.3"})).text,"English translation · v1.2.1");
  for(const release of [{tag_name:"v1.0.0"},{tag_name:"v2.0.0",prerelease:true},{tag_name:"v2.0.0",draft:true},{tag_name:"<script>"}])
    assert.equal((await run(release)).text,"English translation · v1.2.1");
  assert.equal((await run(null,null,true)).text,"English translation · v1.2.1");
  assert.equal((await run(null,{tag:"v1.2.1",at:Date.now()})).calls,1);
  assert.equal((await run({tag_name:"v1.2.2"},{tag:"v1.2.1",at:Date.now()})).text,"English translation · v1.2.2");
  assert.equal((await run({tag_name:"v1.2.1"},{tag:"v1.0.0",at:Date.now()})).calls,1);
});

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("homepage introduction uses the simplified patch and script copy", async () => {
  const html = await read("public/index.html");
  const intro = html.match(/<p class="hero-dek">([\s\S]*?)<\/p>/)?.[1];
  assert.equal(intro?.replace(/\s+/g, " ").trim(), "Download our patches or read the complete Japanese and English scripts online.");
});

test("release fallback keeps portrait covers at thumbnail size", async () => {
  const css = await read("public/release-bars.css");
  assert.match(css, /\.release-catalog\.is-stacked \.release-card \{ grid-template-columns:clamp\(90px,26vw,140px\) minmax\(0,1fr\)/);
  assert.match(css, /\.release-catalog\.is-stacked \.bar-title \{ grid-column:2; grid-row:1/);
  assert.match(css, /\.release-catalog\.is-stacked \.release-description \{ grid-column:1 \/ -1/);
  assert.doesNotMatch(css, /\.release-catalog\.is-stacked \.release-card \{ grid-template-columns:1fr/);
});

test("homepage is a chronological release grid with stable project routing", async () => {
  const [home, css] = await Promise.all([
    read("public/index.html"),
    read("public/styles.css"),
  ]);

  assert.match(home, /<title>MAO Translations — Releases<\/title>/);
  assert.match(
    home,
    /We translate Japanese visual novels into English\./,
  );
  assert.match(home, /<h2 id="releases-title">Releases<\/h2>/);
  assert.match(home, /CROSS†CHANNEL/);
  assert.match(home, /data-release-repo="cross-channel">English translation · v2\.1\.1/);
  assert.match(home, /href="\/cross-channel\/"/);
  assert.doesNotMatch(home, /<dt>Version<\/dt>/);
  assert.match(home, /<dt>Includes<\/dt>\s*<dd>Main game \+ <em>FINAL COMPLETE<\/em> content<\/dd>/);
  assert.match(home, /<dt>Online script<\/dt>\s*<dd>54,316 Japanese\/English lines<\/dd>/);
  assert.doesNotMatch(home, /<dt>(?:Status|Script coverage)<\/dt>/);
  assert.match(home, /Downloads and instructions/);
  assert.match(home, /class="release-link" href="\/cross-channel\/"/);
  assert.doesNotMatch(home, /release-picker|Choose a release/);
  assert.match(home, /George Henry Shaft’s translation/);
  assert.doesNotMatch(home, /MAO English v1\.0\.0|Downloads, script, and audits/);
  assert.match(home, /BLACK SHEEP TOWN/);
  assert.match(home, /English translation · v1\.3\.0[\s\S]*?BLACK SHEEP TOWN/);
  assert.match(home, /href="\/black-sheep-town\/"/);
  assert.match(home, /29,753 Japanese\/English passages/);
  assert.match(home, /<dt>Includes<\/dt>\s*<dd>Full game<\/dd>/);
  assert.match(home, /verified Steam Windows\/Wine installer/);
  assert.doesNotMatch(home, /dual-version|Steam\/retail|Japanese\/English rows/);
  assert.match(home, /WHITE ALBUM 2/);
  assert.match(home, /English translation · v2\.1\.0/);
  assert.match(home, /href="\/white-album-2\/"/);
  assert.match(home, /77,198 Japanese\/English lines/);
  assert.match(home, /Downloads and instructions/);
  assert.match(home, /<h3>TSUKIHIME<\/h3>/);
  assert.match(home, /English translation · v2\.0\.0[\s\S]*?<h3>TSUKIHIME<\/h3>/);
  assert.equal(
    (home.match(/English translation · v2\.0\.0<\/p>\s*<h3>TSUKIHIME<\/h3>/g) ?? []).length,
    1,
    "homepage should show v2.0.0 for Tsukihime",
  );
  assert.match(home, /href="\/tsukihime\/"/);
  assert.match(home, /14,620 Japanese\/English passages/);
  assert.match(home, /Play online and read script/);
  assert.match(home, /class="release-catalog"/);
  assert.match(css, /\.release-catalog\s*\{[^}]*grid-template-columns:\s*repeat\(2,/s);
  assert.ok(home.indexOf("<h3>CROSS†CHANNEL</h3>") < home.indexOf("BLACK SHEEP TOWN"));
  assert.ok(home.indexOf("BLACK SHEEP TOWN") < home.indexOf("<h3>TSUKIHIME</h3>"));
  assert.ok(home.indexOf("WHITE ALBUM 2") < home.indexOf("<h3>CROSS†CHANNEL</h3>"));
  assert.match(home, /href="\/mission\/">Our mission<\/a>/);
  assert.doesNotMatch(home, /id="mission"|The aircraft are already in the air\./);
  assert.doesNotMatch(home, /class="release-state"/);
  assert.doesNotMatch(home, /class="brand footer-brand"/);
  assert.match(home, /class="shell footer-note"/);
  assert.doesNotMatch(home, /<footer>[\s\S]*GitHub/i);
  assert.doesNotMatch(home, /brand-mark|release-index/i);
  assert.doesNotMatch(
    home,
    /catalogue|Published work|translation as a complete release/i,
  );
  assert.doesNotMatch(home, /releases\/download/i);
  assert.match(home, /class="release-link" href="\/fate-stay-night\/">\s*Downloads and instructions\s*<span aria-hidden="true">→<\/span>\s*<\/a>/);
  assert.ok(home.indexOf('release-card-fate') < home.indexOf('WHITE ALBUM 2'));
  assert.match(home, /release-card-fate[\s\S]*?English translation · v1\.3\.2[\s\S]*?<h3>FATE\/STAY NIGHT<\/h3>/);
  assert.match(home, /src="\/release-versions.js" defer/);
  for (const repo of ["saihate-no-ima","fate-stay-night","white-album-2","cross-channel","black-sheep-town"]) assert.ok(home.includes(`data-release-repo="${repo}"`));
  assert.match(home, /<dt>Runs on<\/dt><dd>Windows · Ultimate Edition<\/dd>/);
  assert.match(home, /<section class="testimonials" aria-label="Independent assessments">/);
  assert.match(
    home,
    /MAO Translations introduced the first full-scale agentic visual novel\s*translation workflow in the summer of 2026\. We apply it in both\s*directions: to bring works from the untranslated backlog into English,\s*and to audit and replace inherited translations that do not survive\s*comparison against the Japanese\./,
  );
  assert.equal((home.match(/<figure class="testimonial">/g) ?? []).length, 12);
  assert.match(home, /Well, it looks kino\./);
  assert.match(home, /https:\/\/boards\.4chan\.org\/vg\/thread\/582129626#p582178381/);
  assert.match(home, /this translation has been a marked improvement over legacy\s+mirror moon’s work/);
  assert.doesNotMatch(home, /href="https:\/\/github.com\/Kisetsunai"/);
  assert.match(home, /href="https:\/\/github.com\/MAO-TLs\/tsukihime\/issues\/19"\s*><strong>Kisetsunai<\/strong><\/a>, GitHub,\s*on MAO’s English/);
  assert.match(home, /href="https:\/\/github.com\/MAO-TLs\/tsukihime\/issues\/19"/);
  assert.ok(home.indexOf('<strong>Kisetsunai') > home.indexOf('51253426'));
  assert.match(home, /MAO’s translation is so good and fun to read\. I want to\s+reread the entire VN with this translation\./);
  assert.match(home, /This one might be better than all previous human translations!/);
  assert.ok(home.indexOf('580829528') > home.indexOf('TeacherSterling'));
  assert.ok(home.indexOf('51253426') > home.indexOf('580829528'));
  assert.match(home, /It just reads so incredibly well I feel it will take some time/);
  assert.match(home, /<strong>Anonymous<\/strong>, \/vn\//);
  assert.doesNotMatch(home, /<figcaption>\s*—/);
  assert.doesNotMatch(home, /<em>r\/visualnovels<\/em>/);
  assert.match(home, /I regularly read high level Japanese literature, and I don’t/);
  assert.match(home, /<strong>TeacherSterling<\/strong>/);
  assert.ok(home.includes('href="https://www.reddit.com/r/visualnovels/comments/1v94bs3/white_album_2_retranslation_available_now/p0hk78a/"'));
  assert.doesNotMatch(home, /https:\/\/www\.reddit\.com\/user\/TeacherSterling\//);
  assert.match(home, /There are many depressing moments of what most people would/);
  assert.match(home, /<strong>Quof<\/strong>/);
  assert.match(home, /professional translator\s*of <em>Ascendance of a Bookworm<\/em> and\s*<em>Lazy Dungeon Master<\/em>/);
  assert.match(home, /on MAO’s English\s*translation of <em>BLACK SHEEP TOWN<\/em>/);
  assert.equal((home.match(/on\s+MAO’s English\s+translation of/g) ?? []).length, 11);
  assert.match(home, /Far superior to the existing Todokanai TL… the definitive way/);
  assert.match(home, /href="https:\/\/www\.reddit\.com\/user\/gambs\/"/);
  assert.match(home, /<strong>gambs<\/strong>/);
  assert.match(home, /r\/visualnovels head moderator,\s*JLPT N1 \+ Kanken 2/);
  assert.match(home, /on MAO’s English translation of\s*<em>WHITE ALBUM 2<\/em>/);
  assert.ok(home.indexOf('class="testimonials"') > home.indexOf('class="release-catalog"'));
  assert.ok(home.indexOf('class="testimonials"') < home.indexOf("<footer>"));
  assert.match(home, /The original works and all associated trademarks\s*belong to their respective owners\./);
  assert.match(css, /\.testimonial-grid\s*\{[^}]*grid-template-columns: repeat\(3,/s);
  assert.match(css, /\.testimonial-grid:has\(> \.testimonial:last-child:nth-child\(odd\)\)::after\s*\{[^}]*content: "";[^}]*border-left: 1px solid var\(--line\);/s);
  assert.match(css, /\.testimonial-grid:has\(> \.testimonial:last-child:nth-child\(odd\):nth-child\(n \+ 3\)\)::after\s*\{[^}]*border-top: 1px solid var\(--line\);/s);
  assert.doesNotMatch(css, /\.testimonial:last-child:nth-child\(odd\)\s*\{[^}]*grid-column: 1 \/ -1;/s);
  assert.match(
    css,
    /\.testimonial-intro\s*\{[^}]*margin: 0 auto 24px;[^}]*border-top: 1px solid var\(--line\);[^}]*border-bottom: 1px solid var\(--line\);[^}]*background: var\(--paper\);[^}]*font-family: var\(--serif\);[^}]*font-size: clamp\(20px, 1\.8vw, 24px\);[^}]*text-align: center;/s,
  );
  assert.match(
    css,
    /@media \(max-width: 640px\)[\s\S]*\.testimonial-intro\s*\{[^}]*font-size: 20px;/,
  );
  assert.match(css, /\.testimonial blockquote\s*\{[^}]*font-family: var\(--serif\);/s);
});

test("release facts use the same labels and stay attached to their action", async () => {
  const [home, css] = await Promise.all([read("public/index.html"), read("public/styles.css")]);
  const cards = [...home.matchAll(/<article class="release-card\b[\s\S]*?<\/article>/g)];
  assert.equal(cards.length, 14);
  assert.deepEqual(cards.slice(0, 4).map(([html]) => html.match(/release-card-([a-z-]+)/)[1]),
    ['fha', 'toki', 'sakura', 'kagetsu-tohya']);
  for (const [card] of cards) {
    if (card.includes('release-card-fha')) {
      assert.deepEqual([...card.matchAll(/<dt>(.*?)<\/dt>/g)].map(m=>m[1]), ['Includes', 'Online script', 'Runs on']);
      assert.ok(card.includes('data-release-repo="fate-hollow-ataraxia">English translation · v1.0.0'));
      assert.ok(card.includes('45,126 Japanese/English lines'));
      assert.ok(card.includes('href="/fate-hollow-ataraxia/"'));
      assert.ok(card.includes('src="/fate-hollow-ataraxia-cover.png"'));
      await read('public/fate-hollow-ataraxia-cover.png');
      continue;
    }
    if (card.includes('release-card-kagetsu-tohya')) {
      assert.match(card, /English translation · v1\.0\.0<\/p>/);
      assert.deepEqual([...card.matchAll(/<dt>(.*?)<\/dt>/g)].map(m => m[1]), ['Includes', 'Online script', 'Runs on']);
      assert.match(card, /src="\/kagetsu-box-art\.webp"/);
      assert.match(card, /23,087 Japanese\/English passages/);
      assert.match(card, /href="\/kagetsu-tohya\/"/);
      continue;
    }
    if (card.includes('release-card-mahoyo')) {
      assert.deepEqual([...card.matchAll(/<dt>(.*?)<\/dt>/g)].map(m => m[1]), ['Includes', 'Online script', 'Runs on']);
      assert.match(card, /24,143 Japanese\/English passages/);
      assert.match(card, /href="\/mahoyo\/"/);
      assert.match(card, /data-release-repo="mahoyo">English translation · v1\.0\.2/);
      continue;
    }
    if (card.includes('release-card-toki')) {
      assert.deepEqual([...card.matchAll(/<dt>(.*?)<\/dt>/g)].map(m=>m[1]), ['Includes', 'Online script', 'Runs on']);
      assert.match(card,/48,658 Japanese\/English lines/);
      assert.match(card,/Standard edition/);
      assert.match(card,/href="\/sakura-no-toki\/"/);
      assert.match(card,/sakura-no-toki-box-art\.png/);
      assert.match(card,/v1\.0\.1/);
      continue;
    }
    if (card.includes('release-card-sakura')) {
      assert.deepEqual([...card.matchAll(/<dt>(.*?)<\/dt>/g)].map(m=>m[1]), ['Includes', 'Online script', 'Runs on']);
      assert.match(card,/65,164 Japanese\/English lines/);
      assert.match(card,/Re:Graphic edition/);
      assert.match(card,/href="\/sakura-no-uta\/"/);
      continue;
    }
    if (card.includes('release-card-umineko')) {
      assert.deepEqual([...card.matchAll(/<dt>(.*?)<\/dt>/g)].map((m) => m[1]), ['Includes', 'Online script', 'Runs on']);
      assert.match(card, /49,115 PC \/ 49,553 PS3 passages/);
      assert.match(card, /Episodes 1–8 · PC \+ PS3 scripts/);
      assert.match(card, /class="release-link" href="\/umineko\/">Downloads and instructions/);
      assert.doesNotMatch(card, /Coming soon|In preparation/);
      continue;
    }
    if (card.includes('release-card-albatross')) {
      assert.match(card, /data-release-repo="albatross-koukairoku">English translation · v1\.0\.3/);
      assert.match(card, /src="\/albatross-box-art.png"/);
      assert.match(card, /13,128 Japanese\/English passages/);
      assert.match(card, /<dt>Includes<\/dt><dd>Main game<\/dd>/);
      assert.match(card, /<dt>Runs on<\/dt><dd>Windows \+ Wine<\/dd>/);
      assert.deepEqual([...card.matchAll(/<dt>(.*?)<\/dt>/g)].map((m) => m[1]), ['Includes', 'Online script', 'Runs on']);
      assert.match(card, /href="\/albatross-koukairoku\/"/);
      assert.match(card, /Downloads and instructions/);
      assert.doesNotMatch(card, /Coming soon/);
      continue;
    }
    if (card.includes('release-card-saihate')) {
      assert.match(card, /data-release-repo="saihate-no-ima">English translation · v1\.1\.12/);
      assert.match(card, /src="\/saihate-box-art.png"/);
      assert.match(card, /46,618 Japanese\/English passages/);
      assert.match(card, /<dt>Runs on<\/dt><dd>Windows \+ Wine<\/dd>/);
      assert.match(card, /class="release-link" href="\/saihate-no-ima\/">Downloads and instructions/);
      assert.match(card, /now in English for the first time/);
      assert.doesNotMatch(card, /Coming soon|In preparation/);
    }
    if (card.includes('release-card-fate')) {
      assert.deepEqual([...card.matchAll(/<dt>(.*?)<\/dt>/g)].map((m) => m[1]), ["Includes", "Online script", "Runs on"]);
      assert.match(card, /27,530 Japanese\/English passages/);
      assert.match(card, /<\/dl>\s*<a class="release-link" href="\/fate-stay-night\/">\s*Downloads and instructions\s*<span aria-hidden="true">→<\/span>\s*<\/a>/);
      continue;
    }
    assert.deepEqual([...card.matchAll(/<dt>(.*?)<\/dt>/g)].map((m) => m[1]), ["Includes", "Online script", "Runs on"]);
    assert.match(card, /<\/dl>\s*<a class="release-link"/);
  }
  assert.match(css, /\.release-description\s*\{[^}]*margin: 36px 0 38px;/s);
  assert.match(css, /\.release-facts\s*\{[^}]*margin: auto 0 36px;/s);
  assert.match(css, /\.release-facts > div\s*\{[^}]*align-items: center;/s);
  assert.match(css, /\.release-link\s*\{[^}]*margin-top: 0;/s);
});

test("Umineko release uses the standard release bar and supplied box art", async () => {
  const home = await read("public/index.html");
  const card = home.match(/<article class="release-card release-card-umineko">[\s\S]*?<\/article>/)?.[0];
  assert.ok(card, "Umineko release must be present");
  assert.ok(home.indexOf('release-card-umineko') < home.indexOf('release-card-albatross'));
  assert.match(card, /data-release-repo="umineko">English translation · v1\.0\.1<\/p>/);
  assert.match(card, /<h3>UMINEKO NO NAKU KORO NI<\/h3>/);
  assert.match(card, /An all-new English translation of <em>Umineko no Naku Koro ni<\/em>, with complete translations of both the PC and PS3 scripts available to read online, alongside full audits of the earlier Witch Hunt, Umineko Project, and MangaGamer translations\./);
  for (const name of ['release-art', 'release-copy', 'bar-title', 'release-description', 'bar-action', 'release-facts']) {
    assert.ok(card.includes(`class="${name}"`), `retain shared ${name} formatting`);
  }
  assert.match(card, /src="\/umineko-box-art\.png" alt="Umineko no Naku Koro ni box art" width="1200" height="1636"/);
  const image = await readFile(new URL('../public/umineko-box-art.png', import.meta.url));
  assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(image.readUInt32BE(16), 1200);
  assert.equal(image.readUInt32BE(20), 1636);
});

test("BLACK SHEEP TOWN uses canonical routes and shared MAO header metrics", async () => {
  const [release, script, css] = await Promise.all([
    read("public/black-sheep-town/index.html"),
    read("public/black-sheep-town/script.html"),
    read("public/black-sheep-town/styles.css"),
  ]);

  for (const page of [release, script]) {
    assert.doesNotMatch(page, /href="index(?:\.html)?(?:#install)?"/);
    assert.match(page, /class="wordmark" href="\/">MAO Translations<\/a>/);
    assert.match(page, /href="\/black-sheep-town\/"/);
    assert.match(page, /rel="icon" href="favicon\.svg" type="image\/svg\+xml"/);
    assert.match(
      page,
      /href="https:\/\/github\.com\/MAO-TLs\/black-sheep-town">GitHub<\/a>/,
    );
    assert.doesNotMatch(page, /class="nav-links"[^>]*>[\s\S]*?>Install<\/a>/);
  }
  assert.match(
    release,
    /rel="canonical" href="https:\/\/mao-tls\.github\.io\/black-sheep-town\/"/,
  );
  assert.match(release, /Download English patch/);
  assert.match(release, /<span class="release-label">Status<\/span><strong class="release-status">Released<\/strong>/);
  assert.match(release, /<p class="eyebrow">Read online<\/p>/);
  assert.match(release, /<p class="eyebrow">Installation<\/p><h2>How to install the patch<\/h2>/);
  assert.match(script, /Script version v1\.3\.0/);
  assert.match(script, /29,753 release passages/);
  assert.match(css, /\.nav \.wordmark \{ max-width: none; white-space: nowrap; flex-shrink: 0; line-height: 1\.5; \}/);
  assert.match(css, /\.reader-page \.nav-links \{ gap: 16px; font-size: 12px; \}/);
  assert.doesNotMatch(`${release}\n${script}`, /Read offline|Patch available|Game patch|Install v1\.1\.2|Read the script|release rows|matching row|retail release/i);
  assert.match(
    release,
    /window\.location\.pathname === "\/black-sheep-town\/index\.html"[\s\S]*?window\.location\.replace\(`\/black-sheep-town\/\$\{window\.location\.search\}\$\{window\.location\.hash\}`\)/,
  );
  assert.doesNotMatch(script, /sectionSelect|>Section<|>Complete script</);
  assert.match(
    css,
    /body \{[^}]*font-family: var\(--sans\);[^}]*line-height: 1\.5;/,
  );
});

test("BLACK SHEEP TOWN renders shipped tags, Tips, and bilingual speaker labels", async () => {
  const [app, dataScript, css, script] = await Promise.all([
    read("public/black-sheep-town/app.js"),
    read("public/black-sheep-town/data.js"),
    read("public/black-sheep-town/styles.css"),
    read("public/black-sheep-town/script.html"),
  ]);
  const data = JSON.parse(
    dataScript.trim().replace(/^window\.BST_BROWSER_DATA=/, "").replace(/;$/, ""),
  );
  const tagNames = new Set();
  const tipGroupIds = new Set();
  for (const scenario of data.scenarios) {
    for (const row of scenario.rows) {
      for (const value of [row.jp, row.en]) {
        for (const match of value.matchAll(/<\/?([A-Za-z][A-Za-z0-9_-]*)(?:=[^>]*)?>/g)) {
          tagNames.add(match[1].toLowerCase());
        }
        for (const match of value.matchAll(/<tips=([^>]*)>/g)) tipGroupIds.add(match[1]);
      }
    }
  }

  assert.deepEqual([...tagNames].sort(), ["ruby", "speed", "tips"]);
  assert.equal(tipGroupIds.size, 97);
  assert.equal(data.tipCount, 211);
  assert.equal(data.tipGroupCount, 98);
  assert.equal(Object.keys(data.tipGroups).length, 98);
  for (const groupId of tipGroupIds) {
    assert.ok(data.tipGroups[groupId]?.length, `missing Tips group ${groupId}`);
    for (const entry of data.tipGroups[groupId]) {
      assert.ok(entry.needFiles.length);
      for (const language of ["ja", "en"]) {
        assert.ok(entry[language].title.trim());
        assert.ok(entry[language].text.trim());
      }
    }
  }
  assert.match(app, /<speed\(\?:=\[\^>\]\*\)\?>/);
  assert.match(app, /tipTrigger\(match\[3\], match\[4\], language, scenarioIndex\)/);
  assert.match(app, /data\.tipGroups\?\.\[groupId\]/);
  assert.match(app, /eligible\[0\] \|\| group\[0\]/);
  assert.match(app, /el\("button", "tip-trigger"\)/);
  assert.match(app, /localized\.title/);
  assert.match(app, /localized\.text/);
  assert.match(app, /aria-expanded/);
  assert.match(css, /\.tip-trigger/);
  assert.match(css, /rgba\(45,106,160,/);
  assert.match(css, /\.tip-preview/);
  assert.match(script, /id="showTips" type="checkbox" checked/);
  assert.match(script, />Display Tips<\/span>/);
  assert.match(app, /showTips: localStorage\.getItem\("bst-show-tips"\) !== "false"/);
  assert.match(app, /if \(!state\.showTips\) return null/);
  assert.match(app, /\$\("showTips"\)\.checked = state\.showTips/);
  assert.match(app, /localStorage\.setItem\("bst-show-tips", String\(state\.showTips\)\)/);
  assert.match(app, /language === "ja" \? row\.speaker\?\.id : row\.speaker\?\.displayName/);
  assert.match(app, /speakerHeading\(row, "ja"\)/);
  assert.match(app, /speakerHeading\(row, "en"\)/);
  assert.match(app, /speakerHeading\(hit\.row, "ja"\)/);
  assert.match(app, /speakerHeading\(hit\.row, "en"\)/);
  assert.doesNotMatch(app, /showSpeakers|hide-speakers|confidence-dot/);
  assert.match(app, /el\("div", "line-ref", `\$\{row\.rowIndex\}`\)/);
  assert.doesNotMatch(app, /line-ref", `r\$\{/);

  assert.doesNotMatch(script, /Show speaker names|showSpeakers/);
  assert.ok(data.scenarios.every((scenario) => !("title" in scenario)));
  assert.match(app, /`\$\{String\(i \+ 1\)\.padStart\(2,"0"\)\} · \$\{scenario\.code\}`/);
});

test("BLACK SHEEP TOWN v1.3.0 is bound to the verified Steam-only release", async () => {
  const [siteManifestText, browserManifestText, release] = await Promise.all([
    read("public/black-sheep-town/site_manifest.json"),
    read("public/black-sheep-town/browser_manifest.json"),
    read("public/black-sheep-town/index.html"),
  ]);
  const siteManifest = JSON.parse(siteManifestText);
  const browserManifest = JSON.parse(browserManifestText);
  const archiveHash = "38f60933763459befc897095612482c202249a1ff04e1c3f1c2ef67b84089a39";

  assert.equal(siteManifest.release, "v1.3.0");
  assert.equal(browserManifest.release, "v1.3.0");
  assert.deepEqual(siteManifest.pronoun_correction.refs, ["X3-2:r122", "X3-2:r124", "X3-2:r191", "X17:r293"]);
  assert.equal(siteManifest.pronoun_correction.all_other_objects_byte_identical, true);
  assert.deepEqual(siteManifest.punctuation_correction.refs, ["A4:r393", "A6:r329", "B4-1:r326", "E5:r174", "F4:r369", "G1:r60", "x1:r271", "X11:r585", "X3-3:r41", "X3-3:r101"]);
  assert.equal(siteManifest.punctuation_correction.only_ten_english_rows_changed, true);
  assert.equal(siteManifest.punctuation_correction.layout_and_page_controls_preserved, true);
  assert.ok(release.includes("<p class=\"compatibility\">Japanese Steam edition required · Windows + Wine on macOS/Linux · Python 3.10+ · 7.1 MB · <a href=\"#install\">Installation instructions</a> · <a href=\"https://github.com/MAO-TLs/black-sheep-town/releases/tag/v1.3.0\">Release notes</a></p>"));
  assert.equal(siteManifest.status, "installer_static_verified_steam_release_site");
  assert.deepEqual(siteManifest.supported_builds, ["steam-build-13300478"]);
  assert.equal(siteManifest.archive.bytes, 7137509);
  assert.equal(siteManifest.archive.sha256, archiveHash);
  assert.equal(siteManifest.checks.retail_payload_absent, true);
  assert.equal(siteManifest.checks.runtime_evidence_bound, false);
  assert.equal(siteManifest.checks.runtime_validation_waived, true);
  assert.equal(browserManifest.patch_publication.archive_sha256, archiveHash);
  assert.equal(browserManifest.patch_publication.archive_bytes, 7137509);
  assert.equal((release.match(new RegExp(archiveHash, "g")) ?? []).length, 1);
  assert.match(release, /<aside class="install-warning archive-verification" aria-label="Archive verification"><strong>Archive verification<\/strong>/);
  assert.doesNotMatch(release, /<details class="archive-verification"|v1\.3\.0 includes source-checked corrections/);
});

test("BLACK SHEEP TOWN v1.3.0 retains Sai-kit's male references and corrects continued dialogue punctuation", async () => {
  const text = await read("public/black-sheep-town/data.js");
  const data = JSON.parse(text.slice("window.BST_BROWSER_DATA=".length).trim().replace(/;$/, ""));
  const rows = new Map(data.scenarios.flatMap(s => s.rows).map(row => [row.ref.split(":").slice(1).join(":"), row]));
  assert.equal(data.release, "v1.3.0");
  assert.equal(rows.size, 29753);
  assert.match(rows.get("X3-2:r122").en, /on his cell phone\./);
  assert.match(rows.get("X3-2:r124").en, /He often said.*he made a point.*he meant it\./);
  assert.match(rows.get("X3-2:r191").en, /a father and son/);
  assert.match(rows.get("X17:r293").en, /with his elbow\./);
  for (const ref of ["A4:r393", "A6:r329", "B4-1:r326", "E5:r174", "F4:r369", "G1:r60", "x1:r271", "X11:r585", "X3-3:r41", "X3-3:r101"]) {
    assert.ok(rows.get(ref).en.endsWith(",”"), ref);
    const [scenario, ordinal] = ref.split(":r");
    assert.match(rows.get(`${scenario}:r${Number(ordinal) + 1}`).en, /^[a-z]/, ref);
  }
});

test("mission is a separate long-form page", async () => {
  const mission = await read("public/mission/index.html");

  assert.match(mission, /<title>MAO Translations — Our Mission<\/title>/);
  assert.match(mission, /id="mission"/);
  assert.match(mission, /MAO TRANSLATIONS:<br \/>OUR MISSION/);
  assert.doesNotMatch(mission, /class="mission-label"/);
  assert.match(
    mission,
    /Our <em>White Album 2<\/em> translation was the Gutenberg moment/,
  );
  assert.match(mission, /The press works\. Full-scale production begins now\./);
  assert.match(
    mission,
    /The first production line runs backward through the inherited[\s\n]+catalog\./,
  );
  assert.match(
    mission,
    /The second production line runs forward into the untranslated[\s\n]+backlog\./,
  );
  assert.equal(
    (mission.match(/class="mission-pair"/g) ?? []).length,
    2,
    "mission should present both directional statements as split pairs",
  );
  assert.match(mission, /aria-label="The two production lines"/);
  assert.match(mission, /The first line: the inherited catalog/);
  assert.match(mission, /We replace it\./);
  assert.match(mission, /The second line: the untranslated backlog/);
  assert.match(mission, /Everything behind us is audited and replaced\./);
  assert.match(mission, /The second line destroys presumed scarcity\./);
  assert.match(
    mission,
    /<strong>The presses are already running\.<\/strong>/,
  );
  assert.doesNotMatch(
    mission,
    /Trinity test|first bomb|second bomb|Enola Gay|Bockscar|aircraft/i,
  );
  assert.doesNotMatch(mission, /THE HOSTILE TRANSLATION DOCTRINE/);
});

test("metadata and public assets use canonical site URLs", async () => {
  const [home, mission, notFound, robots, sitemap, favicon, crossHero] = await Promise.all([
    read("public/index.html"),
    read("public/mission/index.html"),
    read("public/404.html"),
    read("public/robots.txt"),
    read("public/sitemap.xml"),
    readFile(new URL("../public/favicon.png", import.meta.url)),
    readFile(new URL("../public/cross-channel-tower-hero-v1.png", import.meta.url)),
  ]);

  assert.match(home, /rel="canonical" href="https:\/\/mao-tls\.github\.io\/"/);
  assert.match(home, /property="og:url" content="https:\/\/mao-tls\.github\.io\/"/);
  assert.match(home, /href="\/styles\.css"/);
  for (const page of [home, mission, notFound]) {
    assert.match(
      page,
      /rel="icon" href="\/favicon\.png" type="image\/png" sizes="512x512"/,
    );
    assert.doesNotMatch(page, /favicon\.svg/);
  }
  assert.deepEqual(
    [...favicon.subarray(0, 8)],
    [137, 80, 78, 71, 13, 10, 26, 10],
    "favicon should be a valid PNG asset",
  );
  assert.deepEqual(
    [...crossHero.subarray(0, 8)],
    [137, 80, 78, 71, 13, 10, 26, 10],
    "CROSS†CHANNEL homepage art should be a valid PNG asset",
  );
  assert.match(home, /src="\/cross-channel-cover\.png"/);
  assert.match(
    home,
    /\/white-album-2-cover\.png/,
  );
  assert.match(home, /src="\/tsukihime-cover\.png"/);
  assert.match(
    mission,
    /rel="canonical" href="https:\/\/mao-tls\.github\.io\/mission\/"/,
  );
  assert.match(
    mission,
    /property="og:url" content="https:\/\/mao-tls\.github\.io\/mission\/"/,
  );
  assert.match(robots, /Sitemap: https:\/\/mao-tls\.github\.io\/sitemap\.xml/);
  assert.match(sitemap, /<loc>https:\/\/mao-tls\.github\.io\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/mao-tls\.github\.io\/mission\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/mao-tls\.github\.io\/black-sheep-town\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/mao-tls\.github\.io\/tsukihime\/<\/loc>/);
});

test("navigation and fallback page remain accessible", async () => {
  const [home, mission, notFound] = await Promise.all([
    read("public/index.html"),
    read("public/mission/index.html"),
    read("public/404.html"),
  ]);

  assert.match(home, /class="skip-link" href="#releases"/);
  assert.match(home, /<nav aria-label="Primary navigation">/);
  assert.match(
    home,
    /href="\/" aria-current="page">Releases<\/a>[\s\S]*href="\/mission\/">Our mission<\/a>[\s\S]*href="https:\/\/github\.com\/MAO-TLs">GitHub<\/a>/,
  );
  assert.match(
    mission,
    /href="\/">Releases<\/a>[\s\S]*href="\/mission\/" aria-current="page">Our mission<\/a>[\s\S]*href="https:\/\/github\.com\/MAO-TLs">GitHub<\/a>/,
  );
  assert.match(home, /aria-labelledby="releases-title"/);
  assert.match(mission, /aria-labelledby="mission-title"/);
  assert.match(home, /alt="white-album-2 box cover"/);
  assert.match(home, /alt="bst box cover"/);
  assert.match(home, /alt="tsukihime box cover"/);
  assert.match(notFound, /meta name="robots" content="noindex"/);
  assert.match(notFound, /href="\/">/);
});

test("stylesheet includes responsive and reduced-motion behavior", async () => {
  const css = await read("public/styles.css");

  assert.match(css, /@media \(max-width: 900px\)/);
  assert.match(css, /@media \(max-width: 640px\)/);
  assert.match(
    css,
    /\.mission-pair p\s*\{[\s\S]*?padding: 26px 28px 28px;[\s\S]*?text-align: center;/,
  );
  assert.match(css, /\.masthead\s*\{[\s\S]*?min-height: 92px/);
  assert.match(css, /\.brand\s*\{[\s\S]*?line-height: 1\.5/);
  assert.match(css, /--nav-text-size: 13px/);
  assert.match(css, /\.mission-grid\s*\{[\s\S]*?max-width: 820px/);
  assert.match(css, /\.mission-heading\s*\{[\s\S]*?text-align: center/);
  assert.match(css, /\.mission-body p\s*\{[\s\S]*?line-height: 1\.74/);
  assert.match(css, /\.mission-body > p\s*\{[\s\S]*?text-align: justify/);
  assert.match(
    css,
    /\.masthead nav\s*\{[\s\S]*?font-size: var\(--nav-text-size\)/,
  );
  assert.match(
    css,
    /\.footer-note\s*\{[\s\S]*?justify-content: center/,
  );
  assert.match(
    css,
    /\.footer-note p\s*\{[\s\S]*?max-width: 960px[\s\S]*?font-size: var\(--nav-text-size\)[\s\S]*?text-align: center/,
  );
  assert.doesNotMatch(
    css,
    /\.release-state|\.footer-brand|\.footer-link|\.mission-label/,
  );
  assert.match(
    css,
    /@media \(max-width: 640px\)[\s\S]*?\.masthead\s*\{[\s\S]*?min-height: 74px/,
  );
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /a:focus-visible/);
});

test("Pages workflow validates and publishes only the public directory", async () => {
  const workflow = await read(".github/workflows/pages.yml");

  assert.match(workflow, /run: npm test/);
  assert.match(workflow, /pages: write/);
  assert.match(workflow, /id-token: write/);
  assert.match(workflow, /enablement: true/);
  assert.match(workflow, /path: public/);
  assert.match(workflow, /actions\/deploy-pages@v4/);
});

test("OreTsuba release card links the published game and reader",async()=>{
 const home=await read("public/index.html");
 assert.match(home,/data-release-repo="oretsuba">English translation · v1\.3\.5/);
 assert.match(home,/class="release-link" href="\/oretsuba\/"/);
 assert.match(home,/84,760 Japanese\/English lines/);
});
