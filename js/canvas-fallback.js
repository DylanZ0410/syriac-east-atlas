/**
 * THE SYRIAC EAST — Zero-WebGL HTML5 2D Canvas Fallback Map Engine
 * Automatically activates when a browser has WebGL disabled or unavailable
 * (or via ?renderer=canvas for testing). Renders Esri relief tiles, parchment tint,
 * territories, progressive Silk Road corridors, classical symbols, and serif labels
 * in one unified 2D Canvas pipeline with smooth linear zoom and full interactivity.
 */
(function () {
  "use strict";

  const WORLD_SIZE = 512; // Matches MapLibre GL zoom scale

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function lngToX(lng) {
    return (lng + 180) / 360;
  }

  function latToY(lat) {
    const rad = (clamp(lat, -85.05112878, 85.05112878) * Math.PI) / 180;
    return (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2;
  }

  function xToLng(x) {
    return x * 360 - 180;
  }

  function yToLat(y) {
    const n = Math.PI - 2 * Math.PI * clamp(y, 0, 1);
    return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  }

  function pointInRing(px, py, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0];
      const yi = ring[i][1];
      const xj = ring[j][0];
      const yj = ring[j][1];
      const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-12) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function distToSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-9) return Math.hypot(px - ax, py - ay);
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  const TILE_TEMPLATES = {
    parchment: {
      url: (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/${z}/${y}/${x}`,
      maxZoom: 13,
      attribution: "Relief &copy; Esri &middot; 2D Canvas Mode"
    },
    physical: {
      url: (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/${z}/${y}/${x}`,
      maxZoom: 8,
      attribution: "Physical Map &copy; Esri / US NPS &middot; 2D Canvas Mode"
    },
    ivory: {
      url: (z, x, y) => `https://a.basemaps.cartocdn.com/light_nolabels/${z}/${x}/${y}@2x.png`,
      maxZoom: 10,
      attribution: "&copy; OpenStreetMap &copy; CARTO &middot; 2D Canvas Mode"
    },
    borders: {
      url: (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/${z}/${y}/${x}`,
      maxZoom: 10
    }
  };

  window.createCanvasAtlasEngine = function createCanvasAtlasEngine(opts) {
    const container = document.getElementById(opts.containerId || "map");
    const onSelectFeature = opts.onSelectFeature || function () {};
    const hoverTip = document.getElementById("hoverTip");

    container.innerHTML = "";
    container.style.position = "relative";
    container.style.overflow = "hidden";

    const canvas = document.createElement("canvas");
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.touchAction = "none";
    container.appendChild(canvas);
    const ctx = canvas.getContext("2d");

    // Matching top-right parchment zoom controls
    const ctrlWrap = document.createElement("div");
    ctrlWrap.className = "maplibregl-ctrl-top-right";
    ctrlWrap.style.position = "absolute";
    ctrlWrap.style.zIndex = "520";
    ctrlWrap.innerHTML = `
      <div class="maplibregl-ctrl maplibregl-ctrl-group">
        <button type="button" class="canvas-zoom-in" aria-label="Zoom in" title="Zoom in" style="font-size:17px;line-height:1;color:#241c14;cursor:pointer;border:none;background:transparent;display:flex;align-items:center;justify-content:center;">+</button>
        <button type="button" class="canvas-zoom-out" aria-label="Zoom out" title="Zoom out" style="font-size:17px;line-height:1;color:#241c14;cursor:pointer;border:none;background:transparent;border-top:1px solid rgba(88,69,48,0.22);display:flex;align-items:center;justify-content:center;">&minus;</button>
      </div>
    `;
    container.appendChild(ctrlWrap);

    const attribEl = document.createElement("div");
    attribEl.className = "canvas-attrib";
    attribEl.innerHTML = TILE_TEMPLATES.parchment.attribution;
    container.appendChild(attribEl);

    // Viewport state
    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let centerLng = 81.0;
    let centerLat = 32.5;
    let zoom = 2.5;
    const minZoom = 1.5;
    const maxZoom = 9.0;

    let basemapId = "parchment";
    let showModernBorders = false;
    let forceSecondaryLabels = false;
    let geoData = {
      aramaic: { features: [] },
      enclaves: { features: [] },
      stThomas: { features: [] },
      steppePolys: { features: [] },
      steppeLabels: { features: [] },
      routes: { features: [] },
      sites: { features: [] }
    };

    // Pulse animation state
    let pulseState = null;

    // Smooth fly / zoom animation state
    let cameraAnim = null;
    let wheelAnim = null;
    let wheelTargetZoom = zoom;
    let wheelAnchorLngLat = null;
    let wheelAnchorScreen = null;

    // Tile cache (key -> { img, loaded, failed, usedAt })
    const tileCache = new Map();
    const MAX_TILES = 220;

    let renderScheduled = false;
    function scheduleRender() {
      if (renderScheduled) return;
      renderScheduled = true;
      requestAnimationFrame(() => {
        renderScheduled = false;
        render();
      });
    }

    function resize() {
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      scheduleRender();
    }

    window.addEventListener("resize", resize);
    resize();

    function worldScale(z) {
      return WORLD_SIZE * Math.pow(2, z);
    }

    function clampCenter() {
      centerLng = clamp(centerLng, 5, 160);
      centerLat = clamp(centerLat, -14, 72);
    }

    function lngLatToScreen(lngLat, customCenter, customZoom) {
      const z = customZoom !== undefined ? customZoom : zoom;
      const cLng = customCenter ? customCenter[0] : centerLng;
      const cLat = customCenter ? customCenter[1] : centerLat;
      const sc = worldScale(z);
      const sx = width / 2 + (lngToX(lngLat[0]) - lngToX(cLng)) * sc;
      const sy = height / 2 + (latToY(lngLat[1]) - latToY(cLat)) * sc;
      return [sx, sy];
    }

    function screenToLngLat(sx, sy) {
      const sc = worldScale(zoom);
      const wx = lngToX(centerLng) + (sx - width / 2) / sc;
      const wy = latToY(centerLat) + (sy - height / 2) / sc;
      return [xToLng(wx), yToLat(wy)];
    }

    function getTile(sourceKey, tz, tx, ty) {
      const n = 1 << tz;
      if (ty < 0 || ty >= n) return null;
      const wrappedX = ((tx % n) + n) % n;
      const key = `${sourceKey}/${tz}/${wrappedX}/${ty}`;
      let entry = tileCache.get(key);
      if (entry) {
        entry.usedAt = performance.now();
        return entry;
      }

      const tpl = TILE_TEMPLATES[sourceKey];
      if (!tpl) return null;

      const img = new Image();
      entry = { img, loaded: false, failed: false, usedAt: performance.now() };
      img.onload = () => {
        entry.loaded = true;
        scheduleRender();
      };
      img.onerror = () => {
        entry.failed = true;
      };
      img.src = tpl.url(tz, wrappedX, ty);
      tileCache.set(key, entry);

      if (tileCache.size > MAX_TILES) {
        const entries = Array.from(tileCache.entries()).sort((a, b) => a[1].usedAt - b[1].usedAt);
        for (let i = 0; i < 40; i++) {
          tileCache.delete(entries[i][0]);
        }
      }
      return entry;
    }

    function drawTileLayer(sourceKey, alpha = 1) {
      const tpl = TILE_TEMPLATES[sourceKey];
      if (!tpl) return;
      const tileZ = clamp(Math.round(zoom) + 1, 1, tpl.maxZoom);
      const n = 1 << tileZ;
      const sc = worldScale(zoom);
      const tileScreenSize = sc / n;

      const centerWX = lngToX(centerLng);
      const centerWY = latToY(centerLat);
      const minWX = centerWX - width / 2 / sc;
      const maxWX = centerWX + width / 2 / sc;
      const minWY = centerWY - height / 2 / sc;
      const maxWY = centerWY + height / 2 / sc;

      const minTX = Math.floor(minWX * n) - 1;
      const maxTX = Math.floor(maxWX * n) + 1;
      const minTY = Math.max(0, Math.floor(minWY * n) - 1);
      const maxTY = Math.min(n - 1, Math.floor(maxWY * n) + 1);

      ctx.save();
      ctx.globalAlpha = alpha;

      for (let ty = minTY; ty <= maxTY; ty++) {
        for (let tx = minTX; tx <= maxTX; tx++) {
          const dx = width / 2 + (tx / n - centerWX) * sc;
          const dy = height / 2 + (ty / n - centerWY) * sc;
          const entry = getTile(sourceKey, tileZ, tx, ty);

          if (entry && entry.loaded) {
            ctx.drawImage(entry.img, dx, dy, tileScreenSize + 0.6, tileScreenSize + 0.6);
          } else {
            // Draw nearest loaded parent tile as seamless placeholder during zoom
            for (let dz = 1; dz <= 3; dz++) {
              const pz = tileZ - dz;
              if (pz < 1) break;
              const div = 1 << dz;
              const ptx = Math.floor(tx / div);
              const pty = Math.floor(ty / div);
              const pn = 1 << pz;
              const pKey = `${sourceKey}/${pz}/${((ptx % pn) + pn) % pn}/${pty}`;
              const parent = tileCache.get(pKey);
              if (parent && parent.loaded) {
                const subX = ((tx % div) + div) % div;
                const subY = ty % div;
                const sw = parent.img.width / div;
                const sh = parent.img.height / div;
                ctx.drawImage(
                  parent.img,
                  subX * sw,
                  subY * sh,
                  sw,
                  sh,
                  dx,
                  dy,
                  tileScreenSize + 0.6,
                  tileScreenSize + 0.6
                );
                break;
              }
            }
          }
        }
      }

      ctx.restore();
    }

    function traceRing(ring) {
      for (let i = 0; i < ring.length; i++) {
        const [sx, sy] = lngLatToScreen(ring[i]);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
    }

    function drawPolygonFeature(feat, strokeColor, lineWidth, dash) {
      const ring = feat.geometry && feat.geometry.coordinates && feat.geometry.coordinates[0];
      if (!ring || ring.length < 3) return;
      const p = feat.properties;

      ctx.save();
      ctx.beginPath();
      traceRing(ring);
      if (p.fillOpacity > 0.005) {
        ctx.globalAlpha = p.fillOpacity;
        ctx.fillStyle = p.color;
        ctx.fill();
      }
      if ((p.lineOpacity || 0.7) > 0.005) {
        ctx.globalAlpha = p.lineOpacity !== undefined ? p.lineOpacity : 0.72;
        ctx.strokeStyle = strokeColor || p.color;
        ctx.lineWidth = lineWidth || p.weight || 1.2;
        if (dash) ctx.setLineDash(dash);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawSymbol(iconName, x, y, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);

      if (iconName === "sym-patriarchate") {
        ctx.beginPath();
        ctx.arc(0, 0, 10.2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(250, 246, 236, 0.95)";
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = "#9a6922";
        ctx.stroke();

        ctx.fillStyle = "#9a6922";
        ctx.fillRect(-1.0, -6.8, 2.0, 13.6);
        ctx.fillRect(-6.8, -1.0, 13.6, 2.0);
        [[0, -6.8], [0, 6.8], [-6.8, 0], [6.8, 0]].forEach(([px, py]) => {
          ctx.beginPath();
          ctx.arc(px, py, 1.35, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (iconName === "sym-metropolitan" || iconName === "sym-metropolitan-dual") {
        const isDual = iconName === "sym-metropolitan-dual";
        const arm = 7.0;
        const t = 1.35;
        ctx.beginPath();
        ctx.moveTo(-t, -arm); ctx.lineTo(t, -arm); ctx.lineTo(t, -t);
        ctx.lineTo(arm, -t); ctx.lineTo(arm, t); ctx.lineTo(t, t);
        ctx.lineTo(t, arm); ctx.lineTo(-t, arm); ctx.lineTo(-t, t);
        ctx.lineTo(-arm, t); ctx.lineTo(-arm, -t); ctx.lineTo(-t, -t);
        ctx.closePath();
        ctx.strokeStyle = isDual ? "#9a6922" : "rgba(250, 246, 236, 0.94)";
        ctx.lineWidth = 3.2;
        ctx.lineJoin = "round";
        ctx.stroke();
        ctx.fillStyle = "#641e3e";
        ctx.fill();
        [[0, -arm], [0, arm], [-arm, 0], [arm, 0]].forEach(([px, py]) => {
          ctx.beginPath();
          ctx.arc(px, py, 1.3, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (iconName === "sym-manuscript") {
        const r = 5.4;
        ctx.fillStyle = "#2f5470";
        ctx.strokeStyle = "#faf6ec";
        ctx.lineWidth = 1.7;
        ctx.fillRect(-r, -r, r * 2, r * 2);
        ctx.strokeRect(-r, -r, r * 2, r * 2);
        ctx.strokeStyle = "#faf6ec";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-2.8, -1.5); ctx.lineTo(2.8, -1.5);
        ctx.moveTo(-2.8, 1.6); ctx.lineTo(1.6, 1.6);
        ctx.stroke();
      } else {
        const r = 5.6;
        ctx.beginPath();
        ctx.moveTo(0, -r); ctx.lineTo(r, 0); ctx.lineTo(0, r); ctx.lineTo(-r, 0);
        ctx.closePath();
        ctx.fillStyle = "#3d332a";
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = "#faf6ec";
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawEngravedText(text, x, y, opts) {
      const {
        font,
        color,
        halo = "rgba(247, 242, 231, 0.95)",
        haloWidth = 3.6,
        align = "center",
        baseline = "middle",
        alpha = 1,
        letterSpacing = 0
      } = opts;
      if (alpha < 0.01) return;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = font;
      ctx.textBaseline = baseline;
      ctx.lineJoin = "round";
      ctx.strokeStyle = halo;
      ctx.lineWidth = haloWidth;
      ctx.fillStyle = color;

      if (letterSpacing <= 0) {
        ctx.textAlign = align;
        ctx.strokeText(text, x, y);
        ctx.fillText(text, x, y);
      } else {
        ctx.textAlign = "left";
        const chars = Array.from(text);
        const totalW = chars.reduce(
          (acc, ch, i) => acc + ctx.measureText(ch).width + (i < chars.length - 1 ? letterSpacing : 0),
          0
        );
        let curX = align === "center" ? x - totalW / 2 : align === "right" ? x - totalW : x;
        chars.forEach((ch) => {
          ctx.strokeText(ch, curX, y);
          ctx.fillText(ch, curX, y);
          curX += ctx.measureText(ch).width + letterSpacing;
        });
      }
      ctx.restore();
    }

    function render() {
      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Background & Basemap tiles
      ctx.fillStyle = "#ddd6c7";
      ctx.fillRect(0, 0, width, height);

      drawTileLayer(basemapId, 1);

      // Warm archival parchment wash matching WebGL aesthetic
      const tintAlpha = basemapId === "parchment" ? 0.30 : basemapId === "physical" ? 0.16 : 0.18;
      ctx.fillStyle = `rgba(233, 216, 184, ${tintAlpha})`;
      ctx.fillRect(0, 0, width, height);

      if (showModernBorders) {
        drawTileLayer("borders", 0.58);
      }

      // 2. Aramaic areas (layered 1ad -> 1000ad -> 2010)
      ["1ad", "1000ad", "2010"].forEach((period) => {
        geoData.aramaic.features.forEach((f) => {
          if (f.properties.period === period) {
            drawPolygonFeature(f, f.properties.color, f.properties.weight);
          }
        });
      });

      // 3. St. Thomas Kerala
      geoData.stThomas.features.forEach((f) => {
        drawPolygonFeature(f, "#a27125", 1.2);
      });

      // 4. Steppe tribes & Kara Khitai
      geoData.steppePolys.features.forEach((f) => {
        const isPolity = f.properties.subtype === "polity";
        drawPolygonFeature(f, f.properties.color, isPolity ? 1.2 : 1.0, isPolity ? [5, 4] : null);
      });

      // 5. Transmission corridors
      geoData.routes.features.forEach((f) => {
        const coords = f.geometry.coordinates;
        if (!coords || coords.length < 2) return;
        const p = f.properties;
        const kind = p.routeKind;

        ctx.save();
        ctx.beginPath();
        for (let i = 0; i < coords.length; i++) {
          const [sx, sy] = lngLatToScreen(coords[i]);
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        if (kind === "land-main") {
          ctx.strokeStyle = "#7a4e2d";
          ctx.lineWidth = clamp(1.4 + (zoom - 2) * 0.2, 1.3, 2.2);
          ctx.globalAlpha = 0.72 * p.alpha;
        } else if (kind === "land") {
          ctx.strokeStyle = "#7a4e2d";
          ctx.lineWidth = clamp(1.15 + (zoom - 2) * 0.16, 1.1, 1.8);
          ctx.setLineDash([5, 5]);
          ctx.globalAlpha = 0.66 * p.alpha;
        } else if (kind === "steppe") {
          ctx.strokeStyle = "#44684d";
          ctx.lineWidth = clamp(1.2 + (zoom - 2) * 0.18, 1.1, 1.9);
          ctx.setLineDash([4, 5]);
          ctx.globalAlpha = 0.66 * p.alpha;
        } else {
          ctx.strokeStyle = "#335c75";
          ctx.lineWidth = clamp(1.4 + (zoom - 2) * 0.18, 1.3, 2.1);
          ctx.setLineDash([2, 5]);
          ctx.globalAlpha = 0.72 * p.alpha;
        }
        ctx.stroke();
        ctx.restore();
      });

      // 6. Modern Syriac Enclave dots & zoom-responsive labels
      const encZoomAlpha = clamp((zoom - 3.9) / 0.5, 0, 1);
      geoData.enclaves.features.forEach((f) => {
        const [sx, sy] = lngLatToScreen(f.geometry.coordinates);
        const a = f.properties.alpha;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(sx, sy, clamp(2.8 + (zoom - 2.5) * 0.5, 2.8, 4.5), 0, Math.PI * 2);
        ctx.fillStyle = "#7a1b28";
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = "#faf6ec";
        ctx.stroke();
        ctx.restore();

        if (encZoomAlpha > 0.01) {
          drawEngravedText(f.properties.shortLabel || f.properties.name, sx, sy - 11, {
            font: 'italic 700 12.5px "Cormorant Garamond", Georgia, serif',
            color: "#701622",
            alpha: a * encZoomAlpha
          });
        }
      });

      // 7. Steppe tribe engraved typography
      geoData.steppeLabels.features.forEach((f) => {
        const [sx, sy] = lngLatToScreen(f.geometry.coordinates);
        const isPolity = f.properties.isPolity;
        drawEngravedText(f.properties.text || "", sx, sy, {
          font: isPolity
            ? 'italic 600 11.5px "Cinzel", "Cormorant Garamond", Georgia, serif'
            : '600 11px "Cinzel", "Cormorant Garamond", Georgia, serif',
          color: isPolity ? "rgba(42, 72, 80, 0.9)" : "rgba(45, 76, 53, 0.9)",
          letterSpacing: 2.2,
          alpha: f.properties.alpha
        });
      });

      // 8. Highlight pulse ring
      if (pulseState) {
        const elapsed = performance.now() - pulseState.start;
        if (elapsed < 2600) {
          const [sx, sy] = lngLatToScreen(pulseState.lngLat);
          const cycle = (elapsed % 1300) / 1300;
          const radius = 8 + cycle * 24;
          const op = (1 - cycle) * 0.78;
          ctx.save();
          ctx.beginPath();
          ctx.arc(sx, sy, radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(122, 27, 40, ${op * 0.18})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(122, 27, 40, ${op})`;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();
          scheduleRender();
        } else {
          pulseState = null;
        }
      }

      // 9. Site symbols & engraved labels
      const tier2ZoomAlpha = forceSecondaryLabels ? 0.94 : clamp((zoom - 3.3) / 0.55, 0, 1) * 0.94;
      geoData.sites.features.forEach((f) => {
        const [sx, sy] = lngLatToScreen(f.geometry.coordinates);
        const p = f.properties;
        drawSymbol(p.iconName, sx, sy, p.alpha);

        const labelAlpha = p.tier === 1 ? p.alpha : p.alpha * tier2ZoomAlpha;
        if (labelAlpha < 0.01) return;

        const dir = p.labelDir || "top";
        let lx = sx;
        let ly = sy;
        let align = "center";
        let baseline = "middle";
        if (dir === "top") { ly -= 14; baseline = "bottom"; }
        else if (dir === "bottom") { ly += 14; baseline = "top"; }
        else if (dir === "left") { lx -= 13; align = "right"; }
        else if (dir === "right") { lx += 13; align = "left"; }

        drawEngravedText(p.shortName || p.name, lx, ly, {
          font:
            p.tier === 1
              ? '700 14px "Cormorant Garamond", Georgia, serif'
              : '600 12.5px "Cormorant Garamond", Georgia, serif',
          color: p.tier === 1 ? "#221911" : "#3f3225",
          align,
          baseline,
          alpha: labelAlpha
        });
      });

      ctx.restore();
    }

    // --- Hit Testing (Sites -> Enclaves -> Routes -> Polygons) ---
    function hitTest(sx, sy) {
      // 1. Sites
      for (let i = geoData.sites.features.length - 1; i >= 0; i--) {
        const f = geoData.sites.features[i];
        const [fx, fy] = lngLatToScreen(f.geometry.coordinates);
        if (Math.hypot(sx - fx, sy - fy) <= 15) return f.properties;
      }
      // 2. Enclaves
      for (let i = geoData.enclaves.features.length - 1; i >= 0; i--) {
        const f = geoData.enclaves.features[i];
        const [fx, fy] = lngLatToScreen(f.geometry.coordinates);
        if (Math.hypot(sx - fx, sy - fy) <= 12) return f.properties;
      }
      // 3. Routes
      for (let i = geoData.routes.features.length - 1; i >= 0; i--) {
        const f = geoData.routes.features[i];
        const coords = f.geometry.coordinates;
        for (let j = 1; j < coords.length; j++) {
          const [ax, ay] = lngLatToScreen(coords[j - 1]);
          const [bx, by] = lngLatToScreen(coords[j]);
          if (distToSegment(sx, sy, ax, ay, bx, by) <= 9) return f.properties;
        }
      }
      // 4. Polygons (St. Thomas -> Steppe -> Aramaic 2010 -> 1000ad -> 1ad)
      const [lng, lat] = screenToLngLat(sx, sy);
      const polyGroups = [
        geoData.stThomas.features,
        geoData.steppePolys.features,
        geoData.aramaic.features.filter((f) => f.properties.period === "2010"),
        geoData.aramaic.features.filter((f) => f.properties.period === "1000ad"),
        geoData.aramaic.features.filter((f) => f.properties.period === "1ad")
      ];
      for (const list of polyGroups) {
        for (let i = list.length - 1; i >= 0; i--) {
          const ring = list[i].geometry.coordinates[0];
          if (ring && pointInRing(lng, lat, ring)) return list[i].properties;
        }
      }
      return null;
    }

    // --- Smooth Camera Animations ---
    function stopAnimations() {
      if (cameraAnim) {
        cancelAnimationFrame(cameraAnim);
        cameraAnim = null;
      }
      if (wheelAnim) {
        cancelAnimationFrame(wheelAnim);
        wheelAnim = null;
      }
    }

    function flyTo({ center, zoom: targetZ, duration = 850 }) {
      stopAnimations();
      const sLng = centerLng;
      const sLat = centerLat;
      const sZ = zoom;
      const eLng = center[0];
      const eLat = center[1];
      const eZ = clamp(targetZ, minZoom, maxZoom);

      if (duration <= 0) {
        centerLng = eLng;
        centerLat = eLat;
        zoom = eZ;
        clampCenter();
        scheduleRender();
        return;
      }

      const t0 = performance.now();
      function frame(now) {
        const u = clamp((now - t0) / duration, 0, 1);
        const eased = u * u * (3 - 2 * u);
        centerLng = sLng + (eLng - sLng) * eased;
        centerLat = sLat + (eLat - sLat) * eased;
        zoom = sZ + (eZ - sZ) * eased;
        clampCenter();
        scheduleRender();
        if (u < 1) cameraAnim = requestAnimationFrame(frame);
        else cameraAnim = null;
      }
      cameraAnim = requestAnimationFrame(frame);
    }

    function fitBounds(bounds, { padding = { top: 40, bottom: 90, left: 40, right: 40 }, duration = 0 } = {}) {
      const [[minLng, minLat], [maxLng, maxLat]] = bounds;
      const availW = Math.max(120, width - (padding.left || 0) - (padding.right || 0));
      const availH = Math.max(120, height - (padding.top || 0) - (padding.bottom || 0));

      const spanX = Math.max(1e-5, lngToX(maxLng) - lngToX(minLng));
      const spanY = Math.max(1e-5, latToY(minLat) - latToY(maxLat));
      const zX = Math.log2(availW / (WORLD_SIZE * spanX));
      const zY = Math.log2(availH / (WORLD_SIZE * spanY));
      const targetZ = clamp(Math.min(zX, zY), minZoom, maxZoom);

      const midWX = (lngToX(minLng) + lngToX(maxLng)) / 2;
      const midWY = (latToY(minLat) + latToY(maxLat)) / 2;
      const sc = worldScale(targetZ);
      const offsetX = ((padding.right || 0) - (padding.left || 0)) / 2 / sc;
      const offsetY = ((padding.bottom || 0) - (padding.top || 0)) / 2 / sc;

      flyTo({
        center: [xToLng(midWX + offsetX), yToLat(midWY + offsetY)],
        zoom: targetZ,
        duration
      });
    }

    // --- Mouse & Touch Interactions (Smooth Pan + Linear Wheel Zoom) ---
    let dragging = false;
    let dragMoved = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartWX = 0;
    let dragStartWY = 0;

    canvas.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      stopAnimations();
      dragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartWX = lngToX(centerLng);
      dragStartWY = latToY(centerLat);
      canvas.style.cursor = "grabbing";
    });

    window.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;

      if (dragging) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (Math.hypot(dx, dy) > 4) dragMoved = true;
        const sc = worldScale(zoom);
        centerLng = xToLng(dragStartWX - dx / sc);
        centerLat = yToLat(dragStartWY - dy / sc);
        clampCenter();
        if (hoverTip) hoverTip.classList.add("hidden");
        scheduleRender();
        return;
      }

      if (sx < 0 || sy < 0 || sx > width || sy > height) return;
      const hit = hitTest(sx, sy);
      if (hit) {
        canvas.style.cursor = "pointer";
        if (hoverTip) {
          hoverTip.textContent = hit.name || "";
          hoverTip.style.left = `${e.clientX}px`;
          hoverTip.style.top = `${e.clientY}px`;
          hoverTip.classList.remove("hidden");
        }
      } else {
        canvas.style.cursor = "grab";
        if (hoverTip) hoverTip.classList.add("hidden");
      }
    });

    window.addEventListener("mouseup", (e) => {
      if (!dragging) return;
      dragging = false;
      canvas.style.cursor = "grab";
      if (!dragMoved) {
        const rect = canvas.getBoundingClientRect();
        const hit = hitTest(e.clientX - rect.left, e.clientY - rect.top);
        if (hit && hit.id) onSelectFeature(hit.id);
      }
    });

    canvas.addEventListener("mouseleave", () => {
      if (hoverTip) hoverTip.classList.add("hidden");
    });

    // Smooth inertial linear wheel zoom
    function stepWheelZoom() {
      const diff = wheelTargetZoom - zoom;
      if (!wheelAnchorLngLat || !wheelAnchorScreen || Math.abs(diff) < 0.002) {
        if (wheelAnchorLngLat && wheelAnchorScreen) {
          zoom = wheelTargetZoom;
          const sc = worldScale(zoom);
          centerLng = xToLng(lngToX(wheelAnchorLngLat[0]) - (wheelAnchorScreen[0] - width / 2) / sc);
          centerLat = yToLat(latToY(wheelAnchorLngLat[1]) - (wheelAnchorScreen[1] - height / 2) / sc);
          clampCenter();
        }
        wheelAnim = null;
        scheduleRender();
        return;
      }
      zoom += diff * 0.22;
      const sc = worldScale(zoom);
      centerLng = xToLng(lngToX(wheelAnchorLngLat[0]) - (wheelAnchorScreen[0] - width / 2) / sc);
      centerLat = yToLat(latToY(wheelAnchorLngLat[1]) - (wheelAnchorScreen[1] - height / 2) / sc);
      clampCenter();
      scheduleRender();
      wheelAnim = requestAnimationFrame(stepWheelZoom);
    }

    canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        if (cameraAnim) {
          cancelAnimationFrame(cameraAnim);
          cameraAnim = null;
        }
        const rect = canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;

        if (!wheelAnim) wheelTargetZoom = zoom;
        wheelAnchorScreen = [sx, sy];
        wheelAnchorLngLat = screenToLngLat(sx, sy);

        let delta = -e.deltaY;
        if (e.deltaMode === 1) delta *= 24;
        else if (e.deltaMode === 2) delta *= 300;
        const sens = e.ctrlKey ? 0.01 : 0.0025;
        wheelTargetZoom = clamp(wheelTargetZoom + clamp(delta * sens, -0.45, 0.45), minZoom, maxZoom);

        if (!wheelAnim) wheelAnim = requestAnimationFrame(stepWheelZoom);
      },
      { passive: false }
    );

    // Touch pan & pinch zoom
    let activeTouches = new Map();
    let pinchStartDist = 0;
    let pinchStartZoom = zoom;
    let touchTapCandidate = null;

    canvas.addEventListener(
      "touchstart",
      (e) => {
        stopAnimations();
        for (const t of e.changedTouches) {
          activeTouches.set(t.identifier, { x: t.clientX, y: t.clientY });
        }
        if (activeTouches.size === 1) {
          const t = e.touches[0];
          dragStartX = t.clientX;
          dragStartY = t.clientY;
          dragStartWX = lngToX(centerLng);
          dragStartWY = latToY(centerLat);
          touchTapCandidate = { x: t.clientX, y: t.clientY, moved: false };
        } else if (activeTouches.size === 2) {
          touchTapCandidate = null;
          const pts = Array.from(activeTouches.values());
          pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
          pinchStartZoom = zoom;
        }
      },
      { passive: true }
    );

    canvas.addEventListener(
      "touchmove",
      (e) => {
        e.preventDefault();
        for (const t of e.changedTouches) {
          activeTouches.set(t.identifier, { x: t.clientX, y: t.clientY });
        }
        if (activeTouches.size === 1) {
          const t = e.touches[0];
          const dx = t.clientX - dragStartX;
          const dy = t.clientY - dragStartY;
          if (touchTapCandidate && Math.hypot(dx, dy) > 8) touchTapCandidate.moved = true;
          const sc = worldScale(zoom);
          centerLng = xToLng(dragStartWX - dx / sc);
          centerLat = yToLat(dragStartWY - dy / sc);
          clampCenter();
          scheduleRender();
        } else if (activeTouches.size === 2) {
          const pts = Array.from(activeTouches.values());
          const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          zoom = clamp(pinchStartZoom + Math.log2(dist / pinchStartDist), minZoom, maxZoom);
          scheduleRender();
        }
      },
      { passive: false }
    );

    canvas.addEventListener("touchend", (e) => {
      for (const t of e.changedTouches) activeTouches.delete(t.identifier);
      if (activeTouches.size === 0 && touchTapCandidate && !touchTapCandidate.moved) {
        const rect = canvas.getBoundingClientRect();
        const hit = hitTest(touchTapCandidate.x - rect.left, touchTapCandidate.y - rect.top);
        if (hit && hit.id) onSelectFeature(hit.id);
      }
      touchTapCandidate = null;
    });

    // Zoom buttons
    ctrlWrap.querySelector(".canvas-zoom-in").addEventListener("click", () => {
      flyTo({ center: [centerLng, centerLat], zoom: zoom + 0.85, duration: 280 });
    });
    ctrlWrap.querySelector(".canvas-zoom-out").addEventListener("click", () => {
      flyTo({ center: [centerLng, centerLat], zoom: zoom - 0.85, duration: 280 });
    });

    return {
      isCanvasFallback: true,
      setData(gj) {
        geoData = gj;
        scheduleRender();
      },
      setBasemap(id) {
        basemapId = id;
        attribEl.innerHTML = (TILE_TEMPLATES[id] && TILE_TEMPLATES[id].attribution) || "";
        scheduleRender();
      },
      setModernBorders(flag) {
        showModernBorders = !!flag;
        scheduleRender();
      },
      setForceSecondary(flag) {
        forceSecondaryLabels = !!flag;
        scheduleRender();
      },
      fitBounds,
      flyTo,
      getZoom() {
        return zoom;
      },
      flashPulse(lngLat) {
        pulseState = { lngLat, start: performance.now() };
        scheduleRender();
      },
      redraw: scheduleRender
    };
  };
})();
