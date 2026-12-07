import type {
  GlossaryEntry,
  OwaspChecklistItem,
  ReferenceComponent,
  TroubleshootingRow,
} from '../types';

export const REFERENCE_COMPONENTS: ReferenceComponent[] = [
  {
    id: 'comp-uno',
    name: { en: 'Arduino Uno R3', ar: 'لوحة Arduino Uno R3' },
    partCode: 'ATmega328P · 16 MHz · 5V TTL',
    category: { en: 'Microcontroller', ar: 'متحكم دقيق' },
    operatingVoltage: '5V Logic (7–12V VIN)',
    voltageRuleTags: ['5V_TTL'],
    pins: ['5V', '3V3 (50mA max)', 'GND', 'A0–A5 (10-bit ADC)', '~D3,~D5,~D6,~D9,~D10,~D11 (PWM)', 'A4(SDA)/A5(SCL)'],
    summary: {
      en: 'Foundational 5V microcontroller ideal for Levels 1–2: breadboard circuits, Ohm’s law, 10-bit ADC (0–1023), and hardware PWM dimming without delicate 3.3V pin fragility.',
      ar: 'متحكم أساسي بجهد 5V مثالي للمستويين 1 و 2: لوحات التجارب، قانون أوم، قراءة ADC بدقة 10-bit، وإشارات PWM العتادية.',
    },
    caution: {
      en: 'Cap each GPIO at ≤20 mA continuous (40 mA max) and total port current ≤200 mA. Never power DC motors or servos directly from the 5V pin.',
      ar: 'حدّ التيار المستمر لكل منفذ هو ≤20 mA (والأقصى 40 mA). لا تغذِّ المحركات أو السيرفو مباشرة من منفذ 5V.',
    },
    codeSnippet: `pinMode(9, OUTPUT);\nanalogWrite(9, 128); // 50% hardware PWM on ~D9`,
  },
  {
    id: 'comp-esp32',
    name: { en: 'ESP32-WROOM-32E', ar: 'معالج ESP32-WROOM-32E' },
    partCode: 'Dual-Core 240 MHz · Wi-Fi / BLE',
    category: { en: 'IoT Microcontroller', ar: 'متحكم إنترنت الأشياء' },
    operatingVoltage: '3.3V Logic MAX (Not 5V Tolerant)',
    voltageRuleTags: ['3V3_ONLY', 'ADC1_WIFI'],
    pins: ['3V3', 'GND', 'GPIO32–39 (ADC1 · Wi-Fi Safe)', 'GPIO34–39 (Input-Only)', 'GPIO21(SDA)/GPIO22(SCL)', 'Avoid Boot Strapping: GPIO0,2,12,15'],
    summary: {
      en: 'Dual-core 3.3V IoT microcontroller for Levels 3–4 with 12-bit ADC (0–4095), Wi-Fi/MQTT networking, and microamp RTC Deep Sleep for Gulf solar weather & water nodes.',
      ar: 'متحكم إنترنت أشياء ثنائي النواة بجهد 3.3V للمستويين 3 و 4 مع ADC بدقة 12-bit وشبكة Wi-Fi/MQTT ووضع السكون العميق للمشاريع الشمسية.',
    },
    caution: {
      en: 'CRITICAL RULES: (1) 3.3V MAX on every GPIO — 5V destroys the silicon. (2) ADC2 pins fail whenever Wi-Fi is active; ALWAYS wire analog sensors to ADC1 (GPIO32–39). (3) Keep strapping pins GPIO0/2/12/15 clear during boot.',
      ar: 'قواعد حرجة: (1) الحد الأقصى 3.3V لكل منفذ GPIO و 5V يتلف الشريحة. (2) يتوقف ADC2 عند تفعيل Wi-Fi؛ استخدم ADC1 (GPIO32–39) دائماً. (3) تجنب منافذ الإقلاع GPIO0/2/12/15.',
    },
    codeSnippet: `// Always use ADC1 (GPIO34) when Wi-Fi is enabled!\nint raw = analogRead(34); // 12-bit: 0..4095`,
  },
  {
    id: 'comp-led',
    name: { en: 'LED (Light-Emitting Diode)', ar: 'المصباح الثنائي الباعث للضوء (LED)' },
    partCode: '5mm Diode · Vf ≈ 1.8V–3.2V',
    category: { en: 'Indicator / Optical Output', ar: 'مؤشر ضوئي' },
    operatingVoltage: '1.8V–3.2V Forward (Needs Resistor)',
    voltageRuleTags: ['5V_TTL', '3V3_ONLY'],
    pins: ['Anode (+ Long Leg → Signal via Resistor)', 'Cathode (- Flat Edge / Short Leg → GND)'],
    summary: {
      en: 'Polarized semiconductor light source used for status signaling and hardware PWM dimming experiments. Emits proportional brightness when driven at 490 Hz–5 kHz PWM.',
      ar: 'مصدر ضوء شبه موصل مستقطب يُستخدم للمؤشرات والتعتيم المتدرج بـ PWM. يمر التيار من المصعد (+) إلى المهبط (-) فقط.',
    },
    caution: {
      en: 'Never connect an LED directly to 5V or 3.3V without a series resistor (220Ω on 5V ≈ 13.6 mA; 100Ω–220Ω on 3.3V ≈ 6 mA).',
      ar: 'لا تصل LED مباشرة بجهد 5V أو 3.3V بدون مقاومة توالٍ (220Ω على 5V تعطي ~13.6 mA).',
    },
    codeSnippet: `pinMode(9, OUTPUT);\nanalogWrite(9, 196); // ~77% brightness`,
  },
  {
    id: 'comp-resistor',
    name: { en: 'Fixed Resistors (220Ω · 1kΩ · 2kΩ · 10kΩ)', ar: 'المقاومات الثابتة (220Ω · 1kΩ · 2kΩ · 10kΩ)' },
    partCode: '¼W Carbon/Metal Film · ±1%–5%',
    category: { en: 'Passive Safety Component', ar: 'مكون حماية سلبي' },
    operatingVoltage: 'Passive (Rated 0.25W)',
    voltageRuleTags: ['5V_TTL', '3V3_ONLY'],
    pins: ['Non-Polarized Lead A', 'Non-Polarized Lead B'],
    summary: {
      en: 'Essential building block for LED current limiting (220Ω), sensor pull-ups/pull-downs (10kΩ), and 5V-to-3.3V ESP32 voltage dividers (1kΩ top + 2kΩ bottom → 3.33V).',
      ar: 'العنصر الأساسي لتحديد تيار LED (220Ω)، ومقاومات السحب (10kΩ)، ومقسمات خفض 5V إلى 3.3V لـ ESP32 (1kΩ أعلى + 2kΩ أسفل = 3.33V).',
    },
    caution: {
      en: 'Always verify color bands or measure with a multimeter before wiring a 1kΩ/2kΩ ESP32 divider — reversing 1kΩ and 2kΩ yields 1.67V instead of 3.33V.',
      ar: 'تحقق دائماً من ألوان الحلقات أو قسها بالملتيميتر قبل توصيل مقسم 1kΩ/2kΩ.',
    },
    codeSnippet: `// Voltage Divider Formula:\n// V_out = V_in * (R_bottom / (R_top + R_bottom))\n// 5.0V * (2000 / (1000 + 2000)) = 3.33V (ESP32 Safe)`,
  },
  {
    id: 'comp-ldr',
    name: { en: 'LDR (Photoresistor)', ar: 'المقاومة الضوئية (LDR)' },
    partCode: 'GL5528 CdS · 600Ω–100kΩ',
    category: { en: 'Analog Optical Sensor', ar: 'مستشعر ضوئي تناظري' },
    operatingVoltage: '3.3V (ESP32) or 5V (Arduino) Divider',
    voltageRuleTags: ['5V_TTL', '3V3_ONLY', 'ADC1_WIFI'],
    pins: ['Lead 1 (to 5V or 3V3)', 'Lead 2 (to ADC Midpoint + 10kΩ to GND)'],
    summary: {
      en: 'Light-Dependent Resistor whose resistance falls steeply in bright light. Forms an analog voltage divider with a 10kΩ resistor for classroom lamps and dual-LDR solar dust monitoring.',
      ar: 'مقاومة تنخفض قيمتها بشدة عند سقوط الضوء؛ تُركّب مع مقاومة 10kΩ كمقسم جهد لمصابيح الفصول ومراقبة غبار الألواح الشمسية.',
    },
    caution: {
      en: 'Match the divider supply rail to your board: use 5V on Arduino Uno A0, and strictly 3V3 on ESP32 ADC1 (GPIO34/35).',
      ar: 'طابق تغذية مقسم الجهد مع اللوحة: 5V لـ Arduino Uno و 3V3 حصراً لـ ESP32 على ADC1.',
    },
    codeSnippet: `int lightRaw = analogRead(A0); // Uno: 0..1023\n// On ESP32: analogRead(34) with 3V3 divider (0..4095)`,
  },
  {
    id: 'comp-hcsr04',
    name: { en: 'HC-SR04 Ultrasonic Sensor', ar: 'مستشعر الموجات فوق الصوتية HC-SR04' },
    partCode: '40 kHz Ranging · 2–400 cm',
    category: { en: 'Distance Sensor', ar: 'مستشعر مسافة' },
    operatingVoltage: '5V VCC · 5V ECHO (Divide for ESP32!)',
    voltageRuleTags: ['5V_TTL', '3V3_ONLY'],
    pins: ['VCC (5V)', 'TRIG (3.3V/5V Input)', 'ECHO (5V Output!)', 'GND'],
    summary: {
      en: 'Measures non-contact distance via ultrasonic time-of-flight for parking assistants, obstacle-avoiding rovers, rooftop water-tank gauges, and wadi flood monitors.',
      ar: 'يقيس المسافة بدون تلامس عبر زمن الصدى لمساعد الاصطفاف والروبوتات وخزانات المياه ورصد سيول الأودية.',
    },
    caution: {
      en: '5V-to-3.3V RULE: HC-SR04 outputs a 5V ECHO pulse. On ESP32, ALWAYS pass ECHO through a 1kΩ (series) / 2kΩ (to GND) voltage divider to step down to 3.33V.',
      ar: 'قاعدة 5V إلى 3.3V: يخرج منفذ ECHO نبضة 5V. على ESP32 مرّر ECHO دائماً عبر مقسم 1kΩ / 2kΩ لخفضها إلى 3.33V.',
    },
    codeSnippet: `unsigned long us = pulseIn(ECHO_PIN, HIGH, 30000UL);\nfloat cm = (us * 0.0343f) / 2.0f;`,
  },
  {
    id: 'comp-pir',
    name: { en: 'PIR HC-SR501 Motion Sensor', ar: 'مستشعر الحركة بالأشعة تحت الحمراء PIR HC-SR501' },
    partCode: 'Passive Infrared · 3–7 m Range',
    category: { en: 'Occupancy Sensor', ar: 'مستشعر إشغال وحركة' },
    operatingVoltage: '5V VCC · Native 3.3V Digital OUT',
    voltageRuleTags: ['5V_TTL', '3V3_ONLY'],
    pins: ['VCC (5V–12V)', 'OUT (3.3V HIGH on Motion)', 'GND', 'Sensitivity & Time-Delay Trimmers'],
    summary: {
      en: 'Detects changes in body heat infrared radiation for smart classroom HVAC occupancy control and automatic energy-saving corridors.',
      ar: 'يكشف تغيرات الأشعة تحت الحمراء لحرارة الجسم للتحكم الذكي بالتكييف وإضاءة الممرات الموفرة للطاقة.',
    },
    caution: {
      en: 'Built-in 3.3V regulator makes OUT safe for both Arduino Uno and ESP32. Allow 30–60s warm-up after power-on and avoid pointing directly at hot sunlit windows.',
      ar: 'المنظم الداخلي يجعل مخرج OUT بجهد 3.3V آمناً لـ Arduino و ESP32. امنحه 30–60 ثانية إحماء بعد التشغيل.',
    },
    codeSnippet: `pinMode(27, INPUT);\nbool motion = digitalRead(27) == HIGH;`,
  },
  {
    id: 'comp-dht22',
    name: { en: 'DHT22 (AM2302) Climate Sensor', ar: 'مستشعر الحرارة والرطوبة DHT22' },
    partCode: '−40°C to +80°C · ±0.5°C · 0–100% RH',
    category: { en: 'Environmental Sensor', ar: 'مستشعر مناخي' },
    operatingVoltage: '3.3V (ESP32) or 5V (Arduino)',
    voltageRuleTags: ['5V_TTL', '3V3_ONLY'],
    pins: ['VCC (3.3V or 5V)', 'DATA (+ 10kΩ Pull-Up to VCC)', 'NC', 'GND'],
    summary: {
      en: 'Calibrated digital climate sensor ideal for Gulf heat-index classrooms, Wi-Fi telemetry nodes, and dew-point lockouts on solar dust wipers.',
      ar: 'مستشعر مناخ رقمي معاير مثالي لمؤشر الحرارة في الفصول وعقد Wi-Fi وقفل الندى لمسّاحات الألواح الشمسية.',
    },
    caution: {
      en: 'Strictly wait ≥2 seconds between reads or dht.readTemperature() returns NaN. Always power from 3V3 when wired to ESP32.',
      ar: 'التزم بفاصل ≥2 ثانية بين كل قراءتين وإلا سيعيد NaN. غذّه من 3V3 حصراً عند استخدام ESP32.',
    },
    codeSnippet: `float t = dht.readTemperature();\nif (isnan(t)) return; // Guard against NaN`,
  },
  {
    id: 'comp-soil',
    name: { en: 'Capacitive Soil Sensor v1.2', ar: 'مجس رطوبة التربة السعوي v1.2' },
    partCode: 'Corrosion-Resistant · Analog Output',
    category: { en: 'Agriculture Sensor', ar: 'مستشعر زراعي' },
    operatingVoltage: '3.3V–5V (Use 3.3V on ESP32 ADC1)',
    voltageRuleTags: ['3V3_ONLY', 'ADC1_WIFI'],
    pins: ['VCC (3.3V for ESP32)', 'AOUT (Higher V = Dry, Lower V = Wet)', 'GND'],
    summary: {
      en: 'Measures dielectric permittivity without exposed metal electrodes, surviving saline Gulf desert soils far longer than resistive forks.',
      ar: 'يقيس السماحية الكهربائية بدون أقطاب معدنية مكشوفة، فيصمد في تربة الخليج المالحة لفترة أطول بكثير من المجسات المقاومة.',
    },
    caution: {
      en: 'Wire AOUT to ESP32 ADC1 (GPIO34–36) so Wi-Fi never blocks readings. Calibrate DRY_CAL (air/dry sand) and WET_CAL (saturated soil) individually.',
      ar: 'وصّل AOUT بمنفذ ADC1 (GPIO34–36) ليعمل مع Wi-Fi. عاير قيمتي الجاف والرطب لكل مجس.',
    },
    codeSnippet: `int raw = analogRead(34); // ADC1 Wi-Fi safe\nint pct = constrain(map(raw, 3150, 1350, 0, 100), 0, 100);`,
  },
  {
    id: 'comp-servo',
    name: { en: 'SG90 Micro Servo Actuator', ar: 'محرك السيرفو SG90' },
    partCode: '50 Hz PWM · 0°–180° · 1.8 kg·cm',
    category: { en: 'Position Actuator', ar: 'مشغّل زاوي' },
    operatingVoltage: '4.8V–6V External Rail + Shared GND',
    voltageRuleTags: ['EXT_POWER_GND'],
    pins: ['Brown (Common GND)', 'Red (+5V External Supply)', 'Orange/Yellow (PWM Signal)'],
    summary: {
      en: 'Closed-loop geared actuator controlled by 1–2 ms pulses every 20 ms (50 Hz) for classroom shading louvers, ultrasonic radar sweeps, and Falaj model gates.',
      ar: 'مشغّل مغلق الحلقة يُتحكم بزاويته (0°–180°) بنبضات 50 Hz لشرائح التظليل ومسح الموجات وبوابات الأفلاج.',
    },
    caution: {
      en: 'EXTERNAL POWER + SHARED GND RULE: Even one stalling SG90 draws 500–750 mA, triggering ESP32 brownouts or Uno resets. Power Red/Brown from an external 5V supply and link GND to the MCU.',
      ar: 'قاعدة التغذية الخارجية والأرضي المشترك: يسحب SG90 حتى 750 mA عند التحميل مما يعيد تشغيل ESP32. غذّه من مصدر 5V خارجي مع ربط GND مشترك.',
    },
    codeSnippet: `louver.attach(18);\nlouver.write(90); // Center position`,
  },
  {
    id: 'comp-l298n',
    name: { en: 'L298N Dual H-Bridge Motor Driver', ar: 'مشغّل المحركات المزدوج L298N' },
    partCode: 'Dual DC Motor · Up to 2A / Channel',
    category: { en: 'Power Actuator Driver', ar: 'مشغّل محركات قدرة' },
    operatingVoltage: '7.4V–12V Motor Rail + Shared GND',
    voltageRuleTags: ['EXT_POWER_GND', '5V_TTL'],
    pins: ['+12V (External Battery)', 'GND (Battery + MCU Common GND)', 'ENA/ENB (PWM Speed)', 'IN1–IN4 (Direction)', 'OUT1–OUT4 (Motors)'],
    summary: {
      en: 'Controls bidirectional speed and braking of two DC gearmotors in desert rovers and linear solar wiper carriages while isolating heavy motor currents from microcontroller pins.',
      ar: 'يتحكم بسرعة واتجاه محركين DC في الروبوتات ومسّاحات الألواح الشمسية مع عزل تيار المحركات العالي عن منافذ المتحكم.',
    },
    caution: {
      en: 'EXTERNAL POWER + SHARED GND RULE: Power +12V from an external 7.4V–12V battery (never USB 5V), tie L298N GND to Arduino/ESP32 GND, and note ~2V internal voltage drop.',
      ar: 'قاعدة الطاقة الخارجية: غذِّ +12V من بطارية خارجية 7.4V–12V، واربط GND بين L298N والمتحكم، مع مراعاة فقدان ~2V داخلياً.',
    },
    codeSnippet: `digitalWrite(IN1, HIGH); digitalWrite(IN2, LOW);\nanalogWrite(ENA, 185); // Forward PWM speed`,
  },
  {
    id: 'comp-oled',
    name: { en: 'SSD1306 0.96" I2C OLED Display', ar: 'شاشة SSD1306 OLED بواجهة I2C' },
    partCode: '128×64 Monochrome · I2C 0x3C',
    category: { en: 'Display Output', ar: 'شاشة عرض' },
    operatingVoltage: '3.3V or 5V (Matches MCU)',
    voltageRuleTags: ['5V_TTL', '3V3_ONLY'],
    pins: ['VCC (3.3V or 5V)', 'GND', 'SDA (Uno A4 / ESP32 GPIO21)', 'SCL (Uno A5 / ESP32 GPIO22)'],
    summary: {
      en: 'High-contrast self-emissive OLED screen requiring only two data wires (SDA/SCL) to display live heat index, soil moisture, battery health, and diagnostic states.',
      ar: 'شاشة عالية التباين تعمل بسلكي بيانات فقط (SDA/SCL) لعرض مؤشر الحرارة ورطوبة التربة وحالة البطارية والتشخيص.',
    },
    caution: {
      en: 'On Arduino Uno, SSD1306 allocates a 1 KB RAM framebuffer (50% of SRAM); avoid large String concatenations to prevent silent heap crashes. Verify I2C address 0x3C vs 0x3D.',
      ar: 'تستهلك الشاشة 1 KB من ذاكرة Uno RAM؛ تجنب نصوص String الضخمة وتأكد من عنوان I2C (0x3C أو 0x3D).',
    },
    codeSnippet: `display.begin(SSD1306_SWITCHCAPVCC, 0x3C);\ndisplay.clearDisplay(); display.display();`,
  },
];

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    id: 'g-pwm',
    termEn: 'PWM (Pulse-Width Modulation)',
    termAr: 'تعديل عرض النبضة',
    symbol: 'analogWrite(pin, 0–255)',
    definition: {
      en: 'Switching a digital pin rapidly between HIGH and LOW to simulate intermediate analog power levels by varying the duty cycle percentage.',
      ar: 'تبديل المنفذ الرقمي بسرعة بين HIGH و LOW لمحاكاة مستويات طاقة متدرجة عبر تغيير نسبة زمن التشغيل (Duty Cycle).',
    },
  },
  {
    id: 'g-adc',
    termEn: 'ADC1 vs. ADC2 (ESP32)',
    termAr: 'قنوات ADC1 مقابل ADC2 في ESP32',
    symbol: 'ADC1: GPIO32–39 (Wi-Fi Safe)',
    definition: {
      en: 'On ESP32, ADC2 shares hardware with the Wi-Fi radio and cannot read analog sensors while Wi-Fi is active. Always wire sensors to ADC1 (GPIO32–GPIO39).',
      ar: 'في ESP32 يشترك ADC2 مع وحدة Wi-Fi ويتوقف أثناء الاتصال؛ لذا يجب دائماً توصيل المستشعرات التناظرية بمنافذ ADC1 (GPIO32–39).',
    },
  },
  {
    id: 'g-vdiv',
    termEn: 'Voltage Divider (5V → 3.3V)',
    termAr: 'مقسّم الجهد للحماية (5V → 3.3V)',
    symbol: '1kΩ + 2kΩ → 3.33V',
    definition: {
      en: 'Two series resistors scaling a 5V sensor signal (such as HC-SR04 ECHO) down to 3.33V so it safely enters a 3.3V-only ESP32 GPIO.',
      ar: 'مقاومتان على التوالي لخفض إشارة مستشعر 5V (مثل ECHO في HC-SR04) إلى 3.33V لحماية منفذ ESP32.',
    },
  },
  {
    id: 'g-strapping',
    termEn: 'ESP32 Boot Strapping Pins',
    termAr: 'منافذ إقلاع ESP32 (Strapping Pins)',
    symbol: 'GPIO0, GPIO2, GPIO12, GPIO15',
    definition: {
      en: 'Special pins sampled by ESP32 at power-on to select flash voltage and boot mode. Pulling them HIGH or LOW with sensors can prevent code upload or booting.',
      ar: 'منافذ يقرأها ESP32 لحظة التشغيل لتحديد وضع الإقلاع وجهد الفلاش؛ ربط مستشعرات بها قد يمنع الإقلاع أو رفع الشيفرة.',
    },
  },
  {
    id: 'g-brownout',
    termEn: 'Brownout Detector Reset',
    termAr: 'إعادة التشغيل بسبب هبوط الجهد (Brownout)',
    symbol: 'Brownout detector was triggered',
    definition: {
      en: 'Hardware safeguard on ESP32 that halts and resets the chip when supply voltage dips below ~2.43V during Wi-Fi TX spikes or motor/servo startup surges.',
      ar: 'حماية عتادية تعيد تشغيل ESP32 عند هبوط جهد التغذية تحت ~2.43V بسبب نبضات Wi-Fi أو تشغيل المحركات.',
    },
  },
  {
    id: 'g-hysteresis',
    termEn: 'Hysteresis (Deadband)',
    termAr: 'الهسترة (نطاق الخمول)',
    symbol: 'START < STOP',
    definition: {
      en: 'Using separate turn-on and turn-off thresholds so sensors near a boundary do not rapidly flicker lamps, irrigation relays, or HVAC fans.',
      ar: 'استخدام حدّين مختلفين للتشغيل والإطفاء لمنع ارتعاش المصابيح أو صمامات الري أو المراوح قرب الحد الفاصل.',
    },
  },
  {
    id: 'g-gnd',
    termEn: 'Common Ground (Shared GND)',
    termAr: 'الأرضي المشترك (GND)',
    symbol: '0V Reference',
    definition: {
      en: 'Shared 0V reference node required between a microcontroller and every external battery, L298N motor driver, servo rail, or sensor.',
      ar: 'نقطة مرجعية مشتركة بجهد 0V يجب ربطها بين المتحكم وكل بطارية محركات خارجية أو سيرفو أو مستشعر.',
    },
  },
  {
    id: 'g-wdt',
    termEn: 'Hardware Watchdog Timer (WDT)',
    termAr: 'مؤقت المراقبة العتادي (Watchdog)',
    symbol: 'esp_task_wdt_reset()',
    definition: {
      en: 'Independent hardware timer that automatically reboots an unattended IoT field node (like a wadi flood monitor) if software freezes.',
      ar: 'مؤقت عتادي مستقل يعيد تشغيل عقدة IoT الميدانية تلقائياً إذا تجمد البرنامج أثناء العمل.',
    },
  },
  {
    id: 'g-deepsleep',
    termEn: 'RTC Deep Sleep',
    termAr: 'السكون العميق بمؤقت RTC',
    symbol: 'esp_deep_sleep_start()',
    definition: {
      en: 'Ultra-low-power ESP32 mode (~10–150 µA) powering down CPU and Wi-Fi between periodic sensor bursts for off-grid solar stations.',
      ar: 'وضع فائق التوفير للطاقة (~10–150 µA) يطفئ المعالج و Wi-Fi بين القراءات لتشغيل المحطات الشمسية لأشهر.',
    },
  },
  {
    id: 'g-flyback',
    termEn: 'Flyback Diode',
    termAr: 'دايود الحماية العكسي (Flyback)',
    symbol: '1N4007 across Coil',
    definition: {
      en: 'Reverse-biased diode placed across inductive coils (relays, 12V irrigation solenoids) to safely dissipate high-voltage kickback spikes.',
      ar: 'دايود يوضع عكسياً على ملفات الصمامات والمرحلات لتفريغ نبضات الجهد الارتدادي العالي بأمان.',
    },
  },
  {
    id: 'g-mqtt',
    termEn: 'MQTT / MQTTS Protocol',
    termAr: 'بروتوكول MQTT / MQTTS',
    symbol: 'TLS Port 8883',
    definition: {
      en: 'Lightweight publish/subscribe IoT protocol; always enable TLS encryption (MQTTS on port 8883) and device auth tokens in Level 3–4 deployments.',
      ar: 'بروتوكول خفيف لإنترنت الأشياء بنمط النشر والاشتراك؛ فعّل دائماً تشفير TLS (منفذ 8883) ومفاتيح التوثيق.',
    },
  },
  {
    id: 'g-millis',
    termEn: 'Non-Blocking millis() Timing',
    termAr: 'التوقيت غير الحاجب millis()',
    symbol: 'now - prev >= interval',
    definition: {
      en: 'Measuring elapsed milliseconds with subtraction instead of delay() so buttons, sensors, and safety checks remain responsive at all times.',
      ar: 'حساب الزمن المنقضي بالطرح بدلاً من delay() لضمان استجابة الأزرار والمستشعرات وفحوصات الأمان باستمرار.',
    },
  },  // Foundation Pathway terms (ages 11–14) — bilingual glossary §15.2 of the curriculum research report
  {
    id: 'g-algorithm',
    termEn: 'Algorithm',
    termAr: 'خوارزمية',
    definition: {
      en: 'An ordered, unambiguous list of logical steps that solves a problem or completes a task.',
      ar: 'خطوات منطقية مرتبة ومتسلسلة لحل مشكلة أو أداء مهمة.',
    },
  },
  {
    id: 'g-decomposition',
    termEn: 'Decomposition',
    termAr: 'تجزئة المشكلة',
    definition: {
      en: 'Breaking a big challenge into small parts that are easier to design and test one at a time.',
      ar: 'تقسيم التحدي الكبير إلى أجزاء صغيرة يسهل تصميمها واختبارها كلٌّ على حدة.',
    },
  },
  {
    id: 'g-abstraction',
    termEn: 'Abstraction',
    termAr: 'التجريد',
    definition: {
      en: 'Focusing on the essential idea and hiding operational details that do not matter right now.',
      ar: 'التركيز على الفكرة الأساسية وإخفاء التفاصيل التشغيلية غير الضرورية في هذه اللحظة.',
    },
  },
  {
    id: 'g-ipo',
    termEn: 'Input–Process–Output (IPO)',
    termAr: 'مدخلات–معالجة–مخرجات',
    symbol: 'Sensor → MCU → Actuator',
    definition: {
      en: 'A systems model: every automated device reads inputs, processes them with rules, and produces outputs.',
      ar: 'نموذج للأنظمة: كل جهاز آلي يقرأ مدخلات ويعالجها وفق قواعد ثم يُنتج مخرجات.',
    },
  },
  {
    id: 'g-variable',
    termEn: 'Variable',
    termAr: 'متغيّر',
    symbol: 'int distanceCm = 0;',
    definition: {
      en: 'A named place in memory holding a value that can change, such as a temperature or a distance.',
      ar: 'موقع مُسمّى في الذاكرة يحفظ قيمة قابلة للتحديث مثل درجة الحرارة أو المسافة.',
    },
  },
  {
    id: 'g-conditional',
    termEn: 'Conditional Statement',
    termAr: 'جملة شرطية',
    symbol: 'if / else if / else',
    definition: {
      en: 'An instruction that runs an action only when a logical condition is true.',
      ar: 'تعليمة تنفّذ إجراءً محدداً فقط عند تحقق شرط منطقي.',
    },
  },
  {
    id: 'g-loop',
    termEn: 'Loop / Iteration',
    termAr: 'حلقة تكرار',
    symbol: 'for · while · loop()',
    definition: {
      en: 'A structure that repeats a group of instructions a set number of times or while a condition holds.',
      ar: 'بنية برمجية تعيد تنفيذ مجموعة أوامر تلقائياً وفق عدد محدد أو ما دام شرط معين متحققاً.',
    },
  },
  {
    id: 'g-function',
    termEn: 'Function',
    termAr: 'دالة برمجية',
    symbol: 'void driveForward(int speed)',
    definition: {
      en: 'A named block of instructions that performs one job and can be called whenever it is needed.',
      ar: 'كتلة أوامر مسمّاة تؤدي وظيفة محددة ويمكن استدعاؤها عند الحاجة.',
    },
  },
  {
    id: 'g-debugging',
    termEn: 'Debugging',
    termAr: 'تتبّع الأخطاء وإصلاحها',
    definition: {
      en: 'Systematically testing code and circuit to find the cause of a fault — form a hypothesis, measure, then fix.',
      ar: 'الفحص المنهجي للكود والدائرة لاكتشاف سبب العطل ومعالجته: فرضية، ثم قياس، ثم إصلاح.',
    },
  },
  {
    id: 'g-failure-artifact',
    termEn: 'Failure Artifact',
    termAr: 'أثر الإخفاق',
    definition: {
      en: 'A documented record of something that failed: what you expected, what you measured, and how you fixed it.',
      ar: 'سجل موثّق لتجربة أخفقت: ما توقعته، وما قِسته، وكيف أصلحته.',
    },
  },
  {
    id: 'g-circuit',
    termEn: 'Electric Circuit',
    termAr: 'دائرة كهربائية',
    definition: {
      en: 'A closed path that lets current flow from the power source and back to it.',
      ar: 'مسار مغلق يسمح بمرور التيار الكهربائي من مصدر الطاقة والعودة إليه.',
    },
  },
  {
    id: 'g-ohm',
    termEn: 'Voltage · Current · Resistance (Ohm’s Law)',
    termAr: 'الجهد · التيار · المقاومة (قانون أوم)',
    symbol: 'V = I × R',
    definition: {
      en: 'Voltage (V) pushes charge, current (A or mA) is the flow rate, and resistance (Ω) opposes the flow.',
      ar: 'الجهد (V) يدفع الشحنات، والتيار (A أو mA) هو معدل تدفقها، والمقاومة (Ω) تمانع مرورها.',
    },
  },
  {
    id: 'g-series-parallel',
    termEn: 'Series / Parallel',
    termAr: 'التوصيل على التوالي / التوازي',
    definition: {
      en: 'Series shares one path for the current; parallel splits it into branches that share the same voltage.',
      ar: 'التوالي مسار واحد مشترك للتيار، أما التوازي فمسارات متفرعة متساوية الجهد.',
    },
  },
  {
    id: 'g-short',
    termEn: 'Short Circuit',
    termAr: 'دائرة قصر',
    definition: {
      en: 'An unintended direct link between + and − that causes very high current and dangerous heat. Unplug immediately.',
      ar: 'تلامس مباشر غير مقصود بين الموجب والسالب يسبب تياراً مرتفعاً وحرارة خطيرة. افصل الطاقة فوراً.',
    },
  },
  {
    id: 'g-polarity',
    termEn: 'Polarity',
    termAr: 'القطبية',
    symbol: 'LED: long leg = +',
    definition: {
      en: 'The correct direction for connecting the positive (+) and negative (−) terminals of a component.',
      ar: 'اتجاه التوصيل الصحيح للطرف الموجب (+) والطرف السالب (−) في العنصر.',
    },
  },
  {
    id: 'g-breadboard',
    termEn: 'Breadboard',
    termAr: 'لوحة التجارب',
    definition: {
      en: 'A solderless board with hidden internal connection strips for building and testing circuits quickly.',
      ar: 'لوحة بلا لحام تحتوي على شرائط توصيل داخلية لبناء الدوائر واختبارها بسرعة.',
    },
  },
  {
    id: 'g-microcontroller',
    termEn: 'Microcontroller',
    termAr: 'متحكم دقيق',
    symbol: 'Uno (5V) · ESP32 (3.3V)',
    definition: {
      en: 'A small embedded computer chip that reads sensor signals and controls actuators directly.',
      ar: 'شريحة حاسوبية مدمجة صغيرة تقرأ إشارات الحساسات وتتحكم في المشغّلات مباشرة.',
    },
  },
  {
    id: 'g-digital-analog',
    termEn: 'Digital vs. Analog Signal',
    termAr: 'الإشارة الرقمية مقابل التماثلية',
    symbol: 'HIGH/LOW · analogRead()',
    definition: {
      en: 'A digital signal has two states (HIGH/LOW); an analog input is a continuous voltage converted to a number by the ADC.',
      ar: 'الإشارة الرقمية لها حالتان فقط (HIGH/LOW)، أما المدخل التماثلي فجهد متغير مستمر يحوّله ADC إلى قيمة رقمية.',
    },
  },
  {
    id: 'g-serial',
    termEn: 'Serial Communication',
    termAr: 'الاتصال التسلسلي',
    symbol: 'Serial.begin(9600)',
    definition: {
      en: 'Exchanging text and numbers between the board and the computer for testing and display.',
      ar: 'تبادل البيانات النصية والرقمية بين اللوحة والحاسوب لأغراض الفحص والعرض.',
    },
  },
  {
    id: 'g-sensor-actuator',
    termEn: 'Sensor / Actuator',
    termAr: 'الحسّاس / المشغّل',
    definition: {
      en: 'A sensor turns a physical quantity (heat, light, distance) into an electrical signal; an actuator turns a signal into motion, sound or action.',
      ar: 'الحسّاس يحوّل كمية فيزيائية (حرارة، ضوء، مسافة) إلى إشارة كهربائية، والمشغّل يحوّل الإشارة إلى حركة أو صوت أو فعل.',
    },
  },
  {
    id: 'g-transistor-relay',
    termEn: 'Transistor / Relay',
    termAr: 'الترانزستور / المرحّل',
    definition: {
      en: 'Electronic switches that let a weak control signal safely switch a bigger load; a relay also isolates the two circuits.',
      ar: 'مفاتيح إلكترونية تتيح لإشارة ضعيفة التحكم بأمان في حِمل أكبر، والمرحّل يعزل الدائرتين عن بعضهما أيضاً.',
    },
  },
  {
    id: 'g-hbridge',
    termEn: 'Motor Driver (H-Bridge)',
    termAr: 'وحدة قيادة المحركات (قنطرة H)',
    symbol: 'IN1/IN2 · ENA (PWM)',
    definition: {
      en: 'A circuit that controls a motor’s direction and speed without overloading the microcontroller.',
      ar: 'دائرة تتحكم في اتجاه دوران المحرك وسرعته دون إجهاد المتحكم.',
    },
  },
  {
    id: 'g-feedback',
    termEn: 'Feedback Control',
    termAr: 'التحكم بالتغذية الراجعة',
    symbol: 'sense → think → act',
    definition: {
      en: 'Continuously adjusting actuator commands based on live sensor readings — the basis of every autonomous robot.',
      ar: 'تعديل أوامر المشغّلات باستمرار استناداً إلى القراءات الفعلية من الحساسات — وهو أساس كل روبوت ذاتي الحركة.',
    },
  },
  {
    id: 'g-buses',
    termEn: 'I2C / SPI / UART',
    termAr: 'نواقل الاتصال الرقمي',
    symbol: 'SDA/SCL · MOSI/MISO · TX/RX',
    definition: {
      en: 'Standard protocols for exchanging data between the microcontroller, displays and digital sensors.',
      ar: 'بروتوكولات قياسية لتبادل البيانات بين المتحكم والشاشات والحساسات الرقمية.',
    },
  },
  {
    id: 'g-iot',
    termEn: 'Internet of Things (IoT)',
    termAr: 'إنترنت الأشياء',
    symbol: 'Perception · Network · Cloud · App',
    definition: {
      en: 'Physical devices with sensors that connect to networks to share data and automate decisions, organised in four layers.',
      ar: 'أجهزة مادية مزودة بحساسات تتصل بالشبكات لتبادل البيانات وأتمتة القرارات، وتنتظم في أربع طبقات.',
    },
  },
  {
    id: 'g-privacy',
    termEn: 'Cybersecurity & Privacy',
    termAr: 'الأمن السيبراني والخصوصية',
    symbol: 'secrets.h',
    definition: {
      en: 'Protecting devices, data and passwords: keep credentials out of shared code and never collect personal data you do not need.',
      ar: 'حماية الأجهزة والبيانات وكلمات المرور: أبقِ بيانات الاعتماد خارج الكود المشترك، ولا تجمع بيانات شخصية لا تحتاجها.',
    },
  },
];

