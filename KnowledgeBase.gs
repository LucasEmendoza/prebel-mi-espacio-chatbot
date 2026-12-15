
/**
 * PREBEL | Mi Espacio
 * Base de conocimiento RAG
 * Recuperación por secciones y relevancia temática.
 */

// --------------------------------------------------
// 1. BUSCAR CONTEXTO RELEVANTE
// --------------------------------------------------

function buscarContexto(pregunta) {

  if (!pregunta || !pregunta.trim()) {
    throw new Error("Debes ingresar una pregunta.");
  }

  const documentos = leerDocumentosMarkdown(true);

  if (!Array.isArray(documentos)) {
    throw new Error(
      "La lectura de documentos no devolvió una lista."
    );
  }

  // Solo documentos autorizados para responder.

const nombresPermitidos = [
  "auxilios_y_beneficios_prebel_20260310_md",
  "creditos_prebel_20260310_md",
  "vinculacion_y_nomina_20260310_md"
];

const documentosPermitidos = documentos.filter(function(doc) {

  const nombreNormalizado = normalizarTextoRAG(doc.nombre)
    .replace(/\s+/g, "_");

  return nombresPermitidos.includes(nombreNormalizado);

});


  if (documentosPermitidos.length === 0) {
    throw new Error("No se encontraron documentos autorizados.");
  }

  const preguntaNormalizada = normalizarTextoRAG(pregunta);
  const terminos = obtenerTerminosRAG(pregunta);
  Logger.log("TÉRMINOS EXTRAÍDOS: " + JSON.stringify(terminos));
  const tema = detectarTemaRAG(preguntaNormalizada);

  let fragmentos = [];

  documentosPermitidos.forEach(function(doc) {

    const secciones = dividirDocumentoEnSeccionesRAG(
      doc.contenido,
      doc.nombre
    );

    Logger.log("================================");
Logger.log("DIAGNÓSTICO DE DOCUMENTO: " + doc.nombre);
Logger.log("LONGITUD DEL DOCUMENTO: " + doc.contenido.length);
Logger.log("TOTAL DE SECCIONES GENERADAS: " + secciones.length);

secciones.forEach(function(seccion, indice) {

  Logger.log(
    "SECCIÓN " + (indice + 1) +
    " | TÍTULO: " + seccion.titulo +
    " | CARACTERES: " + seccion.contenido.length
  );

});

    secciones.forEach(function(seccion) {

      const puntuacion = calcularPuntuacionRAG(
        preguntaNormalizada,
        terminos,
        tema,
        doc.nombre,
        seccion.titulo,
        seccion.contenido
      );

      
const puntuacionMinima = tema === "nomina" ? 3 : 1;

if (
  puntuacion >= puntuacionMinima &&
  seccion.contenido.trim().length >= 80
) {

  fragmentos.push({
    documento: doc.nombre,
    titulo: seccion.titulo,
    puntuacion: puntuacion,
    contenido: seccion.contenido
  });

}


    });

  });

  // Ordenar de mayor a menor relevancia.
  
  // Ordenar de mayor a menor relevancia.
  fragmentos.sort(function(a, b) {
    return b.puntuacion - a.puntuacion;
  });

  // Evitar recuperar varias veces el mismo título.
  const resultados = [];
  const titulosSeleccionados = new Set();

  fragmentos.forEach(function(fragmento) {

    if (resultados.length >= 5) {
      return;
    }

    const tituloNormalizado = normalizarTextoRAG(
      fragmento.titulo
    );

    if (!titulosSeleccionados.has(tituloNormalizado)) {

      resultados.push(fragmento);
      titulosSeleccionados.add(tituloNormalizado);

    }

  });


  Logger.log("PREGUNTA: " + pregunta);
  Logger.log("TEMA DETECTADO: " + tema);
  Logger.log("DOCUMENTOS AUTORIZADOS: " + documentosPermitidos.length);
  Logger.log("SECCIONES EVALUADAS: " + fragmentos.length);
  Logger.log("FRAGMENTOS RECUPERADOS: " + resultados.length);

  return resultados;
}


