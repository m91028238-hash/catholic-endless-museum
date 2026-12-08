# Research log – Catholic Endless Museum (pass 1, 30 Nov 2026)

## Rule applied
A period opens only when a named real interior (or, per Michael 30 Nov, a real documented outdoor site) has been rebuilt from plans and photographs and passes photo comparison. No period passed in this pass, so every period is shown as "Not yet rebuilt".

## Scrovegni Chapel, Padua (consecrated 25 March 1305) – candidate for 1050–1400
Published figures (Wikipedia, citing the chapel's official material): nave 20.88 m long, 8.41 m wide, 12.65 m high; apse square part 4.49 m deep x 4.31 m wide, pentagonal part 2.57 m deep. Narrative panels about 200 x 185 cm (Annunciation halves 150 x 195, Visitation / Judas 150 x 140).
Panel order and wall placement: Commons "Cappella degli Scrovegni - scheme (EN) by shakko" (PD).

Sources gathered (research/, not in the repo):
- 40 numbered Giotto scenes, 11 Virtues/Vices, Last Judgement – Commons PD scans ("Giotto - Scrovegni - -NN-" series, WGA).
- 57 frontal, stitched bay-by-bay photographs by joergens.mi (Commons, CC BY-SA 3.0, files "Capella degli Scrovegni (Padova) jm566xx–jm568xx"): every north-wall bay, every south-wall bay, the Joachim tier, triumphal-arch wall, Last Judgement wall, vault, dado Virtues/Vices, side altars, chancel.
- 2016 and 2007–2025 interior views (Commons CC BY-SA 4.0 / CC0) for comparison.

Photogrammetry so far (research/cv): every scene was located in the bay photographs by feature matching (SIFT + RANSAC). Tier pitch, bay pitch and wall margins could NOT be fixed to better than about ±10 % because the PD scans are cropped differently and adjacent bay photographs barely overlap (south wall: window grilles give false matches). A measured elevation of the walls is needed before the wall decoration can be placed exactly.

Not reconstructable in this pass (would be omitted or invented, so the room stays closed):
- Chancel: Giovanni Pisano's marble Madonna and Child with two deacons on the high altar, Enrico Scrovegni's tomb with effigy and angels, Gothic wooden choir stalls, choir frescoes.
- Two small nave altars at the triumphal arch (painted frontals, gilded polyptych, frescoed lunettes), wooden wall benches over the dado, lectern, floor, modern walkway and railings.
- Exact positions of the six south windows, the north side door and the west trifora window.

## Other periods
Not researched in this pass (time spent on Scrovegni). No interior or outdoor site has been chosen or claimed for them.

# Pass 2 (30 Nov 2026, 17:45–18:10 UK): the true start of the spine
Scrovegni dropped for now (research kept on the box, room closed).

| Stop | Candidate | What is documented (sources checked) | What blocks an exact build now |
|---|---|---|---|
| Apostles | Cenacle, Mount Zion, Jerusalem | Room 15.3 x 9.4 m, six rib-vaulted bays on three free-standing columns and six wall pillars; SW stair with baldachin; mihrab, stained glass, Arabic plaques (Brill, Jerusalem as Palimpsest 2014; Wharton 2013; Wikipedia). Present form is Crusader-era (12th–14th c.), not 1st century. | No published measured section/elevation found openly (a 2013 3D survey exists, data not public). Three different carved capitals and the baldachin's sculpted capital cannot be modelled exactly from tourist photos. |
| Apostles | Mamertine prison (Carcer/Tullianum), Rome | Lower chamber c. 7 m diameter, once circular, peperino blocks 56 cm high; upper room a vaulted trapezoid 5 to 3.60 m a side; Tullianum c. 25 m² / 56 m³ (Platner & Ashby 1929; Chem. Central J. 2012). | No public plan with heights; present fittings (altar, column of St Peter's tradition, reliefs, 2016 museum walkways and lighting) not documented in measurable views. |
| 3rd c. (between Ignatius and Nicaea) | Dura-Europos baptistery (c. 232–256), Room 6 | 6.8 x 3.15 m; ceiling 3.45 m (Wikipedia/Kraeling) or c. 3.60 m (JRA 2024); font 1.63 x 0.95 m, 0.50 m above floor; canopy vault 1.74 m wide on two pilasters and two columns; 0.20 m step; bench 0.22 x 0.50 m; niche in south wall between two doors. Yale CC0 archive: isometric drawing (YUAG 5275'45), canopy elevation + section (5275'29, dimensions illegible at the 1024 px Commons copy), photo of the Yale reconstruction (z107), CC0 photos of every surviving fragment. Wall assignment: Good Shepherd/Adam and Eve in the niche; Healing of the Paralytic and Walking on Water upper north; Procession of Women lower north/east; Woman at the Well beside the font; David and Goliath with the Proclus inscription on the south wall. | Exact fragment positions on the south and east walls are not shown in any open photo or legible drawing; the room exists today only as Yale's reconstruction, whose current layout (post-2012) is not documented openly. Kraeling's Final Report VIII.2 (1967) plates would settle it but are not openly licensed. |
| Ignatius | Colosseum (traditional, not certain, site of his martyrdom c. 107/110) | Ellipse c. 189 x 156 m, c. 48 m high; abundant CC photos. | Far too large and complex for an exact build in one pass; no measured model with a reuse licence found. |
| Nicaea 325 | Iznik: Lefke Gate, walls, submerged basilica in Lake Iznik | The palace where the Council met is lost (not to be invented). Hagia Sophia of Iznik hosted the 787 council, not 325. | No measured drawings with a reuse licence found in this pass. |

Conclusion of pass 2: no early-Church place could be built exactly in this pass, so nothing was built or shipped. The common blocker (twice now) is the lack of openly licensed measured elevations; photos alone cannot give exact positions.

# Pass 3 (30 Nov 2026, 18:00–19:10 UK): path (b), places measurable from free photos
Nothing built or shipped. What was tried:

1. Iznik (Nicaea) Lefke Gate, outdoor. 70 CC BY-SA 4.0 photos (Dosseman, Aerdemsenturk). Published: Hadrianic gate c. 123 with inscriptions of Plancius Varus and Hadrian; main arch 2.5 m wide; about 1.8 m of the gate now buried; walls 10–13 m high. The structure is a sequence of gates, round towers, columns, niches, cornices and spolia reliefs; the arch was demolished and rebuilt in 2015, so photos show two states. Structure-from-motion (COLMAP/pycolmap, CPU) registered only 13 of 70 photos (4,037 sparse points); no CPU dense reconstruction is available on the box, so the relief and mouldings cannot be measured. Hand-modelling it from photos would be estimation, not measurement.
2. Dura-Europos baptistery as reassembled at Yale. New CC0 Yale archive photos found: z107, dura-ds42/44 (colour, NW corner), y557f/h/i, y766 (black-and-white: south wall niche and doors, north wall, east wall), y51 (an earlier mock-up with painted copies). Fragment sizes from Wikidata/Yale: Good Shepherd 130.8 x 153.7 cm; Paralytic 145 x 88; Walking on Water 139 x 100; Woman at the Well 99 x 61; David and Goliath 78.7 x 174 and 39.4 x 50.8; Procession pieces 87.6 x 41.3, 111.8 x 106.7, 95 x 140, 29 x 36. Blocker: that installation no longer exists (the paintings were re-conserved in 2010 and redisplayed); feature matching shows the present fragment photos do not match their old installed appearance, and the south and east walls exist only in black-and-white photos. Building it would mean inventing either colour or placement.

Root cause (third pass): exact 3D of an early-Church site needs either (a) dense photogrammetry from many photos, which needs a GPU pipeline the box does not have, or (b) published measured elevations (e.g. Kraeling, Final Report VIII.2, 1967 plates), which are not openly licensed.

# Pass 4 (30 Nov 2026): existing real 3D scans (shipped)

Method that worked: the Objaverse 1.0 metadata (allenai/objaverse on Hugging Face: 160 metadata files, about 800,000
Sketchfab models that authors made downloadable, each with its licence) was searched offline for early-Church places.
Matching GLB files are downloaded from the same dataset with no account or token. Sketchfab's own download API needs
a token and none was used. Open Heritage 3D (CyArk) has relevant LiDAR (Ananias Chapel, Damascus, CC BY-NC-SA; Santa Maria
Antiqua, Rome, CC BY-NC-SA; Church of the Nativity, coming soon), but its downloads need an emailed form, which was not submitted.

Searched and not found as an open, downloadable scan: Grotto/Church of St Peter (Antakya), Mamertine prison, the Cenacle,
Capernaum, Dura-Europos baptistery, Iznik (Nicaea) gates, walls or Hagia Sophia, Priscilla, Callixtus and Domitilla catacombs,
Santa Pudenziana, Santa Sabina, Santa Costanza. So the Apostles, St Ignatius and Nicaea still have no stop of their own.

Shipped (all Catacombs of San Gennaro, Naples; GDH scans, CC BY-NC 4.0):
1. Upper vestibule (2nd–3rd century), the early Church. Compared with Commons "CATACOMBE DI S. GENNARO VESIBOLO SUPERIORE.jpg"
   (CC BY-SA 4.0): the same two rows of arcosolia, the pillar and arches into the front room, the painted ceiling with red framing.
2. Crypt of the Bishops (5th–6th century), the age of the Fathers. Compared with Commons "Quodvultdeus mosaic portrait, 5th century"
   (public domain): the same bishop holding a jewelled book in a red-edged roundel (16 SIFT/RANSAC inliers).
3. Chapel of St Agrippinus, lower level (rooms 3rd century, joined as a chapel in the 8th), the early Middle Ages. Compared with
   Commons "Catacombe di San Gennaro 076.jpg" (Dominik Matus, CC BY-SA 4.0): the same altar block with its small opening, the arch
   to the left and the floor platform (43 SIFT/RANSAC inliers).

Disclosures:
- These are the rooms as they are today, with modern lighting, survey targets (small yellow stickers) and a few signs that are
  in the scans. The museum shows them unlit, exactly as captured, and adds no geometry.
- Where the survey stops, the scan simply ends. Those areas show as darkness, and the walkable area is kept back from them
  (tools/walkmap.py: floor from the scan, 2.2 m headroom, scan edges at least 2 m away, area limits per room).
- The front room of the upper vestibule is partly destroyed and was scanned without its vault, so it is not walkable.
- Texture detail is that of the source scans (1024 px tiles), so walls look soft at very close range.
- Mosaic identification follows the GDH/Korol description ("on the right side (below): the bishop Quodvultdeus of Carthage").
- Dropped after QC: "Zona Greca" D2 and the lower vestibule (no Commons photo could be matched with confidence), and the
  Baptistery of Neon, Ravenna (Jeremy.Christopher, CC BY): the dome and upper zone are good, but the lower walls at eye
  level are melted or incomplete.
- Licence: CC BY-NC 4.0, so the museum must stay free and non-commercial (no ads, no paid access).


## Century timeline (v4)

The path is now listed by century (1st century AD through 21st). A century is closed (“Not yet rebuilt”)
until it has a real, photo-matched survey scan. Existing San Gennaro rooms were moved out of the old
multi-century buckets: upper vestibule into the 2nd century (dated 2nd–3rd on the plaque); chapel of
St Agrippinus into the 3rd (two chambers of the 3rd century, joined as a chapel in the 8th, disclosed);
Crypt of the Bishops into the 5th (mosaics 5th–6th). Doors now follow that order. The 4th century and
all centuries after the 5th remain listed and closed.

## 1st century (v4) — four places, target ten

Objaverse 1.0 (~798,759 models) was searched for the requested 1st-century sites (Capernaum and the
House of Peter, Jerusalem pools and tomb, Cenacle, Bethlehem grotto, Nazareth, the Galilee boat,
Mamertine / Tullianum, Domine Quo Vadis / Via Appia, Ephesus theatre and House of Mary, Corinth bema,
Areopagus, Philippi prison, Caesarea Maritima, Antioch grotto, Patmos, Pompeii/Herculaneum Christian
house, Vatican necropolis, Circus of Nero, Colosseum, Arch of Titus, Roman Forum). Allowed licences
only (CC0, CC BY, CC BY-SA, CC BY-NC). Shipped only where a walkable scan passed eye-level comparison
with Wikimedia Commons photographs.

Shipped:
1. Temple of Apollo, Ancient Corinth (jamesherbst, CC BY 4.0). Seven standing Doric columns and
   architrave match Commons photographs of the temple (e.g. “Temple of Apollo, built ca. 540 BC,
   Corinth”). The temple is older than the Church; it is included as the landmark of the city of
   Acts 18. QC: research/c1/qc/good/apollo_spawn.png.
2. Fountain of Peirene, Ancient Corinth (CyArk dataset, model by vashar, CC BY 4.0). The courtyard,
   six arched spring chambers and two standing columns match Commons views of the fountain.
   QC: research/c1/qc/good/peirene_spawn.png.
3. North Market (North Stoa), Ancient Corinth (jamesherbst, CC BY 4.0). Excavated commercial
   colonnade on the north side of the forum, including modern protective covers also visible in
   Commons “Nord-Stoa” photographs. QC: research/c1/qc/good/northmkt_spawn.png.
4. Via Appia Antica, Laterizio I and II, Rome (Mapping the Via Appia, CC BY 4.0). The two brick
   tombs beside the road match Commons photographs of “Monumento Funerario c.d. Laterizio I, II”.
   The Quo Vadis meeting is disclosed as late-antique tradition, not a New Testament event; the
   tombs themselves are not given a narrower date than Roman latericium. Source has vertex colours,
   no texture. QC: research/c1/qc/good/laterizio_spawn.png.

Not shipped (honest under-ten):
- No open walkable scan was found for Capernaum, the Jerusalem sites, the Cenacle, the Nativity
  grotto, Nazareth (the only “Nazareth” hits were a modern house and a Museum of the Bible
  reconstruction in Washington, DC), the Galilee boat, the Mamertine prison, Antioch, Patmos,
  Caesarea, Philippi (only coarse latrines), the Vatican necropolis, or a measured Colosseum
  (hits were ornaments, a Minecraft model, a thin façade slice, or Google Earth).
- House of Mary (Meryemana) parts were unconfirmed against Meryem Ana Evi and were dropped.
- Library of Celsus is 2nd century and was held back.
- “Ancient Corinth” (FUD-UJEP) is a second scan of Peirene and was not counted as a separate place.
- Other Via Appia tombs in the Mapping the Via Appia set were untextured or almost only grass.
- Asklepieion at Corinth and “East Of Theater2020” (both jamesherbst, CC BY) were downloaded and
  walked, then dropped: the Asklepieion has no usable Commons site photograph and the eye-level
  mesh at the walkable spawn is too coarse to match; East of the Theater is a noisy excavation
  cut that could not be matched to photographs of the theatre or the Erastus inscription.
- A 2nd-century fill was not started, beyond moving the existing San Gennaro vestibule into place.

Smithsonian 3D, Zenodo, Scan the World and Europeana remain to be exhausted if further 1st-century
scans appear; the Objaverse pass was the method that had already worked.


## v5 — walk extent, sky, sharper 1st-century geometry

The 2 m (and similar) void margins, wall erosion and “largest-component only” limits
were removed from the walk grids. You can now walk any recorded ground, up to the
actual edge of each scan; only solid masonry (and the mesh edge itself) stops you.
Step height is 0.7 m so shallow stairs and slopes stay walkable. Headroom is no
longer used to close an area.

The black backdrop and distance fog were removed. Outdoor rooms use a plain soft
sky, so doorways and arches open onto sky rather than a black wall. Indoor
catacomb rooms keep a dark interior backdrop (they are underground). The cream
tint on textures was removed, and the 1st-century meshes were re-exported with
gentler simplification. Source textures for these four scans are 1024×1024 in
the original files; they cannot be sharpened beyond that without a higher-resolution
survey.

## v6 — catacomb door markers on real stone, no black fill

Michael's screenshot of a flat black rectangle was the San Gennaro upper vestibule
arch toward the 3rd century. That opening is the end of the survey (missing
geometry), not a portal mesh. A grey or cubemap fill still read as a painted
wall, so v6 adds no fill. The door trigger stays on the walkable floor at the
real opening; the sign is on a real wall beside it:

- Vestibule, "On to: the 3rd century": pillar at the left jamb (lx −0.95, lz 6.15).
- Vestibule, "Back: the Via Appia": stone at the right of the other survey-end
  arch (lx 1.15, lz 2.7). That opening had the same hole-as-slab problem.
- Chapel of St Agrippinus: both signs were already on real stone (stairs / wall).
- Crypt of the Bishops, "Back: chapel of St Agrippinus": moved off the dark
  opening onto the left jamb (lx 0.35, lz −0.35).

The holes themselves remain, because the scan stops there. They are unfilled.

## v6 — higher-resolution 1st-century search (not yet a replacement)

All four shipped 1st-century surveys are 1024×1024 JPEG (Laterizio is vertex
colour only). A second Peirene (soldtunic4, Objaverse d6a32828, 1.87M faces)
was inspected on disk: also a single 1024×1024 JPEG, so it was not swapped in.

Searched this pass: Sketchfab Data API (downloadable CC, textureCount / face
count), Objaverse 1.0, Open Heritage 3D / CyArk, Smithsonian 3D, Zenodo,
Europeana, Scan the World / MyMiniFactory, ASCSA Digital Corinth, Google
Arts & Culture. No higher-resolution, freely downloadable, walkable scan of
the same four places was found. The CyArk / Open Heritage Ancient Corinth
dataset (DOI 10.26301/h3r7-t916, CC BY-NC-SA) is a 17.24 GB terrestrial
LiDAR E57 of Peirene and the Temple of Apollo, which would be the real
quality upgrade; download is by email form only and was not submitted.

Other 1st-century candidates found but not shipped: Paul's Bema and the
Areopagus (Crazymaverickdc, CC BY-NC-SA, Sketchfab, not in Objaverse, so no
tokenless download; texture size unknown); Western Wall / Kotel scans (CC BY
/ CC BY-NC, not in Objaverse). Capernaum / Jerusalem hits were reconstructions
or artefacts, not site surveys. Cenchreae atlas meshes are ~4,000 faces, too
coarse. 1st century remains 4 of 10. 2nd century was not newly filled.

## v14 — North Market rebuilt from the survey (no Grok Build)

Replaces Build's v10–v13 hybrid, whose walls, column stumps, slabs and shrubs were placed with
`Math.random()` and did not correspond to anything on site.

Method: every modelled element is traced from the jamesherbst survey of the site
("North Markets at Corinth", CC BY 4.0), which shows the excavated south range of the market as it
is today. Checked against Commons "C3.15 Altkórinthos, Nord-Stoa" (Falk2, CC BY-SA 4.0, taken from
the modern road across the market, Temple of Apollo about 30 m south): same gutter, same corrugated
sheets on the colonnade floor, same row of shop partitions in squared blocks, scarp behind.
Tools and intermediate files: `research/c1/nm14/` (topview.html renders the survey orthographically
at 2.5 cm/px; proc2.py derives terrain, blocks, gutter and covers; dem.py/dem2.py the distant terrain).

- Ground: the survey height grid (10 cm cells, the same grid the walk uses), shown as a 280k-vertex
  mesh, coloured with the survey's own top-down colour (assets/nm14/albedo.jpg). Sharpness comes from a
  world-scale grain and normal map from Poly Haven dry_ground_rocks (CC0); steep faces use grain projected
  along the face (Poly Haven rock_boulder_dry, CC0) so nothing is stretched.
- Walls: wherever the survey stands more than 0.3 m above its local floor (shop partitions, front piers,
  back wall, loose blocks on the slope of Temple Hill), individual squared blocks are laid in courses of
  0.46 m, joints staggered, up to the surveyed height and only inside the surveyed footprint.
  Each block takes its colour from the survey at that spot, desaturated toward the pale grey-cream
  poros seen in the photograph (the survey's colours run warm). 663 blocks in the shop range plus 488
  in the back (retaining) wall against Temple Hill, plus the gutter kerbs.
- Gutter: the white kerb blocks and channel measured from the survey's orthophoto: east–west run
  0.62 m kerb + 0.2 m channel, 36.3 m long; short returns at both ends with two kerbs either side of a
  narrow channel.
- Covers: the three corrugated sheets near the west end and the large sheeted area on the court
  side, at their surveyed size, position and angle (modern site protection, present in the photograph).
- The survey mesh itself is no longer drawn at all; it is only the measured source.
- Trees: the three trees at the edges of the survey (north-east corner by the road, west end, south-west slope)
  are not shown. The survey captures them only as shapeless blobs, their species cannot be confirmed,
  and no open tree model light enough for a phone matched them. Their ground is shown bare.
- Distance: real terrain from open elevation data (Mapzen/AWS Terrarium tiles, SRTM-derived), out to
  14 km, compressed radially beyond 300 m so it fits the camera range while keeping its true bearing
  and elevation angle (Acrocorinth, the Gulf of Corinth).
- Sky and sun: Poly Haven kloofendal_43d_clear_puresky (CC0); sun 43° up, from the same direction as
  in the HDRI.

Uncertainties (not invented, stated here):
- Orientation: the survey is not georeferenced. South is taken as the uphill side (Temple Hill),
  i.e. scan +x; this sets which way the distant terrain and Acrocorinth lie. A mirror or a few degrees
  of error is possible.
- Course height 0.46 m and block length 1.1 m are typical of the Roman poros masonry seen in the
  photograph; the survey (about 4 cm colour, 10 cm height) cannot resolve individual joints.
- Gutter kerb lengths (1.25 m) are read from the orthophoto joints, which are faint.
- The modern village, fences and houses around the site are not modelled; beyond the survey edge only
  bare terrain is shown, coloured generically (dry ground / olive groves / rock / sea).
- Small shrubs on the scarps are omitted for the same reason as the trees.
- The scarp face colour cannot be read from a top-down survey; it uses a dry-earth brown mixed with
  the survey colour at the top of the face.
- Survey clean-up: thin fins narrower than about 2 m standing more than 0.15 m proud of the ground
  (shrubs, edge noise) were levelled, except where stone is modelled. Where that left a stone without
  support (24 blocks) the survey ground under it was restored rather than the stone removed.
- Outside the survey footprint and under the three removed tree crowns there is no measured ground;
  it is filled with a smooth surface interpolated from the measured ground around it, and these zones
  read as smooth earth banks. The real banks carry grass, scrub and the village edge.
- The distant terrain is 30 m elevation data on a coarse polar mesh, so hills such as Acrocorinth
  read as smooth faceted forms without rock detail.

## v15 — North Market: rock-cut back terrace, plants, trees, village, hills

Compared v14 against Commons "C3.15 Altkórinthos, Nord-Stoa" (Falk2) and other Commons photos of the site and of
Acrocorinth seen from it (G. E. Koronaios 2018, CC0; wikivoyage 2011 and panoramio 2013, CC BY-SA 3.0; Vancouverquadra 2007, PD).

- Back terrace and scarps: every face steeper than about 50° is now drawn as bedded cut rock (Poly Haven rock_face_03, CC0,
  projected along the face, greyed to the grey-beige of the photographs) instead of earth. The squared blocks of the back
  (retaining) wall stand in front of it as before. Survey slivers between blocks and narrow survey columns not covered by any
  laid block were levelled so they no longer show as bare "curtains"; nothing covered by a block was changed.
- Plants: instanced real geometry, not decals. Poly Haven grass_bermuda_01 tufts (about 8,200) on banks, the unexcavated
  ground and, sparsely, the colonnade floor; Poly Haven weed_plant_02 where the survey's own colour shows green weed patches.
  Cut rock faces stay bare. Densities are judged from the photographs; individual plants are not surveyed.
- Trees: the three trees the survey captures, at their surveyed places, crown widths and heights: an Aleppo pine at the
  north-east corner by the road (7.3 m, crown 9 m), a tree at the west end cut by the survey edge (5.7 m, taken as olive),
  and two evergreen shrubs on the south-west slope (about 2 m). Built from trunk, limbs and leaf cards cut from Poly Haven
  foliage, because Poly Haven has no olive or cypress, and its pine models (8-17 million polygons) are far too heavy for a phone.
- Modern village: 755 house footprints from Microsoft Global ML Building Footprints (ODbL) within 520 m, excluding anything
  inside the OpenStreetMap archaeological-site polygons. Each is drawn as a white rendered block with a hipped terracotta
  roof over its footprint's oriented rectangle. Beyond 300 m, positions and sizes take the same radial compression as the terrain.
- Distant terrain: rebuilt on a finer polar mesh (187 rings x 480 bearings, bicubic from Terrarium z13), smooth-shaded,
  coloured by real slope (rock on steep ground, scrub on mid slopes, dry fields/olive groves on the plain, sea), with
  Poly Haven aerial_grass_rock (CC0) grain and normals. Fog reduced so Acrocorinth reads clearly.
- Orientation: now georeferenced to OpenStreetMap. The North Market and Temple of Apollo ways both run at a bearing of about
  70°, so the shop row (survey -z) is set to 70° (ENE), not due east as in v14. The survey origin is put at the centre of
  the OSM "North Market" polygon.

Uncertainties (v15):
- Georeference: OSM's North Market polygon is coarse. Origin and bearing may be off by about 10-15 m and a few degrees,
  which moves the village and terrain by that much. Houses within 45 m of the survey centre are not drawn, for this reason.
- House heights are not in the footprint data. Taken as one storey (3.4 m) under 70 m² and two storeys (6.4 m) above.
  All roofs are drawn hipped and tiled, as the photograph shows; some real houses have flat roofs.
- The houses the photograph shows above the west skyline are drawn only where a footprint exists in the dataset.
- Low stone boundary walls on the terrace edge: only where the survey shows stone, laid as blocks. Walls beyond the
  survey edge are not in any open dataset with positions and are not drawn.
- Cypresses and other trees beyond the survey edge (seen in photographs) have no surveyed position and are not drawn.
- Tree species: the north-east tree's clumped yellow-green crown matches the pine in the photograph. The west tree is taken
  as olive and the south-west pair as evergreen shrubs; they are not identified from close photographs.
- Corrugated sheets: they lie on the shop floors in the survey and in Falk2's photograph. No newer open photograph of the
  North Market was found on Commons to show whether they are still there. They are modern site protection; kept because
  the survey shows them, and flagged here.
- Acrocorinth: the open elevation data is about 30 m. The mountain's mass, height and silhouette are right, but its cliffs
  are softened. No cliff detail is invented.
- The Temple of Apollo stands on Temple Hill about 45-50 m south of this spot. It is outside the survey and is not drawn in
  this room (it has its own room).

## v16 — North Market: final pass

- Grass and weeds: the same instanced Poly Haven plants, now taking their colour from a December palette: mostly dry
  straw, with grey-green weeds and little fresh green. Texture detail kept, hue replaced.
- The dark streak beside a block column was a survey column showing through. The survey surface under every laid block
  is now dropped to that block's bed, so no survey column can show beside or between blocks.
- Aleppo pine (north-east corner): nine limbs leave the leaning trunk at different heights and climb steeply. Dense
  needle tufts sit at the limb ends and midpoints, giving the broad, irregular, clumped crown of Pinus halepensis, within
  the surveyed crown (9 m wide, 7.3 m tall).
- Temple of Apollo: the jamesherbst photogrammetry survey of the temple (CC BY 4.0, the same scan as the Temple of Apollo
  room) is placed whole, not remodelled: the seven standing monolithic Doric columns with their architrave, as they stand.
  - Position: centre of the OpenStreetMap "Temple of Apollo" way, 48.4 m south and 11.7 m west of this survey's origin.
  - Orientation: long axis on the same 70° bearing OSM gives for both the temple and the North Market, standing columns
    at the south-west, as on site.
  - Level: scan ground at 5.9 m above the market floor. This matches both the survey's own terrace on the Temple Hill side
    (median 6.2 m) and the elevation data (5.8 m). The distant terrain is levelled under the platform.
  - It is about 45-50 m away, so the scan is seen only at a distance, as the hybrid method allows.
- Acrocorinth cliffs:
  - I didn't try the higher-resolution DEMs you named. The Greek Ktimatologio 5 m DEM is published as a view service,
    not an open download. OpenTopography's global datasets need an API key, which the project doesn't have.
  - So, as briefed, limestone cliff bands were added only where photographs show cliffs: the upper slopes of Acrocorinth,
    within 1.4 km of the summit, above 260 m and steeper than 21° in the data. They use Poly Haven rock_face_03 (CC0)
    bedding and normals projected on the slope.
  - The mountain's form is still the elevation data's. The summit reads about 440 m in the smoothed 30 m data against
    575 m real, so it stands somewhat low.

## North Market v17 (Dec 2026)
- **Acrocorinth.** The Terrarium z13 DEM summit (bicubic) sat at 571 m against the published 575 m. Rescaled heights above a 90 m base by k = 1.0084 around the DEM summit (1446 m, 810 m in survey frame), with a smooth falloff from 700 m to 2000 m radius, so the profile is unchanged in shape and the summit is 575.0 m. Cliff bands (slope > 21 deg, h > 260 m, within 1.3 km of summit) are kept and textured as rock. Uncertainty: the DEM is about 30 m effective; small crags below that resolution are not modelled.
- **Plain land cover.** Far-terrain colour comes from ESA WorldCover 2021 (10 m) mapped to a December palette (tree cover = grey-green olive, cropland = bare ploughed brown, grassland = dry straw, built-up = pale grey, bare = pale limestone). The hill texture now only modulates brightness, not hue, so the plain no longer reads as lush green. Uncertainty: WorldCover 2021 is a summer/annual classification; December ploughing state per field is not known and is shown as uniform bare earth.
- **Olive groves.** 2461 instanced olive trees in 7 x 6 m rows, placed only on WorldCover tree-cover pixels between 60 m and 420 m from the site, excluding the excavation and temple. Row orientation is a single assumed direction (real groves vary); individual tree positions are not surveyed.
- **Village.** Microsoft building footprints (1161 within 700 m) thinned to 638: dropped where they overlap OSM fields/farmland, the archaeological site, where WorldCover built-up is under 20% in a 5 x 5 window, or under 15 m2. Each house samples the ground at its four corners: walls start at the highest corner, a stone plinth runs down to the lowest corner minus 0.4 m. Walls are white render with procedural window and door openings (3.1 m storeys); roofs are hipped at 25 deg with 0.35 m eaves, terracotta tile texture. Uncertainty: storey counts/heights and opening positions are generic, not surveyed per house.
- **Foreground plants.** Normals set straight up (lit like the ground, no dark backfaces), palette moved to pale dry straw, base size cut by a third, density cut by roughly 60-75%; the larger weed kind is now rare.
- **Right-hand scarp.** The face-following rock projection swirled on the smoothed scarp; replaced by a biplanar world projection with sharp blending, reduced normal perturbation on rock, and a small fill lift so cut limestone faces in shade read pale, as in the photographs.

## North Market v18 (Dec 2026)
- **Plain and Acrocorinth imagery.** The far terrain is draped with a real Copernicus Sentinel-2 L2A true-colour scene, S2C tile 34SFH, 13 Nov 2025 09:30 UTC, 1.0% cloud, 10 m, resampled to a 3072 px lat/lon texture over +/-7 km (4.6 m/px). The 28 Dec 2025 scene was cloud-free too but had a low winter sun (deep terrain shadow over the north face of Acrocorinth) and an aircraft streak across the mountain, so the mid-November scene was used. Baked sun shading was divided out with the DEM (sun az 167.8, el 32.7); terrain/cast-shadow pixels (dark, blue-shifted) take their colour from nearby sunlit ground. A 22% desaturation stands in for aerial haze at 1-10 km. Beyond the texture box the WorldCover palette remains. Olive instances are unchanged (WorldCover tree pixels).
- **Acrocorinth surface.** Searched for a CC mesh: Sketchfab "Acrocorinth | GREECE" (juanbrualla, CC BY) is downloadable only with a signed-in account, and "C911 Acrocorinth" is CC BY-NC-SA (not usable). OpenTopography hosts a keyless public Pleiades point cloud of the Corinth faults (Walker & Marshall 2023, CC BY 4.0, Nov 2022, 146 M points) that covers Acrocorinth and the site. It was gridded to 4.6 m, shifted -35.0 m to the SRTM datum (median offset), despiked, and used (a) for mesh heights within 1.2-1.6 km of the summit and (b) for a DEM normal map over the whole texture box. The surface is a DSM (includes walls and trees). Summit after merge 571.2 m, locally rescaled by 1.0079 to the published 575 m; cliff bands kept (slope > 21 deg near the summit) and tinted grey limestone. No crags were added: relief detail is only what the point cloud resolves (about 5 m); the far mesh itself stays at the polar ring spacing (about 20-50 m at Acrocorinth).
- **Trees.** Leaf cards are now lit with normals biased upward, no self-shadow on the leaves, and a small translucency term, so crowns read as green foliage, not a black mass.
- **Blocks.** Bevel radius 6 -> 8.5 cm, stronger edge weathering, ambientCG Rock019 weathered limestone colour/normal tinted by each block's survey colour, per-block brightness (+/-13%) and warm/cool variation, and yaw jitter up to +/-2 deg and tilt +/-1 deg about each block's surveyed position (positions themselves unchanged).
- **Covers.** These are the corrugated protective sheets seen in the reference photo (not channels): now blue-grey galvanised metal (metalness 0.5, roughness 0.42), 76 mm ribs of 9 mm amplitude.

## North Market v19 (Dec 2026)
- **Block stacks (proc3.py).** Joints no longer fall on a fixed 1.1 m rhythm with a regular half-block stagger: each block takes its own length (0.6-1.5 m) and is cut short where the survey mask ends. Each block's height comes from the survey under that block's own footprint (65th percentile), not the course median. Where the survey is less than 15 cm above the course bed under a block, the block is left out and the gap stays. Course height stays 0.46 m (the measured course rhythm; individual course heights are not resolvable in the 10 cm survey). Top arrises are chipped harder, and blocks are set forward or back by up to 3 cm about their surveyed line. Limit: the survey cannot tell individual joints, so joint positions within a course are an approximation; heights, gaps and stack outlines are measured.
- **Base smears.** Survey lumps within 0.9 m of laid blocks that stand >8 cm above the local floor (opening, 2.5 m) and are not vegetation were cut to the floor (8968 cells). Where the survey colour there is stone (not green), 474 Poly Haven rock_07 stones (12-45 cm, sized from the cut lump height) lie half-bedded at 30 cm spacing. Their exact shapes are not surveyed: they mark that loose stone exists there, not each stone.
- **Plants.** No shadow received on plant cards (the dark "stems" were cards in shadow); all are pale straw now.
- **Ground outside the scanned footprint.** The filled (unmeasured) ground now takes its colour from the same Sentinel-2 scene as the terrain beyond, weighted by distance from measured ground, and the far terrain uses Sentinel-2 right from the survey edge, so no flat grey plate remains. The field north of the site is green in the November scene, and it is shown that way.

## Temple of Apollo v20 (Dec 2026)
Rebuilt with the North Market method: the jamesherbst photogrammetry survey of the temple (CC BY 4.0) is the measuring source; what you see near you is modelled; the room shares North Market's Sentinel-2 terrain, Acrocorinth (Pleiades DSM), village, olive groves and sky, and the temple stands at the same true position (OSM way centre, 70 deg bearing) in both rooms. Work files: research/c1/ap20 (gen2-gen5.py).
- **Scale check.** Column axes were fitted to the scanned shafts (circle fit on 3-6 m). Interaxials 3.98 / 4.02 / 3.97 m and corner 3.86 m against the published 4.01 / 4.03 / 3.90 / 3.84 m (Andrikou 2007): the survey scale is right within about 1%.
- **Columns.** Seven monolithic Doric shafts at the fitted axes, 20 shallow flutes with sharp arrises, lower diameter 1.75 m (west front) / 1.64 m (south flank), upper 1.30 m, slight entasis (Dinsmoor; Pfaff 2003). Archaic echinus with three annulets and a 1.94 m square abacus 0.26 m thick (survey). The second column from the north has lost its capital (survey top 8.71 m) and is shown as a bare shaft. Colour is the survey's own colour of each column (weathered limestone, remains of stucco), with the baked-in sun divided out by angle; a fine CC0 Rock019 grain and normal runs along the shaft.
- **Levels (survey).** Abacus top / architrave underside 9.50 m, architrave top 10.90 m (1.40 m; published 1.44 m). South flank stylobate top 2.20 m. West front stylobate surface 1.86 m, then steps at 1.50, 1.14 and euthynteria 0.78 m, ground about 0.5 m.
- **Uncertainty: column height.** On the west front the shafts stand on the worn front surface at 1.86 m, so they read 7.64 m from base to abacus top, against the published 7.21-7.26 m measured from the original stylobate (about 2.2 m, as on the flank). The front stylobate has weathered down or the front shafts sit in cut-down blocks; the model keeps the surveyed levels, not the textbook one.
- **Uncertainty: flank.** The south flank's steps are gone; the foundation slopes from about 1.0 m to 0.5 m and is left as surveyed. Three more stylobate blocks survive in place further east along the flank (survey tops 2.20-2.30 m, at 14.0-15.9, 18.0-19.6 and 22.0-23.0 m from the corner column); they are modelled as blocks. Block joints in the steps and stylobate are not resolved by the survey and are not drawn.
- **Architrave.** Two blocks on the west front (corner to the 4th column, 4th to 3rd) and two on the flank (corner to 6th, 6th to 7th), 1.72-1.80 m deep, as surveyed. Colour: survey mean.
- **Ground of the platform.** Survey heights at 15 cm (thin spikes from vertical faces removed by a 0.75 m opening), coloured with the survey's top-down colour at 10 cm; under the modelled steps it is dropped out of sight. The 30 m terrain model includes the temple and hill top as a smooth bump: inside the surveyed area it is kept just below the surveyed ground.
- **Vegetation.** Only dry grass where the survey colour shows vegetation (about 700 tufts). The temple survey shows no trees on the platform, so none are placed there; trees and olives beyond are the North Market ones (WorldCover).
- **CyArk.** The CyArk 2018 lidar of the temple (CC BY-NC-SA) was not registered to this frame and is not drawn near you; the old room's scan mesh is no longer drawn at all. Nothing far away needs it, as North Market's terrain and village surround the temple.
- **Spawn.** On the ground south of the flank, about 10 m from the corner column, looking north-west along the colonnade.

## Temple of Apollo v21 (Dec 2026)
Work files: research/c1/ap21 (gen6.py, gen3b.py).
- **Survey lumps.** Every lump standing more than 10 cm above the surveyed floor (floor = 2.5 m opening of the survey ground) and less than about 3 m long was replaced (65 lumps): 15 that are squared (fill of their minimum rectangle > 0.62, > 22 cm high) are modelled as limestone blocks with their surveyed footprint, orientation and height; where the survey colour is stone, the rest became 157 half-bedded rock_07 stones sized from the lump height (12-45 cm); the others (grass tussocks) were flattened to the floor. Long ridges (> 3.2 m, 22 of them) are the bedrock cuttings of the temple's foundations and are kept as surveyed, now textured as bedrock. The exact shape of each loose stone is not surveyed; the stones mark that loose stone lies there.
- **Block joints.** The survey (about 2 cm point spacing) shows no joints on the stylobate or steps: the top is smooth and much of the krepis is restored (Andrikou: the restored krepis follows Stillwell's dimensions). No published stylobate block length was found (Dinsmoor, Pfaff and Andrikou give the overall stylobate size, interaxials and architrave lengths, about 3.95-4.00 m; the 0.70-0.78 m blocks in Hesperia are from the earlier 7th-century temple). Joints therefore follow the usual Doric layout: two stylobate blocks per interaxial (about 2.0 m), one centred under each column; the steps break joint with them. The reference photos (research/c1/ref/apollo) show a separate block under each standing column with joints either side, which agrees with this layout, but they are not sharp enough to place each joint. **This is an approximation, not a measurement.**
- **Column colour.** Photos show warm buff-ochre poros with grey patches (stucco, lichen); the column colour is warmed to match (v21).
- **Ground colour.** The survey's grey, smeared top-down colour is no longer shown. It only decides where bedrock (pale stone in the survey colour, steep faces, cuttings), soil and grass lie. Bedrock: Poly Haven worn_rock_natural_01 (CC0), pale cream. Soil: Poly Haven rocks_ground_02 (CC0), dry tan. Straw where the survey shows grass. All are sharp at 2.05 m eye height.
- **Columns.** The vertical streaks came from averaging the survey colour round each shaft. The survey colour is now kept only as soft patches (stucco remains, weathering; blurred about 0.3 m), over porous limestone (worn_rock_natural_01 colour and normal) with soft horizontal weathering bands, as in close photos of the columns.

## Temple of Apollo v22 (Dec 2026)
- **Stylobate and step faces.** Vertical faces now carry a weathered limestone surface: the porous worn_rock_natural_01 colour and normal at stronger relief (normal x0.9 on faces), the Rock019 bedding and pitting, and a darker grey-buff weathering crust, as on the real steps. Top surfaces are unchanged.
- **Architrave.** Warmed from the grey survey mean to the buff of the photographs (porous stone texture, linear tint 1.10/1.00/0.92, stronger normal). The colour is matched to research/c1/ref/apollo by eye, not measured.

## Fountain of Peirene v22 (Dec 2026)
Rebuilt with the North Market method. It now stands in North Market's Sentinel-2 terrain, with the Acrocorinth surface, village and sky, at its true position relative to the market and the temple. Work files: research/c1/pe22 (gen.py, gen2.py, cols.py, lumps.py).
- **Measuring source.** The CyArk survey of the fountain (model by vashar, CC BY 4.0), resampled at 8M points: the court, basin, apses and walls as seen from above at 10 cm, and the Roman facade as seen from the court at 4 cm. The survey colour is used on level surfaces and the facade. Nothing is moved; where the survey is replaced, its footprint and height are kept.
- **Check against the publications.** The arch openings measure 1.32-1.44 m, against Hill's 1.34-1.48 m (Corinth I.6). They are spaced about 2.37 m, against Hill's chambers of 1.91-1.965 m plus 0.445 m walls (2.36-2.41 m). The sunken quadrangle measures 6.2 m across, against Robinson's (2011) "approximately 6 x 13 m". The survey scale is right to about 1-2%. Hill's and Robinson's figures were read in the ASCSA PDFs (Corinth I.6; Histories of Peirene sample pages) and used as checks, not to rebuild.
- **Position and orientation.** The model is centred on the OpenStreetMap way "Pirene fountain" (146857060), about 106-117 m east and 28-30 m south of the temple, which agrees with the ASCSA plan. Its axis is 18 deg west of north, so the facade faces north-north-west (Robinson 2011). Uncertainty: about +/-5 m in position and +/-3 deg in rotation.
- **Level.** The court floor is set about 1 m below the surrounding modern ground of the 30 m terrain model (the survey's upper rim meets the terrain). Hill gives the court at about 71.5 m a.s.l., but this frame has no absolute datum, so the level is fitted, not measured. Within 25 m of the survey, the terrain model is kept below the lowest surveyed ground within 6 m. Over the next 15 m it eases back.
- **Facade.** The six arches, the piers with their effaced Doric half-columns, and the upper storey are the survey's own relief. The chambers behind the arches were not reached by the survey and are shown as dark recesses 1.4 m deep. In reality they are about 1.9 m square grottoes under a rock ceiling (Hill). Their insides are not modelled.
- **Free-standing columns.** The two column shafts in front of the central chambers are measured cylinders. Their positions and diameters (0.58 m) come from a fit to the survey, from the parapet (2.3 m) to the surveyed top (5.9 / 6.15 m). The survey's rough shaft surface was replaced. Their colour is pale grey limestone, by eye from photos.
- **Walls.** Wall faces are coursed poros ashlar: courses 0.61 m, blocks 0.95-1.5 m, breaking joint, after Hill's standard blocks of 1.20-1.25 x 0.59-0.63 m. Only the wall shapes are measured. The survey cannot resolve the joints, so **joint positions are an approximation.** Robinson describes the apse walls as reused poros blocks bonded with mortar, so they are less regular than drawn.
- **Survey lumps.** In the court and apses, 46 rounded lumps were flattened to the surveyed floor. Another 24 squared ones (loose blocks) were given flat tops over their minimum rectangle at their surveyed height, and the level-topped kerbs were levelled. One round stone drum in the court (0.62 m, 0.17 m high) is modelled as a cylinder.
- **Stair into the quadrangle.** The broad stair at the north end of the sunken quadrangle (Robinson 2011) is snapped to its surveyed tread levels (2.38, 2.02, 1.70 and the basin floor at 1.20 m), so the treads have sharp arrises. Tread edges follow the 10 cm grid.
- **Wall shading.** Wall faces are lit with the wall direction smoothed over about 0.5 m, so curved apse walls show no 10 cm steps. The wall outlines themselves are unchanged.
- **Colour.** The survey's light is cool. Level surfaces and the facade are warmed toward the buff grey of the photographs (research/c1/ref/peirene), by eye.
- **Loading.** The Peirene model loads only in its own room, which keeps North Market and Apollo light. From those rooms the fountain is therefore not drawn, although it lies within view of the temple hill.

## Fountain of Peirene v23 (Dec 2026)
The survey now fixes positions and heights only; nothing of it is drawn as a soft surface up close. Work files: research/c1/pe23 (blocks.py, sharpen.py), photos in research/c1/ref/peirene.
- **Facade.** The survey relief (melted blobs on the upper parts and arches) is replaced by modelled blocks: 151 blocks in 0.61 m courses with chamfered faces and recessed joints, placed only where the survey holds facade stone (so the broken top follows the survey), each block's face at the survey's median depth over it and its colour the survey's median colour (desaturated by 15%, darkened 3%). Blocks in shadow or unlit in the survey take the facade's stone colour. **The joint positions are not measured** (courses after Hill's 0.59-0.63 m blocks; lengths 0.95-1.5 m, breaking joint).
- **Arches.** Six openings on the measured centres (2.36 m apart, from -7.62 m), span 1.32 m, sill 2.82 m, springing 4.06 m, crown 4.66 m (slightly flatter than a semicircle, as surveyed). Each arch has nine voussoirs with radial joints, 0.50 m deep. **The voussoir count and depth are not measured** (the survey does not resolve the joints); Hill's openings are 1.34-1.48 m. The pier courses between the arches are drawn wherever the arches are, as they carry them.
- **Half-columns.** Hill describes effaced Doric half-columns on the piers. Only one (pier at x -4.0 m) still stands proud in the survey (chord 0.68 m, projection 0.185 m); in v24 it is modelled (see below). The others are effaced and drawn as flat piers, as they survive. Their capitals and the upper storey's order are not modelled (not surveyed).
- **Chambers.** Dark rooms 1.94 m wide behind each opening (Hill: 1.91-1.965 m, walls 0.445 m), 4 m deep. Their insides (rock ceilings, basins) are not surveyed and are not detailed.
- **Round stone in the court.** Real: it shows in the survey's colour (an octagonal-to-round stone about 0.62 m across, 0.17 m high, north of the basin stair) and a similar stone is in the site photographs. Its purpose (well-head, base or drum) is not established; it is now set into the floor in pale limestone rather than floating.
- **Ground.** Arrises sharpened: where the surveyed height changes by more than 0.4 m within 0.5 m, each cell is snapped to the upper or lower surveyed level nearby (15th/85th percentile), so walls rise straight and block edges are sharp. Ripples under 4 cm on level ground are removed (0.7 m median). The survey colour at 0.4 m decides stone or earth and tints CC0 soil and rock textures; the 5 cm survey colour itself is no longer drawn up close.
- **Walls.** The ashlar is projected on both wall axes and blended by the true face direction, so no wall face is stretched. Blocks are bevelled with a slight per-block tilt, buff as in the photographs (colour by eye).
- **Remaining.** Thin wall stubs and the eastern side still follow the 10 cm survey grid; their outlines step at 10 cm. The joint layout on every wall is generic, not surveyed.

## Fountain of Peirene v24 (Dec 2026)
- **Posts and wedges removed.** The four thin posts above the facade were strips of the survey surface left between the masked chambers; the chamber mask now stops at 4.9 m. The grey wedges were sunlit block tops seen through the openings (and hollow block backs); each opening now has a dark passage the width of the opening through the wall, then the 1.94 m chamber.
- **Weathering (by eye from research/c1/ref/peirene, not measured).** CC0 worn-rock grain (Poly Haven worn_rock_natural_01) over the limestone, uneven colour per block, rain streaks down the courses, darker grime below about 3.6 m, pale bleached patches. Arrises are chamfered 2-8 cm per block, as worn.
- **Upper storey.** Above 5.2 m the blocks are drawn as rough rubble: irregular gaps of 2-7 cm, faces out of plane by up to 7 cm, broken tops up to 22 cm lower, darker. Where they stand comes from the survey; **the individual stones are not surveyed**, so their sizes are a likeness of the photographs.
- **Doric half-column (pier at x -4.0 m).** Modelled as a solid shaft in pale limestone from 2.4 to 5.0 m, chord 0.68 m, projecting 0.17 m from the pier face (10.18 m), all from the survey. The pier blocks behind it are set to the surveyed pier face. **Hill's own dimensions for the half-columns were not re-read for this release**: the 0.68 m chord is taken as the surviving width, and the shaft is worn back, so no flutes, base or capital are drawn (none survive in the survey). The other piers' half-columns are effaced and are not drawn.

## Fountain of Peirene v25 (Dec 2026)
- **Wedges, properly.** The grey wedges seen through the openings were the 30 m terrain model passing through the back of the 4 m chambers (outside light showing inside). The dark chambers now end 0.9 m behind the wall (about 2.5 m from the facade face), so only darkness shows through the openings. **The chambers' real depth (Hill: long grottoes under the rock) is therefore not represented beyond 2.5 m**; it reads the same from the court.

## Fountain of Peirene v26 (Dec 2026)
- **Quadrangle parapet and walls.** Rough weathered masonry instead of regular ashlar: wavy, uneven courses and eroded joints of varying width (Robinson 2011: reused poros blocks bonded with mortar), blocks 0.8-1.5 m, and the same weathering as the facade (streaks, grime low down, bleached patches), in the warm buff of the photographs (by eye). Wall tops are worn: cells on a wall top are lowered 0-15 cm per block of about 1.1 m; the survey holds the wall heights, not the block edges. **Plants were not added in this pass.**
- **Behind the facade top.** The smooth survey wall face of the terrace (above 6.2 m) is drawn as small rubble (stones about 0.25-0.8 m), as in the photographs; its shape is still the survey's.
- **Half-column.** Smooth normals and sky-lit shading across the curve, so its roundness reads in the shade of the facade. Its profile stays the surveyed one (0.68 m chord, 0.17 m projection): **a full half-column of that width would project 0.34 m, which the survey does not show**, so it is drawn worn back as it survives.
- **Upper storey.** Each surveyed block's place above 5.2 m is filled with irregular rubble stones of mixed size (1-2 rows, stones 0.25-0.9 m wide), with uneven faces, gaps and broken tops. Where stone stands comes from the survey; the stones themselves are not surveyed.

## Fountain of Peirene v27 (Dec 2026)
- **White square at the top left of the facade.** It was sky showing through the gaps between small rubble stones, where the survey holds only scattered fragments. Survey fragments with no stone under or beside them are no longer drawn, and a dark backing sits behind the upper-storey stones so joints show mortar, not sky. Chamfers on small stones are capped at 20% of their size.
- **Free-standing columns.** Same limestone and weathering as the facade (patches, rain streaks, grime low down), by eye from the photographs; their size and positions are unchanged (survey).
- **Colour.** The wall buff is toned from orange toward buff-cream (by eye against research/c1/ref/peirene).
- **Plants.** 107 sparse grass and weed instances (Poly Haven, CC0, pale December) placed only where the survey's own colour is green (assets/pe23/plants.bin, research/c1/pe23/plants.py). **Whether they sit on wall tops or in the court depends on where the survey shows green; they were not placed to match individual photographs.**

## Fountain of Peirene v28 (Dec 2026)
- **Rubble.** Upper-storey stones are irregular polygons (5-8 corners, cut and jittered within each surveyed stone place), chamfered, with uneven faces. Shapes are a likeness of the photographs, not surveyed stones.
- **Wall courses.** Bed joints wave and step from block to block, some blocks are split, and block lengths range 0.55-1.55 m, so the courses no longer read as a pattern. Joint layout remains generic (not surveyed).
- **Plants.** Scaled to the North Market range (0.7-1.25), so they show: they stand on the green patches of the survey in the east and west parts of the site (QC shot j_plants.png). The court's central floor shows no green in the survey and has none.
- **Known.** Some lower wall faces in the eastern part (outside the court) still show vertical texture stretching from the 10 cm survey grid.
