/**
 * THE SYRIAC EAST — Historical Atlas Dataset (English Edition)
 * Trans-Eurasian Spread of the Church of the East & Contraction of Aramaic (1 CE – 2010)
 *
 * Loaded via script tag (window.SYRIAC_ATLAS_DATA) for zero-server file:// compatibility.
 */

window.SYRIAC_ATLAS_DATA = {
  meta: {
    version: "2.0.0",
    overviewBounds: [[7.5, 33.0], [53.0, 130.5]],
    maxBounds: [[-10, 10], [68, 152]]
  },

  presets: [
    { id: "eurasia", label: "Eurasia Overview", bounds: [[7.5, 33.0], [53.0, 130.5]] },
    { id: "levant", label: "West Asia & Aramaic Core", center: [35.4, 41.2], zoom: 6 },
    { id: "central_asia", label: "Transoxiana & Silk Road", center: [40.0, 69.5], zoom: 5 },
    { id: "east_asia", label: "Tang & Yuan East Asia", center: [35.5, 112.0], zoom: 4.75 },
    { id: "india", label: "South India & Sea Route", center: [14.5, 80.5], zoom: 5 }
  ],

  eras: [
    {
      id: "all",
      shortLabel: "All Eras",
      years: "1 CE – 2010",
      targetYear: null,
      title: "Two Millennia Across Eurasia",
      summary: "The contraction of spoken Aramaic in West Asia contrasted with the medieval expansion of Syriac Christianity along overland, steppe, and maritime corridors."
    },
    {
      id: "era1",
      shortLabel: "Origins",
      years: "ca. 1 – 500 CE",
      targetYear: 260,
      title: "Aramaic Heartland & Early Indian Ocean Links",
      summary: "Aramaic was the common tongue across the Fertile Crescent. Its eastern dialect, Syriac, became the liturgical voice of the Church of the East, reaching Kerala via Indian Ocean trade."
    },
    {
      id: "era2",
      shortLabel: "Tang Era",
      years: "ca. 600 – 900 CE",
      targetYear: 781,
      title: "Eastward Mission Along the Silk Road",
      summary: "From Seleucia-Ctesiphon and Baghdad, metropolitan sees flourished across Merv, Herat, and Samarkand into Tang Chang'an (Xi'an Stele, 781 CE), Dunhuang, and Unified Silla Korea."
    },
    {
      id: "era3",
      shortLabel: "Mongol Peak",
      years: "ca. 1000 – 1400 CE",
      targetYear: 1285,
      title: "Steppe Confederations & the Yuan World",
      summary: "Even as spoken Aramaic retreated in West Asia, Syriac Christianity peaked across Eurasia—embraced by Kerait, Naiman, Ongud, and Merkit tribes, with sees in Khanbaliq and thriving ports like Quanzhou."
    },
    {
      id: "era4",
      shortLabel: "Modern",
      years: "2010s – Present",
      targetYear: 2010,
      title: "Living Enclaves & Malabar Continuity",
      summary: "Following 14th-century plague, Islamization, Timur's campaigns, and the fall of the Yuan, Central and East Asian sees vanished—leaving four West Asian Neo-Aramaic enclaves and Kerala's St. Thomas Christians."
    }
  ],

  // Historical lifecycle windows [fadeInStart, fullStart, fullEnd, fadeOutEnd] for smooth continuous animation
  timelines: {
    aramaic: {
      "1ad": [1, 1, 630, 960],
      "1000ad": [660, 940, 1450, 1920],
      "2010": [1720, 1930, 2010, 2010]
    },
    stThomas: [52, 220, 2010, 2010],
    steppe: {
      kerait: [980, 1020, 1290, 1380],
      naimans: [1020, 1080, 1290, 1380],
      merkits: [1040, 1100, 1260, 1350],
      ongud: [1100, 1160, 1350, 1420],
      kara_khitai: [1124, 1145, 1218, 1270]
    },
    sites: {
      seleucia_baghdad: [280, 350, 1330, 1430],
      merv: [420, 500, 1340, 1430],
      herat: [440, 530, 1340, 1430],
      bukhara: [640, 720, 1330, 1420],
      samarqand: [580, 660, 1350, 1440],
      navekath: [920, 1000, 1340, 1400],
      kashgar: [740, 820, 1360, 1440],
      khotan: [720, 800, 1320, 1410],
      turfan: [780, 860, 1330, 1410],
      mogao_caves: [640, 700, 980, 1080],
      changan_xian: [635, 680, 1350, 1430],
      gyeongju: [720, 780, 920, 1020],
      tangut: [1040, 1100, 1350, 1430],
      khanbaliq: [1220, 1275, 1368, 1440],
      anshan: [980, 1005, 1240, 1340],
      quanzhou: [1240, 1280, 1368, 1440],
      patna: [700, 780, 1300, 1400],
      cranganore: [52, 200, 2010, 2010],
      mylapore: [550, 630, 1320, 1420]
    },
    routes: {
      // [growStart, growEnd, fadeOutStart, fadeOutEnd]
      route_maritime: [60, 1280, 1380, 1520],
      route_land_silk: [400, 680, 1360, 1460],
      route_south_tarim: [540, 1120, 1360, 1460],
      route_tang_silla: [660, 790, 930, 1040],
      route_yuan_north: [1020, 1285, 1370, 1450],
      route_steppe: [960, 1260, 1350, 1440]
    }
  },

  // I. West Asian Aramaic-speaking zones (1 CE -> 1000 CE -> 2010+)
  aramaicAreas: [
    {
      id: "aramaic_1ad",
      period: "1ad",
      eras: ["all", "era1"],
      name: "Aramaic-Speaking Sphere (ca. 1 CE)",
      years: "ca. 5th c. BCE – 4th c. CE",
      color: "#c6847c",
      fillOpacity: 0.25,
      weight: 1.1,
      coords: [
        [37.4, 35.8], [38.3, 38.2], [38.6, 41.2], [37.9, 44.3],
        [36.3, 45.6], [34.2, 46.2], [32.0, 47.6], [30.1, 48.2],
        [29.8, 46.8], [31.5, 44.3], [33.2, 41.8], [33.1, 39.2],
        [31.8, 37.3], [29.6, 35.3], [28.4, 34.4], [29.1, 33.2],
        [31.2, 33.9], [32.7, 34.9], [34.6, 35.9], [36.2, 36.1]
      ],
      desc: "In the 1st century CE, Aramaic functioned as the lingua franca across Mesopotamia, Syria, Lebanon, Palestine, and northern Sinai—forming both the spoken milieu of early Christianity and the foundation of Classical Syriac literature."
    },
    {
      id: "aramaic_1000ad",
      period: "1000ad",
      eras: ["all", "era2", "era3"],
      name: "Aramaic-Speaking Area (ca. 1000 CE — Upper Mesopotamia)",
      years: "ca. 1000 CE",
      color: "#984459",
      fillOpacity: 0.34,
      weight: 1.2,
      coords: [
        [37.8, 38.9], [38.2, 41.0], [37.9, 44.3], [37.6, 45.3],
        [36.7, 45.2], [35.8, 44.3], [35.4, 42.6], [35.9, 40.3],
        [36.2, 38.5], [37.0, 38.2]
      ],
      desc: "Following the rapid Arabization of the Fertile Crescent after the 7th century, spoken Aramaic retreated sharply by 1000 CE into Upper Mesopotamia—centered on Tur Abdin, Nineveh, Hakkari, and the western shore of Lake Urmia."
    },
    {
      id: "aramaic_1000ad_levant",
      period: "1000ad",
      eras: ["all", "era2", "era3"],
      name: "Aramaic-Speaking Area (ca. 1000 CE — Levant Highlands)",
      years: "ca. 1000 CE",
      color: "#984459",
      fillOpacity: 0.34,
      weight: 1.2,
      coords: [
        [34.5, 36.0], [34.3, 36.8], [33.5, 36.7], [33.1, 35.8],
        [33.7, 35.5], [34.2, 35.7]
      ],
      desc: "Mountain valleys in Mount Lebanon and the Anti-Lebanon range sheltered Western Aramaic speech communities well into the medieval era."
    },
    {
      id: "aramaic_2010_turoyo",
      period: "2010",
      eras: ["all", "era4"],
      name: "Turoyo (Tur Abdin)",
      years: "2010s – Present",
      color: "#7a1b28",
      fillOpacity: 0.78,
      weight: 1.3,
      coords: [
        [37.55, 40.75], [37.60, 41.65], [37.25, 41.80], [37.15, 40.90]
      ],
      desc: "Limestone plateau in southeastern Turkey (Mardin Province), historic heartland of Turoyo (Central Neo-Aramaic) and ancient Syriac Orthodox monasteries."
    },
    {
      id: "aramaic_2010_khabur",
      period: "2010",
      eras: ["all", "era4"],
      name: "Khabur River Valley",
      years: "2010s – Present",
      color: "#7a1b28",
      fillOpacity: 0.78,
      weight: 1.3,
      coords: [
        [36.80, 40.05], [36.75, 40.85], [36.42, 40.75], [36.48, 39.95]
      ],
      desc: "Chain of Assyrian settlements established along the Khabur River in northeastern Syria in the 1930s, historically speaking Eastern Neo-Aramaic."
    },
    {
      id: "aramaic_2010_nineveh",
      period: "2010",
      eras: ["all", "era4"],
      name: "Nineveh Plains",
      years: "2010s – Present",
      color: "#7a1b28",
      fillOpacity: 0.78,
      weight: 1.3,
      coords: [
        [36.88, 42.85], [36.85, 43.65], [36.20, 43.60], [36.22, 42.95]
      ],
      desc: "Historic towns northeast of Mosul in northern Iraq (Alqosh, Qaraqosh, Tel Keppe), representing the largest remaining heartland of Eastern Neo-Aramaic."
    },
    {
      id: "aramaic_2010_antilebanon",
      period: "2010",
      eras: ["all", "era4"],
      name: "Anti-Lebanon (Maaloula)",
      years: "2010s – Present",
      color: "#7a1b28",
      fillOpacity: 0.78,
      weight: 1.3,
      coords: [
        [33.98, 36.45], [33.95, 36.70], [33.74, 36.68], [33.76, 36.42]
      ],
      desc: "Three mountain villages northeast of Damascus (Maaloula, Jubb'adin, Bakh'a)—the sole surviving pocket of spoken Western Neo-Aramaic."
    }
  ],

  syriacEnclaves: [
    {
      id: "enclave_turoyo",
      eras: ["all", "era4"],
      coords: [37.42, 41.32],
      name: "Turoyo",
      fullName: "Turoyo (Tur Abdin)",
      modern: "Mardin Province, SE Turkey",
      years: "Modern Enclave",
      desc: "Heartland of the Syriac Orthodox tradition and home to 4th–5th century monasteries such as Mor Gabriel; the local Neo-Aramaic language is Turoyo."
    },
    {
      id: "enclave_khabur",
      eras: ["all", "era4"],
      coords: [36.62, 40.42],
      name: "Khabur",
      fullName: "Khabur River Enclave",
      modern: "Al-Hasakah, NE Syria",
      years: "Modern Enclave",
      desc: "Belt of 35 Assyrian villages founded along the Khabur River in the 1930s; positioned accurately for zoomed-in inspection without label crowding."
    },
    {
      id: "enclave_nineveh",
      eras: ["all", "era4"],
      coords: [36.52, 43.28],
      name: "Nineveh Plains",
      fullName: "Nineveh Plains",
      modern: "Nineveh Governorate, Iraq",
      years: "Modern Enclave",
      desc: "Enduring center of East Syriac communities (Assyrian Church of the East and Chaldean Catholic Church), including Alqosh and Bakhdida (Qaraqosh)."
    },
    {
      id: "enclave_antilebanon",
      eras: ["all", "era4"],
      coords: [33.85, 36.55],
      name: "Anti-Lebanon",
      fullName: "Anti-Lebanon (Maaloula)",
      modern: "Rif Dimashq, Syria",
      years: "Modern Enclave",
      desc: "The world's last surviving speech community of Western Neo-Aramaic, closest in lineage to the 1st-century Aramaic of the Levant."
    }
  ],

  // II. St. Thomas Christians (Kerala)
  stThomasAreas: [
    {
      id: "kerala_st_thomas",
      eras: ["all", "era1", "era2", "era3", "era4"],
      name: "St. Thomas Christians (Kerala)",
      years: "1st c. CE (Tradition) – Present",
      color: "#b88738",
      fillOpacity: 0.36,
      weight: 1.2,
      labelPos: [10.6, 76.2],
      coords: [
        [12.75, 74.88], [12.55, 75.55], [11.60, 76.25], [10.40, 76.95],
        [9.30, 77.25], [8.15, 77.52], [8.08, 77.35], [8.70, 76.68],
        [9.95, 76.20], [11.25, 75.75], [12.20, 75.08]
      ],
      desc: "Concentrated along India's southwestern Malabar Coast (modern Kerala). Traditionally evangelized by St. Thomas in 52 CE, the community maintained deep ecclesiastical and liturgical communion with the Church of the East in Persia.",
      correction: "Spelling corrected from 'Kirala' on the original map to 'Kerala'."
    }
  ],

  // III. Steppe Tribes & Multi-confessional Polities
  steppePolities: [
    {
      id: "kerait",
      subtype: "tribe",
      eras: ["all", "era3"],
      name: "Kerait",
      years: "ca. 1007 – 1203 CE",
      color: "#4c6e55",
      coords: [
        [49.2, 102.5], [49.4, 108.5], [47.6, 111.2], [45.8, 109.2],
        [45.6, 103.5], [47.2, 101.0]
      ],
      labelPos: [47.6, 106.2],
      desc: "Powerful central Mongolian confederation that reportedly converted to the Church of the East around 1007 CE via the Metropolitan of Merv. Sorghaghtani Beki, mother of Möngke and Kublai Khan, was a devout Kerait Christian."
    },
    {
      id: "naimans",
      subtype: "tribe",
      eras: ["all", "era3"],
      name: "Naimans",
      years: "11th – 13th c. CE",
      color: "#4c6e55",
      coords: [
        [50.0, 88.5], [50.4, 96.5], [48.2, 98.8], [45.2, 96.2],
        [45.5, 89.2], [47.8, 86.8]
      ],
      labelPos: [47.8, 93.0],
      desc: "Western Mongolian confederation between the Altai and Khangai mountains with widespread adoption of Syriac Christianity and Old Uyghur literacy, supplying chancery officials to the early Mongol Empire."
    },
    {
      id: "merkits",
      subtype: "tribe",
      eras: ["all", "era3"],
      name: "Merkits",
      years: "11th – 13th c. CE",
      color: "#4c6e55",
      coords: [
        [52.6, 103.8], [52.8, 110.2], [50.6, 111.5], [49.7, 107.2],
        [50.2, 103.2]
      ],
      labelPos: [51.3, 107.2],
      desc: "Confederation inhabiting the Selenga River basin south of Lake Baikal, with attested adherents to the Church of the East.",
      correction: "Relocated from far northeast of Lake Baikal back to the Selenga River basin south of the lake."
    },
    {
      id: "ongud",
      subtype: "tribe",
      eras: ["all", "era3"],
      name: "Ongud",
      years: "12th – 14th c. CE",
      color: "#4c6e55",
      coords: [
        [42.8, 108.5], [42.6, 114.2], [40.8, 114.6], [40.5, 109.2],
        [41.5, 107.6]
      ],
      labelPos: [41.7, 111.3],
      desc: "Turkic Christian confederation along the Yin Mountains of Inner Mongolia (centered at Olon Süme). Allied by marriage to the Chinggisid house and linked to Patriarch Yahballaha III and envoy Rabban Bar Sauma.",
      correction: "Added major omission from the original map: the Ongud left extensive Nestorian gravestone inscriptions across Inner Mongolia."
    },
    {
      id: "kara_khitai",
      subtype: "polity",
      eras: ["all", "era3"],
      name: "Kara Khitai",
      years: "1124 – 1218 CE",
      color: "#4a6c73",
      coords: [
        [45.5, 71.0], [46.8, 82.0], [44.2, 87.5], [39.5, 84.5],
        [37.2, 76.0], [39.8, 67.5], [43.0, 66.8]
      ],
      labelPos: [44.8, 79.2],
      desc: "Khitan-ruled empire founded by Yelü Dashi in Central Asia (capital Balasagun). Though not a 'Christian Mongol tribe', its religious pluralism fostered thriving Church of the East communities across Semirechye and Kashgar.",
      correction: "Reclassified from 'Mongol tribes that adopted Syriac Christianity' into a distinct multi-confessional Khitan polity."
    }
  ],

  // IV. Sites (tier: 1 = always labeled at overview; tier: 2 = labeled when zoomed in >= 4.5 or hovered)
  sites: [
    {
      id: "seleucia_baghdad",
      category: "patriarchate",
      tier: 1,
      labelDir: "bottom",
      eras: ["all", "era1", "era2", "era3"],
      coords: [33.315, 44.366],
      shortName: "Baghdad",
      name: "Seleucia-Ctesiphon / Baghdad",
      modern: "Baghdad region, Iraq",
      years: "4th – 13th c. CE",
      desc: "Seat of the Catholicos-Patriarch of the Church of the East—first at Sasanian Seleucia-Ctesiphon, then moved to Abbasid Baghdad under Patriarch Timothy I (ca. 780 CE), who directed missions to Central Asia, India, and China.",
      correction: "Added the patriarchal seat to anchor the origin of all eastward Silk Road and maritime corridors."
    },
    {
      id: "merv",
      category: "metropolitan",
      tier: 1,
      labelDir: "left",
      eras: ["all", "era2", "era3"],
      coords: [37.664, 62.192],
      shortName: "Merv",
      name: "Merv",
      modern: "Near Mary, Turkmenistan",
      years: "Bishopric by 424; Metropolitan by 544 CE",
      desc: "One of the earliest and most influential metropolitan sees in Central Asia, guarding the gateway from Persia to Transoxiana. Its metropolitan reportedly baptized the Kerait around 1007 CE."
    },
    {
      id: "herat",
      category: "metropolitan",
      tier: 2,
      labelDir: "bottom",
      eras: ["all", "era2", "era3"],
      coords: [34.353, 62.204],
      shortName: "Herat",
      name: "Herat",
      modern: "Herat, Afghanistan",
      years: "5th – 13th c. CE",
      desc: "Key Khorasan crossroads connecting Persia, Transoxiana, and northern India; elevated to a metropolitan see by the late 6th century."
    },
    {
      id: "bukhara",
      category: "metropolitan",
      tier: 2,
      labelDir: "top",
      eras: ["all", "era2", "era3"],
      coords: [39.775, 64.428],
      shortName: "Bukhara",
      name: "Bukhara",
      modern: "Bukhara, Uzbekistan",
      years: "8th – 13th c. CE",
      desc: "Major Sogdian oasis city in Transoxiana with an active Church of the East community attested into the Mongol era. In medieval records Bukhara functioned primarily as a bishopric/diocese within the wider Transoxianan network (often associated with Samarkand), though the reference map groups it under metropolitan sees."
    },
    {
      id: "samarqand",
      category: "metropolitan",
      tier: 1,
      labelDir: "bottom",
      eras: ["all", "era2", "era3"],
      coords: [39.654, 66.960],
      shortName: "Samarkand",
      name: "Samarkand",
      modern: "Samarkand, Uzbekistan",
      years: "ca. 7th – 14th c. CE",
      desc: "Premier Sogdian commercial hub and metropolitan see. Sogdian clergy and merchants translated Syriac scriptures into Sogdian and transmitted the faith eastward across the Tarim Basin."
    },
    {
      id: "navekath",
      category: "metropolitan",
      tier: 2,
      labelDir: "top",
      eras: ["all", "era3"],
      coords: [42.874, 75.050],
      shortName: "Navekath",
      name: "Navekath (Nevaket)",
      modern: "Krasnaya Rechka, Chüy Valley, Kyrgyzstan",
      years: "ca. 10th – 14th c. CE",
      desc: "Metropolitan see in Semirechye, often paired with Kashgar. Hundreds of 13th–14th century Syriac-Turkic Nestorian gravestones have been excavated in the surrounding Chüy Valley."
    },
    {
      id: "kashgar",
      category: "metropolitan",
      tier: 1,
      labelDir: "top",
      eras: ["all", "era2", "era3"],
      coords: [39.468, 75.990],
      shortName: "Kashgar",
      name: "Kashgar",
      modern: "Kashgar, Xinjiang, China",
      years: "ca. 11th – 14th c. CE",
      desc: "Western junction of the northern and southern Tarim Silk Roads; established as a metropolitan see under Patriarch Eliya III (ca. 1180) and remarked upon by Marco Polo."
    },
    {
      id: "khotan",
      category: "metropolitan",
      tier: 2,
      labelDir: "bottom",
      eras: ["all", "era2", "era3"],
      coords: [37.114, 79.922],
      shortName: "Khotan",
      name: "Khotan",
      modern: "Hotan, Xinjiang, China",
      years: "8th – 13th c. CE",
      desc: "Southern Tarim oasis connecting Pamir mountain passes to Dunhuang and the Hexi Corridor. Attested as an active East Syriac bishopric/diocese linked to Kashgar, though whether it held independent metropolitan status remains debated despite being grouped as such on the reference map."
    },
    {
      id: "tangut",
      category: "metropolitan",
      tier: 1,
      labelDir: "bottom",
      eras: ["all", "era3"],
      coords: [38.487, 106.231],
      shortName: "Tangut",
      name: "Tangut (Xi Xia / Yinchuan)",
      modern: "Yinchuan, Ningxia & Hexi Corridor, China",
      years: "ca. 11th – 14th c. CE",
      desc: "Medieval 'Tangut' ecclesiastical province of the Church of the East, centered across Ningxia and the Hexi Corridor (with Christian textual fragments found at Khara-Khoto).",
      correction: "Relocated from the Tibetan Plateau (where the original map mislabeled it 'Tangut (Tibet)') to the true Xi Xia heartland in Ningxia."
    },
    {
      id: "changan_xian",
      category: "metropolitan",
      dualBadge: true,
      tier: 1,
      labelDir: "bottom",
      eras: ["all", "era2", "era3"],
      coords: [34.265, 108.954],
      shortName: "Chang'an (Xi'an)",
      name: "Chang'an / Xi'an (Nestorian Stele & See)",
      modern: "Xi'an, Shaanxi, China",
      years: "635 CE – 14th c.",
      desc: "Tang imperial capital where Bishop Alopen arrived in 635 CE. Home to the bilingual Chinese-Syriac Xi'an Stele (erected 781 CE) and the historic metropolitan see of China.",
      correction: "Merged the duplicated 'Chang'An' and 'Hsi-an-fu (Xi'an)' markers into a single accurate coordinate and corrected 'Stelle' to 'Stele'."
    },
    {
      id: "khanbaliq",
      category: "metropolitan",
      tier: 1,
      labelDir: "bottom",
      eras: ["all", "era3"],
      coords: [39.904, 116.407],
      shortName: "Khanbaliq",
      name: "Khanbaliq (Beijing)",
      modern: "Beijing, China (incl. Fangshan Cross Temple)",
      years: "ca. 1275 – 14th c. CE",
      desc: "Capital of the Yuan Dynasty, elevated to a metropolitan see around 1275 CE. The Cross Temple (Shizisi) in Fangshan preserves medieval stone crosses inscribed in Syriac."
    },
    {
      id: "patna",
      category: "metropolitan",
      tier: 2,
      labelDir: "right",
      eras: ["all", "era2", "era3"],
      coords: [25.594, 85.138],
      shortName: "Patna",
      name: "Patna (Disputed N. India Marker)",
      modern: "Patna, Bihar, India",
      years: "Medieval (Location debated)",
      desc: "Retained from the original map for reference. Modern historiography locates the core of the Indian Metropolitanate (Bet Hendwaye) primarily along the southwestern Malabar Coast rather than inland Bihar.",
      correction: "Annotated scholarly debate and paired with Cranganore (Malabar) to reflect historical coastal prominence."
    },
    {
      id: "cranganore",
      category: "metropolitan",
      tier: 1,
      labelDir: "left",
      eras: ["all", "era1", "era2", "era3", "era4"],
      coords: [10.200, 76.198],
      shortName: "Malabar (Kerala)",
      name: "Cranganore / Malabar Coast",
      modern: "Kodungallur, Kerala, India",
      years: "1st c. Tradition; Metropolitanate by 7th–8th c. CE",
      desc: "Ancient port of Muziris; traditional landing place of St. Thomas (1st c. CE) and of the 4th-century Syriac migration led by Thomas of Cana. Formally organized as the Church of the East Metropolitanate of India (Bet Hendwaye) by the 7th–8th century, anchoring East Syriac Christianity in India.",
      correction: "Added as the historical maritime hub linking the Persian Gulf to South India and Quanzhou."
    },
    {
      id: "mogao_caves",
      category: "manuscript",
      tier: 1,
      labelDir: "bottom",
      eras: ["all", "era2"],
      coords: [40.036, 94.803],
      shortName: "Dunhuang",
      name: "Mogao Caves (Jesus Sutras)",
      modern: "Dunhuang, Gansu, China",
      years: "7th – 10th c. CE",
      desc: "The Library Cave preserved early Chinese Christian manuscripts—the 'Jesus Sutras'—illuminating how Syriac theology engaged Buddhist and Daoist vocabulary in Tang China."
    },
    {
      id: "turfan",
      category: "manuscript",
      tier: 2,
      labelDir: "top",
      eras: ["all", "era2", "era3"],
      coords: [42.951, 89.189],
      shortName: "Turfan",
      name: "Turfan (Bulayïq Monastery)",
      modern: "Turpan, Xinjiang, China",
      years: "9th – 13th c. CE",
      desc: "The monastery site of Bulayïq yielded over a thousand Syriac, Sogdian, and Old Uyghur Christian manuscript fragments alongside Nestorian frescoes.",
      correction: "Added major archaeological omission bridging Kashgar and Dunhuang along the northern Tarim."
    },
    {
      id: "quanzhou",
      category: "artifact",
      tier: 1,
      labelDir: "right",
      eras: ["all", "era3"],
      coords: [24.874, 118.675],
      shortName: "Quanzhou",
      name: "Quanzhou (Zaytun Gravestones)",
      modern: "Quanzhou, Fujian, China",
      years: "13th – 14th c. CE (Yuan)",
      desc: "The great maritime port of Zaytun yielded dozens of Nestorian tombstones blending Christian crosses with lotus and cloud motifs, inscribed in Syriac, Phags-pa, Uyghur Turkic, and Chinese."
    },
    {
      id: "anshan",
      category: "artifact",
      tier: 2,
      labelDir: "top",
      eras: ["all", "era3"],
      coords: [41.108, 122.994],
      shortName: "Anshan",
      name: "Anshan (Clay Cross Graves)",
      modern: "Anshan, Liaoning, China",
      years: "ca. 998 – 1006 CE (Liao Dynasty)",
      desc: "Site in Liaodong where a 1927 excavation uncovered a Liao-era tomb containing seven skeletons, each with a clay cross placed at the head, dated via accompanying Northern Song bronze coins to 998–1006 CE."
    },
    {
      id: "gyeongju",
      category: "artifact",
      tier: 1,
      labelDir: "bottom",
      eras: ["all", "era2"],
      coords: [35.856, 129.225],
      shortName: "Gyeongju",
      name: "Gyeongju (Cross Relic)",
      modern: "Gyeongju, South Korea",
      years: "ca. 8th – 9th c. CE (Unified Silla)",
      desc: "Capital of Unified Silla, where a stone Nestorian-style cross relic was excavated near Bulguksa Temple, likely transmitted via Tang diplomatic and trade contacts with Chang'an.",
      correction: "Restored from the cropped right margin of the original map into full frame."
    },
    {
      id: "mylapore",
      category: "artifact",
      tier: 2,
      labelDir: "right",
      eras: ["all", "era2", "era3"],
      coords: [13.033, 80.278],
      shortName: "Mylapore",
      name: "Mylapore (Persian Cross)",
      modern: "Chennai, Tamil Nadu, India",
      years: "6th – 8th c. CE",
      desc: "Site of the famous 7th-century 'Persian Cross' bearing a Middle Persian (Pahlavi) inscription—physical evidence tying the Church of the East to Bay of Bengal commerce.",
      correction: "Added archaeological link connecting South India to maritime trade toward Quanzhou."
    }
  ],

  // V. Three Trans-Eurasian Corridors
  routes: [
    {
      id: "route_land_silk",
      type: "land",
      styleKind: "land-main",
      eras: ["all", "era2", "era3"],
      name: "Overland Silk Road Corridor",
      color: "#7a4e2d",
      dashArray: null,
      weight: 1.6,
      waypoints: [
        [33.315, 44.366], [35.8, 51.5], [37.664, 62.192], [39.775, 64.428],
        [39.654, 66.960], [39.468, 75.990], [42.951, 89.189], [40.036, 94.803],
        [36.5, 102.5], [34.265, 108.954]
      ],
      desc: "Primary overland artery from Mesopotamia across Khorasan (Merv), Sogdiana (Samarkand), and the Tarim oases to Chang'an (Xi'an)."
    },
    {
      id: "route_tang_silla",
      type: "land",
      styleKind: "land-main",
      eras: ["all", "era2"],
      name: "Tang – Unified Silla Eastern Extension",
      color: "#7a4e2d",
      dashArray: null,
      weight: 1.4,
      waypoints: [
        [34.265, 108.954], [35.6, 115.5], [36.8, 121.0], [36.6, 125.5], [35.856, 129.225]
      ],
      desc: "Tang-era eastern link from Chang'an via Shandong and the Yellow Sea toward Gyeongju, capital of Unified Silla."
    },
    {
      id: "route_yuan_north",
      type: "land",
      styleKind: "land-main",
      eras: ["all", "era3"],
      name: "Liao–Yuan Northern Extension (Khanbaliq & Anshan)",
      color: "#7a4e2d",
      dashArray: null,
      weight: 1.4,
      waypoints: [
        [34.265, 108.954], [37.4, 113.0], [39.904, 116.407], [41.108, 122.994]
      ],
      desc: "10th–14th century northern extension connecting Xi'an with Yuan Khanbaliq (Beijing) and Liao-era Liaodong (Anshan)."
    },
    {
      id: "route_south_tarim",
      type: "land",
      eras: ["all", "era2", "era3"],
      name: "Southern Tarim & Hexi Branch",
      color: "#7a4e2d",
      dashArray: "5, 5",
      weight: 1.3,
      waypoints: [
        [37.664, 62.192], [34.353, 62.204], [36.7, 67.1], [39.468, 75.990],
        [37.114, 79.922], [40.036, 94.803], [38.487, 106.231], [39.904, 116.407]
      ],
      desc: "Southern branch linking Herat, Khotan, and Dunhuang north through the Tangut Xi Xia realm to Khanbaliq."
    },
    {
      id: "route_steppe",
      type: "steppe",
      eras: ["all", "era3"],
      name: "Northern Steppe Corridor",
      color: "#44684d",
      dashArray: "4, 5",
      weight: 1.4,
      waypoints: [
        [39.654, 66.960], [42.874, 75.050], [44.5, 82.0], [47.8, 93.0],
        [47.6, 106.2], [51.3, 107.2], [47.6, 106.2], [41.7, 111.3],
        [39.904, 116.407]
      ],
      desc: "10th–14th century steppe diffusion linking Semirechye and Kara Khitai with the Naiman, Kerait, Merkit, and Ongud confederations into Yuan Khanbaliq."
    },
    {
      id: "route_maritime",
      type: "maritime",
      eras: ["all", "era1", "era2", "era3"],
      name: "Indian Ocean Maritime Route",
      color: "#335c75",
      dashArray: "2, 6",
      weight: 1.5,
      waypoints: [
        [33.315, 44.366], [29.5, 48.8], [25.2, 56.8], [20.0, 66.0],
        [10.200, 76.198], [7.2, 79.5], [13.033, 80.278], [10.5, 92.0],
        [3.5, 100.5], [10.5, 109.5], [19.5, 114.5], [24.874, 118.675]
      ],
      desc: "Sea lane joining the Persian Gulf, Malabar Coast (Kerala), Mylapore, the Strait of Malacca, and Quanzhou (Zaytun)—accounting for coastal Syriac Christian communities in South India and southern China."
    }
  ],

  // VI. Editorial & Cartographic Corrections Log
  corrections: [
    {
      id: "corr_changan",
      targetId: "changan_xian",
      targetCoords: [34.265, 108.954],
      zoom: 6,
      title: "Merged Duplicate City: Chang'an & Xi'an",
      before: "Plotted Chang'An and Hsi-an-fu (Xi'an) hundreds of kilometers apart and misspelled 'Stelle'.",
      after: "Unified at one accurate Xi'an coordinate with both the 781 CE Stele and Metropolitan See documented."
    },
    {
      id: "corr_tangut",
      targetId: "tangut",
      targetCoords: [38.487, 106.231],
      zoom: 6,
      title: "Relocated Tangut (Xi Xia) from Tibet",
      before: "Labeled 'Tangut (Tibet)' inside the Tibetan Plateau.",
      after: "Moved to the historical Xi Xia heartland (Yinchuan / Hexi Corridor) and removed the erroneous '(Tibet)'."
    },
    {
      id: "corr_karakhitai",
      targetId: "kara_khitai",
      targetCoords: [44.8, 79.2],
      zoom: 5,
      title: "Reclassified Kara Khitai",
      before: "Grouped under 'Mongol tribes that adopted Syriac Christianity'.",
      after: "Distinguished as a multi-confessional Khitan-ruled empire with a separate cartographic style."
    },
    {
      id: "corr_ongud",
      targetId: "ongud",
      targetCoords: [41.7, 111.3],
      zoom: 6,
      title: "Added Missing Steppe Tribe: Ongud",
      before: "Omitted the Ongud despite their rich archaeological record in Inner Mongolia.",
      after: "Added Ongud territory along the Yin Mountains linking the steppe corridor to Khanbaliq."
    },
    {
      id: "corr_merkit",
      targetId: "merkits",
      targetCoords: [51.3, 107.2],
      zoom: 5,
      title: "Repositioned Merkit Territory",
      before: "Placed Merkits far northeast of Lake Baikal.",
      after: "Calibrated to the Selenga River basin south of Lake Baikal."
    },
    {
      id: "corr_kerala",
      targetId: "cranganore",
      targetCoords: [10.200, 76.198],
      zoom: 6,
      title: "Fixed 'Kerala' & Added Indian Maritime Hubs",
      before: "Misspelled Kerala as 'Kirala' and showed only inland Patna as a metropolitan see.",
      after: "Corrected spelling, added Cranganore (Malabar) and Mylapore (Persian Cross), and annotated Patna."
    },
    {
      id: "corr_gyeongju",
      targetId: "gyeongju",
      targetCoords: [35.856, 129.225],
      zoom: 6,
      title: "Restored Cropped Gyeongju Relic",
      before: "Gyeongju Cross was cut off along the right edge.",
      after: "Brought fully into frame with dedicated artifact symbology."
    },
    {
      id: "corr_routes",
      targetId: "seleucia_baghdad",
      targetCoords: [33.315, 44.366],
      zoom: 4.5,
      title: "Replaced Modern Borders with Relief + Corridors",
      before: "Isolated dots on heavy modern political borders without connecting routes.",
      after: "Switched to warm parchment terrain relief (modern borders optional) and added overland, steppe, and sea routes."
    },
    {
      id: "corr_timeline",
      targetId: "enclave_nineveh",
      targetCoords: [36.52, 43.28],
      zoom: 6,
      title: "Separated 2,000-Year Timeline & Zoomable Enclaves",
      before: "Collapsed 1 CE, 600–1400 CE, and 2010 onto a single cramped image.",
      after: "Introduced interactive historical phases and clean zoom-in access to all four Neo-Aramaic enclaves."
    }
  ]
};
