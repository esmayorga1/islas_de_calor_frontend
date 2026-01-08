// js/filters/uhiMonthFilter.js
// Filtro UHI mensual: Año + Mes + Rango (Bajo/Medio/Alto)
// Al aplicar: apaga la capa "Islas de calor" del layer control (la quita del mapa)

function pad2(n) {
  return String(n).padStart(2, "0");
}

function clampInt(n, min, max) {
  const x = Number.parseInt(n, 10);
  if (Number.isNaN(x)) return null;
  return Math.max(min, Math.min(max, x));
}

function ensureHostInFilterPane() {
  const pane = document.getElementById("filter");
  if (!pane) return null;

  let host = document.getElementById("uhiMonthFilterHost");
  if (!host) {
    host = document.createElement("div");
    host.id = "uhiMonthFilterHost";
    host.style.marginTop = "12px";
    pane.appendChild(host);
  }
  return host;
}

// ✅ 3 rangos (coherentes con class_id 0–5)
const UHI_RANGES = {
  bajo:  { label: "Bajo",  classIds: [0, 1] },
  medio: { label: "Medio", classIds: [2, 3] },
  alto:  { label: "Alto",  classIds: [4, 5] },
};

function filterByRange(geojson, rangeKey) {
  const range = UHI_RANGES[rangeKey];
  if (!range) return geojson;

  const out = { type: "FeatureCollection", features: [] };
  const feats = geojson?.features ?? [];

  for (const f of feats) {
    const cid = Number(f?.properties?.class_id ?? null);
    if (range.classIds.includes(cid)) out.features.push(f);
  }
  return out;
}

// ✅ FETCH: .../islas/?year=YYYY&month=MM
async function fetchIslas({ urlBase, year, month, signal } = {}) {
  const params = new URLSearchParams();
  params.set("year", String(year));
  params.set("month", pad2(month));

  const base = urlBase.endsWith("/") ? urlBase.slice(0, -1) : urlBase;
  const finalUrl = `${base}/?${params.toString()}`;

  const res = await fetch(finalUrl, { signal });
  if (!res.ok) throw new Error(`API islas error: ${res.status}`);
  return await res.json();
}

function buildUhiLayer({ geojson, pane = "overlayPane" } = {}) {
  // 🎨 Paleta coherente con class_id 0–5
  const colors = {
    0: "#1a9850",
    1: "#66bd63",
    2: "#a6d96a",
    3: "#fee08b",
    4: "#f46d43",
    5: "#a50026",
  };

  return L.geoJSON(geojson, {
    pane,
    style: (f) => {
      const cid = Number(f?.properties?.class_id);
      const fill = colors[cid] ?? "#999";
      return {
        color: fill,
        fillColor: fill,
        weight: 1,
        fillOpacity: 0.85,
        opacity: 0.85,
      };
    },
  });
}

export function initUhiMonthFilter(map, layers = {}, opts = {}) {
  const {
    urlBase = "http://127.0.0.1:8000/islas",
    pane = "overlayPane",
    years = [2021, 2022, 2023, 2024],
    defaultYear = 2022,
    defaultMonth = 1,
    defaultRange = "medio", // ✅ ahora: bajo | medio | alto
  } = opts;

  const host = ensureHostInFilterPane();
  if (!host) return;

  let abort = null;

  host.innerHTML = `
    <hr style="margin: 14px 0;">
    <h2 style="margin: 0 0 8px 0; font-size: 16px;">
      <i class="fa fa-fire"></i> Islas de calor (mensual)
    </h2>

    <div style="display:flex; gap:8px; align-items:center; margin-bottom:10px;">
      <label style="font-size:13px; min-width:44px;">Año</label>
      <select id="uhiYear" style="flex:1; padding:6px;">
        ${years.map(y => `<option value="${y}" ${y===defaultYear ? "selected" : ""}>${y}</option>`).join("")}
      </select>
    </div>

    <div style="display:flex; gap:8px; align-items:center; margin-bottom:10px;">
      <label style="font-size:13px; min-width:44px;">Mes</label>
      <select id="uhiMonth" style="flex:1; padding:6px;">
        ${Array.from({length:12},(_,i)=>i+1).map(m =>
          `<option value="${m}" ${m===defaultMonth ? "selected" : ""}>${pad2(m)}</option>`
        ).join("")}
      </select>
    </div>

    <div style="display:flex; gap:8px; align-items:center; margin-bottom:10px;">
      <label style="font-size:13px; min-width:44px;">Rango</label>
      <select id="uhiRange" style="flex:1; padding:6px;">
        <option value="bajo"  ${defaultRange==="bajo"  ? "selected":""}>Bajo</option>
        <option value="medio" ${defaultRange==="medio" ? "selected":""}>Medio</option>
        <option value="alto"  ${defaultRange==="alto"  ? "selected":""}>Alto</option>
      </select>
    </div>

    <div style="display:flex; gap:8px; margin-bottom:8px;">
      <button id="uhiApply" class="tool-btn primary" style="flex:1; padding:8px 10px;">
        <i class="fa fa-play"></i> Aplicar
      </button>
      <button id="uhiClear" class="tool-btn danger" style="padding:8px 10px;">
        <i class="fa fa-trash"></i> Limpiar
      </button>
    </div>

    <div id="uhiStatus" style="font-size:12px; opacity:.85;"></div>
  `;

  const $ = (id) => host.querySelector(`#${id}`);
  const status = (t) => { const el = $("uhiStatus"); if (el) el.textContent = t ?? ""; };

  function ensureLayer() {
    if (!layers.uhiMensualFiltro) {
      layers.uhiMensualFiltro = buildUhiLayer({
        geojson: { type: "FeatureCollection", features: [] },
        pane,
      }).addTo(map);
    }
    return layers.uhiMensualFiltro;
  }

  function disableIslasCalorFromLegend() {
    // ✅ EXACTAMENTE como lo detectas en legend.js
    const islas = layers.islasCalor || layers["Islas de calor"];
    if (islas && map.hasLayer(islas)) {
      map.removeLayer(islas); // desactiva la capa original en el mapa
    }
  }

  async function apply() {
    const y = clampInt($("uhiYear")?.value, 1900, 3000);
    const m = clampInt($("uhiMonth")?.value, 1, 12);
    const rangeKey = $("uhiRange")?.value ?? "medio";

    if (!y || !m) return status("Año o mes inválido.");

    // ✅ apaga la capa original antes de dibujar el filtro
    disableIslasCalorFromLegend();

    if (abort) abort.abort();
    abort = new AbortController();

    status(`Cargando ${y}-${pad2(m)}...`);

    try {
      const geojson = await fetchIslas({ urlBase, year: y, month: m, signal: abort.signal });
      const filtered = filterByRange(geojson, rangeKey);

      const layer = ensureLayer();
      layer.clearLayers();
      layer.addData(filtered);

      status(`Mostrando ${filtered.features.length} (${UHI_RANGES[rangeKey].label})`);
    } catch (e) {
      console.error(e);
      status("Error cargando datos");
    }
  }

  $("uhiApply")?.addEventListener("click", apply);

  $("uhiClear")?.addEventListener("click", () => {
    layers.uhiMensualFiltro?.clearLayers();
    status("Limpio");
  });

  status("Seleccione año, mes y rango y pulse Aplicar.");
}
