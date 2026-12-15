
/**
 * PREBEL | Mi Espacio
 * Lector de documentos Markdown desde Google Drive.
 */

function leerDocumentosMarkdown(silencioso) {
  const folderId = PropertiesService
    .getScriptProperties()
    .getProperty("DRIVE_FOLDER_ID");

  if (!folderId) {
    throw new Error("Falta configurar DRIVE_FOLDER_ID.");
  }

  const carpeta = DriveApp.getFolderById(folderId);
  const documentos = [];

  extraerMarkdown(carpeta, documentos);

  if (!silencioso) {
    Logger.log("Documentos Markdown leídos: " + documentos.length);
  }

  return documentos;
}


function extraerMarkdown(carpeta, documentos) {
  const MAX_DOCUMENTOS = 100;
  const MAX_CARACTERES = 100000;

  const archivos = carpeta.getFiles();

  while (archivos.hasNext()) {
    if (documentos.length >= MAX_DOCUMENTOS) {
      return;
    }

    const archivo = archivos.next();
    const nombre = archivo.getName().toLowerCase();
    const tipo = archivo.getMimeType();

    if (nombre.endsWith(".md") || tipo === "text/markdown") {
      if (archivo.getSize() > MAX_CARACTERES) {
        Logger.log("Se omitió un archivo que supera el límite de tamaño.");
        continue;
      }

      const contenido = archivo.getBlob().getDataAsString("UTF-8");

      documentos.push({
        id: archivo.getId(),
        nombre: archivo.getName(),
        contenido: contenido
      });
    }
  }

  const subcarpetas = carpeta.getFolders();

  while (subcarpetas.hasNext()) {
    if (documentos.length >= MAX_DOCUMENTOS) {
      return;
    }

    extraerMarkdown(subcarpetas.next(), documentos);
  }
}

