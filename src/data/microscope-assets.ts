import type { MicroscopeSlide } from "@/src/science/microscope/types";

export type MicroscopeAssetRecord = Readonly<{
  assetId: string;
  repositoryFilename: string;
  deployedFilename: string;
  creatorInstitution: string;
  title: string;
  sourcePage: string;
  directSource: string;
  licence: string;
  licenceUrl: string;
  attribution: string;
  derivativesPermitted: boolean;
  downloadedAt: string;
  originalSha256: string;
  deployedSha256: string;
  originalDimensions: string;
  deployedDimensions: string;
  processing: string;
  specimenIdentity: string;
  preparation: string;
  sourceMagnification: string;
  calibrationBasis: string;
  uncertainty: string;
  resolutionLimit: string;
  role: "authentic micrograph";
  generated: false;
  provenanceReview: "checked";
  scienceTeacherReview: "pending";
  culturalReview: "not applicable";
}>;

export const microscopeAssetRecords = [
  {
    assetId: "mic-onion-epidermis",
    repositoryFilename: "assets/source/onion-epidermis-original.jpg",
    deployedFilename: "public/specimens/onion-epidermis.jpg",
    creatorInstitution: "loganrickert / OpenFlexure Microscope",
    title: "Onion Epidermis Cells W.M. 40x - 269",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Onion_Epidermis_Cells_W.M._40x_-_269.jpg",
    directSource: "https://upload.wikimedia.org/wikipedia/commons/2/2f/Onion_Epidermis_Cells_W.M._40x_-_269.jpg",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
    attribution: "Onion Epidermis Cells W.M. by loganrickert, CC BY 2.0, via Wikimedia Commons.",
    derivativesPermitted: true,
    downloadedAt: "2026-07-17",
    originalSha256: "411d851b1a3274ca600b32e5ae641105cfaeb94c365a07341b138760643e6331",
    deployedSha256: "f6ebc3f56ba54bd0effa8516b67c79ab10982bd1d57d69e628395eb4eec46eb1",
    originalDimensions: "2560 × 1920 px",
    deployedDimensions: "1600 × 1200 px",
    processing: "Resized proportionally and JPEG recompressed; no crop or evidentiary recolouring.",
    specimenIdentity: "Onion epidermis whole mount",
    preparation: "Whole mount; stain not stated by source",
    sourceMagnification: "Source states 40× zoom; this is not used as a size calibration.",
    calibrationBasis: "No scale bar or pixel-size calibration supplied; qualitative only.",
    uncertainty: "Cell identity and visible-feature wording require teacher review.",
    resolutionLimit: "Cell boundaries are visible; organelle claims are not supported by this asset record.",
    role: "authentic micrograph",
    generated: false,
    provenanceReview: "checked",
    scienceTeacherReview: "pending",
    culturalReview: "not applicable",
  },
  {
    assetId: "mic-cheek-cells",
    repositoryFilename: "assets/source/cheek-cells-original.jpg",
    deployedFilename: "public/specimens/cheek-cells.jpg",
    creatorInstitution: "Aholderfield",
    title: "Microscopic Image of Human Cheek Cells",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Microscopic_Image_of_Human_Cheek_Cells.jpg",
    directSource: "https://upload.wikimedia.org/wikipedia/commons/b/b0/Microscopic_Image_of_Human_Cheek_Cells.jpg",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
    attribution: "Microscopic Image of Human Cheek Cells by Aholderfield, CC BY 4.0, via Wikimedia Commons.",
    derivativesPermitted: true,
    downloadedAt: "2026-07-17",
    originalSha256: "7274f3ce7c59848b4ab1cb97419b080d5626e1980464d1531683374894b54842",
    deployedSha256: "602a4cf12ef7f32cc02207ecc491babbb06dbe6a8a124d8814c9cd70c7913111",
    originalDimensions: "3024 × 4032 px",
    deployedDimensions: "1200 × 1600 px",
    processing: "Resized proportionally and JPEG recompressed; no crop or evidentiary recolouring.",
    specimenIdentity: "Human cheek epithelial cells",
    preparation: "Preparation and stain not stated by source",
    sourceMagnification: "Not supplied",
    calibrationBasis: "No scale bar or pixel-size calibration supplied; qualitative only.",
    uncertainty: "Preparation and visible-feature wording require teacher review.",
    resolutionLimit: "Cell outlines and darker regions may be compared; no unseen organelles are claimed.",
    role: "authentic micrograph",
    generated: false,
    provenanceReview: "checked",
    scienceTeacherReview: "pending",
    culturalReview: "not applicable",
  },
  {
    assetId: "mic-fungal-hyphae",
    repositoryFilename: "assets/source/fungal-hyphae-original.png",
    deployedFilename: "public/specimens/fungal-hyphae.jpg",
    creatorInstitution: "CDC / Dr Libero Ajello",
    title: "Blastomyces dermatitidis hyphae, PHIL 20210",
    sourcePage: "https://phil.cdc.gov/Details.aspx?pid=20210",
    directSource: "https://upload.wikimedia.org/wikipedia/commons/a/a0/Blastomyces_dermatitidis_hyphae.png",
    licence: "Public domain (CDC PHIL)",
    licenceUrl: "https://phil.cdc.gov/Details.aspx?pid=20210",
    attribution: "CDC / Dr Libero Ajello, Public Health Image Library image 20210, public domain.",
    derivativesPermitted: true,
    downloadedAt: "2026-07-17",
    originalSha256: "18fdd3ed44f71b2269fabb97e96f6c0f9c4db440ae62b447beeda65f62cf04df",
    deployedSha256: "6b5de080c01e0e9e138ee4c07c73401a9a10c9b1ae985f810e039fa275802131",
    originalDimensions: "3525 × 2700 px",
    deployedDimensions: "1600 × 1225 px",
    processing: "Resized proportionally and converted from PNG to JPEG; no crop or recolouring.",
    specimenIdentity: "Blastomyces dermatitidis filamentous form",
    preparation: "Photomicrograph; source does not state stain on the record page",
    sourceMagnification: "CDC states 800×",
    calibrationBasis: "Magnification alone is not a pixel-size calibration; qualitative only.",
    uncertainty: "Pathogenic organism shown in a historical prepared image; no collection or culturing instruction is provided.",
    resolutionLimit: "Hyphae, conidiophores and conidia named in the CDC caption may be discussed after teacher review.",
    role: "authentic micrograph",
    generated: false,
    provenanceReview: "checked",
    scienceTeacherReview: "pending",
    culturalReview: "not applicable",
  },
  {
    assetId: "mic-ecoli-sem",
    repositoryFilename: "assets/source/ecoli-sem-original.jpg",
    deployedFilename: "public/specimens/ecoli-sem.jpg",
    creatorInstitution: "CDC / Evangeline Sowers and Janice Haney Carr",
    title: "Escherichia coli scanning electron micrograph, PHIL 7136",
    sourcePage: "https://phil.cdc.gov/Details.aspx?pid=7136",
    directSource: "https://wwwn.cdc.gov/phil///PHIL_Images/20050331/5b0533f2079e4fa39a4ac0005feb7e8d/7136_lores.jpg",
    licence: "Public domain (CDC PHIL)",
    licenceUrl: "https://phil.cdc.gov/Details.aspx?pid=7136",
    attribution: "CDC / Janice Haney Carr, Public Health Image Library image 7136, public domain.",
    derivativesPermitted: true,
    downloadedAt: "2026-07-17",
    originalSha256: "58c19df4fc497b75c56f7ff83bd6a1fb7f75324bb1eb65662c5f7d0196460c43",
    deployedSha256: "58c19df4fc497b75c56f7ff83bd6a1fb7f75324bb1eb65662c5f7d0196460c43",
    originalDimensions: "700 × 475 px low-resolution derivative",
    deployedDimensions: "700 × 475 px",
    processing: "Unmodified low-resolution CDC derivative; no crop, resize or recolouring.",
    specimenIdentity: "Escherichia coli",
    preparation: "Scanning electron microscopy (SEM), not a school light-microscope view",
    sourceMagnification: "CDC states 4890×",
    calibrationBasis: "No scale bar or pixel-size calibration supplied; qualitative only.",
    uncertainty: "Electron microscopy reveals surface detail that the Stage 2 light-microscope model cannot reproduce.",
    resolutionLimit: "Rod-shaped cell bodies and surface flagella are visible in this SEM; internal structures are not claimed.",
    role: "authentic micrograph",
    generated: false,
    provenanceReview: "checked",
    scienceTeacherReview: "pending",
    culturalReview: "not applicable",
  },
  {
    assetId: "mic-paramecium",
    repositoryFilename: "assets/source/paramecium-original.jpg",
    deployedFilename: "public/specimens/paramecium.jpg",
    creatorInstitution: "Cucumberkvp",
    title: "Paramecium bursaria",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Paramecium_Bursaria.jpg",
    directSource: "https://upload.wikimedia.org/wikipedia/commons/f/f0/Paramecium_Bursaria.jpg",
    licence: "Public domain",
    licenceUrl: "https://commons.wikimedia.org/wiki/File:Paramecium_Bursaria.jpg",
    attribution: "Paramecium bursaria by Cucumberkvp, public domain, via Wikimedia Commons.",
    derivativesPermitted: true,
    downloadedAt: "2026-07-17",
    originalSha256: "c980fd7a9ff01175c8514128cf5764734f37e91c301d3de670429afc993bbd08",
    deployedSha256: "c980fd7a9ff01175c8514128cf5764734f37e91c301d3de670429afc993bbd08",
    originalDimensions: "800 × 600 px",
    deployedDimensions: "800 × 600 px",
    processing: "Unmodified source file.",
    specimenIdentity: "Paramecium bursaria",
    preparation: "Microscope image; preparation not stated",
    sourceMagnification: "Not supplied",
    calibrationBasis: "No scale bar or pixel-size calibration supplied; qualitative only.",
    uncertainty: "Identity and observable-feature wording require teacher review.",
    resolutionLimit: "Whole-cell forms may be compared; internal organelles are not claimed.",
    role: "authentic micrograph",
    generated: false,
    provenanceReview: "checked",
    scienceTeacherReview: "pending",
    culturalReview: "not applicable",
  },
  {
    assetId: "mic-nanoflagellate-scale",
    repositoryFilename: "assets/source/nanoflagellate-original.jpg",
    deployedFilename: "public/specimens/nanoflagellate-scale.jpg",
    creatorInstitution: "Sei Suzuki-Tellier, Anders Peter Andersen and Thomas Kiørboe",
    title: "Phase-contrast micrograph of Paraphysomonas foraminifera",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Phase-contrast-micrographs-of-nanoflagellates(a%2Be).jpg",
    directSource: "https://upload.wikimedia.org/wikipedia/commons/2/2d/Phase-contrast-micrographs-of-nanoflagellates%28a%2Be%29.jpg",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
    attribution: "Paraphysomonas foraminifera micrograph by Suzuki-Tellier, Andersen and Kiørboe, CC BY 4.0, via Wikimedia Commons.",
    derivativesPermitted: true,
    downloadedAt: "2026-07-17",
    originalSha256: "5e199ba445a409090fd933f9c2ea250d828c3b2d1982285a82c1c848fafb078f",
    deployedSha256: "160f9f03ebe7a45f30915367dc700e782eeaa0b2fce9705fd3b5bfe86fe1a8fe",
    originalDimensions: "281 × 236 px composite",
    deployedDimensions: "142 × 236 px micrograph-panel crop",
    processing: "Cropped to the authentic phase-contrast panel; the complete original composite is retained. Scale bar remains visible; no resize or recolouring.",
    specimenIdentity: "Paraphysomonas foraminifera",
    preparation: "Phase-contrast microscopy",
    sourceMagnification: "Not supplied",
    calibrationBasis: "Source caption states the visible scale bar represents 5 µm. The cropped panel width is approximately four scale-bar lengths (about 20 µm); mapped to LifeLens 40× objective for scale practice pending teacher review.",
    uncertainty: "Approximate 10% manual bar-length reading; mapping to the instructional objective model requires teacher approval.",
    resolutionLimit: "Cell outline and flagellum are visible; no organelle claims are made.",
    role: "authentic micrograph",
    generated: false,
    provenanceReview: "checked",
    scienceTeacherReview: "pending",
    culturalReview: "not applicable",
  },
] as const satisfies readonly MicroscopeAssetRecord[];

