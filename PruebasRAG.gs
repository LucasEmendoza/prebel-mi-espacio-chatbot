// --------------------------------------------------
// 9. PRUEBA DE BÚSQUEDA RAG
// --------------------------------------------------

function probarBusquedaRAG() {

  const pregunta = "¿Qué beneficios ofrece PREBEL a sus colaboradores?";

  Logger.log("================================");
  Logger.log("INICIO DE PRUEBA RAG");
  Logger.log("================================");

  const resultados = buscarContexto(pregunta);

  Logger.log("TOTAL DE FRAGMENTOS: " + resultados.length);

  resultados.forEach(function(resultado, indice) {

    Logger.log("--------------------------------");
    Logger.log("RESULTADO: " + (indice + 1));
    Logger.log("DOCUMENTO: " + resultado.documento);
    Logger.log("SECCION: " + resultado.titulo);
    Logger.log("PUNTUACION: " + resultado.puntuacion);
    Logger.log("CONTENIDO: " + resultado.contenido);

  });

  Logger.log("================================");
  Logger.log("FIN DE PRUEBA RAG");
  Logger.log("================================");
}


function probarPreguntasRAG() {
  const preguntas = [
    {
      categoria: "BENEFICIOS",
      pregunta: "¿Qué beneficios ofrece PREBEL a sus colaboradores?"
    },
    {
      categoria: "CREDITOS",
      pregunta: "¿Cómo solicito un crédito educativo?"
    },
    {
      categoria: "VINCULACION",
      pregunta: "¿Cómo solicito un certificado laboral?"
    },
    {
      categoria: "NOMINA",
      pregunta: "¿Cómo puedo consultar mis vacaciones?"
    },
    {
      categoria: "BENEFICIOS",
      pregunta: "¿Qué auxilio existe para salud mental?"
    }
  ];

  Logger.log("====================================");
  Logger.log("INICIO DE PRUEBAS DEL BUSCADOR RAG");
  Logger.log("====================================");

  preguntas.forEach(function(item, indice) {
    Logger.log("");
    Logger.log("------------------------------------");
    Logger.log("PRUEBA " + (indice + 1) + ": " + item.categoria);
    Logger.log("PREGUNTA: " + item.pregunta);

    try {
      const resultados = buscarContexto(item.pregunta);

      if (!resultados || resultados.length === 0) {
        Logger.log("RESULTADO: SIN FRAGMENTOS RECUPERADOS");
        return;
      }

      Logger.log("FRAGMENTOS RECUPERADOS: " + resultados.length);

      resultados.forEach(function(fragmento, i) {
        Logger.log("");
        Logger.log("FRAGMENTO " + (i + 1));
        Logger.log("DOCUMENTO: " + fragmento.documento);
        Logger.log("TITULO: " + fragmento.titulo);
        Logger.log("PUNTUACION: " + fragmento.puntuacion);
        Logger.log("CONTENIDO: " + fragmento.contenido);
      });

    } catch (error) {
      Logger.log("ERROR EN LA PRUEBA: " + error.message);
    }
  });

  Logger.log("");
  Logger.log("====================================");
  Logger.log("FIN DE PRUEBAS DEL BUSCADOR RAG");
  Logger.log("====================================");
}


function probarPreguntasSinRespuestaRAG() {

  const preguntas = [
    "¿Cuál es la política de teletrabajo de PREBEL?",
    "¿Cómo puedo solicitar un espacio de parqueadero?",
    "¿Cuál es el procedimiento para reservar una sala de reuniones?",
    "¿Qué rutas de transporte ofrece la compañía?",
    "¿Cuántos días de permiso otorga PREBEL por mudanza?"
  ];

  Logger.log("====================================");
  Logger.log("PRUEBA: PREGUNTAS SIN RESPALDO DOCUMENTAL");
  Logger.log("====================================");

  preguntas.forEach(function(pregunta, indice) {

    Logger.log("------------------------------------");
    Logger.log("PREGUNTA " + (indice + 1) + ": " + pregunta);

    try {

      const resultados = buscarContexto(pregunta);

      Logger.log(
        "FRAGMENTOS RECUPERADOS: " + resultados.length
      );

      if (resultados.length === 0) {

        Logger.log("RESULTADO: CORRECTO - SIN RESPALDO DOCUMENTAL");

      } else {

        Logger.log("RESULTADO: REVISAR - SE RECUPERÓ INFORMACIÓN");

        resultados.forEach(function(fragmento) {

          Logger.log("TÍTULO: " + fragmento.titulo);
          Logger.log("PUNTUACIÓN: " + fragmento.puntuacion);

        });

      }

    } catch (error) {

      Logger.log("ERROR: " + error.message);

    }

  });

  Logger.log("====================================");
  Logger.log("FIN DE LA PRUEBA");
  Logger.log("====================================");

}

