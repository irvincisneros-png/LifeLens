# LifeLens asset manifest

Build identity: `1.0.0-rc.3`

Manifest prepared: 20 July 2026 (Australia/Sydney)

Disposition: pre-release evidence only. Asset provenance has been checked where stated below; no human science, accessibility, safety, cultural or classroom review is implied by this manifest.

## Scope and verification method

This manifest covers files intentionally bundled with the site and the code-native visual material used by the released learning routes. It is not an assertion that every source claim has received human sign-off. File hashes use SHA-256. The canonical machine-readable record for the six authentic micrographs is [`src/data/microscope-assets.ts`](src/data/microscope-assets.ts); the app verifies their deployed hashes before showing them.

Finder metadata files named `._*` are operating-system sidecars and are not product assets or release inputs.

## Authentic microscope images

| Deployed file | Repository original | Creator / source | Licence | Processing and checksum status | Review status |
| --- | --- | --- | --- | --- | --- |
| `public/specimens/onion-epidermis.jpg` | `assets/source/onion-epidermis-original.jpg` | loganrickert / OpenFlexure Microscope, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Onion_Epidermis_Cells_W.M._40x_-_269.jpg) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | Proportional resize and JPEG recompression only. Original `411d851b…643e6331`; deployed `f6ebc3f5…4eec46eb`. | Provenance checked; science-teacher review pending. |
| `public/specimens/cheek-cells.jpg` | `assets/source/cheek-cells-original.jpg` | Aholderfield, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Microscopic_Image_of_Human_Cheek_Cells.jpg) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Proportional resize and JPEG recompression only. Original `7274f3ce…94b54842`; deployed `602a4cf1…c7913111`. | Provenance checked; science-teacher review pending. |
| `public/specimens/fungal-hyphae.jpg` | `assets/source/fungal-hyphae-original.png` | CDC / Dr Libero Ajello, [CDC PHIL 20210](https://phil.cdc.gov/Details.aspx?pid=20210) | Public domain | Proportional resize and PNG-to-JPEG conversion only. Original `18fdd3ed…f62cf04df`; deployed `6b5de080…275802131`. | Provenance checked; science-teacher review pending. |
| `public/specimens/ecoli-sem.jpg` | `assets/source/ecoli-sem-original.jpg` | CDC / Evangeline Sowers and Janice Haney Carr, [CDC PHIL 7136](https://phil.cdc.gov/Details.aspx?pid=7136) | Public domain | Unmodified low-resolution derivative. Original/deployed `58c19df4…96460c43`. It is SEM reference material, not a school light-microscope view. | Provenance checked; science-teacher review pending. |
| `public/specimens/paramecium.jpg` | `assets/source/paramecium-original.jpg` | Cucumberkvp, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Paramecium_Bursaria.jpg) | Public domain | Unmodified source file. Original/deployed `c980fd7a…993bbd08`. | Provenance checked; science-teacher review pending. |
| `public/specimens/nanoflagellate-scale.jpg` | `assets/source/nanoflagellate-original.jpg` | Sei Suzuki-Tellier, Anders Peter Andersen and Thomas Kiørboe, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Phase-contrast-micrographs-of-nanoflagellates(a%2Be).jpg) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Crop to the authentic phase-contrast panel; no resize or recolouring. Original `5e199ba4…fafb078f`; deployed `160f9f03…86fe1a8fe`. The source scale bar remains visible. | Provenance checked; instructional mapping and science-teacher review pending. |

Ellipses in this table abbreviate the full hashes recorded in `src/data/microscope-assets.ts`; release checks compare the complete values.

## Code-native visual material and source-scoped datasets

The following are original React, HTML and CSS presentation models or semantic diagrams. They are not photographs, field observations, organism-identification evidence, scale drawings, or copies of third-party diagrams. Their scientific wording is bounded by the adjacent provenance record and remains pending human science review unless that record says otherwise.

