import { MAP_CONFIG } from "./config.js";

export function initMap() {
    const map = L.map("map").setView(
        MAP_CONFIG.center,
        MAP_CONFIG.zoom
    );

    // Definición de mapas base
    const baseLayers = {
        osm: L.tileLayer(
            MAP_CONFIG.baseLayers.osm.url,
            { attribution: MAP_CONFIG.baseLayers.osm.attribution }
        ),

        satelite: L.tileLayer(
            MAP_CONFIG.baseLayers.satelite.url,
            { attribution: MAP_CONFIG.baseLayers.satelite.attribution }
        )
    };

    
    baseLayers.satelite.addTo(map);

    // Guardar referencia para controles/leyenda
    map._baseLayers = baseLayers;

    return map;
}
