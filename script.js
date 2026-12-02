let datosGlobales = [];
const COLUMNAS = ["Acta","Fecha","Autor","Título","Director","Co-Director","Carrera","Nivel","Estado","Observaciones"];

// 1) Cargar datos
fetch('datos.json')
  .then(r => r.json())
  .then(datos => {
    // Normalizamos los datos: quitamos espacios en blanco de las claves y de los textos
    datosGlobales = datos.map(fila => {
      let nuevaFila = {};
      // Recorremos cada propiedad de la fila
      for (let clave in fila) {
        // Limpiamos el nombre de la clave (ej. "Nivel " -> "Nivel")
        let claveLimpia = clave.trim();
        // Si el valor es texto, le quitamos espacios extra a los lados
        let valorLimpio = typeof fila[clave] === 'string' ? fila[clave].trim() : fila[clave];
        nuevaFila[claveLimpia] = valorLimpio;
      }
      return nuevaFila;
    });

    // Verificamos si realmente existen las columnas antes de llenar los selectores
    llenarSelect("filtroCarrera", "Carrera");
    llenarSelect("filtroNivel", "Nivel");
    llenarSelect("filtroEstado", "Estado");
    aplicarFiltros();
  })
  .catch(err => {
    document.getElementById('cuerpoTabla').innerHTML =
      '<tr><td colspan="10">Error al cargar datos.json. Revisá que esté en la misma carpeta.</td></tr>';
    console.error(err);
  });

// 2) Llenar un <select> con valores únicos de una columna
function llenarSelect(idSelect, campo) {
  const select = document.getElementById(idSelect);
  // Verificamos si la columna existe en los datos
  const hayDatos = datosGlobales.some(d => d[campo] !== undefined && d[campo] !== null);
  
  if (hayDatos) {
    const valores = [...new Set(datosGlobales.map(d => d[campo]).filter(v => v && v !== ""))]
      .sort((a, b) => a.localeCompare(b, 'es'));
      
    valores.forEach(v => {
      const opt = document.createElement('option');
      opt.value = v;
      opt.textContent = v;
      select.appendChild(opt);
    });
  } else {
    // Si la columna no existe, le ponemos un aviso
    const opt = document.createElement('option');
    opt.textContent = "-- No hay datos --";
    select.appendChild(opt);
    console.warn(`La columna "${campo}" no existe en tu archivo JSON.`);
  }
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
      // Si la columna no existe o está vacía, muestra un guion
      td.textContent = fila[col] != null && fila[col] !== "" ? fila[col] : "—";
      tr.appendChild(td);
    });
    frag.appendChild(tr);
  });

  cuerpo.appendChild(frag);
  document.getElementById('contador').textContent =
    `Mostrando ${datos.length} de ${datosGlobales.length} tesis`;
}

// 4) Aplicar todos los filtros combinados
function aplicarFiltros() {
  const texto = document.getElementById('buscador').value.toLowerCase().trim();
  const carrera = document.getElementById('filtroCarrera').value;
  const nivel = document.getElementById('filtroNivel').value;
  const estado = document.getElementById('filtroEstado').value;

  const filtrados = datosGlobales.filter(d => {
    if (carrera && d.Carrera !== carrera) return false;
    if (nivel && d.Nivel !== nivel) return false;
    if (estado && d.Estado !== estado) return false;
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
document.getElementById('filtroNivel').addEventListener('change', aplicarFiltros);
document.getElementById('filtroEstado').addEventListener('change', aplicarFiltros);
