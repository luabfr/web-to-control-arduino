# Arduino Sketch - Instrucciones de Instalación

## Archivo
`arduino_sketch.ino` - Sketch simple para testear comunicación serial

## Características
- 9600 baud (mismo que el servidor Node.js)
- Controla LED integrado en pin 13
- Responde a comandos simples
- Echo para comandos desconocidos

## Comandos soportados

| Comando | Respuesta | Acción |
|---------|-----------|--------|
| `LED_ON` | `OK:LED encendido` | Enciende LED pin 13 |
| `LED_OFF` | `OK:LED apagado` | Apaga LED pin 13 |
| `STATUS` | `LED:ON` o `LED:OFF` | Reporta estado del LED |
| `HELP` | Lista de comandos | Muestra ayuda |
| `PING` | `PONG` | Test de conectividad |
| Cualquier otro | `ECHO:comando` | Devuelve lo que recibió |

## Cómo cargar el sketch

1. Abre **Arduino IDE**
2. Copia el contenido de `arduino_sketch.ino`
3. Pégalo en una pestaña nueva
4. Selecciona:
   - **Placa**: Arduino Uno
   - **Puerto**: COM3 (o el puerto donde esté conectado tu Arduino)
5. Presiona **Subir** (botón de flecha →)

## Probar la comunicación

1. Abre **Monitor Serial** (Ctrl+Shift+M)
   - Velocidad: **9600 baud**
   - Terminación de línea: **Ambos NL & CR**

2. Escribe comandos:
   ```
   PING
   LED_ON
   STATUS
   LED_OFF
   HELP
   ```

3. Si ves respuestas, el Arduino está listo ✓

## Nota importante

Asegúrate de que el Arduino esté:
- Conectado por USB
- Reconocido en Device Manager (COM3 u otro COM visible)
- Con el script subido correctamente (debería ver un LED parpadeando al subir)
