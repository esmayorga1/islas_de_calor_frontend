import { initMap } from './map/init.js';
import { loadLayers } from './layers/index.js';
import { addLegend } from "./ui/legend.js";
import { addMiniMap } from "./ui/miniMap.js";
import { initSidebar } from './ui/sidebar.js';



import { initTools } from "./tools/tools.js";



// ✅ NUEVO: filtro por rango de meses
import { initUhiMonthFilter } from "./filters/initUhiMonthFilter.js";

// ✅ NUEVO: Leyenda UHI
import { addUhiLegend } from "./ui/uhiLegend.js";

(async function main() {

  // 1. Inicializar el mapa
  const map = initMap();

  // 2. Cargar todas las capas del proyecto (async)
  const layers = await loadLayers(map);

  // 3. Agregar la leyenda con controles ON/OFF
  addLegend(map, layers);

  // ✅ Leyenda de colores de islas de calor (bajo → alto)
  addUhiLegend(map);

  // 4. Minimapa
  addMiniMap(map);

  // 5. Sidebar y herramientas
  initSidebar(map, layers);


  // ✅ NUEVO: filtro UHI por rangos de meses
 initUhiMonthFilter(map, layers);

  initTools(map);

  
})();
