  // FACTORES DE TASACIÓN ACTUALIZADOS 2025
        const FACTORES_TASACION = {
            // Tipo de cambio actualizado
            USD_RATE: 3.75,
            
            // Factor por antigüedad (más preciso)
            antiguedad: {
                nuevo: { min: 0, max: 2, factor: 1.08 },      // +8% propiedades nuevas
                reciente: { min: 3, max: 8, factor: 1.02 },   // +2% propiedades recientes
                estable: { min: 9, max: 15, factor: 1.0 },    // Base propiedades estables
                antigua: { min: 16, max: 25, factor: 0.92 },  // -8% propiedades antiguas
                muy_antigua: { min: 26, max: 999, factor: 0.78 } // -22% propiedades muy antiguas
            },
            
            // Factor por dormitorios (optimizado)
            dormitorios: {
                1: 0.85,  // -15% monoambiente/1 dorm (menor demanda)
                2: 1.0,   // Base (más demandado)
                3: 1.08,  // +8% (ideal para familias)
                4: 1.12,  // +12% (familias grandes)
                5: 1.14,  // +14% (casas amplias)
                6: 1.10,  // +10% (puede ser excesivo para algunos)
                7: 1.05   // +5% (mercado más limitado)
            },
            
            // Factor por baños (actualizado)
            banos: {
                1: 0.88,    // -12% solo 1 baño
                1.5: 0.95,  // -5% baño y medio
                2: 1.0,     // Base
                2.5: 1.06,  // +6% 
                3: 1.10,    // +10%
                3.5: 1.12,  // +12%
                4: 1.14,    // +14%
                4.5: 1.15,  // +15%
                5: 1.16     // +16% (máximo práctico)
            },
            
            // Factor por piso (mejorado)
            piso: {
                // Sin ascensor
                sinAscensor: {
                    1: 0.98,   // -2% planta baja (ruido, seguridad)
                    2: 1.02,   // +2% segundo piso (óptimo sin ascensor)
                    3: 1.0,    // Base
                    4: 0.94,   // -6% empieza a ser incómodo
                    5: 0.88,   // -12% muy incómodo
                    6: 0.80,   // -20% extremadamente incómodo
                    7: 0.70    // -30% prácticamente invendible
                },
                // Con ascensor
                conAscensor: {
                    1: 0.96,   // -4% planta baja (ruido)
                    2: 0.98,   // -2% 
                    3: 1.0,    // Base
                    4: 1.02,   // +2% buena altura
                    5: 1.03,   // +3% 
                    6: 1.04,   // +4%
                    7: 1.05,   // +5% buenas vistas
                    8: 1.06,   // +6%
                    9: 1.07,   // +7%
                    10: 1.08,  // +8% excelentes vistas
                    15: 1.06,  // +6% muy alto puede dar vértigo
                    20: 1.04,  // +4% extremadamente alto
                    25: 1.02   // +2% puede haber problemas de viento
                }
            },
            
            // Factor por tipo de inmueble (actualizado)
            tipoInmueble: {
                departamento: 1.0,   // Base
                casa: 1.15,          // +15% mayor demanda y privacidad
                terreno: 0.75,       // -25% requiere construcción
                oficina: 0.90,       // -10% mercado específico
                local: 0.85          // -15% riesgo comercial
            },
            
            // Factor por área libre según tipo
            areaLibre: {
                departamento: 0.30,  // 30% del valor del área techada
                casa: 0.60,          // 60% para casas
                terreno: 1.0,        // 100% para terrenos
                oficina: 0.20,       // 20% para oficinas
                local: 0.25          // 25% para locales
            }
        };

        class TasacionCalculator {
            constructor() {
                this.initializeElements();
                this.loadDistricts();
                this.bindEvents();
                this.factors = [];
            }

            initializeElements() {
                this.form = document.getElementById('calculatorForm');
                this.distritoSelect = document.getElementById('distrito');
                this.zonaSelect = document.getElementById('zona');
                this.summaryText = document.getElementById('summaryText');
                this.valorMinimo = document.getElementById('valorMinimo');
                this.valorPromedio = document.getElementById('valorPromedio');
                this.valorMaximo = document.getElementById('valorMaximo');
                this.factorsBreakdown = document.getElementById('factorsBreakdown');
                this.factorsList = document.getElementById('factorsList');
            }

            loadDistricts() {
                Object.keys(DATA).forEach(distrito => {
                    const option = document.createElement('option');
                    option.value = distrito;
                    option.textContent = distrito;
                    this.distritoSelect.appendChild(option);
                });
            }

            bindEvents() {
                this.distritoSelect.addEventListener('change', () => this.loadZones());
                this.form.addEventListener('submit', (e) => this.calculate(e));
            }

            loadZones() {
                this.zonaSelect.innerHTML = '<option value="">Seleccione zona...</option>';
                
                const selectedDistrict = this.distritoSelect.value;
                if (!selectedDistrict) return;

                const zones = DATA[selectedDistrict]?.zones || {};
                Object.keys(zones).forEach(zone => {
                    const option = document.createElement('option');
                    option.value = zone;
                    option.textContent = zone;
                    this.zonaSelect.appendChild(option);
                });
            }

            getFormData() {
                return {
                    distrito: this.distritoSelect.value,
                    zona: this.zonaSelect.value,
                    tipo: document.getElementById('tipo').value,
                    areaTechada: parseFloat(document.getElementById('areaTechada').value) || 0,
                    areaLibre: parseFloat(document.getElementById('areaLibre').value) || 0,
                    dormitorios: parseInt(document.getElementById('dormitorios').value) || 0,
                    banos: parseFloat(document.getElementById('banos').value) || 0,
                    piso: parseInt(document.getElementById('piso').value) || 1,
                    ascensor: document.getElementById('ascensor').value,
                    antiguedad: parseInt(document.getElementById('antiguedad').value) || 0,
                    moneda: document.getElementById('moneda').value
                };
            }

            validateData(data) {
                const errors = [];
                
                if (!data.distrito || !data.zona) errors.push('Seleccione distrito y zona');
                if (!data.tipo) errors.push('Seleccione tipo de inmueble');
                if (data.areaTechada <= 0) errors.push('Área techada debe ser mayor a 0');
                if (data.dormitorios < 1) errors.push('Mínimo 1 dormitorio');
                if (data.banos < 1) errors.push('Mínimo 1 baño');
                
                return errors;
            }

            applyFactor(value, factor, description, isPositive = null) {
                const change = ((factor - 1) * 100).toFixed(1);
                const changeText = change > 0 ? `+${change}%` : `${change}%`;
                
                this.factors.push({
                    description,
                    factor: changeText,
                    isPositive: isPositive !== null ? isPositive : factor >= 1
                });
                
                return value * factor;
            }

            calculate(e) {
                e.preventDefault();
                this.factors = [];
                
                const data = this.getFormData();
                const errors = this.validateData(data);
                
                if (errors.length > 0) {
                    this.summaryText.innerHTML = `<span class="error">${errors.join('. ')}</span>`;
                    return;
                }

                try {
                    // Precio base por m²
                    const precioM2 = DATA[data.distrito]?.zones?.[data.zona];
                    if (!precioM2) throw new Error('Precio no encontrado para la zona');

                    // Área ponderada
                    const factorAreaLibre = FACTORES_TASACION.areaLibre[data.tipo] || 0.30;
                    const areaPonderada = data.areaTechada + (data.areaLibre * factorAreaLibre);
                    
                    let valor = precioM2 * areaPonderada;
                    
                    // Factor por tipo de inmueble
                    const tipoFactor = FACTORES_TASACION.tipoInmueble[data.tipo] || 1.0;
                    valor = this.applyFactor(valor, tipoFactor, `Tipo: ${data.tipo}`);

                    // Factor por antigüedad
                    const antigüedadFactor = this.getAntiguedadFactor(data.antiguedad);
                    valor = this.applyFactor(valor, antigüedadFactor.factor, `Antigüedad: ${data.antiguedad} años`);

                    // Factor por dormitorios
                    const dormitoriosFactor = FACTORES_TASACION.dormitorios[data.dormitorios] || 1.0;
                    valor = this.applyFactor(valor, dormitoriosFactor, `${data.dormitorios} dormitorios`);

                    // Factor por baños
                    const banosFactor = FACTORES_TASACION.banos[data.banos] || 1.0;
                    valor = this.applyFactor(valor, banosFactor, `${data.banos} baños`);

                    // Factor por piso
                    const pisoFactor = this.getPisoFactor(data.piso, data.ascensor === 'con');
                    valor = this.applyFactor(valor, pisoFactor, `Piso ${data.piso} ${data.ascensor} ascensor`);

                    // Rango de variación ±10%
                    const valorMinimo = valor * 0.90;
                    const valorMaximo = valor * 1.10;

                    // Conversión de moneda
                    const rate = data.moneda === 'USD' ? (1 / FACTORES_TASACION.USD_RATE) : 1;
                    const currency = data.moneda === 'USD' ? 'USD' : 'S/';

                    // Mostrar resultados
                    this.displayResults({
                        valorMinimo: valorMinimo * rate,
                        valorPromedio: valor * rate,
                        valorMaximo: valorMaximo * rate,
                        currency,
                        data
                    });

                } catch (error) {
                    this.summaryText.innerHTML = `<span class="error">Error: ${error.message}</span>`;
                }
            }

            getAntiguedadFactor(antiguedad) {
                const ranges = FACTORES_TASACION.antiguedad;
                
                if (antiguedad >= ranges.nuevo.min && antiguedad <= ranges.nuevo.max) {
                    return { factor: ranges.nuevo.factor, description: 'Nueva construcción' };
                } else if (antiguedad >= ranges.reciente.min && antiguedad <= ranges.reciente.max) {
                    return { factor: ranges.reciente.factor, description: 'Construcción reciente' };
                } else if (antiguedad >= ranges.estable.min && antiguedad <= ranges.estable.max) {
                    return { factor: ranges.estable.factor, description: 'Construcción estable' };
                } else if (antiguedad >= ranges.antigua.min && antiguedad <= ranges.antigua.max) {
                    return { factor: ranges.antigua.factor, description: 'Construcción antigua' };
                } else {
                    return { factor: ranges.muy_antigua.factor, description: 'Construcción muy antigua' };
                }
            }

            getPisoFactor(piso, tieneAscensor) {
                const factores = tieneAscensor ? 
                    FACTORES_TASACION.piso.conAscensor : 
                    FACTORES_TASACION.piso.sinAscensor;

                // Buscar el factor más cercano
                let factor = 1.0;
                let closestPiso = 1;
                let minDiff = Infinity;

                Object.keys(factores).forEach(p => {
                    const pisoNum = parseInt(p);
                    const diff = Math.abs(piso - pisoNum);
                    if (diff < minDiff) {
                        minDiff = diff;
                        closestPiso = pisoNum;
                        factor = factores[p];
                    }
                });

                return factor;
            }

            formatCurrency(value, currency) {
                return new Intl.NumberFormat('es-PE', {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0
                }).format(Math.round(value)) + ` ${currency}`;
            }

            displayResults(results) {
                const { valorMinimo, valorPromedio, valorMaximo, currency, data } = results;

                // Actualizar summary
                this.summaryText.innerHTML = `
                    <strong>📋 Tasación para ${data.tipo} en ${data.zona}, ${data.distrito}</strong><br>
                    <small>Área: ${data.areaTechada}m² techada + ${data.areaLibre}m² libre | ${data.dormitorios} dorm, ${data.banos} baños</small>
                `;

                // Actualizar valores
                this.valorMinimo.textContent = this.formatCurrency(valorMinimo, currency);
                this.valorPromedio.textContent = this.formatCurrency(valorPromedio, currency);
                this.valorMaximo.textContent = this.formatCurrency(valorMaximo, currency);

                // Mostrar factores aplicados
                this.displayFactors();
            }

            displayFactors() {
                this.factorsList.innerHTML = '';
                
                this.factors.forEach(factor => {
                    const factorElement = document.createElement('div');
                    factorElement.className = 'factor-item';
                    
                    const colorClass = factor.isPositive ? 'positive' : 
                                     factor.factor === '0.0%' ? 'neutral' : 'negative';
                    
                    factorElement.innerHTML = `
                        <span>${factor.description}</span>
                        <span class="${colorClass}">${factor.factor}</span>
                    `;
                    
                    this.factorsList.appendChild(factorElement);
                });

                this.factorsBreakdown.style.display = 'block';
            }
        }

        // Inicializar calculadora cuando el DOM esté listo
        document.addEventListener('DOMContentLoaded', () => {
            new TasacionCalculator();
        });