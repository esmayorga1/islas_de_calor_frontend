export class UplService {
    constructor(options = {}) {
        this.url = options.url || "http://127.0.0.1:8000/upl/";
        this.style = options.style || {
            color: "#2c3e50",
            weight: 2,
            fillOpacity: 0.5
        };
    }

    async getLayer() {
        try {
            const response = await fetch(this.url);

            if (!response.ok) {
                throw new Error(`Error HTTP ${response.status}`);
            }

            const geojson = await response.json();

            return L.geoJSON(geojson, {
                style: this.style,
                onEachFeature: (feature, layer) => {
                    if (feature.properties) {
                        layer.bindPopup(this._popupContent(feature.properties));
                    }
                }
            });

        } catch (error) {
            console.error("❌ Error cargando UPL desde API:", error);
            return L.layerGroup();
        }
    }

    _popupContent(p) {
        return `
            <div style="font-size:12px; line-height:1.4">
                <strong>Unidad de Planeamiento Local (UPL)</strong><br/>
                <hr style="margin:4px 0"/>

                <b>Código UPL:</b> ${p.codigo_upl ?? "N/A"}<br/>
                <b>Nombre:</b> ${p.nombre ?? "N/A"}<br/>
                <b>Sector:</b> ${p.sector ?? "N/A"}<br/>
                <b>Vocación:</b> ${p.vocacion ?? "N/A"}<br/>

                <hr style="margin:4px 0"/>

                <b>Acto administrativo:</b> ${p.acto_admin ?? "N/A"}<br/>
                <b>Número acto:</b> ${p.numero_act ?? "N/A"}<br/>
                <b>Fecha acto:</b> ${p.fecha_acto ?? "N/A"}<br/>
                <b>Normativa:</b> ${p.normativa ?? "N/A"}<br/>

                <hr style="margin:4px 0"/>

                <b>Área (ha):</b> ${p.area_ha ? Number(p.area_ha).toFixed(2) : "N/A"}<br/>
                <b>Escala capacidad:</b> ${p.escala_cap ?? "N/A"}<br/>
                <b>Fecha captura:</b> ${p.fecha_capt ?? "N/A"}<br/>
                <b>Responsable:</b> ${p.responsabl ?? "N/A"}<br/>

                <hr style="margin:4px 0"/>

                <b>Observaciones:</b><br/>
                ${p.observacio ?? "N/A"}
            </div>
        `;
    }
}
