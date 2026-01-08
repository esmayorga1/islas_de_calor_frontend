// legend.js
let layersControl = null;

export function addLegend(map, layers) {

  // ✅ Mapas base
  const baseLayers = {};
  if (map._baseLayers?.osm) baseLayers["Mapa urbano (OSM)"] = map._baseLayers.osm;
  if (map._baseLayers?.satelite) baseLayers["Satélite (ESRI)"] = map._baseLayers.satelite;

  // ✅ Detectar capas (según cómo las retornes)
  const upl = layers.uplLayer || layers["UPL"];
  const islas = layers.islasCalor || layers["Islas de calor"];

  const overlays = {};
  if (upl) overlays["UPL"] = upl;
  if (islas) overlays["Islas de calor"] = islas;

  // ✅ Activas por defecto
  if (upl && !map.hasLayer(upl)) upl.addTo(map);
  if (islas && !map.hasLayer(islas)) islas.addTo(map);

  // ✅ Eliminar control anterior (evita duplicados)
  if (layersControl) {
    map.removeControl(layersControl);
    layersControl = null;
  }

  // ✅ Crear control
  layersControl = L.control.layers(baseLayers, overlays, { collapsed: true });
  layersControl.addTo(map);
}
