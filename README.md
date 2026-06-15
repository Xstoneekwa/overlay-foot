# Overlay Match — Xstone Ekwa

Overlay foot **vertical et transparent** pour OBS : barre de score, chrono qui tourne,
possession + tirs, et compositions qui défilent. Données via **API-Football** (côté serveur,
clé cachée). Pensé pour être chargé comme **source navigateur** dans OBS, puis envoyé vers
TikTok LIVE Studio via la caméra virtuelle.

> Pas de logo d'équipe ni de photo de joueur (images protégées). Drapeaux dessinés en CSS,
> compos en texte. C'est volontaire : tout est original + animé, pour ne pas déclencher la
> détection « contenu reproduit » de TikTok.

---

## 1. Installer

```bash
npm install
cp .env.local.example .env.local   # puis colle ta clé dans FOOTBALL_API_KEY (ou laisse vide)
npm run dev
```

Ouvre : **http://localhost:3000/overlay/123?mock=1**

- `?mock=1` → données de démo (BEL–EGY), aucune clé requise. Idéal pour valider le rendu.
- `?guides=1` → affiche les contours des zones (pour caler le placement). À retirer en live.

Exemple combiné : `http://localhost:3000/overlay/123?mock=1&guides=1`

---

## 2. Brancher les vraies données (API-Football)

1. Crée un compte sur https://dashboard.api-football.com et récupère ta **clé API**.
   (Plan **Pro à 19 $/mois** recommandé — 7 500 req/jour, largement suffisant. Le plan
   gratuit 100 req/jour sert surtout aux tests, et est limité aux saisons passées.)
2. Colle la clé dans `.env.local` :
   ```
   FOOTBALL_API_KEY=ta_cle_ici
   ```
3. Trouve l'**ID du match** (`fixtureId`) que tu commentes :
   - via l'endpoint `GET /fixtures?live=all` (matchs en cours) ou
     `GET /fixtures?date=2026-06-15` (matchs du jour),
   - le champ `fixture.id` est ton `fixtureId`.
4. Ouvre `http://localhost:3000/overlay/{fixtureId}` (sans `?mock=1`).

Si la clé est absente ou l'API renvoie une erreur, l'overlay bascule automatiquement sur
les données mock (il ne disparaît jamais à l'écran).

---

## 3. Déployer sur Vercel (gratuit, pas de domaine requis)

1. Pousse le dossier sur un repo GitHub.
2. Sur https://vercel.com → **New Project** → importe le repo.
3. Dans **Settings → Environment Variables**, ajoute `FOOTBALL_API_KEY`.
4. Deploy. Tu obtiens une URL du type `https://ton-projet.vercel.app`.

Ton overlay live : `https://ton-projet.vercel.app/overlay/{fixtureId}`

(Un domaine perso est optionnel — l'URL `.vercel.app` suffit pour OBS.)

---

## 4. Réglages OBS (source navigateur)

Ajoute une **source navigateur** :

- **URL** : `https://ton-projet.vercel.app/overlay/{fixtureId}`
- **Largeur** : `1080`
- **Hauteur** : `1920`
- ✅ Laisse le fond transparent (la page est déjà en `background: transparent`).
- Place cette source AU-DESSUS de ta caméra.
- Ajoute ta source **TikFinity** par-dessus, dans la zone laissée vide (vers le milieu-bas).

Puis : OBS compose caméra + overlay + TikFinity → sortie **caméra virtuelle** → LIVE Studio.

### Deux façons de placer les blocs

**Mode A — tout en un (placement figé).** Une seule source navigateur :
`/overlay/{fixtureId}` → les 3 blocs sont déjà positionnés. Pour les bouger, édite les
valeurs `top-[...]` dans `app/overlay/[fixtureId]/Overlay.tsx`.

**Mode B — blocs séparés (déplaçables à la souris dans OBS).** Une source navigateur PAR bloc.
Tu glisses chacune où tu veux (ex. la possession en bas de ton image) :

| Bloc | URL |
|------|-----|
| Score + chrono | `/overlay/{fixtureId}/score` |
| Possession + tirs | `/overlay/{fixtureId}/stats` |
| Compositions | `/overlay/{fixtureId}/lineups` |

Pour chaque source, mets une largeur ~`1020` et une hauteur adaptée (score ~180, stats ~210,
compos ~360), fond transparent. Tu positionnes/redimensionnes ensuite chaque bloc à la souris
dans OBS. (Ajoute `?mock=1` pour tester en démo.)

---

## 5. Régler le placement

Tout le positionnement vertical est dans `app/overlay/[fixtureId]/Overlay.tsx`
(valeurs `top-[...]`). Utilise `?guides=1` pour voir les zones et ajuster :
- barre de score, stats, compos en haut (jamais couvertes par les commentaires) ;
- zone TikFinity au milieu-bas ;
- bas de l'écran laissé libre pour les commentaires/cadeaux TikTok.

---

## Structure

```
app/
  layout.tsx                     racine
  globals.css                    fond transparent + keyframes (défilement, pulse)
  overlay/[fixtureId]/page.tsx   page serveur (lit fixtureId + flags)
  overlay/[fixtureId]/Overlay.tsx  client : polling + layout 1080x1920
  api/match/[fixtureId]/route.ts route serveur : fetch + cache + clé cachée + mock
components/
  ScoreBar.tsx                   score + drapeaux CSS + chrono
  MatchClock.tsx                 chrono qui tourne en local
  StatsPanel.tsx                 possession + tirs
  LineupTicker.tsx               compos défilantes (texte, sans photo)
lib/
  apiFootball.ts                 types, fetch API-Football, parsing, données mock
```