function probarFalsoPositivoParqueadero() {

  const pregunta = "¿Cómo puedo solicitar un espacio de parqueadero?";

  Logger.log("PREGUNTA: " + pregunta);

  const resultados = buscarContexto(pregunta);

  Logger.log("TOTAL DE RESULTADOS: " + resultados.length);

  resultados.forEach(function(fragmento, indice) {

    Logger.log("--------------------------------");
    Logger.log("RESULTADO: " + (indice + 1));
    Logger.log("TÍTULO: " + fragmento.titulo);
    Logger.log("PUNTUACIÓN: " + fragmento.puntuacion);

  });

}

function probarDosPreguntasRAG() {

  const preguntas = [
    "¿Cómo puedo solicitar un crédito educativo?",
    "¿Cómo puedo solicitar un certificado laboral?"
  ];

  preguntas.forEach(function(pregunta, indice) {

    Logger.log("====================================");
    Logger.log("PRUEBA " + (indice + 1));
    Logger.log("PREGUNTA: " + pregunta);

    const resultados = buscarContexto(pregunta);

    Logger.log("TOTAL DE RESULTADOS: " + resultados.length);

    resultados.forEach(function(resultado, i) {

      Logger.log(
        "RESULTADO " + (i + 1) +
        " | TÍTULO: " + resultado.titulo +
        " | PUNTUACIÓN: " + resultado.puntuacion
      );

      Logger.log("CONTENIDO: " + resultado.contenido);

    });

  });

  Logger.log("====================================");
  Logger.log("PRUEBAS FINALIZADAS");

}

function diagnosticarCertificadosPorTipoEmpleado() {

  const documentos = leerDocumentosMarkdown(true);

  const documento = documentos.find(function(doc) {
    return normalizarTextoRAG(doc.nombre)
      .includes("vinculacion y nomina");
  });

  if (!documento) {
    throw new Error("No se encontró el documento de vinculación y nómina.");
  }

  const secciones = dividirDocumentoEnSeccionesRAG(
    documento.contenido,
    documento.nombre
  );

  const titulosBuscados = [
    "1.1 personal operativo",
    "1.2 personal impulso y mercado",
    "1.3 personal administrativo"
  ];

  titulosBuscados.forEach(function(tituloBuscado) {

    Logger.log("====================================");
    Logger.log("CATEGORÍA: " + tituloBuscado);

    const seccion = secciones.find(function(item) {
      return normalizarTextoRAG(item.titulo)
        .includes(normalizarTextoRAG(tituloBuscado));
    });

    if (seccion) {
      Logger.log("CONTENIDO:");
      Logger.log(seccion.contenido);
    } else {
      Logger.log("NO SE ENCONTRÓ ESTA SECCIÓN.");
    }

  });

}

function probarDeteccionTipoEmpleadoRAG() {

  const preguntas = [
    "Soy personal operativo, ¿cómo solicito mi certificado laboral?",
    "Trabajo en Impulso y Mercadeo, ¿cómo solicito el certificado?",
    "Soy administrativo, ¿cómo descargo mi certificado laboral?",
    "¿Cómo puedo solicitar un certificado laboral?"
  ];

  preguntas.forEach(function(pregunta) {

    const tipo = detectarTipoEmpleadoRAG(pregunta);

    Logger.log("------------------------------------");
    Logger.log("PREGUNTA: " + pregunta);
    Logger.log("TIPO DETECTADO: " + (tipo || "NO IDENTIFICADO"));

  });

}

function probarConsultaCertificadosPorTipoRAG() {

  const preguntas = [
    "Soy personal operativo, ¿cómo solicito mi certificado laboral?",
    "Trabajo en Impulso y Mercadeo, ¿cómo solicito el certificado?",
    "Soy administrativo, ¿cómo descargo mi certificado laboral?",
    "¿Cómo puedo solicitar un certificado laboral?"
  ];

  preguntas.forEach(function(pregunta, indice) {

    Logger.log("====================================");
    Logger.log("PRUEBA: " + (indice + 1));
    Logger.log("PREGUNTA: " + pregunta);

    const resultado = prepararConsultaRAG(pregunta);

    Logger.log(
      "REQUIERE ACLARACIÓN: " + resultado.requiereAclaracion
    );

    Logger.log(
      "TIPO DE EMPLEADO: " +
      (resultado.tipoEmpleado || "NO IDENTIFICADO")
    );

    if (resultado.requiereAclaracion) {

      Logger.log("MENSAJE: " + resultado.mensaje);

    } else {

      Logger.log(
        "FRAGMENTOS RECUPERADOS: " + resultado.contexto.length
      );

      resultado.contexto.forEach(function(fragmento) {

        Logger.log("TÍTULO: " + fragmento.titulo);
        Logger.log("DOCUMENTO: " + fragmento.documento);

      });

    }

  });

}


