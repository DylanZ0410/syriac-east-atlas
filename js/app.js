/**
 * THE SYRIAC EAST — WebGL Historical Digital Atlas Engine (MapLibre GL JS)
 * Every basemap tile, territory polygon, Silk Road corridor, engraved symbol,
 * and serif label renders inside one unified GPU pipeline for silky, zero-drift linear zoom.
 */
(function () {
  "use strict";

  const DATA = window.SYRIAC_ATLAS_DATA;

  const state = {
    era: "all",
    activePreset: "eurasia",
    basemap: "parchment",
    showModernBorders: false,
    forceSecondaryLabels: false,
    layers: {
      aramaic: true,
      metropolitans: true,
      steppe: true,
      stThomas: true,
      discoveries: true,
      routes: true
    },
    selectedFeature: null,
    playTimer: null
  };

  // --- Geometry helpers ([lat, lng] -> GeoJSON [lng, lat] + Chaikin smoothing) ---
  function smoothPolygon(latLngs, iterations = 2) {
    let pts = latLngs.slice();
    for (let it = 0; it < iterations; it++) {
      const next = [];
      const len = pts.length;
      for (let i = 0; i < len; i++) {
        const p0 = pts[i];
        const p1 = pts[(i + 1) % len];
        next.push([0.75 * p0[0] + 0.25 * p1[0], 0.75 * p0[1] + 0.25 * p1[1]]);
        next.push([0.25 * p0[0] + 0.75 * p1[0], 0.25 * p0[1] + 0.75 * p1[1]]);
      }
      pts = next;
    }
    const ring = pts.map(([lat, lng]) => [lng, lat]);
    if (ring.length > 0) ring.push(ring[0]);
    return ring;
  }

  function smoothLine(latLngs, iterations = 2) {
    let pts = latLngs.slice();
    for (let it = 0; it < iterations; it++) {
      const next = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        next.push([0.75 * p0[0] + 0.25 * p1[0], 0.75 * p0[1] + 0.25 * p1[1]]);
        next.push([0.25 * p0[0] + 0.75 * p1[0], 0.25 * p0[1] + 0.75 * p1[1]]);
      }
      next.push(pts[pts.length - 1]);
      pts = next;
    }
    return pts.map(([lat, lng]) => [lng, lat]);
  }

  function toLngLat([lat, lng]) {
    return [lng, lat];
  }

  function inCurrentEra(eras) {
    return state.era === "all" || eras.includes(state.era);
  }

  function centroidOfLatLngs(coords) {
    let latSum = 0;
    let lngSum = 0;
    coords.forEach(([lat, lng]) => {
      latSum += lat;
      lngSum += lng;
    });
    return [lngSum / coords.length, latSum / coords.length];
  }

  // --- High-DPI (3x) Offscreen Canvas Renderers for Classical Symbols & Serif Labels ---
  const DPR = 3;

  function registerSiteIcons(map) {
    const specs = [
      { id: "sym-patriarchate", size: 26, draw: drawPatriarchate },
      { id: "sym-metropolitan", size: 22, draw: (ctx, s) => drawMetropolitan(ctx, s, false) },
      { id: "sym-metropolitan-dual", size: 22, draw: (ctx, s) => drawMetropolitan(ctx, s, true) },
      { id: "sym-manuscript", size: 16, draw: drawManuscript },
      { id: "sym-artifact", size: 16, draw: drawArtifact }
    ];

    specs.forEach(({ id, size, draw }) => {
      const canvas = document.createElement("canvas");
      canvas.width = size * DPR;
      canvas.height = size * DPR;
      const ctx = canvas.getContext("2d");
      ctx.scale(DPR, DPR);
      draw(ctx, size);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      if (!map.hasImage(id)) {
        map.addImage(id, imgData, { pixelRatio: DPR });
      }
    });
  }

  function drawPatriarchate(ctx, s) {
    const c = s / 2;
    ctx.beginPath();
    ctx.arc(c, c, 10.2, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(250, 246, 236, 0.95)";
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = "#9a6922";
    ctx.stroke();

    ctx.fillStyle = "#9a6922";
    ctx.fillRect(c - 1.0, c - 6.8, 2.0, 13.6);
    ctx.fillRect(c - 6.8, c - 1.0, 13.6, 2.0);
    [
      [c, c - 6.8],
      [c, c + 6.8],
      [c - 6.8, c],
      [c + 6.8, c]
    ].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 1.35, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawMetropolitan(ctx, s, isDual) {
    const c = s / 2;
    ctx.save();
    ctx.strokeStyle = isDual ? "#9a6922" : "rgba(250, 246, 236, 0.94)";
    ctx.lineWidth = isDual ? 3.2 : 3.4;
    ctx.lineJoin = "round";

    // Draw East Syriac Cross path
    const arm = 7.0;
    const thick = 1.35;
    ctx.beginPath();
    ctx.moveTo(c - thick, c - arm);
    ctx.lineTo(c + thick, c - arm);
    ctx.lineTo(c + thick, c - thick);
    ctx.lineTo(c + arm, c - thick);
    ctx.lineTo(c + arm, c + thick);
    ctx.lineTo(c + thick, c + thick);
    ctx.lineTo(c + thick, c + arm);
    ctx.lineTo(c - thick, c + arm);
    ctx.lineTo(c - thick, c + thick);
    ctx.lineTo(c - arm, c + thick);
    ctx.lineTo(c - arm, c - thick);
    ctx.lineTo(c - thick, c - thick);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = "#641e3e";
    ctx.fill();

    // Small pearl finials on the 4 tips
    [
      [c, c - arm],
      [c, c + arm],
      [c - arm, c],
      [c + arm, c]
    ].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 1.3, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawManuscript(ctx, s) {
    const c = s / 2;
    const r = 5.4;
    ctx.fillStyle = "#2f5470";
    ctx.strokeStyle = "#faf6ec";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.roundRect(c - r, c - r, r * 2, r * 2, 1.5);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#faf6ec";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(c - 2.8, c - 1.5);
    ctx.lineTo(c + 2.8, c - 1.5);
    ctx.moveTo(c - 2.8, c + 1.6);
    ctx.lineTo(c + 1.6, c + 1.6);
    ctx.stroke();
  }

  function drawArtifact(ctx, s) {
    const c = s / 2;
    const r = 5.6;
    ctx.beginPath();
    ctx.moveTo(c, c - r);
    ctx.lineTo(c + r, c);
    ctx.lineTo(c, c + r);
    ctx.lineTo(c - r, c);
    ctx.closePath();
    ctx.fillStyle = "#3d332a";
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = "#faf6ec";
    ctx.stroke();
  }

  // Render crisp 3x serif typography sprites (zero external glyph PBF dependency!)
  function registerTextSprite(map, id, text, opts) {
    const {
      font = '700 13.5px "Cormorant Garamond", Georgia, serif',
      color = "#221911",
      halo = "rgba(247, 242, 231, 0.94)",
      haloWidth = 3.6,
      letterSpacing = 0
    } = opts;

    const measureCanvas = document.createElement("canvas");
    const mCtx = measureCanvas.getContext("2d");
    mCtx.font = font;

    const chars = Array.from(text);
    const totalTextWidth =
      letterSpacing > 0
        ? chars.reduce((acc, ch, idx) => acc + mCtx.measureText(ch).width + (idx < chars.length - 1 ? letterSpacing : 0), 0)
        : mCtx.measureText(text).width;

    const padX = 8;
    const padY = 6;
    const height = 24;
    const width = Math.ceil(totalTextWidth + padX * 2);

    const canvas = document.createElement("canvas");
    canvas.width = width * DPR;
    canvas.height = height * DPR;
    const ctx = canvas.getContext("2d");
    ctx.scale(DPR, DPR);
    ctx.font = font;
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";

    const y = height / 2;

    const drawTextPass = (isStroke) => {
      if (letterSpacing <= 0) {
        if (isStroke) ctx.strokeText(text, padX, y);
        else ctx.fillText(text, padX, y);
      } else {
        let x = padX;
        chars.forEach((ch) => {
          if (isStroke) ctx.strokeText(ch, x, y);
          else ctx.fillText(ch, x, y);
          x += ctx.measureText(ch).width + letterSpacing;
        });
      }
    };

    ctx.strokeStyle = halo;
    ctx.lineWidth = haloWidth;
    drawTextPass(true);

    ctx.fillStyle = color;
    drawTextPass(false);

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    if (map.hasImage(id)) map.removeImage(id);
    map.addImage(id, imgData, { pixelRatio: DPR });
  }

  function registerAllLabelSprites(map) {
    DATA.sites.forEach((s) => {
      const isPrimary = s.tier === 1;
      registerTextSprite(map, `lbl-site-${s.id}`, s.shortName, {
        font: isPrimary
          ? '700 14px "Cormorant Garamond", Georgia, serif'
          : '600 12.5px "Cormorant Garamond", Georgia, serif',
        color: isPrimary ? "#221911" : "#3f3225",
        halo: "rgba(247, 242, 231, 0.96)",
        haloWidth: 3.8
      });
    });

    DATA.steppePolities.forEach((p) => {
      const isPolity = p.subtype === "polity";
      registerTextSprite(map, `lbl-steppe-${p.id}`, p.name.toUpperCase(), {
        font: isPolity
          ? 'italic 600 11.5px "Cinzel", "Cormorant Garamond", Georgia, serif'
          : '600 11px "Cinzel", "Cormorant Garamond", Georgia, serif',
        color: isPolity ? "rgba(42, 72, 80, 0.9)" : "rgba(45, 76, 53, 0.9)",
        halo: "rgba(246, 240, 227, 0.95)",
        haloWidth: 3.4,
        letterSpacing: 2.2
      });
    });

    DATA.syriacEnclaves.forEach((e) => {
      registerTextSprite(map, `lbl-enc-${e.id}`, e.name, {
        font: 'italic 700 12.5px "Cormorant Garamond", Georgia, serif',
        color: "#701622",
        halo: "rgba(248, 243, 232, 0.96)",
        haloWidth: 3.6
      });
    });
  }

  // --- GeoJSON Builders ---
  function buildGeoJSON() {
    // 1. Aramaic areas
    const aramaicFeatures = [];
    if (state.layers.aramaic) {
      DATA.aramaicAreas.forEach((a) => {
        if (!inCurrentEra(a.eras)) return;
        aramaicFeatures.push({
          type: "Feature",
          properties: {
            id: a.id,
            featureType: "aramaic",
            period: a.period,
            name: a.name,
            color: a.color,
            fillOpacity: a.fillOpacity,
            weight: a.weight
          },
          geometry: { type: "Polygon", coordinates: [smoothPolygon(a.coords, 2)] }
        });
      });
    }

    // 2. Modern Syriac enclave points & labels
    const enclaveFeatures = [];
    if (state.layers.aramaic) {
      DATA.syriacEnclaves.forEach((e) => {
        if (!inCurrentEra(e.eras)) return;
        enclaveFeatures.push({
          type: "Feature",
          properties: {
            id: e.id,
            featureType: "enclave",
            name: e.fullName,
            labelImg: `lbl-enc-${e.id}`
          },
          geometry: { type: "Point", coordinates: toLngLat(e.coords) }
        });
      });
    }

    // 3. St. Thomas Kerala area
    const stThomasFeatures = [];
    if (state.layers.stThomas) {
      DATA.stThomasAreas.forEach((a) => {
        if (!inCurrentEra(a.eras)) return;
        stThomasFeatures.push({
          type: "Feature",
          properties: {
            id: a.id,
            featureType: "stThomas",
            name: a.name,
            color: a.color,
            fillOpacity: a.fillOpacity
          },
          geometry: { type: "Polygon", coordinates: [smoothPolygon(a.coords, 2)] }
        });
      });
    }

    // 4. Steppe tribes & Kara Khitai polygons + label points
    const steppePolyFeatures = [];
    const steppeLabelFeatures = [];
    if (state.layers.steppe) {
      DATA.steppePolities.forEach((p) => {
        if (!inCurrentEra(p.eras)) return;
        const isPolity = p.subtype === "polity";
        steppePolyFeatures.push({
          type: "Feature",
          properties: {
            id: p.id,
            featureType: isPolity ? "polity" : "tribe",
            subtype: p.subtype,
            name: p.name,
            color: p.color,
            fillOpacity: isPolity ? 0.13 : 0.17
          },
          geometry: { type: "Polygon", coordinates: [smoothPolygon(p.coords, 2)] }
        });
        steppeLabelFeatures.push({
          type: "Feature",
          properties: {
            id: p.id,
            labelImg: `lbl-steppe-${p.id}`
          },
          geometry: { type: "Point", coordinates: toLngLat(p.labelPos) }
        });
      });
    }

    // 5. Transmission corridors
    const routeFeatures = [];
    if (state.layers.routes) {
      DATA.routes.forEach((r) => {
        if (!inCurrentEra(r.eras)) return;
        routeFeatures.push({
          type: "Feature",
          properties: {
            id: r.id,
            featureType: "route",
            routeKind: r.styleKind || r.type,
            name: r.name,
            color: r.color,
            weight: r.weight
          },
          geometry: { type: "LineString", coordinates: smoothLine(r.waypoints, 2) }
        });
      });
    }

    // 6. Sites (Icons + Tier 1 / Tier 2 Labels)
    const siteFeatures = [];
    const labelOffsetByDir = {
      top: [0, -17],
      bottom: [0, 17],
      left: [-13, 0],
      right: [13, 0]
    };
    const anchorByDir = {
      top: "bottom",
      bottom: "top",
      left: "right",
      right: "left"
    };

    DATA.sites.forEach((s) => {
      if (!inCurrentEra(s.eras)) return;
      const isSee = s.category === "metropolitan" || s.category === "patriarchate";
      if (isSee && !state.layers.metropolitans) return;
      if (!isSee && !state.layers.discoveries) return;

      const iconName =
        s.category === "patriarchate"
          ? "sym-patriarchate"
          : s.category === "metropolitan"
          ? s.dualBadge
            ? "sym-metropolitan-dual"
            : "sym-metropolitan"
          : s.category === "manuscript"
          ? "sym-manuscript"
          : "sym-artifact";

      const dir = s.labelDir || "top";
      siteFeatures.push({
        type: "Feature",
        properties: {
          id: s.id,
          featureType: s.category,
          name: s.name,
          tier: s.tier,
          iconName,
          labelImg: `lbl-site-${s.id}`,
          labelDir: dir,
          labelAnchor: anchorByDir[dir] || "bottom",
          labelOffset: labelOffsetByDir[dir] || [0, -17]
        },
        geometry: { type: "Point", coordinates: toLngLat(s.coords) }
      });
    });

    return {
      aramaic: { type: "FeatureCollection", features: aramaicFeatures },
      enclaves: { type: "FeatureCollection", features: enclaveFeatures },
      stThomas: { type: "FeatureCollection", features: stThomasFeatures },
      steppePolys: { type: "FeatureCollection", features: steppePolyFeatures },
      steppeLabels: { type: "FeatureCollection", features: steppeLabelFeatures },
      routes: { type: "FeatureCollection", features: routeFeatures },
      sites: { type: "FeatureCollection", features: siteFeatures }
    };
  }

  // --- MapLibre Style Definition (All WebGL Raster + Vector Layers) ---
  const parchmentWashGeoJSON = {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: {},
        geometry: {
          type: "Polygon",
          coordinates: [[[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]]]
        }
      }
    ]
  };

  const baseStyle = {
    version: 8,
    sources: {
      "src-shaded": {
        type: "raster",
        tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}"],
        tileSize: 256,
        maxzoom: 13,
        attribution: "Relief &copy; Esri"
      },
      "src-physical": {
        type: "raster",
        tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}"],
        tileSize: 256,
        maxzoom: 8,
        attribution: "Physical Map &copy; Esri / US NPS"
      },
      "src-ivory": {
        type: "raster",
        tiles: [
          "https://a.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}@2x.png",
          "https://b.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}@2x.png",
          "https://c.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}@2x.png"
        ],
        tileSize: 256,
        maxzoom: 10,
        attribution: "&copy; OpenStreetMap &copy; CARTO"
      },
      "src-borders": {
        type: "raster",
        tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"],
        tileSize: 256,
        maxzoom: 10
      },
      "src-wash": { type: "geojson", data: parchmentWashGeoJSON }
    },
    layers: [
      { id: "bg", type: "background", paint: { "background-color": "#ddd6c7" } },
      {
        id: "base-parchment",
        type: "raster",
        source: "src-shaded",
        paint: {
          "raster-saturation": -0.45,
          "raster-contrast": -0.08,
          "raster-brightness-min": 0.06,
          "raster-brightness-max": 0.98
        }
      },
      {
        id: "base-physical",
        type: "raster",
        source: "src-physical",
        layout: { visibility: "none" },
        paint: {
          "raster-saturation": -0.36,
          "raster-contrast": -0.06,
          "raster-brightness-min": 0.05
        }
      },
      {
        id: "base-ivory",
        type: "raster",
        source: "src-ivory",
        layout: { visibility: "none" },
        paint: {
          "raster-saturation": -0.2,
          "raster-brightness-max": 0.97
        }
      },
      {
        id: "parchment-tint",
        type: "fill",
        source: "src-wash",
        paint: {
          "fill-color": "#e9d8b8",
          "fill-opacity": 0.25
        }
      },
      {
        id: "ref-modern-borders",
        type: "raster",
        source: "src-borders",
        layout: { visibility: "none" },
        paint: { "raster-opacity": 0.58 }
      }
    ]
  };

  // Initialize MapLibre WebGL Map
  const map = new maplibregl.Map({
    container: "map",
    style: baseStyle,
    center: [81.0, 32.5],
    zoom: 2.5,
    minZoom: 1.8,
    maxZoom: 9.0,
    maxBounds: [[0, -18], [165, 74]],
    dragRotate: false,
    pitchWithRotate: false,
    touchPitch: false,
    attributionControl: true
  });

  // Tune MapLibre native linear wheel zoom for ultra-smooth trackpad & mouse control
  map.scrollZoom.setWheelZoomRate(1 / 260);
  map.scrollZoom.setZoomRate(1 / 120);

  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

  function fitOverview(animate = false) {
    const isWide = window.innerWidth >= 1000;
    const pad = isWide
      ? { top: 44, bottom: 92, left: 268, right: 36 }
      : { top: 180, bottom: 92, left: 24, right: 24 };
    map.fitBounds(
      [
        [33.0, 7.5],
        [130.5, 53.0]
      ],
      { padding: pad, duration: animate ? 850 : 0 }
    );
  }

  // Highlight pulse (WebGL circle synced natively with map)
  let pulseAnimFrame = null;

  function flashPulse(lngLat) {
    if (!map.getSource("src-highlight")) return;
    if (pulseAnimFrame) cancelAnimationFrame(pulseAnimFrame);

    map.getSource("src-highlight").setData({
      type: "FeatureCollection",
      features: [{ type: "Feature", properties: {}, geometry: { type: "Point", coordinates: lngLat } }]
    });

    const start = performance.now();
    const duration = 2600;

    function tick(now) {
      const elapsed = now - start;
      if (elapsed >= duration) {
        map.getSource("src-highlight").setData({ type: "FeatureCollection", features: [] });
        pulseAnimFrame = null;
        return;
      }
      const cycle = (elapsed % 1300) / 1300;
      const radius = 8 + cycle * 24;
      const opacity = (1 - cycle) * 0.78;
      map.setPaintProperty("layer-highlight-ring", "circle-radius", radius);
      map.setPaintProperty("layer-highlight-ring", "circle-stroke-opacity", opacity);
      map.setPaintProperty("layer-highlight-ring", "circle-opacity", opacity * 0.18);
      pulseAnimFrame = requestAnimationFrame(tick);
    }

    pulseAnimFrame = requestAnimationFrame(tick);
  }

  function updateGeoJSONSources() {
    if (!map.getSource("src-sites")) return;
    const gj = buildGeoJSON();
    map.getSource("src-aramaic").setData(gj.aramaic);
    map.getSource("src-enclaves").setData(gj.enclaves);
    map.getSource("src-st-thomas").setData(gj.stThomas);
    map.getSource("src-steppe-polys").setData(gj.steppePolys);
    map.getSource("src-steppe-labels").setData(gj.steppeLabels);
    map.getSource("src-routes").setData(gj.routes);
    map.getSource("src-sites").setData(gj.sites);
  }

  function updateSecondaryLabelOpacity() {
    if (!map.getLayer("layer-labels-tier2")) return;
    const expr = state.forceSecondaryLabels
      ? 0.94
      : ["interpolate", ["linear"], ["zoom"], 3.3, 0, 3.85, 0.94];
    map.setPaintProperty("layer-labels-tier2", "icon-opacity", expr);
  }

  function addAtlasLayers() {
    const gj = buildGeoJSON();

    map.addSource("src-aramaic", { type: "geojson", data: gj.aramaic });
    map.addSource("src-enclaves", { type: "geojson", data: gj.enclaves });
    map.addSource("src-st-thomas", { type: "geojson", data: gj.stThomas });
    map.addSource("src-steppe-polys", { type: "geojson", data: gj.steppePolys });
    map.addSource("src-steppe-labels", { type: "geojson", data: gj.steppeLabels });
    map.addSource("src-routes", { type: "geojson", data: gj.routes });
    map.addSource("src-sites", { type: "geojson", data: gj.sites });
    map.addSource("src-highlight", { type: "geojson", data: { type: "FeatureCollection", features: [] } });

    // 1. Aramaic areas (layered 1 CE -> 1000 CE -> 2010+)
    [
      { id: "1ad", filter: ["==", ["get", "period"], "1ad"] },
      { id: "1000ad", filter: ["==", ["get", "period"], "1000ad"] },
      { id: "2010", filter: ["==", ["get", "period"], "2010"] }
    ].forEach((p) => {
      map.addLayer({
        id: `layer-aramaic-fill-${p.id}`,
        type: "fill",
        source: "src-aramaic",
        filter: p.filter,
        paint: {
          "fill-color": ["get", "color"],
          "fill-opacity": ["get", "fillOpacity"]
        }
      });
      map.addLayer({
        id: `layer-aramaic-line-${p.id}`,
        type: "line",
        source: "src-aramaic",
        filter: p.filter,
        paint: {
          "line-color": ["get", "color"],
          "line-width": ["get", "weight"],
          "line-opacity": 0.78
        }
      });
    });

    // 2. St. Thomas Kerala
    map.addLayer({
      id: "layer-st-thomas-fill",
      type: "fill",
      source: "src-st-thomas",
      paint: {
        "fill-color": ["get", "color"],
        "fill-opacity": ["get", "fillOpacity"]
      }
    });
    map.addLayer({
      id: "layer-st-thomas-line",
      type: "line",
      source: "src-st-thomas",
      paint: {
        "line-color": "#a27125",
        "line-width": 1.2,
        "line-opacity": 0.75
      }
    });

    // 3. Steppe tribes & Kara Khitai (soft organic wash + gentle edge)
    map.addLayer({
      id: "layer-steppe-fill",
      type: "fill",
      source: "src-steppe-polys",
      paint: {
        "fill-color": ["get", "color"],
        "fill-opacity": ["get", "fillOpacity"]
      }
    });
    map.addLayer({
      id: "layer-steppe-tribe-line",
      type: "line",
      source: "src-steppe-polys",
      filter: ["==", ["get", "subtype"], "tribe"],
      paint: {
        "line-color": ["get", "color"],
        "line-width": 1.0,
        "line-blur": 1.5,
        "line-opacity": 0.4
      }
    });
    map.addLayer({
      id: "layer-steppe-polity-line",
      type: "line",
      source: "src-steppe-polys",
      filter: ["==", ["get", "subtype"], "polity"],
      paint: {
        "line-color": ["get", "color"],
        "line-width": 1.2,
        "line-dasharray": [4, 3],
        "line-opacity": 0.58
      }
    });

    // 4. Transmission Corridors (solid overland, dashed steppe & branch, dotted maritime)
    map.addLayer({
      id: "layer-route-land-main",
      type: "line",
      source: "src-routes",
      filter: ["==", ["get", "routeKind"], "land-main"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": "#7a4e2d",
        "line-width": ["interpolate", ["linear"], ["zoom"], 2, 1.4, 6, 2.2],
        "line-opacity": 0.72
      }
    });
    map.addLayer({
      id: "layer-route-land-branch",
      type: "line",
      source: "src-routes",
      filter: ["==", ["get", "routeKind"], "land"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": "#7a4e2d",
        "line-width": ["interpolate", ["linear"], ["zoom"], 2, 1.15, 6, 1.8],
        "line-dasharray": [4, 4],
        "line-opacity": 0.66
      }
    });
    map.addLayer({
      id: "layer-route-steppe",
      type: "line",
      source: "src-routes",
      filter: ["==", ["get", "routeKind"], "steppe"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": "#44684d",
        "line-width": ["interpolate", ["linear"], ["zoom"], 2, 1.2, 6, 1.9],
        "line-dasharray": [3.5, 4],
        "line-opacity": 0.66
      }
    });
    map.addLayer({
      id: "layer-route-maritime",
      type: "line",
      source: "src-routes",
      filter: ["==", ["get", "routeKind"], "maritime"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": "#335c75",
        "line-width": ["interpolate", ["linear"], ["zoom"], 2, 1.4, 6, 2.1],
        "line-dasharray": [1.5, 4],
        "line-opacity": 0.72
      }
    });
    // Invisible wider hit buffer for easy clicking/hovering on routes
    map.addLayer({
      id: "layer-route-hit",
      type: "line",
      source: "src-routes",
      paint: { "line-width": 12, "line-opacity": 0 }
    });

    // 5. Modern Syriac Enclave dots + zoom-in labels
    map.addLayer({
      id: "layer-enclave-dots",
      type: "circle",
      source: "src-enclaves",
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 2.5, 2.8, 6, 4.5],
        "circle-color": "#7a1b28",
        "circle-stroke-color": "#faf6ec",
        "circle-stroke-width": 1.2
      }
    });
    map.addLayer({
      id: "layer-enclave-labels",
      type: "symbol",
      source: "src-enclaves",
      layout: {
        "icon-image": ["get", "labelImg"],
        "icon-offset": [0, -14],
        "icon-allow-overlap": true,
        "icon-ignore-placement": true
      },
      paint: {
        "icon-opacity": ["interpolate", ["linear"], ["zoom"], 3.9, 0, 4.4, 1]
      }
    });

    // 6. Steppe Tribe Engraved Typography
    map.addLayer({
      id: "layer-steppe-labels",
      type: "symbol",
      source: "src-steppe-labels",
      layout: {
        "icon-image": ["get", "labelImg"],
        "icon-allow-overlap": true,
        "icon-ignore-placement": true
      }
    });

    // 7. Highlight Pulse Ring
    map.addLayer({
      id: "layer-highlight-ring",
      type: "circle",
      source: "src-highlight",
      paint: {
        "circle-radius": 10,
        "circle-color": "#7a1b28",
        "circle-opacity": 0,
        "circle-stroke-color": "#7a1b28",
        "circle-stroke-width": 2,
        "circle-stroke-opacity": 0
      }
    });

    // 8. Site Symbols (Crosses, Manuscript Squares, Relic Diamonds)
    map.addLayer({
      id: "layer-sites-icons",
      type: "symbol",
      source: "src-sites",
      layout: {
        "icon-image": ["get", "iconName"],
        "icon-allow-overlap": true,
        "icon-ignore-placement": true
      }
    });

    // 9. Engraved Site Labels (Tier 1 always visible; Tier 2 smoothly fades in on zoom)
    const dirFilters = ["top", "bottom", "left", "right"];
    const anchorMap = { top: "bottom", bottom: "top", left: "right", right: "left" };
    const offsetMap = { top: [0, -10], bottom: [0, 10], left: [-11, 0], right: [11, 0] };

    dirFilters.forEach((dir) => {
      map.addLayer({
        id: `layer-labels-tier1-${dir}`,
        type: "symbol",
        source: "src-sites",
        filter: ["all", ["==", ["get", "tier"], 1], ["==", ["get", "labelDir"], dir]],
        layout: {
          "icon-image": ["get", "labelImg"],
          "icon-anchor": anchorMap[dir],
          "icon-offset": offsetMap[dir],
          "icon-allow-overlap": true,
          "icon-ignore-placement": true
        }
      });
    });

    // Tier 2 combined layer (fade-in with linear zoom interpolation)
    map.addLayer({
      id: "layer-labels-tier2",
      type: "symbol",
      source: "src-sites",
      filter: ["==", ["get", "tier"], 2],
      layout: {
        "icon-image": ["get", "labelImg"],
        "icon-anchor": [
          "match",
          ["get", "labelDir"],
          "top", "bottom",
          "bottom", "top",
          "left", "right",
          "right", "left",
          "bottom"
        ],
        "icon-offset": [
          "match",
          ["get", "labelDir"],
          "top", ["literal", [0, -10]],
          "bottom", ["literal", [0, 10]],
          "left", ["literal", [-11, 0]],
          "right", ["literal", [11, 0]],
          ["literal", [0, -10]]
        ],
        "icon-allow-overlap": true,
        "icon-ignore-placement": true
      },
      paint: {
        "icon-opacity": ["interpolate", ["linear"], ["zoom"], 3.3, 0, 3.85, 0.94]
      }
    });

    setupMapInteractions();
  }

  // --- Map Click & Hover Interactions (Priority-ordered) ---
  function setupMapInteractions() {
    const hoverTip = document.getElementById("hoverTip");
    const interactiveLayers = [
      "layer-sites-icons",
      "layer-enclave-dots",
      "layer-route-hit",
      "layer-st-thomas-fill",
      "layer-steppe-fill",
      "layer-aramaic-fill-2010",
      "layer-aramaic-fill-1000ad",
      "layer-aramaic-fill-1ad"
    ];

    map.on("mousemove", (e) => {
      const hits = map.queryRenderedFeatures(e.point, { layers: interactiveLayers });
      if (hits.length === 0) {
        map.getCanvas().style.cursor = "";
        hoverTip.classList.add("hidden");
        return;
      }

      const topHit = hits[0];
      map.getCanvas().style.cursor = "pointer";
      hoverTip.textContent = topHit.properties.name || "";
      hoverTip.style.left = `${e.originalEvent.clientX}px`;
      hoverTip.style.top = `${e.originalEvent.clientY}px`;
      hoverTip.classList.remove("hidden");
    });

    map.getCanvas().addEventListener("mouseleave", () => {
      hoverTip.classList.add("hidden");
    });

    map.on("click", (e) => {
      const hits = map.queryRenderedFeatures(e.point, { layers: interactiveLayers });
      if (hits.length === 0) return;

      const props = hits[0].properties;
      const found = findFeatureById(props.id);
      if (found) {
        openDetail(found);
      }
    });
  }

  // --- Look up full domain object by ID ---
  function findFeatureById(id) {
    const site = DATA.sites.find((s) => s.id === id);
    if (site) return { type: site.category, data: site, focusLngLat: toLngLat(site.coords), focusZoom: 5.0 };

    const pol = DATA.steppePolities.find((p) => p.id === id);
    if (pol) return { type: pol.subtype === "polity" ? "polity" : "tribe", data: pol, focusLngLat: toLngLat(pol.labelPos), focusZoom: 4.1 };

    const enc = DATA.syriacEnclaves.find((e) => e.id === id);
    if (enc) return { type: "enclave", data: { ...enc, name: enc.fullName }, focusLngLat: toLngLat(enc.coords), focusZoom: 6.0 };

    const ar = DATA.aramaicAreas.find((a) => a.id === id);
    if (ar) return { type: "aramaic", data: ar, focusLngLat: centroidOfLatLngs(ar.coords), focusZoom: 5.0 };

    const st = DATA.stThomasAreas.find((a) => a.id === id);
    if (st) return { type: "stThomas", data: st, focusLngLat: toLngLat(st.labelPos), focusZoom: 5.0 };

    const rt = DATA.routes.find((r) => r.id === id);
    if (rt) return { type: "route", data: rt, focusLngLat: centroidOfLatLngs(rt.waypoints), focusZoom: 3.4 };

    return null;
  }

  // --- Right Editorial Dossier Drawer ---
  function openDetail(item) {
    state.selectedFeature = item;
    const d = item.data;

    const badgeMap = {
      patriarchate: "PATRIARCHAL SEAT",
      metropolitan: "METROPOLITAN SEE",
      manuscript: "STELE & MANUSCRIPTS",
      artifact: "ARCHAEOLOGICAL RELIC",
      tribe: "CHRISTIAN STEPPE TRIBE",
      polity: "MULTI-CONFESSIONAL EMPIRE",
      aramaic: "ARAMAIC LANGUAGE SPHERE",
      enclave: "MODERN NEO-ARAMAIC ENCLAVE",
      stThomas: "ST. THOMAS CHRISTIANS",
      route: "TRANSMISSION CORRIDOR"
    };

    document.getElementById("drawerBadge").textContent = badgeMap[item.type] || "HISTORICAL RECORD";
    document.getElementById("drawerTitle").textContent = d.name;

    const metaRows = [];
    if (d.modern) metaRows.push(["Modern Site", d.modern]);
    if (d.years) metaRows.push(["Chronology", d.years]);
    if (d.coords && typeof d.coords[0] === "number") {
      metaRows.push(["Coordinates", `${d.coords[0].toFixed(2)}° N, ${d.coords[1].toFixed(2)}° E`]);
    }

    const metaEl = document.getElementById("drawerMeta");
    if (metaRows.length > 0) {
      metaEl.classList.remove("hidden");
      metaEl.innerHTML = metaRows
        .map(([k, v]) => `<div class="meta-row"><span class="meta-key">${k}</span><span class="meta-val">${v}</span></div>`)
        .join("");
    } else {
      metaEl.classList.add("hidden");
    }

    document.getElementById("drawerDesc").textContent = d.desc;

    const noteBox = document.getElementById("drawerCorrection");
    if (d.correction) {
      noteBox.classList.remove("hidden");
      document.getElementById("drawerCorrectionText").textContent = d.correction;
    } else {
      noteBox.classList.add("hidden");
    }

    document.getElementById("detailDrawer").classList.remove("hidden");
    document.querySelector(".atlas-canvas").classList.add("dossier-open");
    if (item.focusLngLat) flashPulse(item.focusLngLat);
  }

  function closeDossier() {
    document.getElementById("detailDrawer").classList.add("hidden");
    document.querySelector(".atlas-canvas").classList.remove("dossier-open");
  }

  // --- Regions Dropdown ---
  function renderRegionsMenu() {
    const menu = document.getElementById("regionsMenu");
    menu.innerHTML = DATA.presets
      .map(
        (p) =>
          `<button class="region-item ${state.activePreset === p.id ? "active" : ""}" data-preset="${p.id}">
            <span>${p.label}</span>
          </button>`
      )
      .join("");

    menu.querySelectorAll(".region-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = DATA.presets.find((p) => p.id === btn.dataset.preset);
        if (!preset) return;
        state.activePreset = preset.id;
        menu.classList.add("hidden");
        document.getElementById("btnRegions").classList.remove("active");
        renderRegionsMenu();
        if (preset.bounds) {
          fitOverview(true);
        } else {
          map.flyTo({
            center: toLngLat(preset.center),
            zoom: preset.zoom - 1.0,
            duration: 900,
            essential: true
          });
        }
      });
    });
  }

  // --- Minimal Historical Timeline ---
  function renderTimeline() {
    const track = document.getElementById("timelineTrack");
    track.innerHTML = DATA.eras
      .map(
        (e) => `
      <button class="era-node ${state.era === e.id ? "active" : ""}" data-era="${e.id}">
        <span class="era-dot"></span>
        <span class="era-node-label">${e.shortLabel}</span>
        <span class="era-node-years">${e.years}</span>
      </button>`
      )
      .join("");

    track.querySelectorAll(".era-node").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopPlayback();
        setEra(btn.dataset.era);
      });
    });

    updateEraCaption();
  }

  function updateEraCaption() {
    const eraObj = DATA.eras.find((e) => e.id === state.era) || DATA.eras[0];
    document.getElementById("eraYears").textContent = eraObj.years;
    document.getElementById("eraTitle").textContent = eraObj.title;
    document.getElementById("eraSummary").textContent = eraObj.summary;
  }

  function setEra(eraId) {
    state.era = eraId;
    document.querySelectorAll(".era-node").forEach((n) => {
      n.classList.toggle("active", n.dataset.era === eraId);
    });
    updateEraCaption();
    updateGeoJSONSources();
  }

  function startPlayback() {
    const seq = ["era1", "era2", "era3", "era4"];
    let idx = seq.indexOf(state.era);
    idx = idx === -1 ? 0 : (idx + 1) % seq.length;

    const btn = document.getElementById("btnPlayTimeline");
    btn.classList.add("playing");
    document.getElementById("iconPlay").classList.add("hidden");
    document.getElementById("iconPause").classList.remove("hidden");

    const step = () => {
      setEra(seq[idx]);
      idx = (idx + 1) % seq.length;
    };

    step();
    state.playTimer = setInterval(step, 4600);
  }

  function stopPlayback() {
    if (state.playTimer) {
      clearInterval(state.playTimer);
      state.playTimer = null;
    }
    const btn = document.getElementById("btnPlayTimeline");
    btn.classList.remove("playing");
    document.getElementById("iconPlay").classList.remove("hidden");
    document.getElementById("iconPause").classList.add("hidden");
  }

  // --- Editorial Corrections Modal ---
  function renderCorrectionsModal() {
    const list = document.getElementById("correctionsList");
    list.innerHTML = DATA.corrections
      .map(
        (c, i) => `
      <div class="corr-row" data-corr="${c.id}">
        <div class="corr-row-top">
          <span class="corr-row-title">${i + 1}. ${c.title}</span>
          <span class="corr-row-link">Locate &rarr;</span>
        </div>
        <div class="corr-cols">
          <div><strong>Reference Map:</strong> ${c.before}</div>
          <div><strong>Revision:</strong> ${c.after}</div>
        </div>
      </div>`
      )
      .join("");

    list.querySelectorAll(".corr-row").forEach((el) => {
      el.addEventListener("click", () => {
        const c = DATA.corrections.find((x) => x.id === el.dataset.corr);
        if (!c) return;
        document.getElementById("correctionsModal").classList.add("hidden");
        stopPlayback();
        if (state.era !== "all") setEra("all");
        const targetLngLat = toLngLat(c.targetCoords);
        map.flyTo({ center: targetLngLat, zoom: c.zoom - 1.0, duration: 900, essential: true });
        flashPulse(targetLngLat);
        const found = findFeatureById(c.targetId);
        if (found) openDetail(found);
      });
    });
  }

  // --- Search inside Map Options ---
  function setupSearch() {
    const input = document.getElementById("siteSearch");
    const clearBtn = document.getElementById("btnClearSearch");
    const resultsEl = document.getElementById("searchResults");

    const allItems = [
      ...DATA.sites.map((s) => ({ id: s.id, type: s.category, data: s, lngLat: toLngLat(s.coords), zoom: 5.0 })),
      ...DATA.steppePolities.map((p) => ({ id: p.id, type: p.subtype === "polity" ? "polity" : "tribe", data: p, lngLat: toLngLat(p.labelPos), zoom: 4.1 })),
      ...DATA.syriacEnclaves.map((e) => ({ id: e.id, type: "enclave", data: { ...e, name: e.fullName }, lngLat: toLngLat(e.coords), zoom: 6.0 }))
    ];

    const doSearch = () => {
      const q = input.value.trim().toLowerCase();
      clearBtn.classList.toggle("hidden", !q);
      if (!q) {
        resultsEl.classList.add("hidden");
        return;
      }

      const matches = allItems.filter((item) => {
        const hay = `${item.data.name || ""} ${item.data.shortName || ""} ${item.data.modern || ""}`.toLowerCase();
        return hay.includes(q);
      });

      resultsEl.classList.remove("hidden");
      if (matches.length === 0) {
        resultsEl.innerHTML = `<li style="color:#847462;cursor:default;">No matching site found</li>`;
        return;
      }

      resultsEl.innerHTML = matches
        .slice(0, 7)
        .map(
          (m) => `<li data-id="${m.id}">
            <strong>${m.data.name}</strong>
            ${m.data.modern ? `<span class="search-res-sub">${m.data.modern}</span>` : ""}
          </li>`
        )
        .join("");

      resultsEl.querySelectorAll("li[data-id]").forEach((li) => {
        li.addEventListener("click", () => {
          const hit = matches.find((m) => m.id === li.dataset.id);
          if (!hit) return;
          stopPlayback();
          if (!inCurrentEra(hit.data.eras)) setEra("all");
          closePopovers();
          map.flyTo({ center: hit.lngLat, zoom: hit.zoom, duration: 900, essential: true });
          openDetail({ type: hit.type, data: hit.data, focusLngLat: hit.lngLat, focusZoom: hit.zoom });
        });
      });
    };

    input.addEventListener("input", doSearch);
    clearBtn.addEventListener("click", () => {
      input.value = "";
      doSearch();
    });
  }

  function closePopovers() {
    document.getElementById("regionsMenu").classList.add("hidden");
    document.getElementById("optionsPopover").classList.add("hidden");
    document.getElementById("btnRegions").classList.remove("active");
    document.getElementById("btnOptions").classList.remove("active");
  }

  // --- UI Event Binding ---
  function bindEvents() {
    const btnRegions = document.getElementById("btnRegions");
    const regionsMenu = document.getElementById("regionsMenu");
    const btnOptions = document.getElementById("btnOptions");
    const optionsPopover = document.getElementById("optionsPopover");

    btnRegions.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = regionsMenu.classList.contains("hidden");
      closePopovers();
      if (willOpen) {
        regionsMenu.classList.remove("hidden");
        btnRegions.classList.add("active");
      }
    });

    btnOptions.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = optionsPopover.classList.contains("hidden");
      closePopovers();
      if (willOpen) {
        optionsPopover.classList.remove("hidden");
        btnOptions.classList.add("active");
      }
    });

    optionsPopover.addEventListener("click", (e) => e.stopPropagation());
    document.addEventListener("click", closePopovers);

    // Interactive Legend click-to-toggle
    document.querySelectorAll(".legend-group[data-layer]").forEach((grp) => {
      const toggle = () => {
        const key = grp.dataset.layer;
        state.layers[key] = !state.layers[key];
        grp.classList.toggle("is-off", !state.layers[key]);
        updateGeoJSONSources();
      };
      grp.addEventListener("click", toggle);
      grp.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
    });

    // Legend collapse
    const legendCard = document.getElementById("legendCard");
    const collapseBtn = document.getElementById("btnToggleLegend");
    document.getElementById("legendHeader").addEventListener("click", () => {
      const collapsed = legendCard.classList.toggle("collapsed");
      collapseBtn.innerHTML = collapsed ? "+" : "&minus;";
    });

    // Basemap switching (WebGL layer visibility)
    document.querySelectorAll('input[name="basemap"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        if (!radio.checked) return;
        state.basemap = radio.value;
        ["parchment", "physical", "ivory"].forEach((id) => {
          if (map.getLayer(`base-${id}`)) {
            map.setLayoutProperty(`base-${id}`, "visibility", id === state.basemap ? "visible" : "none");
          }
        });
        if (map.getLayer("parchment-tint")) {
          const tintOpacity = state.basemap === "parchment" ? 0.25 : state.basemap === "physical" ? 0.14 : 0.16;
          map.setPaintProperty("parchment-tint", "fill-opacity", tintOpacity);
        }
      });
    });

    // Modern borders reference toggle
    document.getElementById("toggleModernBorders").addEventListener("change", (e) => {
      state.showModernBorders = e.target.checked;
      if (map.getLayer("ref-modern-borders")) {
        map.setLayoutProperty("ref-modern-borders", "visibility", state.showModernBorders ? "visible" : "none");
      }
    });

    // Force secondary labels toggle
    document.getElementById("toggleSecondaryLabels").addEventListener("change", (e) => {
      state.forceSecondaryLabels = e.target.checked;
      updateSecondaryLabelOpacity();
    });

    // Timeline playback
    document.getElementById("btnPlayTimeline").addEventListener("click", () => {
      if (state.playTimer) stopPlayback();
      else startPlayback();
    });

    // Dossier drawer controls
    document.getElementById("btnCloseDrawer").addEventListener("click", closeDossier);

    document.getElementById("btnZoomToFeature").addEventListener("click", () => {
      if (state.selectedFeature && state.selectedFeature.focusLngLat) {
        map.flyTo({
          center: state.selectedFeature.focusLngLat,
          zoom: Math.max(map.getZoom(), state.selectedFeature.focusZoom || 5.0),
          duration: 850,
          essential: true
        });
        flashPulse(state.selectedFeature.focusLngLat);
      }
    });

    // Editorial Notes modal
    const modal = document.getElementById("correctionsModal");
    document.getElementById("btnCorrections").addEventListener("click", () => {
      closePopovers();
      modal.classList.remove("hidden");
    });
    document.getElementById("btnCloseModal").addEventListener("click", () => {
      modal.classList.add("hidden");
    });
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.add("hidden");
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closePopovers();
        modal.classList.add("hidden");
        closeDossier();
      }
    });
  }

  // --- Boot Sequence ---
  bindEvents();
  setupSearch();
  renderRegionsMenu();
  renderTimeline();
  renderCorrectionsModal();

  map.on("load", async () => {
    // Wait briefly for Google Fonts (Cormorant Garamond & Cinzel) before baking crisp 3x WebGL label sprites
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1400))
      ]);
    } catch (_) {
      // Fallback safely to Georgia serif
    }
    registerSiteIcons(map);
    registerAllLabelSprites(map);
    addAtlasLayers();
    fitOverview(false);
  });
})();
