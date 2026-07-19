# LifeLens Year 7 Cells & Classification — Science Contract

## Review status

This is the Stage 0 scientific contract, not teacher sign-off. It defines the rules that engines, content, assets and tests must satisfy before a route can be exposed. Source assets, taxa and cultural content remain unapproved until their individual provenance and review records are complete.

## 1. Microscope contract

### Optical and scale rules

- The initial eyepiece is fixed at **10×**. Supported objectives are **4×, 10× and 40×**, producing total magnifications of **40×, 100× and 400×**.
- `totalMagnification = eyepieceMagnification × objectiveMagnification`. Internal values remain exact; the UI does not invent decimal precision.
- Magnification and resolution are different. Increasing magnification must not reveal detail absent from the source asset or beyond the stated optical/source resolution.
- Each slide has reviewed calibration metadata: source dimensions, represented width/height, units, source magnification or pixel-size calibration, visible features, resolution limit and uncertainty. A slide without adequate calibration may be used for qualitative observation only and must not offer size measurement.
- For a calibrated optical model with the same eyepiece and field number, field-of-view diameter varies inversely with objective magnification: `FOV₂ = FOV₁ × objective₁ / objective₂`. The reference FOV is slide/instrument metadata, not a universal school-microscope constant.
- A specimen estimate based on the field is `estimatedSize = occupiedFraction × fieldOfViewDiameter`. The interface states the measurement axis and rounds to the precision warranted by calibration.
- A scale bar is derived from calibrated specimen-space distance. Screen zoom, responsive resizing and device pixel ratio must not change the value the bar represents.
- At 40× objective, coarse focus is disabled. Attempting it produces a text warning explaining slide/lens risk on a real microscope and moves no state.
- The specimen must be centred within a tested tolerance before objective power can increase. If not centred, the change is refused with guidance; no silent auto-centring.
- Objective change preserves the specimen-space centre, not arbitrary screen coordinates.
- Bacterial specimens are shown at honest scale/resolution. Labels distinguish observed shapes/arrangements from structures inferred from diagrams or other methods.

### Focus and blur model

- Each specimen defines one or more reviewed focal planes in normalised slide depth `[0, 1]`. Focus position is also stored in `[0, 1]`.
- Fine focus changes depth by `0.01` per step. Coarse focus changes it by `0.08` per step only at 4× or 10× objective. Values clamp at the supported ends without wrapping.
- Focus error is the absolute distance between the selected plane and focus position. The visual layer applies a deterministic bounded blur/contrast response. Blur increases monotonically with focus error and the in-focus tolerance narrows as objective power rises.
- The engine exposes semantic states (`far below`, `below`, `in focus`, `above`, `far above`) and a numeric focus-quality value for the non-visual alternative. The accessible description never relies on the blurred image.
- This is an instructional focus model, not a physical point-spread-function or full depth-of-field simulation. It must be labelled as such in model limitations.

### Supported microscope state

| Quantity | Supported range / values | Invalid behaviour |
|---|---|---|
| Eyepiece | 10× in initial release | Other values rejected by schema |
| Objective | 4×, 10×, 40× | Unknown values rejected; state unchanged |
| Focus depth | 0.00–1.00 | Clamp direct control input; reject malformed imported state |
| Stage X/Y | 0.00–1.00 specimen-space coordinates | Clamp UI movement; reject non-finite imported values |
| Illumination | 0–100% | Clamp UI; reject malformed import |
| Contrast | 50–150% of neutral | Clamp UI; reject malformed import |
| Stain/display preset | `natural` plus slide-specific reviewed options | Unsupported preset rejected; `natural` retained |
| Occupied fraction measurement | >0 and ≤1 on one named axis | Empty, zero, >1 or non-finite entries receive error; no result |
| Observation text | 1–2,000 Unicode characters after trimming | Empty evidence cannot be submitted; oversize blocked with count |
| Evidence records | 200 per local profile; 2 MB import cap | Explain limit; retain existing data; never silently discard |

### Microscope invariants

1. Total magnification always equals eyepiece × objective.
2. Field-of-view diameter decreases consistently as objective magnification increases for the same calibration.
3. Scale-bar value remains correct across viewport and display zoom changes.
4. Higher magnification cannot expose an unreviewed source layer or unsupported detail.
5. 40× coarse focus never changes focus state.
6. A refused objective change never changes magnification, position or evidence.
7. Reset returns the selected slide to its documented start state and does not delete submitted evidence unless the user separately confirms evidence reset.
8. A low-graphics or non-visual mode changes presentation only, never scientific results.
9. Generated assets can never carry `evidence`, `micrograph` or `authenticSpecimen` roles.
10. Every visible label is tagged as `observed`, `diagram-inferred` or `not visible with this setup`.