| Learning material | Code surface | Provenance / rights record | Rights and review disposition |
| --- | --- | --- | --- |
| Cell theory, scale, compare, organelles, processes, specialisation and organisation models | `src/components/CellTheoryScaleWorkspace.tsx`, `CellCompareWorkspace.tsx`, `CellOrganellesWorkspace.tsx`, `CellProcessesWorkspace.tsx`, `CellSpecialisationWorkspace.tsx`, `CellOrganisationWorkspace.tsx`, `CellModelExplorer.tsx`, `OrganisationExplorer.tsx`, `ProcessFlowExplorer.tsx` | `src/data/cell-theory-provenance.json`, `cell-compare-provenance.json`, `cell-organelles-provenance.json`, `cell-processes-provenance.json`, `cell-specialisation-provenance.json` | Original LifeLens code-native educational models; no third-party visual asset is redistributed. Human science review pending. |
| Living-things evidence diagrams and claim set | `src/components/LivingEvidenceWorkspace.tsx` | `src/data/living-evidence-provenance.json` | Original semantic/CSS presentation of paraphrased source claims; no source media or extended wording copied. Human science review pending. |
| Classification, taxonomy and key activities | `src/components/ClassificationPurposeWorkspace.tsx`, `ClassificationCompareWorkspace.tsx`, `ClassificationTaxonomyWorkspace.tsx`, `ClassificationKeysWorkspace.tsx` | `src/data/classification-compare-provenance.json`, `taxonomy-provenance.json`, `key-provenance.json` | Original interface and bounded teaching dataset. Source cards retain URLs, dates and applicable attribution notes. Human science review pending. |
| Lake Illawarra habitat activity | `src/components/HabitatInvestigationWorkspace.tsx` | `src/data/illawarra-habitat-provenance.json` | Original atmospheric CSS panorama plus three accessible data-native SVG/HTML species teaching schematics (grey mangrove, swamp oak and little tern). The diagrams are explanatory form models—not photographs, field observations, diagnostic images or presence evidence—and each has an equivalent precise text description and source scope. No third-party organism media is bundled. Human science review pending. The superseded Badu research note is retained only as a non-production decision record and is not a release source. |
| Eastern grey kangaroo dossier evidence map | `src/components/KangarooDossierWorkspace.tsx` | `src/data/kangaroo-dossier-provenance.json` | Original LifeLens schematic, with paraphrased source-scoped labels. It is not a photograph, field observation, identification tool or scale drawing. Human science review pending. |

## Product and offline assets

| File | Purpose | SHA-256 | Provenance / licence |
| --- | --- | --- | --- |
| `public/icon-192.png` | PWA icon | `250910253562e90fc1f9bb2f67ffd6b9638df42c78ff4111a89543ff22632b18` | Original LifeLens product icon bundled with the source. No human brand/accessibility review implied. |
| `public/icon-512.png` | PWA icon | `44bdf1751396b56a94ff2d610d7141ff49be8a502c33dfee66f2720d5542b92d` | Original LifeLens product icon bundled with the source. |
| `public/icon-maskable-512.png` | Maskable PWA icon | `3cae4440ede3ecb89259ab85b49945f09657f8087786d583e3d21391bda4a648` | Original LifeLens product icon bundled with the source. |
| `public/manifest.webmanifest` | PWA manifest | `0916692b6971e154175f857f4c41260237a9df910260cce06170394d31db3dd6` | Project configuration, not a scientific source. |
| `public/sw.js` | Service worker | `867a6b6a81566e7fd22c7016ec91bc3dce3c1efb0a204be22959db12585b0bd1` | Project code, not a scientific source. |
| `public/images/classification-atlas-v1.png` | Twelve-panel visual specimen atlas for the 3.1.2 mini-game | `500210b687b611419afd5c0ba9d3ca4e726e45ed1132ae173b99a711b20d9e0e` | Original project illustration generated with the built-in OpenAI image tool. It is a teaching visual, not a photograph, observation record or identification authority; human science review remains pending. |
| `public/images/sorting-specimens-v1.png` | Twelve-panel item atlas matching the familiar living things used in the 3.1.2 sorting rounds | `c0c93bda8eebf95219de5e9c6a4a40c70c658fcaf04c6439db6121749521f66c` | Original project illustration generated with the built-in OpenAI image tool on 24 July 2026. It is a recognition aid for supplied card facts, not a photograph, field observation, scale reference or identification authority; human science review remains pending. |
| `public/images/taxonomy-atlas-v1.png` | Four-panel Australian animal atlas for the 3.1.3 taxonomy mini-game | `3490154b7edb863fcbc195dca5bf848bf8666ec199fc7f081ac38124c23021ca` | Original project illustration generated with the built-in OpenAI image tool. It supports visual grouping only and is not taxonomic evidence, a diagnostic image or a field observation; human science review remains pending. |

## Exclusions and release controls

- No generative-media asset is relied on as scientific evidence.
- No 3.1.7 content, media, route, or substitute is bundled. It remains explicitly deferred.
- Browser-cache copies and build output are derivative packaging, not separate source assets.
- Before publication, rerun asset validation, review the source records above, and obtain the outstanding named human reviews recorded in `SCIENCE_REVIEW.md` and `TEST_PLAN.md`.
