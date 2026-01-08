// js/api/islasCalor.js
export async function islasCalorLayer({
  url = "http://127.0.0.1:8000/islas/",
  year = null,
  month = null,
  signal = undefined,
  pane = "overlayPane",
} = {}) {

  // ✅ sin filtro => NO dibujar nada (capa vacía)
  if (!year || !month) return L.geoJSON(null);

  const params = new URLSearchParams();
  params.set("year", String(year));
  params.set("month", String(month).padStart(2, "0"));
  const finalUrl = `${url}?${params.toString()}`;

  const res = await fetch(finalUrl, { signal });
  if (!res.ok) throw new Error(`API islas error: ${res.status} ${res.statusText}`);
  const geojson = await res.json();

  // 🎨 Paleta ajustada a class_id (0–5)
  // 0.00–0.25  → bajo
  // 0.85–1.00  → núcleo térmico
  const colors = {
    0: "#1a9850", // 0.00–0.25
    1: "#66bd63", // 0.25–0.40
    2: "#a6d96a", // 0.40–0.55
    3: "#fee08b", // 0.55–0.70
    4: "#f46d43", // 0.70–0.85
    5: "#a50026", // 0.85–1.00
  };

  // 🔢 Clasificación exacta según tus rangos ICU
  function classFromStrength(v) {
    const x = Number(v);
    if (x < 0.25) return 0;
    if (x < 0.40) return 1;
    if (x < 0.55) return 2;
    if (x < 0.70) return 3;
    if (x < 0.85) return 4;
    return 5;
  }

  // ✅ Prioriza class_id, fallback a strength
  const getCid = (p) => {
    if (p?.class_id !== undefined && p?.class_id !== null) {
      return Number(p.class_id);
    }
    if (p?.strength !== undefined && p?.strength !== null) {
      return classFromStrength(p.strength);
    }
    return 0;
  };

  return L.geoJSON(geojson, {
    pane,
    style: (f) => {
      const p = f?.properties || {};
      const cid = getCid(p);
      const fill = colors[cid] ?? colors[0];

      return {
        color: fill,
        weight: 1,
        fillColor: fill,
        fillOpacity: 0.8,
        opacity: 0.7,
      };
    },
    onEachFeature: (f, layer) => {
      const p = f?.properties || {};
      layer.bindPopup(`
        <b>Isla de calor</b><br>
        <b>class_id:</b> ${p.class_id ?? ""}<br>
        <b>rango:</b> ${p.label ?? ""}<br>
        <b>range_min:</b> ${p.range_min ?? ""}<br>
        <b>range_max:</b> ${p.range_max ?? ""}<br>
        <b>year:</b> ${p.year ?? ""}<br>
        <b>month:</b> ${p.month ?? ""}<br>
        <b>source:</b> ${p.source ?? ""}
      `);
    },
  });
}
