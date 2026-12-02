let datosGlobales = [];
const COLUMNAS = ["Acta","Fecha","Autor","Título","Director","Co-Director","Carrera","Nivel","Estado","Observaciones"];

// 1) Cargar datos
fetch('datos.json')
  .then(r => r.json())
  .then(datos => {
    // Magia para arreglar filas corridas y limpiar espacios
    datosGlobales = datos.map(fila => {
      let nuevaFila = {};
      
      // Normalizamos los nombres de las columnas (quitamos espacios)
      for (let clave in fila) {
        let claveLimpia = clave.trim();
        nuevaFila[claveLimpia] = typeof fila[clave] === 'string' ? fila[clave].trim() : fila[clave];
      }

      // --- REPARADOR DE FILAS CORRIDAS ---
      // Si la columna "Acta" tiene una coma o punto y coma, es porque la fila se rompió al exportar
      if (nuevaFila.Acta && (nuevaFila.Acta.includes(',') || nuevaFila.Acta.includes(';'))) {
        // Unimos todos los datos de la fila en un solo texto
        let textoCompleto = Object.values(nuevaFila).join(' ');
        // Volvemos a separar por comas o punto y comas
        let partes = textoCompleto.split(/[,;]/).map(p => p.trim());
        
        // Reasignamos las partes a las columnas correctas
        if (partes.length >= 10) {
            nuevaFila.Acta = partes[0];
            nuevaFila.Fecha = partes[1];
            nuevaFila.Autor = partes[2];
            nuevaFila.Título = partes[3];
            nuevaFila.Director = partes[4];
            nuevaFila.Co_Director = partes[5] || "";
            // Buscamos dónde quedó la carrera (suele ser la 6ta o 7ma parte)
            nuevaFila.Carrera = partes[6];
            nuevaFila.Nivel = partes[7] || "";
            nuevaFila.Estado = partes[8] || "";
            nuevaFila.Observaciones = partes.slice(9).join(' ') || "";
        }
      }
      // -----------------------------------

      return nuevaFila;
    });

    llenarSelect("filtroCarrera", "Carrera");
    aplicarFiltros();
  })
  .catch(err => {
    document.getElementById('cuerpoTabla').innerHTML =
      '<tr><td colspan="10">Error al cargar datos.json.</td></tr>';
    console.error(err);
  });

// 2) Llenar el selector de carreras
function llenarSelect(idSelect, campo) {
  const select = document.getElementById(idSelect);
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
      
      // Arreglo visual: Si la columna es Co-Director y en el JSON se llamó "Co-Director"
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

// 4) Aplicar filtro de carrera y buscador
function aplicarFiltros() {
  const texto = document.getElementById('buscador').value.toLowerCase().trim();
  const carrera = document.getElementById('filtroCarrera').value;

  const filtrados = datosGlobales.filter(d => {
    // Si eligió una carrera y no coincide, lo oculta
    if (carrera && d.Carrera !== carrera) return false;
    
    // Buscador de texto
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
