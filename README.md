# Lirio & Hibisco — Frontend

Aplicación móvil de moda y estilo personal desarrollada con **React Native, Expo y TypeScript**. Lirio & Hibisco permite explorar publicaciones de outfits, descubrir estilos, interactuar con la comunidad y gestionar contenido relacionado con prendas y combinaciones de ropa.

El frontend se comunica con una API propia desarrollada con **NestJS**, que utiliza **MongoDB** como base de datos.

El proyecto está organizado en dos repositorios independientes:

| Repositorio | Descripción |
|---|---|
| [lirio_frontend](https://github.com/jeronimoRD/lirio_frontend) | Aplicación móvil desarrollada con Expo y React Native. |
| [lirio_backend](https://github.com/isatm/lirio_backend) | API REST y lógica del servidor desarrollada con NestJS y MongoDB. |

Para ejecutar la aplicación completa en un entorno local es necesario clonar ambos repositorios.

---

## Tecnologías utilizadas

### Frontend

- **React Native:** desarrollo de la interfaz móvil.
- **Expo:** entorno de desarrollo y ejecución de la aplicación.
- **TypeScript:** tipado estático y organización del código.
- **Expo Router:** navegación entre pantallas.
- **NativeWind:** estilos mediante clases utilitarias.
- **React Native Reanimated:** animaciones e interacciones.
- **Lucide React Native:** iconografía.
- **React Native Safe Area Context:** adaptación a las áreas seguras del dispositivo.

### Backend

- **Node.js:** entorno de ejecución.
- **NestJS:** arquitectura y desarrollo de la API REST.
- **MongoDB:** base de datos NoSQL.
- **Mongoose:** modelado y acceso a los datos.
- **JWT:** autenticación mediante tokens.
- **Cloudinary:** almacenamiento y gestión de imágenes.

---

## Requisitos previos

Antes de comenzar, instala las siguientes herramientas:

| Herramienta | Descripción |
|---|---|
| [Node.js](https://nodejs.org/) | Entorno de ejecución de JavaScript. Utiliza una versión compatible con los dos proyectos. |
| [Git](https://git-scm.com/) | Para clonar y gestionar los repositorios. |
| [MongoDB](https://www.mongodb.com/try/download/community) | Base de datos local o una instancia en MongoDB Atlas. |
| [Expo Go](https://expo.dev/go) | Para ejecutar la aplicación en un dispositivo físico. |
| [Android Studio](https://developer.android.com/studio) | Opcional, para utilizar un emulador Android. |
| [Cloudinary](https://cloudinary.com/) | Servicio de almacenamiento de imágenes utilizado por el backend. |

También necesitarás acceso a los dos repositorios de GitHub.

---

## 1. Configuración del backend

Primero, clona el repositorio del servidor:

```bash
git clone https://github.com/isatm/lirio_backend.git
cd lirio_backend
```

Instala las dependencias:

```bash
npm install
```

### Variables de entorno

Crea un archivo llamado `.env` en la raíz del backend:

```dotenv
MONGODB_URI=mongodb://localhost:27017/nombre-de-tu-basededatos
JWT_SECRET=tu_clave_secreta
CLOUDINARY_CLOUD_NAME=tu-cloud-name
CLOUDINARY_API_KEY=tu-api-key
CLOUDINARY_API_SECRET=tu-api-secret
```

Configura las variables según tu entorno:

| Variable | Descripción |
|---|---|
| `MONGODB_URI` | Cadena de conexión a la base de datos MongoDB. |
| `JWT_SECRET` | Clave secreta utilizada para firmar los tokens de autenticación. |
| `CLOUDINARY_CLOUD_NAME` | Nombre de la cuenta de Cloudinary. |
| `CLOUDINARY_API_KEY` | Clave pública de la API de Cloudinary. |
| `CLOUDINARY_API_SECRET` | Clave privada de Cloudinary. |

**¿Dónde obtener los valores?**

- MongoDB local: puedes utilizar `mongodb://localhost:27017/nombre-de-tu-basededatos`.
- MongoDB Atlas: copia la cadena de conexión desde el panel de tu proyecto.
- JWT: genera una clave aleatoria, larga y segura.
- Cloudinary: encuentra las credenciales en el Dashboard de tu cuenta.

No compartas estas credenciales ni subas el archivo `.env` al repositorio.

### Ejecutar el servidor

```bash
npm run dev
```

El backend debería quedar disponible en:

```text
http://localhost:3000
```

Mantén abierta esta terminal mientras utilizas la aplicación.

> Si el backend utiliza un puerto diferente, verifica su configuración y utiliza ese mismo puerto en el frontend.

---

## 2. Configuración del frontend

Abre una segunda terminal y clona el repositorio:

```bash
git clone https://github.com/jeronimoRD/lirio_frontend.git
cd lirio_frontend
```

Instala las dependencias:

```bash
npm install
```

### Variables de entorno

Crea un archivo `.env` en la raíz del frontend:

```dotenv
EXPO_PUBLIC_API_URL=http://localhost:3000
```

Esta variable indica la dirección de la API con la que se comunicará la aplicación.

**Importante:** la dirección depende del dispositivo o entorno desde el que ejecutes Expo.

| Entorno | Valor de `EXPO_PUBLIC_API_URL` |
|---|---|
| Navegador web | `http://localhost:3000` |
| Celular físico con Expo Go | `http://TU_IP_LOCAL:3000` |
| Emulador Android de Android Studio | `http://10.0.2.2:3000` |

### ¿Cómo obtener tu IP local?

Si utilizas un celular físico, debes utilizar la dirección IPv4 de tu computador.

**Windows:**

```bash
ipconfig
```

Busca la dirección IPv4 correspondiente al adaptador Wi-Fi.

**macOS / Linux:**

```bash
ifconfig
```

Busca la dirección `inet` de la interfaz de red activa.

Por ejemplo:

```dotenv
EXPO_PUBLIC_API_URL=http://192.168.1.15:3000
```

La dirección es solo un ejemplo. Debes reemplazarla por la IP real de tu computador.

Para que funcione la conexión desde un celular físico:

- El computador y el celular deben estar conectados a la misma red Wi-Fi.
- El backend debe estar ejecutándose.
- El firewall debe permitir las conexiones al puerto del backend.
- El servidor debe aceptar conexiones desde la red local.

---

## 3. Ejecutar la aplicación

Una vez configuradas las variables de entorno, inicia Expo:

```bash
npx expo start
```

Desde el menú de Expo puedes:

| Tecla | Acción |
|---|---|
| `w` | Ejecutar la aplicación en el navegador. |
| `a` | Abrir la aplicación en un emulador Android conectado. |
| `r` | Recargar la aplicación. |
| `Ctrl + C` | Detener el servidor de desarrollo. |

También puedes escanear el código QR desde Expo Go para ejecutar la aplicación en tu celular.

### Limpiar la caché de Expo

Si tienes problemas con Metro, dependencias o cambios que no se reflejan, puedes iniciar Expo limpiando la caché:

```bash
npx expo start --clear
```

Si quieres utilizar Expo Go explícitamente:

```bash
npx expo start --go --clear
```

---

## 4. Scripts disponibles

Los siguientes comandos corresponden al frontend:

| Comando | Descripción |
|---|---|
| `npm start` | Inicia el servidor de desarrollo de Expo. |
| `npx expo start` | Inicia Expo. |
| `npm run web` | Ejecuta la aplicación en el navegador, si está configurado en `package.json`. |
| `npm run android` | Ejecuta la aplicación en Android, si está configurado en `package.json`. |
| `npm run lint` | Ejecuta las comprobaciones de ESLint y Prettier, según la configuración del proyecto. |
| `npm run format` | Aplica el formato y las correcciones automáticas disponibles, según la configuración del proyecto. |

Los scripts disponibles pueden consultarse directamente en `package.json`.

---

## 5. Estructura general del proyecto

El frontend está organizado por responsabilidades para facilitar el mantenimiento y la reutilización del código.

```text
lirio_frontend/
│
├── app/                    # Pantallas y navegación de Expo Router
│
├── components/             # Componentes reutilizables de la interfaz
│   ├── LiquidGlass/        # Componentes visuales y superficies
│   ├── follow/             # Componentes relacionados con seguidores
│   └── ...
│
├── constants/              # Constantes y configuración visual
│
├── hooks/                  # Hooks personalizados
│   ├── general/
│   └── upload/
│
├── api/                    # Comunicación con los endpoints del backend
│
├── session/                # Contexto y estado de sesión
│
├── garment-types/          # Contexto y gestión de tipos de prendas
│
├── likes/                  # Lógica relacionada con los likes
│
├── types/                  # Tipos e interfaces de TypeScript
│
├── utils/                  # Funciones auxiliares
│
├── assets/                 # Recursos gráficos y tipografías
│
├── .env                    # Variables de entorno locales
├── package.json            # Dependencias y scripts
└── ...
```

La estructura puede contener directorios adicionales según los módulos y funcionalidades implementados.

---

## 6. Funcionalidades de la aplicación

Lirio & Hibisco está orientado a la exploración de moda, la publicación de outfits y la interacción entre usuarios.

Entre sus funcionalidades se encuentran:

- **Publicaciones:** visualización de outfits y contenido de la comunidad.
- **Detalle de publicaciones:** fotografías, información del outfit, autor y descripción.
- **Paletas de colores:** visualización de los tonos dominantes asociados a una publicación.
- **Interacciones:** likes y comentarios.
- **Gestión de comentarios:** creación, edición y eliminación de comentarios propios.
- **Guardados:** posibilidad de guardar publicaciones para consultarlas posteriormente.
- **Perfiles y seguimiento:** interacción con otros usuarios mediante el sistema de seguimiento.
- **Prendas y estilos:** organización y exploración de categorías relacionadas con la moda.
- **Notificaciones:** acceso a la experiencia de notificaciones de la aplicación.
- **Reportes:** herramientas para reportar contenido.

La disponibilidad de cada funcionalidad depende de la autenticación y de la comunicación correcta con el backend.

---

## 7. Solución de problemas comunes

### No se puede conectar con el backend

Comprueba lo siguiente:

1. Que el servidor NestJS esté ejecutándose.
2. Que MongoDB esté disponible.
3. Que `EXPO_PUBLIC_API_URL` tenga la dirección correcta.
4. Que el celular y el computador estén en la misma red Wi-Fi, si utilizas Expo Go.
5. Que el firewall no esté bloqueando el puerto del servidor.

### La aplicación no refleja los cambios

Detén Expo con `Ctrl + C` y ejecuta:

```bash
npx expo start --clear
```

### Los cambios en `.env` no se actualizan

Las variables `EXPO_PUBLIC_*` se incorporan durante el proceso de inicio de Expo.

Después de modificarlas, reinicia el servidor:

```bash
npx expo start --clear
```

### Problemas de compatibilidad entre dependencias

Ejecuta:

```bash
npx expo install --check
```

Para revisar el estado general del proyecto:

```bash
npx expo-doctor
```

### Problemas con Expo Go

Verifica que la versión de Expo Go sea compatible con el SDK utilizado por el proyecto. También puedes consultar los diagnósticos de `expo-doctor`.

### Errores de autenticación

Comprueba que:

- El backend esté activo.
- Las credenciales sean correctas.
- `JWT_SECRET` esté configurado.
- La API esté respondiendo correctamente.

---

## 8. Seguridad y buenas prácticas

Para mantener el proyecto seguro y facilitar su colaboración:

- No subas archivos `.env` a GitHub.
- No publiques claves privadas ni credenciales de servicios externos.
- Utiliza variables de entorno para las configuraciones sensibles.
- Mantén sincronizadas las versiones de dependencias con el SDK de Expo.
- Evita modificar contratos de la API sin coordinar los cambios con el backend.
- Ejecuta las comprobaciones de TypeScript y lint antes de integrar cambios.
- Trabaja con ramas independientes para desarrollar nuevas funcionalidades.

---

## 9. Repositorios

**Frontend:**  
https://github.com/jeronimoRD/lirio_frontend

**Backend:**  
https://github.com/isatm/lirio_backend

---

*Lirio & Hibisco — Un espacio para explorar, compartir y expresar el estilo personal.*