# Sikkerhedsgennemgang 28. november 2026

## Status

Der er fundet afhængighedsversioner med kendte advisories. Det er ikke dokumentation for, at Sharedrive eller en server er kompromitteret, eller at alle advisories kan udnyttes i Sharedrives konkrete kode. Ingen afhængigheder blev opdateret under gennemgangen.

OSV blev forespurgt på 1.097 versioner fra `frontend/package-lock.json`, `frontend/suite/package-lock.json`, `services/mailcow/package-lock.json` og versionerne i `backend/go.mod`. Resultatet er et øjebliksbillede: kontrollér advisories og rettede versioner igen ved opdatering. Flere advisories kan vedrøre samme pakke eller samme grundlæggende fejl; Go-advisories kan desuden forekomme både med GO- og GHSA-id.

## Prioriterede fund

- **PDF.js:** `pdfjs-dist` 5.7.284 benyttes i `frontend/src/components/files/renderers/PDFRenderer.tsx`. [GHSA-hq66-cqwq-w95j](https://github.com/advisories/GHSA-hq66-cqwq-w95j) beskriver mulig JavaScript-kørsel ved en ondsindet PDF under bestemte konfigurations- og CSP-betingelser og angiver rettelse i 6.2.108. Undersøg om betingelserne gælder den anvendte integration; et versionsskift til 6 er et større skift, som skal afprøves.
- **WebP-billeder:** `golang.org/x/image` 0.38.0 bruges til WebP-dekodning. [GO-2026-6222](https://pkg.go.dev/vuln/GO-2026-6222) beskriver mulig hukommelsesudtømning ved særligt udformede VP8L-billeder; den konkrete rettelse er 0.45.0. Undersøg også de øvrige advisories for pakken og test billedvisning og scanning.
- **Mailcow HTTP-klient:** `undici` 7.16.0 i `services/mailcow/package-lock.json` bruges af Mailcow-servicen. [GHSA-qrxm-fqhp-jwvm](https://github.com/advisories/GHSA-qrxm-fqhp-jwvm) beskriver et muligt procesnedbrud fra en ondsindet HTTPS-server via TLS 1.2; rettet fra 7.30.1. Der er flere advisories for versionen; test Mailcow, SOGo og kompatibilitet efter opdatering.
- **PostgreSQL-driver:** `github.com/jackc/pgx/v5` v5.7.2 har flere advisories. [GO-2026-5004](https://pkg.go.dev/vuln/GO-2026-5004) beskriver SQL-placeholder-forveksling under bestemte betingelser og angiver rettelse i 5.9.2. Undersøg relevante SQL-kald og øvrige advisories, og test databasefunktionerne efter opdatering.
- **HTML-rensning:** frontendens lockfil indeholder `dompurify` 3.4.7 med flere advisories. [GHSA-55q2-fjhq-7xh7](https://github.com/advisories/GHSA-55q2-fjhq-7xh7) kræver eksempelvis specifik `IN_PLACE`- og hook-brug; udnyttelighed er ikke fastslået. Mail-suite har en separat lockfil med 3.5.0. Kontrollér alle advisories og begge afhængighedstræer.
- **Andre frontendpakker:** `@xmldom/xmldom` 0.7.13, `fflate` 0.8.2, `seroval` 1.5.4 og `zod` 3.25.76 har versionstræf i OSV. Undersøg, hvilke afhængigheder der trækker dem ind, og hvilke kodeveje der bruges; `epubjs` er en relevant del af frontendens EPUB-visning. Flere kræver særskilt vurdering af kompatibilitet og angrebsbetingelser.
- **Øvrige Go-pakker:** OSV fandt advisories for `github.com/go-chi/chi/v5`, `golang.org/x/crypto`, `golang.org/x/net`, `github.com/google/cel-go`, `github.com/klauspost/compress`, `go.opentelemetry.io/otel`, `google.golang.org/grpc`, `github.com/go-viper/mapstructure/v2` og `golang.org/x/text`. Kontrollér konkrete versioner, rettelser og anvendte funktioner med `govulncheck`. Sharedrive bruger egen RealIP-middleware; chi-advisory om `ClientIPFromXFF` er derfor ikke i sig selv bevis for, at denne kodevej bruges.
- **Byg og test:** OSV gav også træf på udviklingsafhængigheder, bl.a. Vite, Vitest, Babel, `brace-expansion`, `js-yaml`, `minimatch`, `postcss`, `sharp` og `undici`. Vurder eksponering i udvikling og CI og opdatér på en testet måde.

## Byggeproces og forsyningskæde

Hoved-frontendens Docker-build bruger `npm install --prefer-offline`, mens Mail-suite og Mailcow-servicen bruger `npm ci --ignore-scripts`. CI indeholder også `npm ci` og `npm install`. Gennemgå reproducerbarhed, lockfiler, installationsscripts, image-tags og automatiseret scanning af pakker og containerimages. Ændringer i CI/CD kræver særskilt udtrykkelig anmodning efter repositoryets leveringspolitik.

Kendte angreb på npm-pakker viser, at versionsopdatering alene ikke dokumenterer fravær af skadelig kode. Se [CERT/CC's gennemgang af npm-forsyningskædeangreb](https://kb.cert.org/vuls/id/534320). Sammenlign pakker og versioner med relevante kompromitteringslister, og undersøg ved konkrete træf buildmiljøets logs og credentials. Gennemgangen har ikke påvist kompromittering.

## Begrænsninger og næste skridt

- Ingen lokal `npm`, Go eller Docker var tilgængelig i PATH. `npm audit`, `govulncheck`, container-scanning, builds og tests blev derfor ikke kørt.
- OSV-versionsmatch bekræfter ikke, at sårbare funktioner kan nås, eller at de anvendte betingelser er opfyldt. Go-standardbiblioteket, alle transitive Go-moduler i det faktisk byggede program, containerens OS-pakker, det deployerede image og historiske kompromitteringer er ikke dækkende undersøgt.
- Fremskaf et egnet byggemiljø. Kontrollér aktuelle advisories og direkte og transitive afhængigheder; opdatér i mindre grupper og kør relevante tests, build og sikkerhedsscanninger. Test derefter funktionelt på testserveren før eventuel promotion.
