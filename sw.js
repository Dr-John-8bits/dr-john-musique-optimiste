/* La projection sans internet.
   Une fois la page installée dans Chrome, ce petit programme garde une copie de la page
   et de tout ce qu'il lui faut. À chaque ouverture : d'abord le réseau, pour avoir la
   dernière version ; s'il ne répond pas en deux secondes et demie (pas de connexion,
   wifi capricieux), la copie. Il ne s'occupe que de la projection, pas du site. */

const CACHE = 'drjohn-projection';
const FICHIERS = [
  'projection.html',
  'data/morceaux.js',
  'assets/pochette-album.jpg',
  'assets/jost-700.woff2',
  'projection.webmanifest',
  'assets/icone-192.png',
  'assets/icone-512.png',
];

self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', ev => ev.waitUntil(self.clients.claim()));

const attendre = ms => new Promise(ok => setTimeout(ok, ms));

self.addEventListener('fetch', ev => {
  const req = ev.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;   // la pochette de secours sur Bandcamp : pas de copie
  url.search = ''; url.hash = '';                                        // projection.html?scene=… : la même copie
  const cle = url.href;
  // une bonne réponse : ni erreur (404, panne du site), ni redirection (le portail d'un wifi de salle)
  const bonne = rep => rep.ok && !rep.redirected;
  const reseau = fetch(req).then(rep => {
    if (bonne(rep)) { const double = rep.clone(); caches.open(CACHE).then(c => c.put(cle, double)); }
    return rep;
  });
  ev.waitUntil(reseau.catch(() => {}));                                  // la copie se met à jour, même si on a répondu avec l'ancienne
  ev.respondWith(caches.match(cle).then(copie => copie
    ? Promise.race([reseau.then(rep => (bonne(rep) ? rep : copie), () => copie), attendre(2500).then(() => copie)])
    : reseau));
});
