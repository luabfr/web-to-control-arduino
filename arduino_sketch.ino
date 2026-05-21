#include <Servo.h>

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
    } else if (command.length() > 0) {
      Serial.println("ECHO:" + command);
    }
  }
}
