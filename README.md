# Watchezz

## Élesítéskor
Lásd a csomag `egyeb/OLVASSEL.txt` fájlját.

## 1.16
Firebase Console → Firestore Database → Rules: a meglévő szabályokhoz (a `match /databases/{database}/documents { … }` blokkon **belül**) add hozzá ezt, majd **Publish**. Enélkül a nyilvános profiloldal nem működik.

```
match /public/{uid} {
  allow get: if true;
  allow create, update: if request.auth != null && request.auth.uid == uid;
  allow delete: if request.auth != null && (request.auth.uid == uid ||
    request.auth.uid == get(/databases/$(database)/documents/config/admin).data.uid);
}
```

Utána töltsd fel az összes fájlt (új: `u.html`, `js/sort.js`, `js/lists.js`, `js/pub.js`, `js/qr.js`, `js/cutout.js`).

## Frissítés élesítése
1. Firebase Console → Firestore Database → Rules: másold be a `firestore.rules` tartalmát, majd **Publish**.
2. Töltsd fel a fájlokat a tárhelyre (index.html, sw.js, privacy.html).

Új gyűjtemények: `chats/{id}/msgs`, `cstories`, `votes`, `clikes`. Összetett index nem szükséges.

## 2.0 – teendők élesítéskor (fontos a sorrend)
1. Firestore → Rules: az új `firestore.rules` → **Publish**. Enélkül a kék pipa, a tiltás és a vezérlés nem működik.
2. Ellenőrizd, hogy létezik a `config/admin` dokumentum, `uid` mezővel (a saját azonosítód: Beállítások alja). Ez adja az admin jogot és az arany pipát. Csak a Console-ból írható.
3. Töltsd fel: `index.html`, `sw.js`.

Új gyűjtemények: `badges`, `bans`, `warnings`; új config dokumentumok: `app`, `featured`, `broadcast`.

Ikonok: Iconsax (https://iconsax.io) ingyenes készlet, az appba építve. Külön ikoncsomagként nem adhatók tovább.
