#include <DallasTemperature.h>
#include <OneWire.h>
#include <SoftwareSerial.h>

OneWire wire(2);
DallasTemperature sensors(&wire);
SoftwareSerial phone(10, 11);
bool told = false;

void setup() {
  sensors.begin();
  sensors.setResolution(9);
  phone.begin(9600);
  delay(4000);  // It finds the network.
  phone.print("AT+CMGF=1\r");
  delay(200);
}

void loop() {
  sensors.requestTemperatures();
  float celsius = sensors.getTempCByIndex(0);
  if (celsius > 35 && !told) {
    phone.print("AT+CMGS=\"+15550123\"\r");
    delay(200);
    phone.print("Greenhouse: ");
    phone.print(celsius, 1);
    phone.print(" C! Open a window.\x1a");
    told = true;
  }
  delay(100);
}
