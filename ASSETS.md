# Credits

## 3D survey scans (Catacombs of San Gennaro, Naples)

All three are real laser + photogrammetry surveys by Global Digital Heritage (GDH), with the Zamani Project,
Università degli Studi di Napoli "L'Orientale" and the Administration of the Catacombe di Napoli.
Descriptions by Senior Professor Dr Dieter Korol (Westfälische Wilhelms-Universität Münster).
Licence: Creative Commons Attribution-NonCommercial 4.0 (CC BY-NC 4.0). This museum is free and non-commercial.
Changes made here: mesh simplified, textures re-encoded as WebP, meshopt compression; shown unlit, exactly as captured.
Nothing has been added to or removed from the scans.

- "Early Paleo-Christian Frescoes, Catacombs-Napoli" (upper vestibule, 3rd century) by Global Digital Heritage, CC BY-NC 4.0
  https://sketchfab.com/3d-models/fbd5cf4e5572431abfca4f68133ed4eb (8,543 photos and 82 FARO laser scans)
- "Tomb of San Gennaro and Mosaics" (Crypt of the Bishops, 5th–6th-century mosaics) by Global Digital Heritage, CC BY-NC 4.0
  https://sketchfab.com/3d-models/8ed34da0eaf6434c913b3dd417652efd (1,735 photos and 10 laser scans)
- "Chapel of Lower Level of San Gennaro Catacombs" (chapel of St Agrippinus, 8th century) by Global Digital Heritage, CC BY-NC 4.0
  https://sketchfab.com/3d-models/e8f0c8e7b3bd4889b51cbfba2fe16d51

Files obtained from the open Objaverse 1.0 dataset (Allen Institute for AI), which redistributes Sketchfab models
that their authors made downloadable, under each model's own licence: https://huggingface.co/datasets/allenai/objaverse

## Software

- three.js r170, MIT licence (vendor/THREE-LICENSE.txt)

## 3D survey scans (1st century)

Licensed photogrammetry of real sites, shown unlit exactly as captured. Changes made here: recentred,
mesh simplified, textures re-encoded as WebP (or vertex colours kept where the source has no texture),
meshopt compression. Nothing has been added to or removed from the scans.
Files obtained from the open Objaverse 1.0 dataset (Allen Institute for AI), which redistributes
Sketchfab models that their authors made downloadable, under each model's own licence:
https://huggingface.co/datasets/allenai/objaverse

- "Temple Of Apollo at Corinth" by jamesherbst, CC BY 4.0
  https://sketchfab.com/3d-models/da12db140004405d96388f8948ab2cd1
- "Fountain of Peirene - Corinth (CyArk Dataset)" by vashar (CyArk survey), CC BY 4.0
  https://sketchfab.com/3d-models/47aba312ea00406d84b1b90f216da90e
- "North Markets at Corinth" by jamesherbst, CC BY 4.0
  https://sketchfab.com/3d-models/9a25a4af99f846b28bc87e27914751c3
- "Via Appia Antica – Laterizio I & II" by Mapping the Via Appia, CC BY 4.0
  https://sketchfab.com/3d-models/8a94931d79f2425384a8195379b3fe08

North Market (v14) modelling sources:
- Heights, layout and colour: the jamesherbst survey above (CC BY 4.0), traced, not altered.
- Textures: Poly Haven dry_ground_rocks, rock_boulder_dry, worn_corrugated_iron (CC0) https://polyhaven.com
- Sky: Poly Haven kloofendal_43d_clear_puresky (CC0)
- Distant terrain: Terrarium elevation tiles (Mapzen / AWS Open Data; SRTM, NASA) https://registry.opendata.aws/terrain-tiles/
- Reference photograph: "C3.15 Altkórinthos, Nord-Stoa" by Falk2, CC BY-SA 4.0 (Wikimedia Commons)
- History: Corinth Computer Project (University of Pennsylvania); R.L. Scranton, Corinth I.iii (1951)

### North Market (v15) additions
- Poly Haven (CC0): grass_bermuda_01, weed_plant_02 (models and alpha textures); rock_face_03, aerial_grass_rock, white_plaster_rough_01, clay_roof_tiles_02 (textures).
- Microsoft Global ML Building Footprints (ODbL): village house footprints round Ancient Corinth.
- OpenStreetMap contributors (ODbL): site polygons used to georeference the survey and exclude the excavations.
- Elevation: Mapzen/AWS Terrarium tiles (SRTM-derived, open data).

## North Market v17 additions
- Land cover for the plain beyond the site (field colours, olive grove placement, village thinning): ESA WorldCover 2021 v200, 10 m (Zanaga et al. 2022), CC BY 4.0. Credited in the room's source line.
- Roof tiles and render: Poly Haven clay_roof_tiles_02 (CC0), procedural window/door openings (no external asset).

## North Market v18 additions
- Far-terrain imagery: contains modified Copernicus Sentinel-2 data 2025 (S2C_34SFH_20251113, L2A TCI 10 m, via Element 84 Earth Search / AWS open data). Copernicus open licence; attribution in the room's source line.
- Acrocorinth surface: Walker, R., Marshall, N. (2023). Point clouds derived from satellite imagery, Corinth, Greece, 2022. OpenTopography, https://doi.org/10.5069/G9W957CT, CC BY 4.0 (Pleiades tri-stereo, gridded to 4.6 m and merged with the Terrarium DEM).
- Block stone: ambientCG Rock019 colour and normal (CC0).

## North Market v19 additions
- Rubble stones: Poly Haven rock_07 (CC0), decimated to 600 triangles, recoloured to the site limestone.

## Temple of Apollo v20 additions
- Temple geometry, ground and column colour (assets/ap20): measured from the Temple of Apollo survey by jamesherbst (Sketchfab, CC BY 4.0). Dimensions after Dinsmoor, Pfaff (Corinth XX, 2003) and Andrikou (2007).
- Stone grain: ambientCG Rock019 (CC0), shared with North Market.

## Temple of Apollo v21 additions
- Bedrock and porous column stone: Poly Haven worn_rock_natural_01 (CC0). Soil: Poly Haven rocks_ground_02 (CC0). Loose stone: Poly Haven rock_07 (CC0, shared with North Market).

## Fountain of Peirene v22 additions
- Fountain geometry and colour (assets/pe22): resampled from the CyArk Fountain of Peirene dataset, model published by vashar (Sketchfab, CC BY 4.0). Dimensions checked against B.H. Hill, Corinth I.6 (ASCSA 1964) and B.A. Robinson, Histories of Peirene (ASCSA 2011).
- Wall and column stone: Poly Haven worn_rock_natural_01 (CC0, shared with Apollo) and ambientCG Rock019 (CC0, shared with North Market).

## Fountain of Peirene v23 additions
- Facade blocks, arches and sharpened survey surface (assets/pe23): derived from the same CyArk/vashar survey (CC BY 4.0); block depths and colours are the survey's medians.
- Court ground: Poly Haven rocks_ground_02 (CC0) and worn_rock_natural_01 (CC0), shared with Apollo; facade block grain ambientCG Rock019 (CC0).

## Fountain of Peirene v24 additions
- Facade weathering grain and half-column stone: Poly Haven worn_rock_natural_01 (CC0) and ambientCG Rock019 (CC0), both already in the repo.

## Fountain of Peirene v27 additions
- Plants: Poly Haven grass_bermuda_01 and weed_plant_02 (CC0), shared with North Market; positions from the survey colour (CC BY 4.0, CyArk/vashar).
