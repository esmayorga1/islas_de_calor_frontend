// js/ui/IslasMonthControl.js
export function createIslasMonthControl({
  years = ["2021", "2022", "2023", "2024"],
  initialYear = "2021",
  initialMonth = "01",
  onChange, // ({year, month}) => void
} = {}) {
  const Control = L.Control.extend({
    options: { position: "topright" },

    onAdd: function () {
      const container = L.DomUtil.create("div", "uhi-control");
      container.style.cssText = `
        background:#fff;
        padding:8px;
        border-radius:12px;
        box-shadow:0 6px 18px rgba(0,0,0,0.16);
        border:1px solid rgba(0,0,0,0.08);
        min-width:190px;
        font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;
      `;

      // ✅ Panel colapsable: por defecto oculto (no ocupa campo)
      container.innerHTML = `
        <!-- Header compacto -->
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
          <div style="display:flex; align-items:center; gap:8px;">
            <div style="
              width:26px; height:26px; border-radius:10px;
              display:flex; align-items:center; justify-content:center;
              background:rgba(0,0,0,0.04);
              border:1px solid rgba(0,0,0,0.06);
              font-size:14px;
            ">🌡️</div>

            <div>
              <div style="font-weight:800; font-size:12.5px; line-height:1.1;">Islas de calor</div>
              <div id="uhiMiniStatus" style="font-size:10.5px; color:#666; margin-top:2px;"></div>
            </div>
          </div>

          <button id="uhiToggle" title="Mostrar/Ocultar filtro" style="
            width:34px; height:34px;
            border-radius:10px;
            border:1px solid rgba(0,0,0,0.12);
            background:#fff;
            cursor:pointer;
            display:flex; align-items:center; justify-content:center;
            font-weight:900;
          ">▾</button>
        </div>

        <!-- Contenido desplegable -->
        <div id="uhiBody" style="margin-top:8px; display:none;">
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:10px;">
            <div>
              <label style="display:block; font-size:11px; color:#555; margin-bottom:4px;">Año</label>
              <select id="uhiYear" style="
                width:100%;
                padding:7px 8px;
                border-radius:10px;
                border:1px solid rgba(0,0,0,0.14);
                outline:none;
                font-size:12px;
                background:#fff;
              ">
                ${years.map(y => `<option value="${y}">${y}</option>`).join("")}
              </select>
            </div>

            <div>
              <label style="display:block; font-size:11px; color:#555; margin-bottom:4px;">Mes</label>
              <select id="uhiMonth" style="
                width:100%;
                padding:7px 8px;
                border-radius:10px;
                border:1px solid rgba(0,0,0,0.14);
                outline:none;
                font-size:12px;
                background:#fff;
              ">
                ${Array.from({ length: 12 }, (_, i) => {
                  const mm = String(i + 1).padStart(2, "0");
                  return `<option value="${mm}">${mm}</option>`;
                }).join("")}
              </select>
            </div>
          </div>

          <div style="display:flex; gap:8px; margin-bottom:8px;">
            <button id="uhiApply" style="
              flex:1;
              padding:8px 10px;
              border-radius:10px;
              border:1px solid rgba(0,0,0,0.10);
              background:#111;
              color:#fff;
              font-size:12px;
              font-weight:700;
              cursor:pointer;
            ">Aplicar</button>

            <button id="uhiClear" style="
              padding:8px 10px;
              border-radius:10px;
              border:1px solid rgba(0,0,0,0.12);
              background:#fff;
              color:#111;
              font-size:12px;
              font-weight:700;
              cursor:pointer;
            ">Limpiar</button>
          </div>

          <div id="uhiStatus" style="
            font-size:11px;
            color:#333;
            background:rgba(0,0,0,0.04);
            border:1px solid rgba(0,0,0,0.06);
            padding:6px 8px;
            border-radius:10px;
          "></div>
        </div>
      `;

      // Evitar arrastre/zoom del mapa al interactuar
      L.DomEvent.disableClickPropagation(container);
      L.DomEvent.disableScrollPropagation(container);

      const body = container.querySelector("#uhiBody");
      const btnToggle = container.querySelector("#uhiToggle");

      const yearSel = container.querySelector("#uhiYear");
      const monthSel = container.querySelector("#uhiMonth");
      const btnApply = container.querySelector("#uhiApply");
      const btnClear = container.querySelector("#uhiClear");
      const status = container.querySelector("#uhiStatus");
      const miniStatus = container.querySelector("#uhiMiniStatus");

      // defaults
      yearSel.value = String(initialYear);
      monthSel.value = String(initialMonth).padStart(2, "0");

      const setStatus = ({ year, month }) => {
        const text = year && month ? `${year}-${month}` : `sin filtro`;
        if (status) status.textContent = `Mostrando: ${text}`;
        if (miniStatus) miniStatus.textContent = `Mostrando: ${text}`;
      };

      const fire = (payload) => {
        setStatus(payload);
        if (typeof onChange === "function") onChange(payload);
      };

      // estado inicial
      setStatus({ year: yearSel.value, month: monthSel.value });

      // ✅ Toggle del panel
      btnToggle.addEventListener("click", () => {
        const open = body.style.display !== "none";
        body.style.display = open ? "none" : "block";
        btnToggle.textContent = open ? "▾" : "▴";
      });

      btnApply.addEventListener("click", () => {
        fire({ year: yearSel.value, month: monthSel.value });
      });

      btnClear.addEventListener("click", () => {
        yearSel.value = String(initialYear);
        monthSel.value = String(initialMonth).padStart(2, "0");
        fire({ year: null, month: null });

        // opcional: al limpiar, colapsa el panel para ahorrar espacio
        body.style.display = "none";
        btnToggle.textContent = "▾";
      });

      // hover states (mínimo)
      const applyCss = btnApply.style.cssText;
      const clearCss = btnClear.style.cssText;
      btnApply.addEventListener("mouseenter", () => (btnApply.style.cssText += "filter:brightness(1.1);"));
      btnApply.addEventListener("mouseleave", () => (btnApply.style.cssText = applyCss));
      btnClear.addEventListener("mouseenter", () => (btnClear.style.cssText += "background:rgba(0,0,0,0.03);"));
      btnClear.addEventListener("mouseleave", () => (btnClear.style.cssText = clearCss));

      return container;
    },
  });

  return new Control();
}
