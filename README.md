# ROLEA — proyecto web

Aplicación web de roleplay adaptable a iPhone, con biblioteca, fichas, personajes propios, historias, chats individuales/grupales, persistencia local y exportación.

## Qué funciona sin configurar nada
- Navegación, buscador y filtros de personajes.
- Crear personajes originales.
- Crear historias con uno o varios personajes.
- Guardar conversaciones e historias en `localStorage`.
- Continuar historias, agregar participantes, exportar chats y respaldar datos.
- Interfaz responsive y opción de añadir a pantalla de inicio.

## IA e imágenes: configuración
La aplicación no puede entrenar una IA propia desde cero ni garantizar IA ilimitada gratuita. El backend incluido usa Cloudflare Workers AI. Se requiere una cuenta Cloudflare y habilitar Workers AI; la disponibilidad y cuota gratuita dependen de las condiciones vigentes de Cloudflare.

1. Instalar Node.js y Wrangler en una computadora.
2. Iniciar sesión: `npx wrangler login`.
3. Desde esta carpeta ejecutar: `npx wrangler deploy`.
4. En Cloudflare, verificar que Workers AI esté habilitado y que el binding `AI` esté disponible.
5. Copiar la URL pública del Worker (por ejemplo `https://rolea-ai.<tu-cuenta>.workers.dev`).
6. Abrir ROLEA, entrar a Ajustes y pegar la URL en “URL del backend de IA”.

Modelos configurados:
- Chat: `@cf/meta/llama-3.1-8b-instruct`
- Imagen: `@cf/black-forest-labs/flux-1-schnell`

Cloudflare puede cambiar modelos, nombres, cuotas y condiciones. Si un modelo deja de estar disponible, habrá que actualizar `worker.js`.

## Publicar la web en Netlify
1. Crear una cuenta gratuita en Netlify.
2. En Netlify, elegir “Add new site” → “Deploy manually”.
3. Arrastrar la carpeta completa (index.html, app.js, styles.css y manifest.webmanifest) o conectar un repositorio Git.
4. Netlify entregará una URL pública `https://...netlify.app`.
5. Abrirla en Safari. Para instalar el acceso directo: botón Compartir → “Añadir a pantalla de inicio”.

## Importante
- Las historias se guardan en el navegador/dispositivo. No se sincronizan automáticamente entre dispositivos.
- Los enlaces de imágenes creadas se guardan como URL temporal de sesión en esta versión; descargá las imágenes si querés conservarlas.
- La app no promete mensajes infinitos: el historial se conserva localmente, pero el modelo procesa una ventana reciente de contexto y el proveedor puede aplicar cuotas.
- Los personajes de franquicias son perfiles de fan roleplay no oficiales. Las marcas y personajes pertenecen a sus titulares.
- La aplicación no elimina salvaguardas de seguridad del proveedor del modelo.
