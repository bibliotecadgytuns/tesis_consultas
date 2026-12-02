let datosGlobales = [];
const COLUMNAS = ["Acta","Fecha","Autor","Título","Director","Co-Director","Carrera","Nivel","Estado","Observaciones"];

// 1) Cargar datos
fetch('datos.json')
  .then(r => r.json())
  .then(datos => {
    // Limpiamos espacios y arreglamos filas corridas por comas
    datosGlobales = datos.map(fila => {
      let nuevaFila = {};
      
      for (let clave in fila) {
        let claveLimpia = clave.trim();
        nuevaFila[claveLimpia] = typeof fila[clave] === 'string' ? fila[clave].trim() : fila[clave];
      }

      // Reparador de filas corridas
      if (nuevaFila.Acta && (nuevaFila.Acta.includes(',') || nuevaFila.Acta.includes(';'))) {
        let textoCompleto = Object.values(nuevaFila).join(' ');
        let partes = textoCompleto.split(/[,;]/).map(p => p.trim());
        
        if (partes.length >= 10) {
            nuevaFila.Acta = partes[0];
            nuevaFila.Fecha = partes[1];
            nuevaFila.Autor = partes[2];
            nuevaFila.Título = partes[3];
            nuevaFila.Director = partes[4];
            nuevaFila.Co_Director = partes[5] || "";
            nuevaFila.Carrera = partes[6];
            nuevaFila.Nivel = partes[7] || "";
            nuevaFila.Estado = partes[8] || "";
            nuevaFila.Observaciones = partes.slice(9).join(' ') || "";
        }
      }
      return nuevaFila;
    });

    // Llenamos los selectores
    llenarSelect("filtroCarrera", "Carrera");
    llenarSelect("filtroNivel", "Nivel"); 
    aplicarFiltros();
  })
  .catch(err => {
    document.getElementById('cuerpoTabla').innerHTML =
      '<tr><td colspan="10">Error al cargar datos.json.</td></tr>';
    console.error(err);
  });

// 2) Llenar un selector
function llenarSelect(idSelect, campo) {
  const select = document.getElementById(idSelect);
  // Si no se encuentra el select, salimos
  if (!select) return; 
  
  const valores = [...new Set(datosGlobales.map(d => d[campo]).filter(v => v && v !== ""))]
    .sort((a, b) => a.localeCompare(b, 'es'));
    
  valores.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v;
    opt.textContent = v;
    select.appendChild(opt);
  });
}

// 3) Dibujar tabla
function mostrarTabla(datos) {
  const cuerpo = document.getElementById('cuerpoTabla');
  cuerpo.innerHTML = "";
  const frag = document.createDocumentFragment();

  datos.forEach(fila => {
    const tr = document.createElement('tr');
    COLUMNAS.forEach(col => {
      const td = document.createElement('td');
      let valor = fila[col];
      
      if (col === "Co-Director" && !valor) {
        valor = fila["Co_Director"]; 
      }

      td.textContent = valor != null && valor !== "" ? valor : "—";
      tr.appendChild(td);
    });
    frag.appendChild(tr);
  });

  cuerpo.appendChild(frag);
  document.getElementById('contador').textContent =
    `Mostrando ${datos.length} de ${datosGlobales.length} tesis`;
}

// 4) Aplicar filtros (Carrera + Nivel + Buscador)
function aplicarFiltros() {
  const texto = document.getElementById('buscador').value.toLowerCase().trim();
  const carrera = document.getElementById('filtroCarrera').value;
  
  // Buscamos el select de nivel de forma segura
  const selectNivel = document.getElementById('filtroNivel');
  const nivel = selectNivel ? selectNivel.value : "";

  const filtrados = datosGlobales.filter(d => {
    if (carrera && d.Carrera !== carrera) return false;
    if (nivel && d.Nivel !== nivel) return false;
    if (texto) {
      const todo = COLUMNAS.map(c => d[c] || "").join(" ").toLowerCase();
      if (!todo.includes(texto)) return false;
    }
    return true;
  });

  mostrarTabla(filtrados);
}

// 5) Eventos
document.getElementById('buscador').addEventListener('input', aplicarFiltros);
document.getElementById('filtroCarrera').addEventListener('change', aplicarFiltros);
if(document.getElementById('filtroNivel')) {
  document.getElementById('filtroNivel').addEventListener('change', aplicarFiltros);
}
