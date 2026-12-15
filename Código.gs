
/**
 * PREBEL | MI ESPACIO
 * Asistente virtual de Gestión Humana
 *
 * Archivo: Codigo.gs
 * Funciones:
 * - probarGemini(): verifica la conexión con Gemini API.
 * - doGet(): carga la interfaz web.
 */


/**
 * PRUEBA DE CONEXIÓN CON GEMINI API
 *
 * Recupera la API Key desde las propiedades
 * del proyecto y realiza una consulta de prueba.
 */
function probarGemini() {

  const apiKey = PropertiesService
    .getScriptProperties()
    .getProperty("Gemini_API_Key");

  if (!apiKey) {
    throw new Error("No se encontró la API Key.");
  }

  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

  const payload = {
    contents: [{
      parts: [{
        text: "Responde únicamente: CONEXION EXITOSA"
      }]
    }]
  };

  const response = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    headers: {
      "x-goog-api-key": apiKey
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  const resultado = JSON.parse(response.getContentText());

  if (response.getResponseCode() !== 200) {
    throw new Error(JSON.stringify(resultado));
  }

  Logger.log(
    resultado.candidates[0].content.parts[0].text
  );
}


/**
 * ENTRADA PRINCIPAL DE LA APLICACIÓN WEB
 *
 * Carga la interfaz Index.html.
 */
function doGet() {

  return HtmlService
    .createHtmlOutputFromFile("Index")
    .setTitle("Mi espacio | Gestión Humana PREBEL")
    .addMetaTag("viewport", "width=device-width, initial-scale=1");

}

