# Watchezz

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
