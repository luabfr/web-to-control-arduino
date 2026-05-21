export type Template = {
  id: string
  name: string
  description: string
  actions: string[]
  instructions: string
  code: string
}

const templates: Template[] = [
  {
    id: 'serial',
    name: 'Serial Arduino Uno',
    description: 'Sketch simple para testear comunicación serial con Arduino Uno',
    actions: ['LED_ON', 'LED_OFF', 'STATUS', 'HELP', 'PING'],
    instructions: 'Copia este código en el Arduino IDE y cárgalo en tu Arduino Uno a 9600 baud.',
    code: `// Sketch simple para testear comunicación serial con Arduino Uno
// Velocidad: 9600 baud
// Pin LED: 13 (LED integrado)

#define LED_PIN 13
#define BAUD_RATE 9600

String inputData = "";
boolean dataAvailable = false;

void setup() {
  // Inicializa la comunicación serial a 9600 baud
  Serial.begin(BAUD_RATE);
  
  // Configura el pin del LED como salida
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);
  
  // Mensaje de bienvenida
  Serial.println("Arduino Uno Listo - Esperando comandos");
}

void loop() {
  // Lee datos del puerto serial
  if (Serial.available()) {
    char incomingChar = Serial.read();
    
    // Si recibe un salto de línea, procesa el comando
    if (incomingChar == '\\n') {
      dataAvailable = true;
    } else if (incomingChar != '\\r') {  // Ignora retornos de carro
      inputData += incomingChar;
    }
  }
  
  // Procesa el comando recibido
  if (dataAvailable) {
    processCommand(inputData);
    inputData = "";
    dataAvailable = false;
  }
}

void processCommand(String command) {
  // Convierte el comando a mayúsculas para comparación
  command.toUpperCase();
  command.trim();
  
  // Comandos soportados
  if (command == "LED_ON") {
    digitalWrite(LED_PIN, HIGH);
    Serial.println("OK:LED encendido");
  }
  else if (command == "LED_OFF") {
    digitalWrite(LED_PIN, LOW);
    Serial.println("OK:LED apagado");
  }
  else if (command == "STATUS") {
    int ledStatus = digitalRead(LED_PIN);
    String status = (ledStatus == HIGH) ? "ON" : "OFF";
    Serial.println("LED:" + status);
  }
  else if (command == "HELP") {
    Serial.println("Comandos disponibles:");
    Serial.println("- LED_ON");
    Serial.println("- LED_OFF");
    Serial.println("- STATUS");
    Serial.println("- HELP");
  }
  else if (command == "PING") {
    Serial.println("PONG");
  }
  else if (command.length() > 0) {
    // Echo del comando si no se reconoce
    Serial.println("ECHO:" + command);
  }
}`
  },
  {
    id: 'servos',
    name: 'Control de 2 Servos',
    description: 'Controla dos servomotores con 4 comandos: 15° izquierda/derecha para cada servo.',
    actions: ['S1_LEFT', 'S1_RIGHT', 'S2_LEFT', 'S2_RIGHT'],
    instructions: 'Copia este código en el Arduino IDE y conecta los servos a los pines 9 y 10.',
    code: `#include <Servo.h>

#define BAUD_RATE 9600
#define SERVO1_PIN 9
#define SERVO2_PIN 10
#define MOVE_ANGLE 15

Servo servo1;
Servo servo2;
int angle1 = 90;
int angle2 = 90;

void setup() {
  Serial.begin(BAUD_RATE);
  servo1.attach(SERVO1_PIN);
  servo2.attach(SERVO2_PIN);
  servo1.write(angle1);
  servo2.write(angle2);
  Serial.println("Arduino Uno Listo - Control servo");
}

void loop() {
  if (Serial.available()) {
    String command = Serial.readStringUntil('\n');
    command.trim();
    command.toUpperCase();

    if (command == "S1_LEFT") {
      angle1 = max(0, angle1 - MOVE_ANGLE);
      servo1.write(angle1);
      Serial.println("SERVO1:" + String(angle1));
    } else if (command == "S1_RIGHT") {
      angle1 = min(180, angle1 + MOVE_ANGLE);
      servo1.write(angle1);
      Serial.println("SERVO1:" + String(angle1));
    } else if (command == "S2_LEFT") {
      angle2 = max(0, angle2 - MOVE_ANGLE);
      servo2.write(angle2);
      Serial.println("SERVO2:" + String(angle2));
    } else if (command == "S2_RIGHT") {
      angle2 = min(180, angle2 + MOVE_ANGLE);
      servo2.write(angle2);
      Serial.println("SERVO2:" + String(angle2));
    } else if (command == "HELP") {
      Serial.println("Comandos disponibles: S1_LEFT, S1_RIGHT, S2_LEFT, S2_RIGHT, HELP");
    } else {
      Serial.println("ECHO:" + command);
    }
  }
}`
  }
]

export default templates