export const microscopeSlides = [
  slide("mic-onion-epidermis", "Onion epidermis", "plant", "/specimens/onion-epidermis.jpg", {
    features: [feature("cell-boundaries", "Cell boundaries", "Repeated boundaries form adjoining cell shapes.")],
  }),
  slide("mic-cheek-cells", "Human cheek epithelial cells (prepared image)", "animal", "/specimens/cheek-cells.jpg", {
    features: [feature("cell-outlines", "Cell outlines", "Irregular, separate cell outlines can be compared with the onion epidermis.")],
  }),
  slide("mic-fungal-hyphae", "Fungal hyphae", "fungal", "/specimens/fungal-hyphae.jpg", {
    features: [feature("hyphae", "Branching hyphae", "Thread-like fungal hyphae are visible in this prepared photomicrograph.")],
  }),
  slide("mic-ecoli-sem", "E. coli — SEM reference", "bacterial", "/specimens/ecoli-sem.jpg", {
    features: [feature("rod-shapes", "Rod-shaped cells", "Two rod-shaped bacterial cell bodies are visible in this electron micrograph.")],
    resolutionLimit: "This is a scanning electron micrograph, not a school light-microscope view. It is a resolution comparison reference.",
  }),
  slide("mic-paramecium", "Paramecium bursaria", "single-celled eukaryote", "/specimens/paramecium.jpg", {
    scientificName: "Paramecium bursaria",
    features: [feature("whole-cells", "Whole-cell forms", "Multiple single-celled organisms can be distinguished from the background.")],
  }),
  slide("mic-nanoflagellate-scale", "Nanoflagellate scale practice", "single-celled eukaryote", "/specimens/nanoflagellate-scale.jpg", {
    scientificName: "Paraphysomonas foraminifera",
    features: [feature("cell-outline", "Cell outline", "A rounded cell body and trailing flagellum are visible."), feature("scale-bar", "5 µm scale bar", "The source-provided scale bar remains visible in the crop.")],
    calibration: {
      status: "calibrated",
      referenceObjective: 40,
      referenceFieldOfViewMicrometres: 20,
      uncertaintyPercent: 10,
      basis: "Source-provided 5 µm scale bar; the cropped field is approximately four bar lengths wide. This activity uses the source scale directly and treats the field-width estimate as approximate.",
    },
  }),
] as const satisfies readonly MicroscopeSlide[];

