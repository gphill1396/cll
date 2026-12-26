// The offline shell. The page itself is network-first: a visitor with a
// connection always gets the current build, and only an offline one gets the
// cached copy. The build's hashed files are cached on install (the deploy
// writes their names into ASSETS) and served cache-first, so the cached page
// can always find its own scripts. Before this, the page was cache-first and
// its scripts were not precached: after a deploy replaced the hashed files,
// the stale page asked for scripts that no longer existed and sat blank,
// with nothing running to pick up the new build.
const CACHE = "cll-shell-f3585173";
const ASSETS = ["./assets/CHANGELOG-BpXpJSV8.js","./assets/CompRules-CAUD9Zif.js","./assets/DataTab-BVFB3WTx.js","./assets/DeckChronicle-BiNDfirU.js","./assets/DeckSelect-mPxWAbI9.js","./assets/DiagBox-JwFUH7uH.js","./assets/GameTab-BHBAoFAD.js","./assets/GlossaryPanel-BbDkvAVP.js","./assets/GuidedTour-CyoEyVLD.js","./assets/HistoryTab-C8BwW0td.js","./assets/HomeStoragePlan-0ZDbcOTJ.js","./assets/LimitedGames-CEM3z4iV.js","./assets/ListsView-BILZ_TPJ.js","./assets/LoadoutTab-c1Eil5i9.js","./assets/ManageTab-D2QJNAX9.js","./assets/MoxIdeas-DjvMV7xP.js","./assets/PlaygroupTab-JQfu5G98.js","./assets/ProxyCards-FO_-6_0l.js","./assets/RecordTabs-DiebbV4X.js","./assets/ReleaseNotes-_r2_cOBh.js","./assets/RosterTab-CvQCzGSL.js","./assets/SettingsTab-JRfc6rVO.js","./assets/StatsTab-Dw3UJwqf.js","./assets/TabletopView-X3N25ca6.js","./assets/TodoTab-CRAaadzZ.js","./assets/TournamentPanel-DAYk7QSv.js","./assets/UserGuide-CBo_Ou_G.js","./assets/app-DoGjlwPQ.js","./assets/components-Dit1JnCC.js","./assets/deckChecks-BFZ3wFSV.js","./assets/index-w9AlVr9U.js","./assets/kit-BuL94yNX.js","./assets/progress-E01Acdq-.js","./assets/storage-Ed8mzk1J.js","./assets/sync-q7b5a4yF.js"];
const SHELL = ["./", "./index.html", "./manifest.webmanifest"].concat(ASSETS);
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
const isPage = (req) => req.mode === "navigate" || /\/(index\.html)?$/.test(new URL(req.url).pathname);
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith(self.location.origin)) return;
  // the build's version stamp is how Check for updates sees a new build: never cached
  if (/\/version\.json$/.test(new URL(req.url).pathname)) return;
  if (isPage(req)) {
    e.respondWith(fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put("./index.html", copy)); }
      return res;
    }).catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match("./index.html")))
  );
});
