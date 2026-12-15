# Arquitectura técnica — PREBEL | Mi Espacio

## 1. Descripción general

PREBEL | Mi Espacio utiliza una arquitectura web basada en Google Apps Script, con un sistema de recuperación aumentada por generación (RAG) y un modelo de inteligencia artificial generativa de Google Gemini.

Su propósito es consultar documentación institucional autorizada de Gestión Humana y generar respuestas contextualizadas a las preguntas de los colaboradores.

La solución se compone de cuatro capas principales:

1. Interfaz de usuario.
2. Servicios de aplicación.
3. Recuperación de información documental (RAG).
4. Generación de respuestas mediante inteligencia artificial.

## 2. Diagrama de arquitectura

```mermaid
flowchart TD
    A[Colaborador] --> B[Interfaz web - Index.html]
    B --> C[Google Apps Script]
    C --> D[GeminiService.gs]
    D --> E[KnowledgeBase.gs]
    E --> F[DocumentReader.gs]
    F --> G[DriveService.gs]
    G --> H[Google Drive]
    H --> F
    E --> I[Fragmentos documentales relevantes]
    I --> D
    D --> J[Gemini API]
    J --> D
    D --> B
    B --> K[Respuesta y fuentes documentales]
    K --> A
```

## 3. Componentes del sistema

### 3.1. Interfaz de usuario

**Archivo:** `Index.html`

Es la capa de interacción entre el colaborador y el asistente virtual.

Responsabilidades:

- Presentar la interfaz conversacional.
- Recibir las preguntas del usuario.
- Enviar las consultas al servidor mediante Google Apps Script.
- Mostrar las respuestas generadas.
- Presentar las fuentes documentales consultadas.
- Gestionar la interacción y los estados de envío.

### 3.2. Servicios de aplicación

**Archivo:** `Código.gs`

Contiene el punto de entrada de la aplicación web mediante la función `doGet()`.

Se encarga de entregar la interfaz HTML cuando se accede a la aplicación.

**Archivo:** `GeminiService.gs`

Gestiona la comunicación con Gemini y la construcción de las respuestas.

Responsabilidades:

- Recibir y validar las preguntas.
- Identificar consultas que requieren aclaración.
- Solicitar el contexto documental al motor RAG.
- Construir las instrucciones para Gemini.
- Enviar las solicitudes a la API.
- Procesar la respuesta.
- Retornar la respuesta y sus fuentes a la interfaz.

### 3.3. Recuperación de información documental (RAG)

**Archivo:** `KnowledgeBase.gs`

Es el componente encargado de identificar y recuperar información relevante para responder las preguntas.

Responsabilidades:

- Consultar los documentos disponibles.
- Restringir las búsquedas a documentos autorizados.
- Dividir los documentos en secciones.
- Normalizar las consultas.
- Identificar términos relevantes y temas.
- Calcular puntuaciones de relevancia.
- Seleccionar fragmentos documentales para construir el contexto.

El sistema utiliza este contexto como fundamento documental para la generación de respuestas.

### 3.4. Lectura documental

**Archivo:** `DocumentReader.gs`

Se encarga de leer los documentos Markdown almacenados en Google Drive.

Responsabilidades:

- Recorrer la carpeta documental.
- Identificar archivos Markdown.
- Leer su contenido.
- Entregar los documentos al motor RAG.

### 3.5. Conexión con Google Drive

**Archivo:** `DriveService.gs`

Gestiona el acceso a la carpeta documental configurada en las propiedades del proyecto.

Permite identificar archivos y obtener sus metadatos para el procesamiento documental.

### 3.6. Pruebas

**Archivo:** `PruebasRAG.gs`

Contiene funciones para evaluar el comportamiento del buscador documental.

Permite realizar pruebas de:

- Recuperación de información.
- Identificación de temas.
- Preguntas sin respaldo documental.
- Detección del tipo de empleado.
- Recuperación de información sobre certificados laborales.
- Consultas específicas de Gestión Humana.

## 4. Flujo de procesamiento de una consulta

El funcionamiento general sigue esta secuencia:

1. El colaborador escribe una pregunta en la interfaz web.
2. La interfaz envía la consulta a la función `responderPREBEL()`.
3. El servicio identifica si necesita información adicional.
4. El motor RAG consulta los documentos Markdown autorizados.
5. El buscador evalúa las secciones y recupera los fragmentos relevantes.
6. El servicio construye una solicitud con la pregunta y el contexto recuperado.
7. Gemini procesa la solicitud y genera una respuesta.
8. El servicio organiza la respuesta y las referencias documentales.
9. La interfaz presenta el resultado al colaborador.

## 5. Fuentes de información

La solución utiliza documentación institucional almacenada en Google Drive.

El motor RAG restringe la recuperación a los documentos autorizados configurados en el código.

Los documentos se procesan en formato Markdown para facilitar su lectura, segmentación y recuperación.

La disponibilidad y actualización de las respuestas dependen de la documentación existente en la fuente de información.

## 6. Seguridad y configuración

Las credenciales y los identificadores de recursos se administran mediante las propiedades del proyecto de Google Apps Script.

Propiedades utilizadas:

- `Gemini_API_Key`
- `DRIVE_FOLDER_ID`

Estos valores no deben incluirse en el repositorio público.

La aplicación debe desplegarse con permisos coherentes con las políticas de acceso a la documentación institucional.

La publicación del código fuente no implica publicar los documentos ni habilitar el acceso público a la aplicación.

## 7. Tecnologías

- Google Apps Script.
- Google Drive.
- Gemini API.
- HTML5.
- CSS3.
- JavaScript.
- Recuperación aumentada por generación (RAG).
- Formato Markdown.

## 8. Alcance de esta arquitectura

Esta documentación describe la arquitectura del chatbot web PREBEL | Mi Espacio.

No contempla integraciones externas de mensajería ni servicios adicionales que no formen parte de la implementación funcional documentada.