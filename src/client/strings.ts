/**
 * User-facing copy, centralised so the app can be translated later (D-021). French only in v1.
 * Code identifiers stay in English.
 */
export const strings = {
  app: {
    name: 'runstat',
    description: 'Analyse de mes séances de course à pied',
  },
  common: {
    yes: 'oui',
    no: 'non',
    unknown: 'inconnu',
    unavailable: 'indisponible',
    loading: '…',
  },
  update: {
    available: 'Nouvelle version disponible',
    reload: 'Recharger',
  },
  home: {
    title: 'runstat',
    milestone: 'Socle technique — jalon M0',
    body: 'Les écrans arriveront après la validation des maquettes sur iPhone (jalon M1).',
    spikesTitle: 'Diagnostics M0',
    platformLink: 'Plateforme : service worker, stockage, Worker',
  },
  spikePlatform: {
    title: 'Diagnostic plateforme',
    intro:
      'Page temporaire du jalon M0 (H-09 à H-12). À ouvrir sur l’iPhone depuis l’écran d’accueil, puis en mode avion.',
    display: 'Affichage',
    standalone: 'Mode standalone (écran d’accueil)',
    online: 'En ligne',
    userAgent: 'Navigateur',
    serviceWorker: 'Service worker',
    swSupported: 'Pris en charge',
    swControlled: 'Page contrôlée par le SW',
    swVersion: 'Version du SW',
    swCaches: 'Caches',
    storage: 'Stockage',
    persisted: 'Stockage persistant',
    requestPersist: 'Demander la persistance',
    usage: 'Utilisé / quota',
    indexedDb: 'IndexedDB',
    launches: 'Ouvertures enregistrées',
    firstSeen: 'Première ouverture enregistrée',
    idbHint: 'Si ce compteur revient à 1 sans raison, iOS a évincé le stockage (H-10).',
    passkeys: 'Passkeys (WebAuthn)',
    platformAuthenticator: 'Authentificateur de plateforme (Face ID)',
    conditionalUi: 'Saisie automatique des passkeys',
    worker: 'Worker Cloudflare',
    serverFn: 'Server function (/_serverFn)',
    apiRoute: 'Route API (/api)',
    bindings: 'Bindings KV, R2, Queue',
    tokenLabel: 'Jeton SPIKE_TOKEN',
    probe: 'Tester les bindings',
    probeDisabled: 'Endpoints de spike désactivés (secret SPIKE_TOKEN absent)',
    probeUnauthorized: 'Jeton refusé',
    error: 'erreur',
  },
} as const
