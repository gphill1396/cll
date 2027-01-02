// The offline shell. The page itself is network-first: a visitor with a
// connection always gets the current build, and only an offline one gets the
// cached copy. The build's hashed files are cached on install (the deploy
// writes their names into ASSETS) and served cache-first, so the cached page
// can always find its own scripts. Before this, the page was cache-first and
// its scripts were not precached: after a deploy replaced the hashed files,
// the stale page asked for scripts that no longer existed and sat blank,
// with nothing running to pick up the new build.
const CACHE = "cll-shell-3916f6a5";
const ASSETS = ["./assets/CHANGELOG-4QvENGRY.js","./assets/CompRules-CuOdxH6G.js","./assets/DataTab-B60FeL7I.js","./assets/DeckChronicle-BA5Fkx2r.js","./assets/DeckSelect-WpfJCgpO.js","./assets/DiagBox-B8DF0A46.js","./assets/GameTab-BWlqyimp.js","./assets/GlossaryPanel-CChfTT5T.js","./assets/GuidedTour-F-nhsoIU.js","./assets/HistoryTab-U8EgwosG.js","./assets/HomeStoragePlan-D7GPRFC_.js","./assets/LimitedGames-DwlIKdeA.js","./assets/ListsView-DmAeigHm.js","./assets/LoadoutTab-BW_GB7R5.js","./assets/ManageTab-Bi1N6rjn.js","./assets/MoxIdeas-ChIOgCIO.js","./assets/PlaygroupTab-B1eUoNYJ.js","./assets/ProxyCards-zW6DhNX5.js","./assets/RecordTabs-D3hcv3kS.js","./assets/ReleaseNotes-Cyk5c-Hl.js","./assets/RosterTab-D9ZaveNQ.js","./assets/SettingsTab-DL8d1enF.js","./assets/StatsTab-Dcj00Crn.js","./assets/TabletopView-C4cT_FZA.js","./assets/TodoTab-B94rdlks.js","./assets/TournamentPanel-Bnwx5fqO.js","./assets/UserGuide-CpMHt5Q-.js","./assets/app-CJwtHV8-.js","./assets/components-OXa2uF5q.js","./assets/deckChecks-DEVuAAfB.js","./assets/index-B4c4neG0.js","./assets/kit-gacY4LFi.js","./assets/progress-CIL0Huq6.js","./assets/storage-mgerZ_xo.js","./assets/sync-DNp6WXze.js"];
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
  // the widget's feed changes between builds: never cached, and opening it in
  // a browser must not be kept as the app's offline page
  if (/\/widget\.json$/.test(new URL(req.url).pathname)) return;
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
