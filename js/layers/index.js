// frontend2/js/layers/loadLayers.js

// ✅ Como ya estás dentro de js/layers/, NO repitas "layers"
import { UplService } from "./api/UplService.js";
import { islasCalorLayer } from "./api/islasCalor.js";

// ✅ ui normalmente está en js/ui (un nivel arriba de layers)
import { createIslasMonthControl } from "../ui/IslasMonthControl.js";

export async function loadLayers(map) {
  if (!map) {
    console.error("❌ Mapa Leaflet no inicializado");
    return {};
  }

  let uplLayer = L.layerGroup();
  let islasCalor = null;

  let currentAbort = null;

  async function reloadIslas({ year, month }) {
    if (currentAbort) currentAbort.abort();
    currentAbort = new AbortController();

    try {
      const newLayer = await islasCalorLayer({
        url: "http://127.0.0.1:8000/islas",
        year: year ?? null,
        month: month ?? null,
        signal: currentAbort.signal,
      });

      if (islasCalor && map.hasLayer(islasCalor)) map.removeLayer(islasCalor);
      islasCalor = newLayer.addTo(map);
      islasCalor.bringToFront();
    } catch (err) {
      if (err?.name !== "AbortError") console.error("❌ Error cargando Islas:", err);
    }
  }

  // ---------------------------
  // UPL
  // ---------------------------
  try {
    uplLayer = await new UplService({
      url: "http://127.0.0.1:8000/upl",
    }).getLayer();

    uplLayer.addTo(map);
  } catch (err) {
    console.error("❌ Error cargando UPL:", err);
  }

  // ---------------------------
  // Islas default
  // ---------------------------
  await reloadIslas({ year: "2022", month: "01" });

  // ---------------------------
  // Control Año/Mes
  // ---------------------------
  const monthControl = createIslasMonthControl({
    years: ["2021", "2022", "2023", "2024"],
    initialYear: "2022",
    initialMonth: "01",
    allowAll: true,
    onChange: reloadIslas,
  });

  map.addControl(monthControl);

  return { uplLayer, islasCalor };
}