export const TROUBLESHOOTING_MATRIX: TroubleshootingRow[] = [
  {
    id: 'ts-esp-strap',
    domain: 'esp32',
    symptom: {
      en: 'ESP32 fails to upload code or hangs at boot ("Failed to connect" / flash voltage error).',
      ar: 'يفشل رفع الشيفرة إلى ESP32 أو يتوقف عند الإقلاع مع خطأ جهد الفلاش.',
    },
    cause: {
      en: 'A sensor, pull-up, or relay is wired to an ESP32 boot strapping pin (GPIO0, GPIO2, GPIO12, or GPIO15), forcing the wrong boot mode.',
      ar: 'توصيل مستشعر أو ريليه بأحد منافذ الإقلاع (GPIO0 أو GPIO2 أو GPIO12 أو GPIO15) يغيّر وضع الإقلاع.',
    },
    fix: {
      en: 'Move peripherals off GPIO0, GPIO2, GPIO12, and GPIO15 (prefer GPIO4, 16, 17, 18, 19, 25, 26, 27, 32–35). Hold BOOT briefly only if auto-reset fails.',
      ar: 'انقل المستشعرات بعيداً عن GPIO0 و 2 و 12 و 15 (استخدم GPIO4 و 18 و 19 و 25–27 و 32–35).',
    },
    pinOrToken: 'GPIO0 / 2 / 12 / 15',
  },
  {
    id: 'ts-esp-brownout',
    domain: 'esp32',
    symptom: {
      en: 'Serial Monitor prints "Brownout detector was triggered" and ESP32 reboots continuously when Wi-Fi or servo starts.',
      ar: 'تظهر رسالة "Brownout detector was triggered" ويعيد ESP32 التشغيل فور عمل Wi-Fi أو السيرفو.',
    },
    cause: {
      en: 'Insufficient current from a thin USB cable, weak PC port, or powering a servo/relay directly from the ESP32 3V3 or 5V pin.',
      ar: 'ضعف التيار من كابل USB رديء أو تغذية محرك سيرفو/ريليه مباشرة من لوحة ESP32.',
    },
    fix: {
      en: 'Use a short quality data USB cable (≥1A supply), move servos/motors onto an external 5V–6V supply with common GND, and add a 100 µF capacitor across 3V3/GND.',
      ar: 'استخدم كابل USB عالي الجودة ومصدر ≥1A، واعزل تغذية السيرفو بمصدر خارجي مع GND مشترك ومكثف 100 µF.',
    },
    pinOrToken: 'Brownout / External 5V',
  },
  {
    id: 'ts-esp-adc2',
    domain: 'esp32',
    symptom: {
      en: 'analogRead() on ESP32 works offline, then drops to 0 or crashes as soon as WiFi.begin() runs.',
      ar: 'تعمل قراءة analogRead() في ESP32 بدون شبكة، ثم تتوقف عند 0 فور تشغيل WiFi.begin().',
    },
    cause: {
      en: 'Analog sensor is connected to an ADC2 pin (GPIO0, 2, 4, 12–15, 25–27), which conflicts with the active Wi-Fi radio.',
      ar: 'المستشعر موصول بمنفذ ADC2 الذي يتعارض عتادياً مع تشغيل Wi-Fi.',
    },
    fix: {
      en: 'Rewire all analog sensors (soil, LDR, battery divider) to ADC1 channels: GPIO32, GPIO33, GPIO34, GPIO35, GPIO36, or GPIO39.',
      ar: 'انقل جميع المستشعرات التناظرية إلى منافذ ADC1 المتوافقة مع Wi-Fi: GPIO32–GPIO39.',
    },
    pinOrToken: 'ADC1 (GPIO34) vs ADC2',
  },
  {
    id: 'ts-dht-nan',
    domain: 'code',
    symptom: {
      en: 'DHT22 prints "nan" for temperature and humidity in Serial Monitor or OLED.',
      ar: 'يطبع مستشعر DHT22 قيمة "nan" للحرارة والرطوبة في Serial Monitor أو شاشة OLED.',
    },
    cause: {
      en: 'Polling faster than once every 2000 ms, missing 10kΩ pull-up on bare 4-pin sensor, or selecting DHT11 instead of DHT22 in code.',
      ar: 'القراءة بوتيرة أسرع من 2000 ms، أو غياب مقاومة السحب 10kΩ، أو اختيار DHT11 خطأً في الشيفرة.',
    },
    fix: {
      en: 'Set #define DHTTYPE DHT22, enforce delay(2500) or non-blocking 2.5s interval, check 10kΩ pull-up to VCC, and guard with if (isnan(t)) return;.',
      ar: 'تأكد من DHTTYPE DHT22، والتزم بفاصل ≥2.5 ثانية مع مقاومة 10kΩ وفحص isnan(t).',
    },
    pinOrToken: 'DHT22 NaN / 2.5s',
  },
  {
    id: 'ts-hcsr04-esp32',
    domain: 'hardware',
    symptom: {
      en: 'HC-SR04 always returns 0 cm on ESP32 or permanently damages GPIO19.',
      ar: 'يعيد HC-SR04 دائماً 0 سم على ESP32 أو يتلف المنفذ GPIO19.',
    },
    cause: {
      en: 'Powered from 3.3V (too low for standard HC-SR04) or 5V ECHO wired directly without a 1kΩ/2kΩ voltage divider.',
      ar: 'تغذية HC-SR04 من 3.3V بدلاً من 5V، أو توصيل مخرج ECHO بجهد 5V مباشرة دون مقسم جهد.',
    },
    fix: {
      en: 'Power VCC from 5V (VIN) and pass ECHO through 1kΩ (series) + 2kΩ (to GND) so the ESP32 input sees a safe 3.33V.',
      ar: 'غذِّ VCC من 5V ومرّر ECHO عبر مقسم 1kΩ + 2kΩ ليصل جهد 3.33V آمن إلى ESP32.',
    },
    pinOrToken: 'ECHO 1kΩ/2kΩ Divider',
  },
  {
    id: 'ts-motor-gnd',
    domain: 'hardware',
    symptom: {
      en: 'L298N rover motors or SG90 servo jitter violently or do not respond to code.',
      ar: 'تهتز محركات L298N أو السيرفو SG90 بعنف أو لا تستجيب للأوامر.',
    },
    cause: {
      en: 'Missing shared GND wire between the external battery pack and the Arduino/ESP32, or ENA/ENB PWM jumpers left misconfigured.',
      ar: 'عدم وجود سلك GND مشترك بين بطارية المحركات والمتحكم، أو خطأ في وصلات ENA/ENB.',
    },
    fix: {
      en: 'Connect external battery (-) to BOTH L298N/Servo GND and Arduino/ESP32 GND so PWM logic shares a common 0V reference.',
      ar: 'اربط القطب السالب للبطارية الخارجية مع GND المشغّل و GND المتحكم معاً.',
    },
    pinOrToken: 'Common GND / L298N',
  },
  {
    id: 'ts-i2c-blank',
    domain: 'hardware',
    symptom: {
      en: 'SSD1306 OLED or 16×2 I2C LCD stays completely blank.',
      ar: 'تبقى شاشة SSD1306 OLED أو 16×2 I2C LCD فارغة تماماً.',
    },
    cause: {
      en: 'Swapped SDA/SCL pins, wrong I2C hex address (0x3C vs 0x3D or 0x27 vs 0x3F), or unadjusted contrast pot on LCD.',
      ar: 'عكس سلكي SDA/SCL أو خطأ في عنوان I2C السداسي عشري أو تباين شاشة LCD.',
    },
    fix: {
      en: 'Verify Uno A4=SDA / A5=SCL (ESP32 GPIO21=SDA / GPIO22=SCL), run an I2C Scanner sketch, and confirm display.display() is called.',
      ar: 'تحقق من A4=SDA و A5=SCL (أو GPIO21/22 في ESP32)، وشغّل فاحص I2C وتأكد من استدعاء display.display().',
    },
    pinOrToken: 'I2C 0x3C / 0x27',
  },
  {
    id: 'ts-led-pwm',
    domain: 'code',
    symptom: {
      en: 'LED stays off at PWM=255 or snaps only full ON/OFF without smooth dimming.',
      ar: 'المصباح LED مطفأ رغم PWM=255 أو يعمل/ينطفئ فجأة بدون تدرج.',
    },
    cause: {
      en: 'Reversed LED polarity (cathode/anode swapped) or wired to a non-PWM digital pin (e.g., D4/D7/D8 instead of ~D9).',
      ar: 'عكس قطبية المصباح أو توصيله بمنفذ لا يدعم PWM (مثل D8 بدلاً من ~D9).',
    },
    fix: {
      en: 'Place longer Anode (+) via 220Ω on a ~ PWM pin (~D3, ~D5, ~D6, ~D9, ~D10, ~D11) and flat Cathode (-) on GND.',
      ar: 'وصّل الطرف الأطول (+) عبر 220Ω بمنفذ ~ PWM مثل ~D9 والطرف المسطح (-) بـ GND.',
    },
    pinOrToken: '~D9 / 220Ω / Polarity',
  },
  {
    id: 'ts-ldr-stuck',
    domain: 'hardware',
    symptom: {
      en: 'LDR analogRead(A0) stays stuck near 1023 or 0 even when covered.',
      ar: 'قراءة LDR على A0 عالقة عند 1023 أو 0 حتى عند تغطيته.',
    },
    cause: {
      en: 'Missing 10kΩ pull-down resistor to GND, or A0 jumper plugged into an adjacent breadboard row.',
      ar: 'غياب مقاومة 10kΩ إلى GND أو تركيب سلك A0 في صف مجاور خاطئ.',
    },
    fix: {
      en: 'Ensure A0 taps the exact junction node between the LDR (from VCC) and the 10kΩ resistor (to GND).',
      ar: 'تأكد أن A0 متصل بنقطة الالتقاء الدقيقة بين LDR ومقاومة 10kΩ.',
    },
    pinOrToken: 'A0 / 10kΩ Divider',
  },
  {
    id: 'ts-serial-garble',
    domain: 'code',
    symptom: {
      en: 'Serial Monitor prints unreadable symbols (e.g., ⸮⸮x⸮) instead of telemetry.',
      ar: 'تظهر رموز غير مفهومة في شاشة Serial Monitor بدلاً من البيانات.',
    },
    cause: {
      en: 'Baud rate mismatch between Serial.begin(9600 / 115200) and the monitor dropdown setting.',
      ar: 'عدم تطابق سرعة الاتصال بين Serial.begin() وإعدادات الشاشة.',
    },
    fix: {
      en: 'Match both code and Serial Monitor to 9600 baud (Arduino Uno) or 115200 baud (ESP32).',
      ar: 'طابق السرعة على 9600 في Arduino Uno أو 115200 في ESP32.',
    },
    pinOrToken: 'Serial.begin(115200)',
  },
];

