// Climpy: faz o app abrir sem internet. Páginas e código: tenta a rede primeiro (assim as
// atualizações aparecem na hora) e usa a cópia guardada se estiver sem sinal.
// Fontes e ícones: usa a cópia guardada. Mude VERSAO quando trocar fontes ou ícones.
const VERSAO = "climpy-v1";
const ARQUIVOS = [
  "./", "index.html", "app.js", "manifest.webmanifest", "privacidade.html", "termos.html",
  "fonts/nunito-500.woff2", "fonts/nunito-700.woff2", "fonts/nunito-900.woff2",
  "icons/icon-192.png", "icons/icon-512.png", "icons/favicon.svg"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(/\/(fonts|icons)\//.test(u.pathname) ? primeiroGuardado(r) : primeiroRede(r));
});

async function primeiroGuardado(r) {
  const c = await caches.open(VERSAO), g = await c.match(r);
  if (g) return g;
  const n = await fetch(r);
  if (n.ok) c.put(r, n.clone());
  return n;
}

async function primeiroRede(r) {
  const c = await caches.open(VERSAO);
  try {
    const n = await fetch(r);
    if (n.ok) c.put(r, n.clone());
    return n;
  } catch (erro) {
    const g = await c.match(r, { ignoreSearch: true });
    if (g) return g;
    if (r.mode === "navigate") {
      const i = await c.match("index.html");
      if (i) return i;
    }
    throw erro;
  }
}