## 2. Specimen-image provenance contract

Every evidentiary microscope or organism asset requires:

- stable asset ID and repository filename;
- creator/institution, title/description and direct source reference;
- licence, required attribution and reuse/derivative permissions;
- download date and original file checksum;
- original dimensions, crop/processing record and retained unmodified source outside the deploy bundle where licensing permits;
- specimen identity and preparation/stain where known;
- magnification, scale or calibration basis and uncertainty;
- visible-feature list, resolution limit and “not visible” warnings;
- `authentic micrograph`, `reviewed scientific illustration`, `licensed photograph`, `data-driven model` or `decorative generated` role;
- science review name/date/status and any cultural review status.

Generated organism images and generated microscope images are prohibited as evidence. Decorative generated art must be separated in the asset schema and cannot be selected by an evidence component. Cropping, recolouring or contrast adjustment must not create or erase evidentiary features; any processing is disclosed.

## 3. Classification and naming contract

### Bounded purpose-of-classification teaching collection (Stage 3 increment)

- The `/classify/purpose` collection is written teaching evidence, not a specimen survey, taxon dataset or feature matrix. Each binary choice means only **“this card records …”** / **“this card does not record …”**. It never claims that a feature omitted from a card is absent from the organism. This protects the required distinction between `unknown/not visible` and absence for the later five-state matrix.
- The four cards use only reviewed broad observations: a Laughing Kookaburra card records wings/feathers; an Eastern Brown Snake card records body scales; an Eastern Blue-tongue Lizard card records thick bony scales in adults; a Common Wombat card records hair/fur. They are not evidence for habitat, diet, danger, rank or relatedness.
- Curator comparison deliberately changes the declared card-record criterion. It demonstrates that informal groupings can differ despite honest work, so criteria and names must be stated. It does not imply one two-group sort is a taxonomic classification.
- Classification is taught as revisable and evidence-based, supporting organisation of diversity, identification, communication and comparison. It is not taught as fixed boxes, a common-name list, or proof of evolutionary relationship from one superficial feature. Similar forms can be misleading; convergent superficial similarity is named as a limitation, not used as a classification conclusion.
- Explanation evidence is valid only when it includes the curated comparison evidence plus explicit organisation, identification and communication reasoning. Empty text, HTML/markup, copied prompt fragments, generic “put things in groups” text, partial keyword lists and stale duplicate saves are not positive evidence.
- Sources checked 17 July 2026: [Australian Museum, “What is classification?”](https://australian.museum/learn/species-identification/ask-an-expert/what-is-classification/) (updated 28 April 2026); [Laughing Kookaburra](https://australian.museum/learn/animals/birds/laughing-kookaburra/), [Eastern Brown Snake](https://australian.museum/learn/animals/reptiles/eastern-brown-snake/) and [Eastern Blue-tongue Lizard](https://australian.museum/learn/animals/reptiles/eastern-blue-tongue-lizard/) pages. The Common Wombat card is restricted to the ordinary mammalian hair/fur teaching statement pending the later audited taxon dataset. URLs and teacher review remain in the release source register before classroom release.

- The required rank path is ordered `kingdom → phylum → class → order → family → genus → species` for the curated course dataset.
- Every implemented teaching taxon has one directly source-checked accepted path for the dated teaching context, source/check date, accepted scientific name, synonyms where recorded and a revision note. Human science review remains pending and is never inferred from the source check.
- A binomial contains exactly two words: genus followed by specific epithet. Genus begins with an uppercase letter; the epithet is lowercase; both words are italicised in display. Handwriting guidance underlines the two words separately.
- Genus abbreviation is accepted only after the full name has appeared in the same student artefact/context and remains unambiguous.
- Common names are never formatted or validated as binomials. The specific epithet alone is never called the species name.
- Normalisation may trim surrounding whitespace and normalise repeated internal spaces. It must not silently repair case, word count, invented taxa or spelling and then mark the answer correct.
- Stage 4 taxonomy sources checked 17 July 2026: Australian Biological Resources Study, Australian Faunal Directory records for [Macropus giganteus](https://biodiversity.org.au/afd/taxa/Macropus_giganteus), [Vombatus ursinus](https://biodiversity.org.au/afd/taxa/Vombatus_ursinus), [Tiliqua scincoides](https://biodiversity.org.au/afd/taxa/Tiliqua_scincoides) and [Pseudonaja textilis](https://biodiversity.org.au/afd/taxa/Pseudonaja_textilis). The checked seven-rank paths are stored claim-by-claim in `src/data/taxonomy-provenance.json`; AFD intermediate ranks are deliberately omitted from assessment. AFD and the current ALA record identify `Macropus giganteus` as accepted; `Notamacropus giganteus` is not substituted. Naming conventions are linked to official ICZN Article 5 and Appendix B. Dataset review status remains `pending` with `reviewedAt: null`.
- Stage 4 living-things sources checked 17 July 2026: Royal Botanic Gardens Kew and USDA for dormant viable seed; FAO sections 4.1/4.2 for viable brine-shrimp cysts; Smithsonian for mineral crystals; NIST for flame/combustion; NASA for robot mechanics; NHGRI for viruses and bacteria; University of Waikato for fungi; AIMS and NOAA for live coral colonies/polyps; FEMS/PMC for bacterial growth; RHS for viable mint cuttings; Plant Communications and Bio-protocol for a provenance-qualified dead leaf; US Department of Energy for a moving vehicle; and OpenStax for plant responses/respiration framing. The exact 12 cases, 42 claims and source links are pinned in `src/data/living-evidence-provenance.json` with SHA-256 `4ac04c0af4c19884125b594da0c7b19ed5cf986a1bbafac29da5d4fba782ada8`. No source media is copied. Dataset review status remains `pending` with `reviewedAt: null`.
- Living-things assessment treats evidence as a body: dormant viable seed/cyst, fresh mushroom, live coral polyps, bacterium and viable mint cutting are living; the provenance-qualified senesced membrane-damaged leaf is once-living; crystal, flame, robot and moving vehicle are never-living; virus is the sole boundary/extension case. Unknown is never silently converted to absence. Virus cannot be selected for CER. A valid CER must use multiple supported observations, independent wording and an explicit limitation; practice-only worked reasoning cannot earn saved evidence.
- The structural-feature matrix distinguishes `observed`, `inferred`, `classification decision`, `unknown/not visible` and `uncertain`.
- The curated feature matrix supports identification/comparison; it does not claim to reconstruct modern evolutionary relationships.

### Dichotomous-key validation

A releasable key must satisfy all of these rules:

1. Every decision node has exactly two alternatives.
2. The alternatives address the same defined, observable feature.
3. Alternatives are mutually exclusive for every specimen in the declared set.
4. Together they are exhaustive for that declared set.
5. Every branch points to an existing node or exactly one terminal specimen; no orphan, cycle or unreachable node exists.
6. Every declared specimen resolves exactly once and no undeclared specimen is silently accepted.
7. Thresholds and units are supplied for size terms; undefined “large”, “small”, “long” or similar subjective terms fail validation.
8. Geographic, behavioural, seasonal or hidden anatomical facts cannot be used unless the supplied evidence explicitly shows them and the activity declares that evidence source.
9. Empty text, identical alternatives, ambiguous double matches and malformed imports fail with node-specific feedback.
10. Automated execution of the key against the complete fixture set must pass before publication.

The key engine operates only within its declared specimen set. A successful path is not a universal identification claim.

## 4. Cell-model contract

- Cell diagrams and 2.5D/3D models are reviewed teaching models, not microscope images and not to scale unless an explicit scale is shown.
- The core shared plant/animal structures are cell membrane, cytoplasm, nucleus containing DNA and mitochondria. Chloroplasts, a cellulose cell wall and a large permanent vacuole are shown where appropriate for the selected plant cells; no claim is made that every plant cell has visible chloroplasts.
- Fungal models include only reviewed comparison depth and must not be rendered as plant cells with chloroplasts. Bacterial models lack a membrane-bound nucleus and are not described as tiny animal cells.
- Organelles do not remain at decorative fixed positions in a way that implies real cells are static. Shape diversity is shown or explicitly stated.
- “Nucleus containing DNA” is preferred to “brain of the cell”. The cell membrane is a selective boundary at introductory depth, not an impermeable wall.
- Mitochondria are associated with cellular respiration and transfer of energy from food molecules for cell activities; they do not “make energy”. Chloroplasts are associated with photosynthesis; plants also respire.
- Process animations separate matter inputs/outputs from energy transfer and state that real processes have many steps.
- Organisation chains distinguish organelle → cell → tissue → organ → organ system → organism. Not every example needs every rank, but no item may be assigned to an incompatible level.
- Specialised-cell explanations must connect a named structural feature to how it supports a function; teleological “because it needs to” feedback is insufficient.

### Cell-data invariants

1. No structure is assigned to an incompatible core cell type.
2. Every organelle record has a reviewed occurrence scope, function and model-limitation note.
3. Every specialised cell maps to valid tissue/organ context or is explicitly marked as a free-living single cell.
4. Photosynthesis is never assigned to an animal cell; cellular respiration is not omitted from plant cells.
5. Diagram labels never imply visibility in a source micrograph unless that asset's review record supports the claim.
6. Low-graphics and non-visual alternatives expose the same structure/function data and assessment outcomes.

### Stage 5 cell-theory/scale slice

- The released route is limited to the three core statements: living things are made of one or more cells; cells are the basic units of structure and function; and cells arise from pre-existing cells. It does not present a historical proof or a complete account of modern cell biology.
- The organism → tissue → cell → mitochondrion ordering is a containment model. Its displayed values are order-of-magnitude references only; it does not claim that every cell or mitochondrion has one fixed size, nor that a mitochondrion is a cell.
- Sources checked 18 July 2026 are pinned in `src/data/cell-theory-provenance.json`: OpenStax Biology 2e, “4.1 Studying Cells” and “4.2 Prokaryotic Cells”. Review status is `pending` with `reviewedAt: null`; automatic tests do not substitute for human science, accessibility or classroom review.
- A valid saved explanation must independently state all three meanings and a model limitation. It rejects “every organism is one cell”, spontaneous-origin statements, and organelle-as-cell shortcuts. Practice-only worked reasoning locks evidence saving until a full reset.

### Stage 5 cellular-process slice

- The released process model separates matter inputs and outputs from energy transfer: matter is rearranged, while energy is transferred and transformed rather than created.
- Photosynthesis is located in chloroplasts and cellular respiration in mitochondria. Plant cells are represented as carrying out respiration as well as photosynthesis; animal cells respire but do not photosynthesise.
- OpenStax sources and claim mappings checked 18 July 2026 are pinned in `src/data/cell-processes-provenance.json` with SHA-256 `6073104358c9e1c427b3308acb5eb7b40861421d0179e769865a96a4e3a9cced`. Review status remains `pending` with `reviewedAt: null`; automated checks do not substitute for human review.
- The semantic table/select model is the complete interaction path. Saved process-map and independent misconception-correction records are separate; viewing the practice-only example locks independent saving until reset.

## 5. Living things and adaptation contract

- Evidence for life is considered as a body of characteristics, not a one-clue checklist. Movement alone is insufficient; an individual need not visibly reproduce; dormant organisms may remain living; once-living is distinct from never-living.
- Viruses are labelled as a boundary/extension case and are not used to invalidate the introductory classroom model.
- Adaptation explanations use evidence and avoid purpose-driven change. At this level, an adaptation is introduced as an inherited feature that suits conditions and may support survival/reproduction.
- A virtual habitat uses a stated Australian location, authoritative condition/organism sources and source dates. Generated scenery is atmosphere only; organism evidence is licensed/reviewed.
- The application does not infer adaptation merely from co-occurrence. Students must distinguish observation, plausible inference, supporting source and uncertainty.

## 6. Practical safety and ethical notes

- The app never states or implies that a virtual investigation replaces practical work, teacher supervision, PPE, school risk assessment or approved procedures.
- Real microscope guidance includes carrying with two hands, starting on low power, centring before increasing power, careful stage/lens clearance, no coarse focus at high power, safe slide handling and teacher instructions for stains or biological material.
- Prepared slides and any fresh material remain subject to school procedures. The app gives no culturing, medical sampling or unsafe specimen-collection instructions.
- Student exports are anonymous by design. Do not request names, photos, health information or free-text personal details.
- Aboriginal and Torres Strait Islander content uses only public, attributable, appropriately authorised knowledge for a specific context; no generated people, designs, Country, stories or cultural depictions.

## 7. Accessibility equivalence

- Every Canvas/SVG/WebGL microscope or cell scene has an adjacent semantic table/text representation of the same scientific state, controls, data and result.
- Stage movement, drawing, sorting, Venn placement, hierarchy building and key construction all have non-drag alternatives using buttons, selects, lists or structured forms.
- Focus quality, centring, selected objective, total magnification, field of view, illumination, errors and successful evidence saves are announced concisely through status regions; no rapid continuous announcements.
- Colour, blur, sound, motion and spatial position are never the only carriers of meaning.
- Reduced motion and low graphics change rendering only. Keyboard/pointer/non-visual paths share validators and evidence schemas so scoring cannot diverge.
- Scientific drawing accepts a structured observable-feature diagram as an equivalent non-visual artefact; it is assessed against the same title, scale/magnification, observed features, labels and uncertainty criteria.

## 8. Failure and fallback behaviour

| Failure | Required behaviour | Scientific integrity rule |
|---|---|---|
| Canvas unavailable | Render semantic image/table controls and observations | Same state, calibration and validators; do not call a static image a simulator |
| WebGL unavailable | Use 2D SVG/HTML or structured model table | Same structure/function content; no changed answers |
| Asset missing/corrupt | Block that specimen, identify it as unavailable and offer another reviewed specimen | Never substitute decorative/generated art |
| Calibration absent | Disable size estimate/scale measurement with explanation | Qualitative observation may continue; no invented scale |
| Storage unavailable/quota exceeded | Continue in session memory, show persistent warning and enable immediate export | Never claim saved persistence; never discard silently |
| Service worker unavailable | Continue online and explain offline installation is unavailable | No scientific content changes |
| Imported state invalid/oversize | Reject before merge, report actionable field errors and retain current data | No silent coercion, prototype keys or partial trusted import |
| Renderer error | Error boundary offers retry, reset-view and semantic alternative | Submitted evidence remains unless user confirms deletion |
| Print/export failure | Keep local evidence and provide copyable semantic summary | No success message until a file/print action is actually initiated |
| JavaScript route error | Accessible error page with safe home link and retry | No blank screen or exposed placeholder route |

## 9. Misconception regression set

Tests and reviewed feedback must explicitly reject or correct:

- “More magnification always means more detail.”
- “All organelles can be seen through a school light microscope.”
- “Bacteria are tiny animal cells.”
- “Mitochondria make energy.”
- “Plants do not respire” and “plants get food from soil.”
- “All plant cells are rectangular and all animal cells are round.”
- “Movement proves something is alive.”
- “Every individual living thing must reproduce.”
- “Organisms changed because they needed to adapt.”
- “Classification is fixed and only about putting things in boxes.”
- “The second word of a binomial is the full species name.”
- “A dichotomous key can use a feature that the user cannot observe.”
- “An organelle is a cell” or “a tissue is an organ.”
- “A virtual prepared-slide activity counts as the practical investigation.”

## 10. Required human decisions and sign-off

- [ ] Science teacher approves microscope calibration model, supported objectives and focus teaching language.
- [ ] Science teacher reviews every slide's identity, preparation, visible-feature claims, scale and resolution limits.
- [ ] Science teacher approves taxon dataset, accepted names, rank paths and review dates.
- [ ] Science teacher approves cell/process/specialisation records and misconception feedback.
- [ ] Teacher selects school drawing convention, practical slides and safety wording.
- [x] Product owner selected Lake Illawarra—Hooka Point and Mullet Creek—on 18 July 2026, replacing the earlier Badu selection. The route uses source-linked text and original data-native teaching schematics; human science, accessibility and classroom review remains part of the habitat build gate.
- Lake Illawarra habitat sources checked 18 July 2026: NSW Environment and Heritage’s current Lake Illawarra estuary page (updated 03 March 2026) supports local estuary context; City of Wollongong’s Hooka Point/Hooka Creek/Mullet Creek access page supports the declared virtual observation route; the City’s Lake Illawarra page supports local saltmarsh and swamp-oak habitat context; NSW’s plants-in-estuaries guidance supports the **general** mangrove pneumatophore/aerial-root explanation in saline, waterlogged mud; NSW entrance-management guidance supports management context only; Australian Plant Census records pin the accepted grey-mangrove and swamp-oak names; and the NSW little-tern profile supplies species description and habitat context. The three original SVG/HTML teaching schematics show only bounded form features, have equivalent text descriptions, and are explicitly not photographs, local observations, diagnostic evidence or proof of presence. The atmospheric panorama remains non-evidentiary. Only the mangrove pneumatophore ↔ oxygen-poor soft-sediment explanation is report-assessable. Review status remains `pending` with `reviewedAt: null`; no third-party organism imagery is bundled.
- [ ] Appropriate cultural authority/reviewer approves the specific 3.1.7 source context and presentation. Product owner explicitly deferred this outcome on 18 July 2026; the route remains absent.
- [ ] Accessibility review confirms alternative representations are scientifically equivalent, not reduced-content summaries.
