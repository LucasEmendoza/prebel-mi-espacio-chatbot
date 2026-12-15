# PREBEL | Mi Espacio

**Asistente virtual de Gestión Humana PREBEL**

PREBEL | Mi Espacio es un chatbot web desarrollado para facilitar el acceso de los colaboradores a información institucional relacionada con los procesos, servicios, beneficios y procedimientos de Gestión Humana.

La solución utiliza inteligencia artificial generativa y una arquitectura de recuperación aumentada por generación (RAG) para consultar documentación institucional almacenada en Google Drive y generar respuestas contextualizadas.

## Objetivo del proyecto

Facilitar la consulta de información de Gestión Humana mediante una interfaz conversacional, reduciendo las dificultades para encontrar información y mejorando la experiencia de los colaboradores.

## Funcionalidades principales

- **Consulta conversacional:** permite realizar preguntas en lenguaje natural.
- **Búsqueda documental:** recupera información relevante de documentos institucionales.
- **Respuestas con inteligencia artificial:** utiliza Gemini para elaborar respuestas basadas en el contexto recuperado.
- **Consulta de beneficios:** facilita el acceso a información sobre beneficios y auxilios.
- **Información de créditos:** permite consultar documentación relacionada con los créditos disponibles.
- **Información laboral:** facilita consultas sobre vinculación, nómina, vacaciones y certificados laborales.
- **Referencias documentales:** identifica las fuentes utilizadas para construir las respuestas.
- **Aclaración de consultas:** solicita información adicional cuando es necesaria para ofrecer una respuesta más precisa.

## Tecnologías utilizadas

| Tecnología | Aplicación |
|---|---|
| Google Apps Script | Lógica del servidor y publicación de la aplicación web |
| Google Drive | Almacenamiento documental |
| Gemini API | Generación de respuestas mediante inteligencia artificial |
| HTML5 | Estructura de la interfaz |
| CSS3 | Diseño y estilos visuales |
| JavaScript | Interactividad del chatbot |
| RAG | Recuperación de información documental relevante |

## Arquitectura general

El sistema utiliza una arquitectura RAG que conecta la interfaz web con los documentos institucionales y el modelo de inteligencia artificial.

Flujo general:

1. El colaborador realiza una pregunta en el chatbot.
2. Google Apps Script recibe la consulta.
3. El motor RAG identifica los documentos autorizados y recupera fragmentos relevantes.
4. El contexto documental se envía a Gemini.
5. Gemini genera una respuesta basada en la información recuperada.
6. El chatbot presenta la respuesta y sus fuentes documentales.

## Estructura del proyecto

- `Código.gs`: punto de entrada de la aplicación web.
- `DriveService.gs`: conexión con Google Drive.
- `DocumentReader.gs`: lectura de documentos Markdown.
- `KnowledgeBase.gs`: procesamiento documental y recuperación RAG.
- `GeminiService.gs`: integración con Gemini y generación de respuestas.
- `Index.html`: interfaz web del chatbot.
- `PruebasRAG.gs`: funciones de prueba y diagnóstico del buscador.
- `appsscript.json`: configuración del proyecto de Google Apps Script.

## Configuración e instalación

### Requisitos

- Una cuenta de Google.
- Acceso a Google Apps Script.
- Una clave API de Gemini.
- Una carpeta de Google Drive con los documentos institucionales autorizados.

### Configuración de propiedades

En Google Apps Script, configura las siguientes propiedades del proyecto:

| Propiedad | Descripción |
|---|---|
| `Gemini_API_Key` | Clave API para acceder al modelo Gemini |
| `DRIVE_FOLDER_ID` | Identificador de la carpeta documental de Google Drive |

**Importante:** los valores de estas propiedades deben mantenerse privados. Nunca deben publicarse en el repositorio.

### Despliegue

La aplicación se ejecuta como una aplicación web mediante Google Apps Script. Su configuración de acceso debe ajustarse a las políticas de seguridad y autorización correspondientes.

## Seguridad y privacidad

Este repositorio contiene código fuente y documentación técnica. No debe incluir:

- Claves API ni credenciales.
- Identificadores privados de carpetas o documentos.
- Documentación interna de Gestión Humana.
- Datos personales de colaboradores.
- Información confidencial de la organización.

El acceso a la aplicación y a las fuentes documentales debe administrarse independientemente de la visibilidad pública del repositorio.

## Alcance

Esta versión corresponde a un chatbot web desarrollado sobre Google Apps Script. La integración con otros canales de comunicación no forma parte del alcance funcional de esta versión.

## Estado del proyecto

Versión funcional en proceso de documentación y preparación para publicación en GitHub.

## Autoría y uso

Proyecto desarrollado con autorización para utilizar la identidad PREBEL en el marco de su iniciativa de transformación digital.

El uso, modificación y distribución del código deben respetar las autorizaciones y condiciones aplicables a la marca, los activos y la información institucional de PREBEL.