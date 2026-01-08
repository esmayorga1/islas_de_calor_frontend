// ./ui/uhiLegend.js
export function addUhiLegend(map, {
  // ✅ por defecto a la IZQUIERDA
  position = "bottomleft",

  title = "Islas de calor",
  subtitle = "Intensidad térmica — Bajo → Alto",

  // 🎨 Paleta coherente con class_id (0–5)
  colors = {
    0: "#1a9850", // muy baja
    1: "#66bd63", // baja
    2: "#a6d96a", // media-baja
    3: "#fee08b", // media
    4: "#f46d43", // media-alta
    5: "#a50026", // alta (núcleo térmico)
  },

  // 🏷️ SOLO texto descriptivo (SIN valores numéricos)
  labels = {
    0: "Muy baja",
    1: "Baja",
    2: "Media-baja",
    3: "Media",
    4: "Media-alta",
    5: "Alta",
  },
} = {}) {
  const control = L.control({ position });

  control.onAdd = function () {
    const div = L.DomUtil.create("div", "uhi-legend-control");

    div.style.cssText = `
      background: rgba(255,255,255,0.95);
      padding: 10px;
      border-radius: 10px;
      border: 1px solid rgba(0,0,0,0.10);
      box-shadow: 0 10px 24px rgba(0,0,0,0.18);
      backdrop-filter: blur(6px);
      min-width: 180px;
      font-family: system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;
    `;

    const steps = Object.keys(colors).map(Number).sort((a, b) => a - b);

    // ✅ Gradiente vertical: ARRIBA = bajo, ABAJO = alto
    const gradientVertical = steps
      .map((k, idx) => `${colors[k]} ${(idx / Math.max(steps.length - 1, 1)) * 100}%`)
      .join(", ");

    // Lista de clases
    const rows = steps.map((k) => `
      <div style="display:flex; align-items:center; gap:8px; padding:4px 0;">
        <span style="
          width:12px; height:12px;
          border-radius:3px;
          background:${colors[k]};
          border:1px solid rgba(0,0,0,0.18);
          flex:0 0 auto;
        "></span>
        <span style="font-size:11.5px; color:#222;">
          ${labels[k]}
        </span>
      </div>
    `).join("");

    div.innerHTML = `
      <div style="margin-bottom:8px;">
        <div style="font-weight:800; font-size:12.5px;">${title}</div>
        <div style="font-size:10.5px; color:#666;">${subtitle}</div>
      </div>

      <div style="display:flex; gap:10px;">
        <!-- Barra vertical -->
        <div style="display:flex; flex-direction:column; align-items:center;">
          <div style="font-size:10px; color:#666; margin-bottom:4px;">Bajo</div>
          <div style="
            width:12px;
            height:120px;
            border-radius:999px;
            background: linear-gradient(to bottom, ${gradientVertical});
            border:1px solid rgba(0,0,0,0.12);
          "></div>
          <div style="font-size:10px; color:#666; margin-top:4px;">Alto</div>
        </div>

        <!-- Etiquetas -->
        <div style="
          flex:1;
          padding-left:8px;
          border-left:1px dashed rgba(0,0,0,0.15);
        ">
          ${rows}
        </div>
      </div>
    `;

    L.DomEvent.disableClickPropagation(div);
    L.DomEvent.disableScrollPropagation(div);
    return div;
  };

  control.addTo(map);
  return control;
}