export function microscopeSlideById(id: string): MicroscopeSlide {
  return microscopeSlides.find((candidate) => candidate.id === id) ?? microscopeSlides[0];
}

function slide(
  assetId: MicroscopeAssetRecord["assetId"],
  title: string,
  specimenGroup: MicroscopeSlide["specimenGroup"],
  assetPath: string,
  options: Readonly<{
    features: readonly MicroscopeSlide["visibleFeatures"][number][];
    scientificName?: string;
    resolutionLimit?: string;
    calibration?: MicroscopeSlide["calibration"];
  }>,
): MicroscopeSlide {
  const asset = microscopeAssetRecords.find((candidate) => candidate.assetId === assetId);
  if (!asset) throw new Error(`Missing microscope asset ${assetId}`);
  return {
    id: assetId,
    title,
    ...(options.scientificName ? { scientificName: options.scientificName } : {}),
    specimenGroup,
    assetPath,
    role: "authentic micrograph",
    preparation: asset.preparation,
    stains: ["contrast assist"],
    focalPlanes: [0.48, 0.56],
    startFocus: 0.34,
    startStage: { x: 0.36, y: 0.42 },
    target: { x: 0.5, y: 0.5 },
    startIllumination: 68,
    calibration: options.calibration ?? { status: "qualitative", reason: asset.calibrationBasis },
    visibleFeatures: options.features,
    resolutionLimit: options.resolutionLimit ?? asset.resolutionLimit,
    attribution: asset.attribution,
  };
}

function feature(id: string, label: string, description: string): MicroscopeSlide["visibleFeatures"][number] {
  return { id, label, evidence: "observed", description };
}