// --------------------------------------------------
// 2. DIVIDIR DOCUMENTOS POR SECCIONES
// --------------------------------------------------


function dividirDocumentoEnSeccionesRAG(texto, nombreDocumento) {

  const lineas = texto.split(/\r?\n/);
  const secciones = [];

  let tituloActual = nombreDocumento;
  let contenidoActual = "";

  function guardarSeccion() {

    const contenido = contenidoActual.trim();

    if (contenido.length > 0) {

      const partes = dividirSeccionLargaRAG(
        tituloActual,
        contenido,
        2600
      );

      partes.forEach(function(parte) {

        secciones.push({
          titulo: tituloActual,
          contenido: parte
        });

      });

    }
  }

  lineas.forEach(function(linea) {

    const textoLinea = linea.trim();

    // Encabezados Markdown: #, ##, ### o ####
    const esEncabezadoMarkdown =
      /^#{1,4}\s+/.test(textoLinea);

    // Títulos en negrita, con o sin dos puntos
    const esTituloNegrita =
      /^\*\*[^*]+\*\*:?\s*$/.test(textoLinea);

    if (esEncabezadoMarkdown || esTituloNegrita) {

      guardarSeccion();

      tituloActual = textoLinea
        .replace(/^#{1,4}\s+/, "")
        .replace(/^\*\*/, "")
        .replace(/\*\*:?\s*$/, "")
        .trim();

      contenidoActual = tituloActual + "\n";

    } else {

      contenidoActual += linea + "\n";

    }

  });

  guardarSeccion();

  return secciones;
}


// --------------------------------------------------
// 3. DIVIDIR SECCIONES DEMASIADO LARGAS
// --------------------------------------------------

function dividirSeccionLargaRAG(titulo, texto, maxCaracteres) {

  if (texto.length <= maxCaracteres) {
    return [texto];
  }

  const parrafos = texto.split(/\n\s*\n/);
  const fragmentos = [];

  let actual = titulo + "\n";

  parrafos.forEach(function(parrafo) {

    const candidato = actual + "\n" + parrafo;

    if (candidato.length > maxCaracteres && actual.trim().length > 0) {

      fragmentos.push(actual.trim());
      actual = titulo + "\n" + parrafo;

    } else {

      actual = candidato;

    }

  });

  if (actual.trim().length > 0) {
    fragmentos.push(actual.trim());
  }

  return fragmentos;
}


// --------------------------------------------------
// 4. DETECTAR EL TEMA DE LA PREGUNTA
// --------------------------------------------------



function detectarTemaRAG(pregunta) {

  const texto = normalizarTextoRAG(pregunta);

  const temas = {
    creditos: [
      "credito", "creditos", "prestamo", "prestamos",
      "financiacion", "financiamiento", "deuda",
      "cuota", "cuotas", "intereses",
      "credito educativo", "credito de vivienda",
      "compra de computador", "compra de computadores"
    ],

    nomina: [
      "nomina", "salario", "pago", "pagos",
      "certificado", "certificados", "certificado laboral",
      "vinculacion", "contrato", "desprendible",
      "liquidacion", "vacaciones", "prima",
      "cesantias", "incapacidad", "incapacidades"
    ],

    beneficios: [
      "beneficio", "beneficios", "auxilio", "auxilios",
      "bono", "bonos", "alimentacion",
      "salud", "matrimonio", "nacimiento",
      "visual", "odontologico", "mental",
      "acompanamiento psicologico"
    ]
  };

  // 1. Prioridad: términos inequívocos de créditos.
  const terminosCredito = [
    "credito", "creditos", "prestamo",
    "prestamos", "financiacion", "financiamiento"
  ];

  if (terminosCredito.some(function(termino) {
    return texto.includes(termino);
  })) {
    return "creditos";
  }

  // 2. Prioridad: vacaciones y temas de nómina.
  const terminosNomina = [
    "vacaciones", "nomina", "salario",
    "desprendible", "certificado laboral",
    "certificados laborales", "vinculacion",
    "liquidacion", "cesantias", "prima",
    "incapacidad", "incapacidades"
  ];

  if (terminosNomina.some(function(termino) {
    return texto.includes(termino);
  })) {
    return "nomina";
  }

  // 3. Contar coincidencias para las demás consultas.
  const coincidencias = {
    beneficios: 0,
    creditos: 0,
    nomina: 0
  };

  Object.keys(temas).forEach(function(tema) {

    temas[tema].forEach(function(termino) {

      if (texto.includes(termino)) {
        coincidencias[tema]++;
      }

    });

  });

  let mejorTema = "general";
  let mayorPuntaje = 0;

  Object.keys(coincidencias).forEach(function(tema) {

    if (coincidencias[tema] > mayorPuntaje) {
      mayorPuntaje = coincidencias[tema];
      mejorTema = tema;
    }

  });

  return mejorTema;
}


// --------------------------------------------------
// 5. CALCULAR RELEVANCIA DE CADA SECCIÓN
// --------------------------------------------------




function calcularPuntuacionRAG(
  pregunta,
  terminos,
  tema,
  nombreDocumento,
  titulo,
  contenido
) {

  const texto = normalizarTextoRAG(contenido);
  const tituloNormalizado = normalizarTextoRAG(titulo);
  const documentoNormalizado = normalizarTextoRAG(nombreDocumento);

  let puntuacion = 0;

  // Coincidencias de palabras.
  terminos.forEach(function(termino) {

    const cantidad = contarCoincidenciasRAG(texto, termino);

    puntuacion += Math.min(cantidad, 2);

    if (tituloNormalizado.includes(termino)) {
      puntuacion += 4;
    }

    if (documentoNormalizado.includes(termino)) {
      puntuacion += 2;
    }

  });

  // Coincidencia de frase completa.
  if (pregunta.length >= 5 && texto.includes(pregunta)) {
    puntuacion += 8;
  }

  // Prioridad temática.
  if (tema === "beneficios") {

    if (documentoNormalizado.includes("auxilios y beneficios")) {

      puntuacion += 8;

      if (tituloNormalizado === "auxilios y beneficios prebel") {

        puntuacion -= 5;

      } else if (
        tituloNormalizado.includes("a quien puedo solicitar informacion")
      ) {

        puntuacion -= 10;

      } else {

        puntuacion += 12;

      }

    } else {

      puntuacion -= 4;

    }

  }

  if (tema === "creditos") {

    if (documentoNormalizado.includes("creditos prebel")) {
      puntuacion += 8;
    } else {
      puntuacion -= 4;
    }

  }

  if (tema === "nomina") {

    if (documentoNormalizado.includes("vinculacion y nomina")) {

      // No se otorgan puntos automáticos por pertenecer al documento.
      // La sección debe demostrar relevancia mediante sus coincidencias.

      const titulosFamiliares = [
        "hijo",
        "hijos",
        "hijastro",
        "hijastros",
        "padres",
        "conyuge",
        "beneficiarios"
      ];

      const esSeccionFamiliar = titulosFamiliares.some(function(palabra) {
        return tituloNormalizado === palabra ||
          tituloNormalizado.includes(palabra);
      });

      if (esSeccionFamiliar) {
        puntuacion -= 8;
      }

    } else {

      puntuacion -= 4;

    }

  }

  return puntuacion;
}


// --------------------------------------------------
// 6. CONTAR COINCIDENCIAS
// --------------------------------------------------

function contarCoincidenciasRAG(texto, termino) {

  if (!termino) return 0;

  const palabras = texto.split(/\s+/);
  let total = 0;

  palabras.forEach(function(palabra) {

    if (palabra === termino) {
      total++;
    }

  });

  return total;
}


// --------------------------------------------------
// 7. NORMALIZAR TEXTO
// --------------------------------------------------

function normalizarTextoRAG(texto) {

  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}


// --------------------------------------------------
// 8. EXTRAER TÉRMINOS IMPORTANTES
// --------------------------------------------------



function obtenerTerminosRAG(pregunta) {

  const stopwords = [
    "como", "cuando", "donde", "cual", "cuales",
    "que", "quien", "quienes", "para", "por",
    "con", "sin", "una", "uno", "unos", "unas",
    "los", "las", "del", "de", "el", "la", "en",
    "es", "son", "puedo", "quiero", "necesito",
    "me", "mi", "mis", "un", "al", "se", "si",
    "y", "o", "a", "ofrece", "ofrecen", "ofrecer",
    "prebel", "colaboradores", "colaborador",

    // Verbos y expresiones genéricas
"solicitar", "solicito", "solicitud",
"consultar", "consulta", "informacion",
"obtener", "acceder", "realizar",
"hacer", "proceso", "procedimiento",
"espacio"
  ];

  return normalizarTextoRAG(pregunta)
    .split(" ")
    .filter(function(palabra) {
      return palabra.length >= 3 &&
        !stopwords.includes(palabra);
    });
}
function detectarTipoEmpleadoRAG(pregunta) {





  const texto = normalizarTextoRAG(pregunta);

  const categorias = {
    operativo: [
      "operativo",
      "operativa",
      "personal operativo"
    ],

    impulso_mercadeo: [
      "impulso",
      "mercadeo",
      "impulso y mercadeo",
      "impulsador",
      "impulsadora",
      "mercaderista"
    ],

    administrativo: [
      "administrativo",
      "administrativa",
      "personal administrativo",
      "administracion"
    ]
  };

  const coincidencias = [];

  Object.keys(categorias).forEach(function(tipo) {

    const encontrado = categorias[tipo].some(function(palabra) {
      return texto.includes(palabra);
    });

    if (encontrado) {
      coincidencias.push(tipo);
    }

  });

  if (coincidencias.length === 1) {
    return coincidencias[0];
  }

  return null;
}

function prepararConsultaRAG(pregunta) {

  const texto = normalizarTextoRAG(pregunta);

  const esConsultaVacaciones =
    texto.includes("vacacion");

const esConsultaCertificado =
  texto.includes("certificado");

  // CONSULTAS DE VACACIONES
  if (esConsultaVacaciones) {

    const tipoEmpleado = detectarTipoEmpleadoRAG(pregunta);

    if (!tipoEmpleado) {

      return {
        requiereAclaracion: true,
        tipoEmpleado: null,
        mensaje:
          "Para indicarte cómo consultar tus vacaciones, ¿a qué tipo de nómina perteneces: administrativa, operativa o Impulso y Mercadeo?",
        contexto: []
      };

    }

    const contextoVacaciones =
      obtenerContextoVacacionesPorTipoRAG(tipoEmpleado);

    return {
      requiereAclaracion: false,
      tipoEmpleado: tipoEmpleado,
      contexto: contextoVacaciones
    };

  }

  // CONSULTAS DE CERTIFICADOS LABORALES
  if (esConsultaCertificado) {

    const tipoEmpleado = detectarTipoEmpleadoRAG(pregunta);

    if (!tipoEmpleado) {

      return {
        requiereAclaracion: true,
        tipoEmpleado: null,
        mensaje:
          "Para indicarte el procedimiento correcto, ¿a qué tipo de personal perteneces: operativo, Impulso y Mercadeo o administrativo?",
        contexto: []
      };

    }

    const titulosPorTipo = {
      operativo: "1.1 personal operativo",
      impulso_mercadeo: "1.2 personal impulso y mercado",
      administrativo: "1.3 personal administrativo"
    };

    const tituloBuscado = normalizarTextoRAG(
      titulosPorTipo[tipoEmpleado]
    );

    const documentos = leerDocumentosMarkdown(true);

    const documentoNomina = documentos.find(function(doc) {

      const nombre = normalizarTextoRAG(doc.nombre);

      return nombre.includes("vinculacion") &&
             nombre.includes("nomina");

    });

    if (!documentoNomina) {

      return {
        requiereAclaracion: false,
        tipoEmpleado: tipoEmpleado,
        contexto: []
      };

    }

    const secciones = dividirDocumentoEnSeccionesRAG(
      documentoNomina.contenido,
      documentoNomina.nombre
    );

    const contextoFiltrado = secciones
      .filter(function(seccion) {

        const titulo = normalizarTextoRAG(seccion.titulo);

        return titulo === tituloBuscado;

      })
      .map(function(seccion) {

        return {
          titulo: seccion.titulo,
          documento: documentoNomina.nombre,
          contenido: seccion.contenido
        };

      });

    return {
      requiereAclaracion: false,
      tipoEmpleado: tipoEmpleado,
      contexto: contextoFiltrado
    };

  }

  // DEMÁS CONSULTAS: BÚSQUEDA GENERAL
  return {
    requiereAclaracion: false,
    tipoEmpleado: null,
    contexto: buscarContexto(pregunta)
  };

}

function obtenerContextoVacacionesPorTipoRAG(tipoEmpleado) {

  const documentos = leerDocumentosMarkdown(true);

  // Localizar el documento oficial de nómina.
  const documentoNomina = documentos.find(function(doc) {

    const nombre = normalizarTextoRAG(doc.nombre);

    return nombre.includes("vinculacion") &&
           nombre.includes("nomina");

  });

  if (!documentoNomina) {
    return [];
  }

  // Localizar exclusivamente la sección 7.
  const secciones = dividirDocumentoEnSeccionesRAG(
    documentoNomina.contenido,
    documentoNomina.nombre
  );

  const seccionVacaciones = secciones.find(function(seccion) {

    const titulo = normalizarTextoRAG(seccion.titulo);

    return titulo.includes("7 dias de vacaciones");

  });

  if (!seccionVacaciones) {
    return [];
  }

  // Relacionar el tipo de empleado con el nombre de la nómina.
  const nominasPorTipo = {
    administrativo: "administrativa",
    operativo: "operativa",
    impulso_mercadeo: "impuso y mercado"
  };

  const nominaBuscada = nominasPorTipo[tipoEmpleado];

  if (!nominaBuscada) {
    return [];
  }

  // Leer las filas de la tabla HTML.
  const filas = seccionVacaciones.contenido.match(
    /<tr\b[^>]*>[\s\S]*?<\/tr>/gi
  ) || [];

  for (let i = 0; i < filas.length; i++) {

    const celdas = filas[i].match(
      /<t[dh]\b[^>]*>[\s\S]*?<\/t[dh]>/gi
    ) || [];

    // Ignorar encabezados y filas incompletas.
    if (celdas.length < 2) {
      continue;
    }

    const nominaOriginal = limpiarTextoTablaRAG(celdas[0]);
    const procedimiento = limpiarTextoTablaRAG(celdas[1]);

    const nominaNormalizada = normalizarTextoRAG(
      nominaOriginal
    );

    if (nominaNormalizada === nominaBuscada) {

      return [{
        titulo: "7. Dias de vacaciones - " + nominaOriginal,
        documento: documentoNomina.nombre,
        contenido:
          "Tipo de nómina: " + nominaOriginal +
          "\nProcedimiento oficial de consulta de vacaciones: " +
          procedimiento
      }];

    }

  }

  return [];

}

// Convierte el contenido de una celda HTML a texto.
function limpiarTextoTablaRAG(html) {

  return html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&iacute;/gi, "í")
    .replace(/&aacute;/gi, "á")
    .replace(/&eacute;/gi, "é")
    .replace(/&oacute;/gi, "ó")
    .replace(/&uacute;/gi, "ú")
    .replace(/&ntilde;/gi, "ñ")
    .replace(/\s+/g, " ")
    .trim();

}





