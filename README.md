# Web to Control Arduino

Proyecto React + backend Node.js para comunicar un Arduino Uno mediante USB serie local.

## Requisitos

- Node.js 18+ instalado
- Arduino conectado por USB y puerto COM visible en Windows Device Manager

## Instalación

1. Abre una terminal en este directorio
2. Ejecuta:

```bash
npm install
```

## Configuración

- Edita la variable `SERIAL_PORT` en el archivo `server.js` o exporta en la terminal:

```bash
setx SERIAL_PORT COM3
setx SERIAL_BAUD 9600
```

Asegúrate de reemplazar `COM3` por el puerto correcto.

## Ejecución

```bash
npm run start
```

Esto iniciará:
- backend en `http://localhost:3001`
- frontend en `http://localhost:5173`

## Uso

- Envía comandos al Arduino desde la UI React
- Recibe datos de Arduino en tiempo real por WebSocket

## Nota

Si prefieres una sola aplicación, también puedes usar la Web Serial API en navegadores compatibles, pero en Windows la opción más estable es tener un backend local que maneje el puerto serie.
