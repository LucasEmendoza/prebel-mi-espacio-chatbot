
/**
 * PREBEL | Mi Espacio
 * Servicio de conexión con Google Drive.
 *
 * Obtiene los documentos almacenados en la carpeta
 * configurada mediante las propiedades del proyecto.
 */

function listarDocumentosDrive() {
  const folderId = PropertiesService
    .getScriptProperties()
    .getProperty("DRIVE_FOLDER_ID");

  if (!folderId) {
    throw new Error("Falta configurar DRIVE_FOLDER_ID.");
  }

  const carpeta = DriveApp.getFolderById(folderId);
  const documentos = [];

  recorrerCarpeta(carpeta, documentos);

  Logger.log("Documentos encontrados: " + documentos.length);

  return documentos;
}


function recorrerCarpeta(carpeta, documentos) {
  const MAX_DOCUMENTOS = 100;
  const archivos = carpeta.getFiles();

  while (archivos.hasNext()) {
    if (documentos.length >= MAX_DOCUMENTOS) {
      return;
    }

    const archivo = archivos.next();

    documentos.push({
      id: archivo.getId(),
      nombre: archivo.getName(),
      tipo: archivo.getMimeType(),
      tamano: archivo.getSize(),
      ultimaActualizacion: archivo.getLastUpdated().toISOString(),
      enlace: archivo.getUrl()
    });
  }

  const subcarpetas = carpeta.getFolders();

  while (subcarpetas.hasNext()) {
    if (documentos.length >= MAX_DOCUMENTOS) {
      return;
    }

    recorrerCarpeta(subcarpetas.next(), documentos);
  }
}


