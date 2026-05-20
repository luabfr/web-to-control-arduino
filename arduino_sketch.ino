// Sketch simple para testear comunicación serial con Arduino Uno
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
    if (incomingChar == '\n') {
      dataAvailable = true;
    } else if (incomingChar != '\r') {  // Ignora retornos de carro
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
}