function diagnosticarRecuperacionCertificadosRAG() {

  Logger.log("========== DIAGNÓSTICO ==========");

  const documentos = leerDocumentosMarkdown(true);

  Logger.log("¿ES ARRAY?: " + Array.isArray(documentos));
  Logger.log("TOTAL DOCUMENTOS: " + documentos.length);

  documentos.forEach(function(doc, indice) {

    Logger.log("--------------------------------");
    Logger.log("DOCUMENTO: " + (indice + 1));
    Logger.log("PROPIEDADES: " + JSON.stringify(Object.keys(doc)));

    Object.keys(doc).forEach(function(clave) {

      const valor = doc[clave];

      if (typeof valor === "string") {

        Logger.log(
          clave + " | LONGITUD: " + valor.length +
          " | INICIO: " + valor.substring(0, 100)
        );

      }

    });

  });

  // Identificar el documento de vinculación y nómina.
  const documentoNomina = documentos.find(function(doc) {

    return Object.keys(doc).some(function(clave) {

      const valor = doc[clave];

      return typeof valor === "string" &&
        normalizarTextoRAG(valor.substring(0, 150))
          .includes("vinculacion");

    });

  });

  if (!documentoNomina) {
    Logger.log("ERROR: NO SE IDENTIFICÓ EL DOCUMENTO DE NÓMINA");
    return;
  }

  Logger.log("========== SECCIONES ==========");

  // Identificar automáticamente el campo de texto.
  const camposTexto = Object.keys(documentoNomina).filter(
    function(clave) {
      return typeof documentoNomina[clave] === "string" &&
        documentoNomina[clave].length > 500;
    }
  );

  Logger.log("CAMPOS DE TEXTO: " + JSON.stringify(camposTexto));

  if (camposTexto.length === 0) {
    Logger.log("ERROR: NO SE ENCONTRÓ EL CONTENIDO");
    return;
  }

  const contenido = documentoNomina[camposTexto[0]];

  const secciones = dividirDocumentoEnSeccionesRAG(
    contenido,
    "Diagnóstico"
  );

  Logger.log("TOTAL SECCIONES: " + secciones.length);

  secciones.forEach(function(seccion, indice) {

    Logger.log(
      "SECCIÓN " + (indice + 1) +
      " | PROPIEDADES: " + JSON.stringify(Object.keys(seccion)) +
      " | TÍTULO: " + seccion.titulo +
      " | NORMALIZADO: " +
      normalizarTextoRAG(seccion.titulo)
    );

  });

  Logger.log("========== FIN DIAGNÓSTICO ==========");

}


function probarCertificadoOperativoRAG() {

  const pregunta =
    "Pregunta original del usuario: ¿Cómo solicito un certificado laboral?\n\n" +
    "Aclaración del usuario: operativo";

  const consulta = prepararConsultaRAG(pregunta);

  Logger.log(JSON.stringify({

    tipoEmpleado: consulta.tipoEmpleado,
    requiereAclaracion: consulta.requiereAclaracion,
    cantidadFragmentos: consulta.contexto.length,

    fuentes: consulta.contexto.map(function(fragmento) {
      return {
        documento: fragmento.documento,
        seccion: fragmento.titulo
      };
    })

  }, null, 2));

}

function probarContenidoCertificadoImpulso() {

  const pregunta =
    "Pregunta original: ¿Cómo solicito un certificado laboral?\n" +
    "Aclaración: pertenezco al personal de Impulso y Mercadeo.";

  const consulta = prepararConsultaRAG(pregunta);

  Logger.log("TIPO DE EMPLEADO:");
  Logger.log(consulta.tipoEmpleado);

  Logger.log("CANTIDAD DE FRAGMENTOS:");
  Logger.log(consulta.contexto.length);

  consulta.contexto.forEach(function(fragmento, indice) {

    Logger.log("FRAGMENTO " + (indice + 1));
    Logger.log("DOCUMENTO: " + fragmento.documento);
    Logger.log("SECCIÓN: " + fragmento.titulo);
    Logger.log("CONTENIDO:");
    Logger.log(fragmento.contenido);

  });

}