export const OWASP_IOT_CHECKLIST: OwaspChecklistItem[] = [
  {
    id: 'owasp-1',
    owaspRef: 'OWASP I1',
    category: { en: 'Credentials & Secrets', ar: 'البيانات السرية والمفاتيح' },
    title: {
      en: 'Zero hardcoded Wi-Fi passwords, MQTT credentials, or default admin passcodes',
      ar: 'منع كتابة كلمات مرور Wi-Fi ومفاتيح MQTT بشكل صريح داخل الشيفرة',
    },
    detail: {
      en: 'Store SSID, Wi-Fi key, and unique per-device auth tokens in a gitignored secrets.h or encrypted NVS partition — never share one password across a fleet.',
      ar: 'احفظ بيانات الشبكة ومفاتيح الجهاز الفريدة داخل secrets.h مستثنى من Git أو ذاكرة NVS المشفرة دون مشاركة كلمة مرور موحدة.',
    },
    appliesTo: 'Level 3–4',
  },
  {
    id: 'owasp-2',
    owaspRef: 'OWASP I2',
    category: { en: 'Network Surface', ar: 'منافذ الشبكة المكشوفة' },
    title: {
      en: 'Disable unnecessary open web portals, Telnet, and unauthenticated OTA endpoints',
      ar: 'تعطيل بوابات الويب غير الضرورية وتحديثات OTA غير الموثّقة',
    },
    detail: {
      en: 'Close unused TCP/UDP ports, disable ESP32 SoftAP setup mode once provisioned, and require authentication before accepting remote control commands.',
      ar: 'أغلق المنافذ غير المستخدمة، وأوقف وضع SoftAP بعد الإعداد، واشترط التوثيق لأي أمر تحكم عن بُعد.',
    },
    appliesTo: 'Level 3–4',
  },
  {
    id: 'owasp-3',
    owaspRef: 'OWASP I7',
    category: { en: 'Transport Encryption', ar: 'تشفير النقل والاتصال' },
    title: {
      en: 'Encrypt all cloud telemetry using HTTPS (TLS 1.2+) or MQTTS (port 8883) with CA verification',
      ar: 'تشفير جميع بيانات القياس عبر HTTPS (TLS 1.2+) أو MQTTS (منفذ 8883) مع التحقق من الشهادة',
    },
    detail: {
      en: 'Avoid plaintext HTTP or unencrypted MQTT on port 1883 in school or field deployments; pin the root CA certificate in WiFiClientSecure.',
      ar: 'تجنب HTTP غير المشفر أو MQTT على المنفذ 1883؛ استخدم WiFiClientSecure مع تثبيت شهادة CA الجذرية.',
    },
    appliesTo: 'Level 3–4',
  },
  {
    id: 'owasp-4',
    owaspRef: 'OWASP I6',
    category: { en: 'Data Minimization & Privacy', ar: 'تقليل البيانات والخصوصية' },
    title: {
      en: 'Minimize telemetry fields and avoid transmitting personally identifiable student data',
      ar: 'الاقتصار على القياسات البيئية ومنع إرسال أي بيانات شخصية للطلاب',
    },
    detail: {
      en: 'Publish anonymized room/node IDs (e.g., "lab-102") with numeric climate/water values rather than names, MAC addresses, or camera feeds.',
      ar: 'أرسل معرفات غرف مجهّلة (مثل lab-102) مع القيم الرقمية فقط دون أسماء أو عناوين MAC أو صور.',
    },
    appliesTo: 'Level 3–4',
  },
  {
    id: 'owasp-5',
    owaspRef: 'OWASP I3',
    category: { en: 'Input Validation & Fail-Safe Actuators', ar: 'التحقق من المدخلات وأمان المشغلات' },
    title: {
      en: 'Validate remote command ranges and enforce hardware safety timeouts on valves/motors',
      ar: 'فحص حدود أوامر التحكم عن بُعد وفرض مهل إيقاف أمان على الصمامات والمحركات',
    },
    detail: {
      en: 'Clamp remote servo angles, fan PWM, and irrigation durations on the ESP32 itself so a malformed MQTT packet cannot flood a plot or stall a motor.',
      ar: 'قيّد زوايا السيرفو ومدة فتح الصمام داخل شيفرة ESP32 بحيث لا يستطيع أمر خاطئ التسبب في فيضان أو إتلاف محرك.',
    },
    appliesTo: 'Level 4',
  },
  {
    id: 'owasp-6',
    owaspRef: 'OWASP I4',
    category: { en: 'Firmware Integrity', ar: 'سلامة التحديثات البرمجية' },
    title: {
      en: 'Verify firmware update signatures and enable Watchdog Timer rollback recovery',
      ar: 'التحقق من توقيع تحديثات البرمجيات وتفعيل استعادة Watchdog Timer',
    },
    detail: {
      en: 'Ensure OTA images are delivered over TLS with SHA-256/signature checks and configure esp_task_wdt so faulty field builds auto-recover.',
      ar: 'تحقق من سلامة تحديثات OTA عبر TLS وتوقيع رقمي مع تفعيل esp_task_wdt للاستعادة التلقائية.',
    },
    appliesTo: 'Level 4',
  },
  {
    id: 'owasp-7',
    owaspRef: 'OWASP I8',
    category: { en: 'Least-Privilege Access', ar: 'أقل الصلاحيات (ACL)' },
    title: {
      en: 'Scope MQTT topic permissions strictly per device (publish-only sensor topics)',
      ar: 'تحديد صلاحيات مواضيع MQTT لكل جهاز على حدة بأقل صلاحية لازمة',
    },
    detail: {
      en: 'A rooftop water-tank sensor should only publish to tanks/<deviceId>/telemetry and never hold wildcard (#) publish rights across other campus nodes.',
      ar: 'يجب أن يقتصر مجس الخزان على النشر في موضوعه الخاص دون صلاحيات شاملة (#) على بقية العقد.',
    },
    appliesTo: 'Level 3–4',
  },
  {
    id: 'owasp-8',
    owaspRef: 'OWASP I10',
    category: { en: 'Physical & Environmental Hardening', ar: 'التحصين الفيزيائي والبيئي' },
    title: {
      en: 'Disable verbose UART secret logging and seal outdoor nodes in IP65 enclosures',
      ar: 'إيقاف طباعة الأسرار عبر منفذ Serial وتغليف العقد الخارجية بصندوق IP65 محكم',
    },
    detail: {
      en: 'Remove debug prints of Wi-Fi keys/tokens before deployment, lock enclosure screws, and protect exposed USB/UART ports from unauthorized flashing.',
      ar: 'أزل أسطر طباعة المفاتيح من Serial قبل النشر، وأحكم إغلاق الصندوق المقاوم للغبار IP65.',
    },
    appliesTo: 'Level 4',
  },
];
