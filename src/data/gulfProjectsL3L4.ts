import type { GulfProject } from '../types';

export const GULF_PROJECTS_L3_L4: GulfProject[] = [
  // ==================== LEVEL 3 ====================
  {
    id: 'proj-l3-climate-node',
    category: 'cooling',
    level: 3,
    title: {
      en: 'Wi-Fi Classroom Climate Node (ESP32 + DHT22 + MQTT/HTTP)',
      ar: 'عقدة مناخ الفصل عبر Wi-Fi (ESP32 + DHT22 + MQTT/HTTP)',
    },
    gulfContext: {
      en: 'Smart School Facility Telemetry & Energy Auditing',
      ar: 'مراقبة بيئة الفصول وترشيد طاقة المدارس الذكية في الخليج',
    },
    gulfProblem: {
      en: 'School facility teams often over-cool empty classrooms to 19°C while sunlit labs climb to 29°C. Low-cost 3.3V ESP32 climate nodes stream live room metrics via MQTT/HTTP without manual logging.',
      ar: 'غالباً ما تُبرَّد الفصول الفارغة إلى 19°C بينما ترتفع حرارة المختبرات المشمسة؛ تتيح عقد ESP32 بجهد 3.3V مراقبة لحظية عبر MQTT/HTTP.',
    },
    summary: {
      en: 'ESP32-WROOM-32E wireless node reading DHT22 on 3.3V logic and publishing structured JSON telemetry over Wi-Fi MQTT/HTTP with automatic reconnect backoff.',
      ar: 'عقدة لاسلكية على ESP32-WROOM-32E تقرأ DHT22 بجهد 3.3V وتنشر حزم JSON عبر Wi-Fi باستخدام MQTT/HTTP مع إعادة اتصال ذكية.',
    },
    platform: 'ESP32-WROOM-32E · 3.3V Wi-Fi',
    voltage: '3.3V Logic Only',
    durationHours: 3.5,
    schematicBadge: 'ESP32 · GPIO4 DHT22 · JSON MQTT',
    bom: [
      'ESP32-WROOM-32E DevKit V1',
      'DHT22 Sensor powered strictly from 3V3 pin',
      '10kΩ Pull-Up Resistor (DATA → 3V3)',
      '100 µF Decoupling Capacitor across 3V3/GND (optional stability)',
      '5V 1A Regulated USB Power Supply',
    ],
    wiringTable: [
      {
        componentPin: 'DHT22 VCC / GND',
        boardPin: '3V3 / GND',
        railOrSignal: '3.3V Safe Logic Supply',
        note: {
          en: 'Power DHT22 from 3V3 so DATA never exceeds ESP32 3.3V max tolerance.',
          ar: 'غذِّ DHT22 من منفذ 3V3 حتى لا يتجاوز خط البيانات حد 3.3V في ESP32.',
        },
      },
      {
        componentPin: 'DHT22 DATA',
        boardPin: 'GPIO4',
        railOrSignal: '3.3V Digital (Avoid Strapping Pins)',
        note: {
          en: 'Avoid GPIO0, GPIO2, GPIO12, and GPIO15 to prevent boot failures.',
          ar: 'تجنب منافذ الإقلاع GPIO0 و GPIO2 و GPIO12 و GPIO15.',
        },
      },
      {
        componentPin: 'Status Indicator LED (+)',
        boardPin: 'GPIO25 via 220Ω',
        railOrSignal: '3.3V Digital (~6 mA)',
        note: {
          en: 'Flashes briefly on successful MQTT/HTTP publish.',
          ar: 'يومض لفترة وجيزة عند نجاح إرسال البيانات.',
        },
      },
    ],
    starterCode: `// Level 3: Wi-Fi Classroom Climate Node (ESP32 + DHT22 + MQTT/HTTP)
#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>
#include "secrets.h" // Store WIFI_SSID, WIFI_PASS, API_TOKEN outside git!

#define DHTPIN 4
#define DHTTYPE DHT22
DHT dht(DHTPIN, DHTTYPE);

void setup() {
  Serial.begin(115200);
  dht.begin();
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.println("\\nWi-Fi Connected!");
}

void loop() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (isnan(t) || isnan(h)) { delay(3000); return; }

  String payload = "{\\"room\\":\\"lab-102\\",\\"tempC\\":" + String(t, 1) +
                   ",\\"humPct\\":" + String(h, 1) + "}";
  Serial.println("TX: " + payload);

  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(TELEMETRY_HTTPS_URL); // Always use HTTPS / MQTTS in deployment
    http.addHeader("Content-Type", "application/json");
    http.addHeader("Authorization", String("Bearer ") + DEVICE_TOKEN);
    int code = http.POST(payload);
    Serial.printf("HTTP Status: %d\\n", code);
    http.end();
  }
  delay(15000);
}`,
    realityChecks: [
      {
        en: 'Never commit Wi-Fi passwords or API tokens into main .ino files — isolate them in a gitignored secrets.h file.',
        ar: 'لا تضع كلمات مرور Wi-Fi أو المفاتيح داخل ملف الشيفرة الرئيسي؛ اعزلها في secrets.h.',
      },
      {
        en: 'ESP32 Wi-Fi TX bursts draw up to 350 mA; poor thin USB cables cause Brownout Detector resets.',
        ar: 'سحب Wi-Fi قد يصل إلى 350 mA؛ كابلات USB الرديئة تسبب إعادة تشغيل Brownout.',
      },
      {
        en: 'If you later add analog sensors, use ADC1 (GPIO32–GPIO39) because ADC2 is disabled while Wi-Fi is active.',
        ar: 'عند إضافة مستشعر تناظري، استخدم ADC1 (GPIO32–39) لأن ADC2 يتوقف أثناء تشغيل Wi-Fi.',
      },
    ],
    rubric: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        criteria: {
          en: 'Sensor reads locally over Serial without Wi-Fi or JSON serialization.',
          ar: 'قراءة محلية عبر Serial فقط دون اتصال Wi-Fi أو تنسيق JSON.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        criteria: {
          en: 'Connects to Wi-Fi and sends data, but credentials are hardcoded or NaN values are transmitted.',
          ar: 'يتصل بـ Wi-Fi لكن كلمات المرور مكتوبة مباشرة أو يرسل قيماً خاطئة NaN.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        criteria: {
          en: 'Clean 3.3V wiring, secrets.h separation, valid JSON payload, and NaN guard.',
          ar: 'توصيل 3.3V آمن وعزل secrets.h وحزم JSON صحيحة وحماية من NaN.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        criteria: {
          en: 'Adds TLS/HTTPS or MQTTS encryption, Wi-Fi reconnect backoff, and OWASP checklist verification.',
          ar: 'يضيف تشفير TLS/MQTTS وإعادة اتصال تلقائية والتحقق بقائمة OWASP.',
        },
      },
    ],
  },
  {
    id: 'proj-l3-water-tank',
    category: 'water',
    level: 3,
    title: {
      en: 'Connected Rooftop Water-Tank Gauge (HC-SR04 + 1kΩ/2kΩ Divider)',
      ar: 'مقياس خزان المياه السطحي المتصل (HC-SR04 + مقسم 1kΩ/2kΩ)',
    },
    gulfContext: {
      en: 'GCC Villa & School Desalinated Tank Monitoring',
      ar: 'مراقبة خزانات المياه المحلاة فوق أسطح المباني والمدارس',
    },
    gulfProblem: {
      en: 'Most Gulf buildings rely on rooftop storage tanks. Float-valve failures cause costly water overflows or dry booster pumps. An ultrasonic IoT gauge tracks tank percentage safely from ground level.',
      ar: 'تعتمد المباني في الخليج على خزانات سطحية؛ تعطل العوامة يسبب هدر المياه أو احتراق المضخة. مقياس فوق صوتي متصل يراقب المنسوب لحظياً.',
    },
    summary: {
      en: 'Safely interfaces a 5V HC-SR04 ultrasonic sensor to a 3.3V ESP32 using a 1kΩ/2kΩ voltage divider on the ECHO pin, computing remaining water percentage and low/overflow alerts.',
      ar: 'يربط مستشعر HC-SR04 بجهد 5V مع ESP32 بجهد 3.3V بأمان عبر مقسم جهد 1kΩ/2kΩ على منفذ ECHO لحساب نسبة امتلاء الخزان وإرسال التنبيهات.',
    },
    platform: 'ESP32 · 5V→3.3V Level Shift',
    voltage: '5V Sensor / 3.3V ESP32 ECHO Divider',
    durationHours: 4,
    imageUrl: '/src/assets/images/gulf_water_desal_1796537285850.jpg',
    bom: [
      'ESP32-WROOM-32E DevKit V1',
      'HC-SR04 (or Waterproof JSN-SR04T for field deployment)',
      '1× 1kΩ Resistor + 1× 2kΩ Resistor (Mandatory 5V→3.3V ECHO Divider)',
      'IP65 Weatherproof Enclosure + Cable Gland',
      '5V Regulated USB/VIN Supply',
    ],
    wiringTable: [
      {
        componentPin: 'HC-SR04 VCC / GND',
        boardPin: 'VIN (5V) / GND',
        railOrSignal: '5V Sensor Supply',
        note: {
          en: 'Standard HC-SR04 needs 5V power; do not connect its 5V ECHO directly to ESP32.',
          ar: 'يحتاج HC-SR04 إلى 5V لكن يحظر وصل مخرجه ECHO مباشرة بـ ESP32.',
        },
      },
      {
        componentPin: 'HC-SR04 TRIG',
        boardPin: 'GPIO18',
        railOrSignal: '3.3V Trigger Out',
        note: {
          en: '3.3V HIGH reliably triggers the HC-SR04 TRIG input.',
          ar: 'إشارة 3.3V من ESP32 كافية تماماً لتفعيل مدخل TRIG.',
        },
      },
      {
        componentPin: 'HC-SR04 ECHO → 1kΩ → Node → 2kΩ → GND',
        boardPin: 'GPIO19 (at 1kΩ/2kΩ midpoint)',
        railOrSignal: '3.33V Safe Scaled ECHO',
        note: {
          en: 'V_out = 5.0V × (2k / (1k + 2k)) = 3.33V — protects ESP32 silicon!',
          ar: 'الجهد الناتج 3.33V يحمي منفذ GPIO19 في ESP32 من التلف.',
        },
      },
    ],
    starterCode: `// Level 3: Connected Rooftop Water-Tank Gauge (HC-SR04 + 1k/2k Divider)
const int TRIG_PIN = 18;
const int ECHO_PIN = 19; // MUST come from 1kOhm / 2kOhm 5V->3.3V voltage divider!
const float TANK_HEIGHT_CM = 180.0;
const float SENSOR_OFFSET_CM = 20.0; // Dead zone at top of tank

float measureAirGapCm() {
  digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  unsigned long us = pulseIn(ECHO_PIN, HIGH, 30000UL);
  if (us == 0) return -1.0;
  return (us * 0.0343f) / 2.0f;
}

void setup() {
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  Serial.begin(115200);
}

void loop() {
  float gap = measureAirGapCm();
  if (gap < 0) {
    Serial.println("ERR: Echo timeout — check 1k/2k divider and alignment");
  } else {
    float waterDepth = constrain(TANK_HEIGHT_CM - (gap - SENSOR_OFFSET_CM), 0.0, TANK_HEIGHT_CM);
    int pct = round((waterDepth / TANK_HEIGHT_CM) * 100.0);
    Serial.printf("Gap=%.1fcm | Water=%.1fcm | Level=%d%%\\n", gap, waterDepth, pct);
  }
  delay(2000);
}`,
    realityChecks: [
      {
        en: 'Connecting a 5V HC-SR04 ECHO pin directly to ESP32 GPIO19 exceeds the 3.3V absolute maximum and can destroy the chip.',
        ar: 'توصيل ECHO بجهد 5V مباشرة إلى ESP32 يتجاوز الحد الأقصى 3.3V وقد يحرق الشريحة.',
      },
      {
        en: 'Standard HC-SR04 transducers corrode quickly in humid rooftop tanks; upgrade to waterproof JSN-SR04T for permanent installation.',
        ar: 'تتآكل مجسات HC-SR04 العادية داخل الخزانات الرطبة؛ استبدلها بمجس JSN-SR04T المقاوم للماء للتثبيت الدائم.',
      },
      {
        en: 'Account for the 20 cm minimum blind zone on ultrasonic transducers so full tanks do not misread as empty.',
        ar: 'احسب المنطقة العمياء (20 سم) أعلى الخزان حتى لا يعطي الخزان الممتلئ قراءة خاطئة.',
      },
    ],
    rubric: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        criteria: {
          en: 'Missing 1kΩ/2kΩ divider or outputs raw distance without tank percentage math.',
          ar: 'غياب مقسم 1kΩ/2kΩ أو طباعة المسافة دون حساب نسبة امتلاء الخزان.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        criteria: {
          en: 'Safe 3.3V ECHO divider wired, but tank percentage inverts empty vs. full.',
          ar: 'توصيل المقسم صحيح لكن نسبة الامتلاء معكوسة بين الفارغ والممتلئ.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        criteria: {
          en: 'Verified 3.33V divider, accurate percentage with offset clamping, and timeout handling.',
          ar: 'تحقق من 3.33V وحساب دقيق للنسبة مع تعويض المنطقة العمياء وحماية المهلة.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        criteria: {
          en: 'Publishes low-water (<20%) and overflow (>95%) alerts over MQTT with median filtering.',
          ar: 'يرسل تنبيهات النقص (<20%) والفيضان (>95%) عبر MQTT مع مرشح وسيط.',
        },
      },
    ],
  },
  {
    id: 'proj-l3-soil-monitor',
    category: 'agriculture',
    level: 3,
    title: {
      en: 'Smart Soil-Moisture Monitor (ESP32 ADC1 GPIO34)',
      ar: 'مراقب رطوبة التربة الذكي (ESP32 ADC1 GPIO34)',
    },
    gulfContext: {
      en: 'Saline Sandy-Soil Horticulture in GCC Greenhouses',
      ar: 'البيوت المحمية وزراعة التربة الرملية في دول الخليج',
    },
    gulfProblem: {
      en: 'Cheap resistive soil forks electrolyze and fail within weeks in salty Gulf soils, and beginners who wire analog probes to ESP32 ADC2 pins lose all readings the moment Wi-Fi connects.',
      ar: 'تتآكل المجسات المقاومة خلال أسابيع في التربة الخليجية المالحة، كما تتعطل قراءات ADC2 في ESP32 فور تشغيل Wi-Fi.',
    },
    summary: {
      en: 'Uses a corrosion-resistant Capacitive Soil Moisture Sensor v1.2 wired to ESP32 input-only ADC1 pin GPIO34 (Wi-Fi safe), converting 12-bit readings (0–4095) into calibrated moisture percentage.',
      ar: 'يستخدم مجس الرطوبة السعوي v1.2 المقاوم للتآكل على منفذ الإدخال ADC1 (GPIO34) المتوافق مع Wi-Fi، محولاً قراءات 12-bit إلى نسبة رطوبة معايرة.',
    },
    platform: 'ESP32 · ADC1 GPIO34',
    voltage: '3.3V Analog (0–3.3V)',
    durationHours: 3,
    schematicBadge: 'Capacitive v1.2 → GPIO34 (ADC1)',
    bom: [
      'ESP32-WROOM-32E DevKit V1',
      'Capacitive Soil Moisture Sensor v1.2 (3.3V–5V compatible)',
      'Clear Silicone Sealant (to seal top PCB electronics)',
      'Dry Sand & Saturated Sand Calibration Cups',
    ],
    wiringTable: [
      {
        componentPin: 'Capacitive Sensor VCC / GND',
        boardPin: '3V3 / GND',
        railOrSignal: '3.3V Supply',
        note: {
          en: 'Powering from 3V3 keeps analog AOUT safely within 0–3.0V.',
          ar: 'التغذية من 3V3 تحافظ على خرج AOUT ضمن نطاق آمن 0–3.0V.',
        },
      },
      {
        componentPin: 'Capacitive Sensor AOUT',
        boardPin: 'GPIO34 (ADC1_CH6)',
        railOrSignal: '12-bit ADC1 (Wi-Fi Compatible)',
        note: {
          en: 'GPIO34–GPIO39 are input-only ADC1 pins that keep working during active Wi-Fi!',
          ar: 'منافذ GPIO34–GPIO39 هي ADC1 للإدخال فقط وتعمل بثبات مع تشغيل Wi-Fi.',
        },
      },
    ],
    starterCode: `// Level 3: Smart Soil-Moisture Monitor (ESP32 ADC1 GPIO34)
const int SOIL_PIN = 34;     // ADC1_CH6 — works seamlessly with Wi-Fi active!
const int DRY_CAL = 3150;    // Measure in air / dry Gulf sand (12-bit: 0..4095)
const int WET_CAL = 1350;    // Measure in water / saturated soil

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  analogSetPinAttenuation(SOIL_PIN, ADC_11db); // Full ~0-3.1V range
}

void loop() {
  long sum = 0;
  for (int i = 0; i < 16; i++) { sum += analogRead(SOIL_PIN); delay(10); }
  int raw = sum / 16;

  // Capacitive sensors output LOWER voltage when soil is WETTER
  int moisturePct = map(raw, DRY_CAL, WET_CAL, 0, 100);
  moisturePct = constrain(moisturePct, 0, 100);

  Serial.printf("ADC1_GPIO34=%d | Moisture=%d%%\\n", raw, moisturePct);
  delay(2000);
}`,
    realityChecks: [
      {
        en: 'NEVER use ADC2 pins (GPIO0, 2, 4, 12–15, 25–27) for analog soil sensing if Wi-Fi is enabled — ADC2 hardware is shared with the Wi-Fi radio.',
        ar: 'لا تستخدم منافذ ADC2 لقراءة المستشعر التناظري عند تفعيل Wi-Fi لأن العتاد مشترك مع وحدة Wi-Fi.',
      },
      {
        en: 'Remember capacitive sensors are inverse: DRY soil gives a HIGHER ADC count (~3150) and WET soil gives a LOWER count (~1350).',
        ar: 'تذكّر أن المجس السعوي عكسي: التربة الجافة تعطي قراءة ADC أعلى (~3150) والرطبة أقل (~1350).',
      },
      {
        en: 'Seal the exposed copper edges and top SMD components with silicone before burying in sand.',
        ar: 'اعزل حواف اللوحة العلوية بالسيليكون الشفاف قبل غرس المجس في الرمل.',
      },
    ],
    rubric: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        criteria: {
          en: 'Wired to an ADC2 pin or lacks dry/wet calibration constants.',
          ar: 'موصول بمنفذ ADC2 أو بدون معايرة الجاف والرطب.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        criteria: {
          en: 'Uses GPIO34 ADC1, but outputs inverted percentages (100% when dry).',
          ar: 'يستخدم GPIO34 لكن النسبة المئوية معكوسة (100% عند الجفاف).',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        criteria: {
          en: 'Calibrated DRY_CAL/WET_CAL on ADC1 GPIO34 with 16-sample averaging and constrain().',
          ar: 'معايرة DRY_CAL و WET_CAL على GPIO34 مع متوسط 16 عينة وتقييد constrain().',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        criteria: {
          en: 'Streams calibrated moisture JSON over Wi-Fi concurrently while proving ADC1 stability.',
          ar: 'يبث بيانات الرطوبة المعايرة عبر Wi-Fi بالتزامن مع إثبات استقرار ADC1.',
        },
      },
    ],
  },

  // ==================== LEVEL 4 ====================
  {
    id: 'proj-l4-falaj-irrigation',
    category: 'agriculture',
    level: 4,
    title: {
      en: 'Smart Drip-Irrigation & Falaj Gate (Hysteresis + Safety Timeout)',
      ar: 'الري بالتنقيط وبوابة الفلج الذكية (الهسترة ومهلة الأمان)',
    },
    gulfContext: {
      en: 'Modernizing Traditional Gulf Falaj & Date-Palm Oases',
      ar: 'تحديث أنظمة الأفلاج التقليدية ومزارع النخيل الخليجية',
    },
    gulfProblem: {
      en: 'Unattended irrigation valves risk flooding oasis plots or draining farm tanks if a moisture sensor disconnects. Combining heritage Falaj scheduling with hysteresis and hard safety timeouts protects precious groundwater.',
      ar: 'قد تتسبب الصمامات غير المراقبة في إغراق المزرعة أو تفريغ الخزان عند تعطل مجس الرطوبة؛ لذا نجمع بين الهسترة ومهلة إغلاق أمان إجبارية.',
    },
    summary: {
      en: 'Closed-loop irrigation controller with dual-threshold hysteresis (start <35%, stop >62%), a hard maximum valve-open safety timeout, and opto-isolated 12V solenoid actuation.',
      ar: 'وحدة ري مغلقة الحلقة بهسترة مزدوجة (تشغيل <35% وإيقاف >62%) ومهلة أمان قصوى لإغلاق صمام 12V تلقائياً عبر ريليه معزول.',
    },
    platform: 'ESP32 · Relay + 12V Valve',
    voltage: '3.3V Logic / 12V Solenoid Rail',
    durationHours: 6,
    imageUrl: '/src/assets/images/gulf_smart_irrigation_1796537283501.jpg',
    bom: [
      'ESP32-WROOM-32E DevKit V1',
      'Capacitive Soil Moisture Sensor v1.2 (GPIO34)',
      'Opto-Isolated Relay / Logic MOSFET + 1N4007 Flyback Diode',
      '12V Normally-Closed Solenoid Valve (or SG90 Falaj Gate Servo)',
      '12V 2A External Power Supply + Common GND',
    ],
    wiringTable: [
      {
        componentPin: 'Soil Sensor AOUT',
        boardPin: 'GPIO34 (ADC1)',
        railOrSignal: '3.3V Analog Moisture',
        note: {
          en: 'Rejects disconnected-sensor readings (<200 or >4050) before opening valve.',
          ar: 'يرفض قراءات المجس المفصول (<200 أو >4050) قبل فتح الصمام.',
        },
      },
      {
        componentPin: 'Relay IN / MOSFET Gate',
        boardPin: 'GPIO26',
        railOrSignal: '3.3V Control Output',
        note: {
          en: 'Add 10kΩ pull-down so valve stays safely CLOSED during ESP32 boot.',
          ar: 'أضف مقاومة سحب لأسفل 10kΩ ليبقى الصمام مغلقاً أثناء الإقلاع.',
        },
      },
      {
        componentPin: '12V Solenoid + Flyback Diode',
        boardPin: 'External 12V Rail + Relay COM/NO',
        railOrSignal: 'Isolated 12V Inductive Load',
        note: {
          en: 'Wire 1N4007 diode cathode stripe to +12V across solenoid coil to absorb voltage spikes.',
          ar: 'ركّب دايود 1N4007 عكسياً على ملف الصمام لامتصاص النبضة الحثية.',
        },
      },
    ],
    starterCode: `// Level 4: Smart Drip-Irrigation & Falaj Gate (Hysteresis + Safety Timeout)
const int SOIL_PIN = 34;
const int VALVE_PIN = 26;
const int START_PCT = 35;            // Open valve below 35%
const int STOP_PCT  = 62;            // Close valve above 62% (Hysteresis band)
const unsigned long MAX_OPEN_MS = 180000UL; // 3-minute hard safety shutoff

bool valveOpen = false;
bool safetyLockout = false;
unsigned long valveOpenedAt = 0;

void setValve(bool open) {
  valveOpen = open;
  digitalWrite(VALVE_PIN, open ? HIGH : LOW);
  if (open) valveOpenedAt = millis();
}

void setup() {
  pinMode(VALVE_PIN, OUTPUT);
  setValve(false);
  Serial.begin(115200);
}

void loop() {
  int raw = analogRead(SOIL_PIN);
  if (raw < 200 || raw > 4050) { // Sensor fault check
    setValve(false);
    Serial.println("FAULT: Sensor unplugged — valve forced CLOSED");
    delay(2000); return;
  }
  int pct = constrain(map(raw, 3150, 1350, 0, 100), 0, 100);

  if (valveOpen && (millis() - valveOpenedAt >= MAX_OPEN_MS)) {
    setValve(false);
    safetyLockout = true;
    Serial.println("SAFETY TIMEOUT: Valve locked CLOSED to prevent flood!");
  } else if (!safetyLockout) {
    if (!valveOpen && pct < START_PCT) setValve(true);
    else if (valveOpen && pct >= STOP_PCT) setValve(false);
  }
  Serial.printf("Soil=%d%% | Valve=%s | Lockout=%d\\n", pct, valveOpen ? "OPEN" : "CLOSED", safetyLockout);
  delay(2000);
}`,
    realityChecks: [
      {
        en: 'Always select a Normally-Closed (NC) solenoid valve so power failure automatically stops water flow.',
        ar: 'اختر دائماً صماماً مغلقاً افتراضياً (Normally-Closed) بحيث يوقف انقطاع الكهرباء تدفق المياه تلقائياً.',
      },
      {
        en: 'Without hysteresis (START_PCT < STOP_PCT), relays chatter rapidly at the threshold and weld their contacts.',
        ar: 'بدون الهسترة يرتجف الريليه بسرعة عند الحد الفاصل مما يتلف نقاط التلامس.',
      },
      {
        en: 'Never omit the flyback diode across a 12V solenoid coil — inductive kickback resets the ESP32.',
        ar: 'لا تستغنِ عن دايود الحماية (Flyback) على ملف 12V وإلا سيتسبب الارتداد بإعادة تشغيل ESP32.',
      },
    ],
    rubric: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        criteria: {
          en: 'Single threshold toggles valve rapidly with no timeout or sensor fault check.',
          ar: 'عتبة واحدة تسبب تذبذب الصمام دون مهلة أمان أو فحص عطل المجس.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        criteria: {
          en: 'Adds hysteresis band, but valve can stay open indefinitely if tubing disconnects.',
          ar: 'يضيف الهسترة لكن الصمام قد يبقى مفتوحاً للأبد عند انقطاع الأنبوب.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        criteria: {
          en: 'Hysteresis + MAX_OPEN_MS safety lockout + sensor unplug detection + NC valve.',
          ar: 'هسترة + قفل مهلة أمان + كشف فصل المجس + صمام مغلق افتراضياً.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        criteria: {
          en: 'Adds dawn/dusk evaporation scheduling and MQTT fault alerts with manual reset command.',
          ar: 'يضيف جدولة الفجر والغسق لتقليل التبخر وتنبيهات الأعطال عبر MQTT.',
        },
      },
    ],
  },
  {
    id: 'proj-l4-solar-wiper',
    category: 'solar',
    level: 4,
    title: {
      en: 'Solar PV Dust-Wiper Robot (Dual-LDR Soiling Ratio)',
      ar: 'روبوت تنظيف غبار الألواح الشمسية (نسبة التغبّر بـ LDR مزدوج)',
    },
    gulfContext: {
      en: 'Mitigating Desert Dust Soiling on GCC Solar Arrays',
      ar: 'معالجة تراكم الغبار الصحراوي على محطات الطاقة الشمسية الخليجية',
    },
    gulfProblem: {
      en: 'Fine desert dust (soiling) cuts Gulf photovoltaic output by 15–35% within days of a shamal windstorm. Cleaning on a fixed schedule wastes battery power; a dual-LDR soiling ratio triggers dry wiping only when needed.',
      ar: 'يخفض الغبار الصحراوي إنتاج الألواح الشمسية بنسبة 15–35% بعد الرياح؛ حساب نسبة التغبّر عبر LDR مزدوج يشغّل المسّاحة فقط عند الحاجة.',
    },
    summary: {
      en: 'Compares a reference clean-glass LDR (GPIO34) against a panel-surface LDR (GPIO35) on ESP32 ADC1; when soiling loss exceeds 18% during daylight, activates a motorized microfiber wiper pass.',
      ar: 'يقارن بين LDR مرجعي نظيف (GPIO34) وآخر على سطح اللوح (GPIO35) عبر ADC1؛ وعند تجاوز فقدان الإشعاع 18% نهاراً يشغل مسّاحة الألياف تلقائياً.',
    },
    platform: 'ESP32 · Dual ADC1 + Servo/L298N',
    voltage: '3.3V Logic / 6V External Actuator Rail',
    durationHours: 6.5,
    imageUrl: '/src/assets/images/gulf_solar_tracker_1796537281176.jpg',
    bom: [
      'ESP32-WROOM-32E DevKit V1',
      '2× Matched GL5528 LDRs + 2× 10kΩ Resistors (Clean Ref vs. Panel)',
      'MG996R High-Torque Servo (or L298N + Linear Wiper Gearmotor)',
      '2× End-Stop Limit Switches (INPUT_PULLUP)',
      '6V 3A External Buck Converter + Common GND',
    ],
    wiringTable: [
      {
        componentPin: 'Reference LDR Divider (Clean Cover)',
        boardPin: 'GPIO34 (ADC1_CH6)',
        railOrSignal: '3.3V Divider Midpoint',
        note: {
          en: 'Powered from 3V3 rail; establishes true incident sunlight baseline.',
          ar: 'يتغذى من 3V3 ويقيس الإشعاع الشمسي المرجعي بدون غبار.',
        },
      },
      {
        componentPin: 'Panel-Surface LDR Divider (Exposed)',
        boardPin: 'GPIO35 (ADC1_CH7)',
        railOrSignal: '3.3V Divider Midpoint',
        note: {
          en: 'Soiling Ratio = 1 − (panelAdc / refAdc); only evaluate when refAdc > 1200 (daylight).',
          ar: 'نسبة التغبّر تُحسب نهاراً فقط عند refAdc > 1200 لتجنب التشغيل الليلي.',
        },
      },
      {
        componentPin: 'Wiper Servo Signal / Power',
        boardPin: 'GPIO18 / External 6V + Common GND',
        railOrSignal: '50 Hz PWM + Isolated Motor Rail',
        note: {
          en: 'High-torque servos draw 1.5A+ stall current; never power from ESP32 3V3 or 5V.',
          ar: 'محرك MG996R يسحب >1.5A؛ لا تغذه أبداً من منافذ ESP32.',
        },
      },
    ],
    starterCode: `// Level 4: Solar PV Dust-Wiper Robot (Dual-LDR Soiling Ratio)
#include <ESP32Servo.h>

const int REF_LDR_PIN = 34;   // ADC1 clean reference
const int PANEL_LDR_PIN = 35; // ADC1 exposed panel sensor
const int WIPER_SERVO_PIN = 18;
const float SOILING_TRIGGER = 0.18f; // Trigger wipe at >=18% light loss
const unsigned long COOLDOWN_MS = 3600000UL; // Max 1 wipe per hour

Servo wiper;
unsigned long lastWipeMs = 0;

void runWipeCycle() {
  Serial.println("ACTION: Running dry microfiber wiper pass...");
  for (int pos = 10; pos <= 170; pos += 4) { wiper.write(pos); delay(25); }
  for (int pos = 170; pos >= 10; pos -= 4) { wiper.write(pos); delay(25); }
  lastWipeMs = millis();
}

void setup() {
  Serial.begin(115200);
  wiper.attach(WIPER_SERVO_PIN);
  wiper.write(10);
}

void loop() {
  int refAdc = analogRead(REF_LDR_PIN);
  int panelAdc = analogRead(PANEL_LDR_PIN);

  // Only compute ratio in daylight to prevent division by near-zero at night
  if (refAdc > 1200) {
    float soilingRatio = max(0.0f, 1.0f - ((float)panelAdc / (float)refAdc));
    Serial.printf("Ref=%d | Panel=%d | Soiling=%.1f%%\\n", refAdc, panelAdc, soilingRatio * 100.0f);
    if (soilingRatio >= SOILING_TRIGGER && (lastWipeMs == 0 || millis() - lastWipeMs > COOLDOWN_MS)) {
      runWipeCycle();
    }
  }
  delay(5000);
}`,
    realityChecks: [
      {
        en: 'Always gate ratio calculations with refAdc > 1200 so nighttime darkness never triggers false dust cleaning or division by zero.',
        ar: 'قيّد الحساب بشرط refAdc > 1200 حتى لا يؤدي الظلام الليلي لقسمة على صفر أو تنظيف خاطئ.',
      },
      {
        en: 'Dry microfiber brushing prevents mud streaks when desert dust meets early-morning Gulf dew; check humidity before wiping.',
        ar: 'التنظيف الجاف يمنع تكوّن الطين عند اختلاط الغبار بالندى الصباحي؛ تحقق من الرطوبة قبل المسح.',
      },
      {
        en: 'Include a cooldown timer (e.g., 1 hour) so a bird shadow or stuck dust patch does not drain the battery in an endless loop.',
        ar: 'أضف مؤقت تهدئة (ساعة مثلاً) حتى لا يفرّغ ظل عابر البطارية في دورة تنظيف لا نهائية.',
      },
    ],
    rubric: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        criteria: {
          en: 'Wiper runs on a fixed timer without measuring actual dust soiling.',
          ar: 'تعمل المسّاحة بمؤقت ثابت دون قياس نسبة الغبار الفعلية.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        criteria: {
          en: 'Reads two LDRs on ADC1, but lacks daylight guard or cooldown lock.',
          ar: 'يقرأ LDR مزدوج على ADC1 لكن دون شرط النهار أو مؤقت التهدئة.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        criteria: {
          en: 'Computes soiling ratio cleanly with daylight gate, isolated servo power, and cooldown.',
          ar: 'حساب دقيق لنسبة التغبّر مع شرط النهار وعزل طاقة المحرك ومؤقت التهدئة.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        criteria: {
          en: 'Adds DHT22 dew-point lockout (no wiping when RH > 80%) and logs pre/post-wipe PV recovery.',
          ar: 'يضيف قفل الندى عبر DHT22 (منع المسح عند رطوبة >80%) ويسجل تحسن الكفاءة بعد المسح.',
        },
      },
    ],
  },
  {
    id: 'proj-l4-smart-hvac',
    category: 'cooling',
    level: 4,
    title: {
      en: 'Smart Classroom HVAC Controller (Occupancy + Shading + PWM)',
      ar: 'وحدة التحكم الذكي بتكييف الفصل (الحركة والتظليل و PWM)',
    },
    gulfContext: {
      en: 'Reducing Peak Summer Cooling Loads in GCC Buildings',
      ar: 'خفض أحمال التكييف في ذروة الصيف بالمباني التعليمية الخليجية',
    },
    gulfProblem: {
      en: 'Air conditioning accounts for up to 70% of peak summer electricity in the Gulf. Classrooms cooled to 21°C while unoccupied waste huge energy; combining PIR occupancy, DHT22 sensing, and automated louver shading cuts HVAC load dramatically.',
      ar: 'يستهلك التكييف حتى 70% من ذروة الكهرباء صيفاً في الخليج؛ دمج مستشعر الحركة PIR و DHT22 وشرائح التظليل يخفض الحمل الحراري بكفاءة.',
    },
    summary: {
      en: 'Coordinates PIR HC-SR501 occupancy timeout (10 min grace period), DHT22 temperature setpoint with hysteresis, SG90 shading louver angle, and PWM ventilation fan speed.',
      ar: 'ينسّق بين مستشعر الحركة PIR HC-SR501 (مهلة 10 دقائق) وحرارة DHT22 مع الهسترة وزاوية شرائح التظليل بالسيرفو وسرعة مروحة PWM.',
    },
    platform: 'ESP32 · PIR + DHT22 + Servo + Fan',
    voltage: '3.3V Logic / External 5V Servo & 12V Fan',
    durationHours: 6,
    imageUrl: '/src/assets/images/gulf_smart_cooling_1796537283496.jpg',
    bom: [
      'ESP32-WROOM-32E DevKit V1',
      'PIR HC-SR501 Motion Sensor (3.3V Digital Output)',
      'DHT22 Temperature & Humidity Sensor',
      'SG90 Servo (Shading Louver) on External 5V Rail',
      '12V Cooling Fan + Logic-Level IRLZ44N MOSFET + 1N4007 Diode',
    ],
    wiringTable: [
      {
        componentPin: 'PIR HC-SR501 VCC / OUT / GND',
        boardPin: '5V (VIN) / GPIO27 / GND',
        railOrSignal: '5V Power, Native 3.3V Logic OUT',
        note: {
          en: 'HC-SR501 uses an onboard 3.3V regulator so OUT is safely 3.3V for ESP32.',
          ar: 'يمتلك HC-SR501 منظماً داخلياً يخرج إشارة 3.3V آمنة تماماً لـ ESP32.',
        },
      },
      {
        componentPin: 'DHT22 DATA',
        boardPin: 'GPIO4 (3V3 Powered)',
        railOrSignal: '3.3V Digital Sensor',
        note: {
          en: 'Measures room temperature every 2.5s to modulate cooling stage.',
          ar: 'يقيس حرارة الغرفة كل 2.5 ثانية لضبط مرحلة التبريد.',
        },
      },
      {
        componentPin: 'SG90 Louver Servo + Fan MOSFET',
        boardPin: 'GPIO18 (Servo) / GPIO19 (PWM Fan)',
        railOrSignal: 'Isolated 5V & 12V Power + Shared GND',
        note: {
          en: 'Close shading louvers automatically when room temp > 26°C or unoccupied.',
          ar: 'يغلق شرائح التظليل تلقائياً عند ارتفاع الحرارة فوق 26°C أو خلو الفصل.',
        },
      },
    ],
    starterCode: `// Level 4: Smart Classroom HVAC Controller (PIR + DHT22 + Louver + PWM Fan)
#include <DHT.h>
#include <ESP32Servo.h>

const int PIR_PIN = 27, DHT_PIN = 4, SERVO_PIN = 18, FAN_PWM_PIN = 19;
const unsigned long VACANCY_GRACE_MS = 600000UL; // 10 min occupancy hold

DHT dht(DHT_PIN, DHT22);
Servo louver;
unsigned long lastMotionMs = 0;

void setup() {
  Serial.begin(115200);
  pinMode(PIR_PIN, INPUT);
  pinMode(FAN_PWM_PIN, OUTPUT);
  dht.begin();
  louver.attach(SERVO_PIN);
  lastMotionMs = millis();
}

void loop() {
  if (digitalRead(PIR_PIN) == HIGH) lastMotionMs = millis();
  bool occupied = (millis() - lastMotionMs) < VACANCY_GRACE_MS;

  float t = dht.readTemperature();
  if (isnan(t)) { delay(2500); return; }

  float targetTemp = occupied ? 23.5f : 28.0f; // Eco setback when empty
  int louverAngle = (t > targetTemp || !occupied) ? 20 : 105; // Shade vs. daylight
  int fanDuty = (t > targetTemp) ? constrain(map((int)(t * 10), (int)(targetTemp * 10), 340, 90, 255), 0, 255) : 0;

  louver.write(louverAngle);
  analogWrite(FAN_PWM_PIN, fanDuty);
  Serial.printf("Occ=%d | T=%.1fC | Set=%.1fC | Louver=%ddeg | FanPWM=%d\\n",
                occupied, t, targetTemp, louverAngle, fanDuty);
  delay(2500);
}`,
    realityChecks: [
      {
        en: 'HC-SR501 requires 30–60 seconds of warm-up after power-on to calibrate background infrared levels.',
        ar: 'يحتاج مستشعر PIR HC-SR501 إلى 30–60 ثانية إحماء بعد التشغيل لمعايرة الأشعة تحت الحمراء.',
      },
      {
        en: 'Never drop HVAC cooling immediately when PIR goes LOW — seated students sit still; enforce a 10-minute grace window.',
        ar: 'لا توقف التكييف فور انخفاض إشارة PIR لأن الطلاب الجالسين لا يتحركون كثيراً؛ استخدم مهلة 10 دقائق.',
      },
      {
        en: 'For real mains AC relays, high-school prototypes must use low-voltage 12V fans/mock loads — never wire 230V mains without licensed supervision.',
        ar: 'في النماذج الطلابية استخدم مراوح 12V آمنة فقط؛ يمنع تماماً توصيل كهرباء المنزل 230V.',
      },
    ],
    rubric: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        criteria: {
          en: 'Fan runs solely on temperature with no occupancy awareness or louver control.',
          ar: 'تعمل المروحة على الحرارة فقط دون استشعار الحركة أو التظليل.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        criteria: {
          en: 'Integrates PIR and DHT22, but turns cooling off instantly when motion pauses.',
          ar: 'يدمج PIR و DHT22 لكنه يطفئ التبريد فور توقف الحركة دون مهلة.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        criteria: {
          en: 'Eco setback with 10-min grace timer, proportional PWM fan, and louver shading.',
          ar: 'وضع توفير الطاقة مع مهلة 10 دقائق ومروحة PWM تناسبية وتظليل تلقائي.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        criteria: {
          en: 'Adds OLED status readout, external isolated power rails, and estimated kWh savings telemetry.',
          ar: 'يضيف شاشة OLED وعزل تغذية كامل مع تقدير الطاقة الكهربائية الموفّرة بـ kWh.',
        },
      },
    ],
  },
  {
    id: 'proj-l4-weather-station',
    category: 'solar',
    level: 4,
    title: {
      en: 'Deep-Sleep Solar Weather Station (ESP32 RTC Wake)',
      ar: 'محطة طقس شمسية بوضع السكون العميق (ESP32 Deep Sleep)',
    },
    gulfContext: {
      en: 'Off-Grid Desert Microclimate & Dust Telemetry',
      ar: 'مراقبة المناخ الصحراوي الدقيق في المناطق النائية بالطاقة الشمسية',
    },
    gulfProblem: {
      en: 'An ESP32 running Wi-Fi continuously (~120 mA) drains a 2000 mAh LiFePO4 battery in under 16 hours. Duty-cycling with ESP32 Deep Sleep (~10–150 µA) stretches autonomy to months on a tiny solar panel.',
      ar: 'تشغيل ESP32 و Wi-Fi باستمرار (~120 mA) يفرّغ بطارية 2000 mAh في أقل من 16 ساعة؛ وضع السكون العميق يمدّد العمل لأشهر بلوح شمسي صغير.',
    },
    summary: {
      en: 'Wakes from hardware RTC timer every 15 minutes, reads DHT22 + battery voltage divider on ADC1 GPIO34, bursts one encrypted JSON telemetry packet, and returns immediately to Deep Sleep.',
      ar: 'يستيقظ عبر مؤقت RTC كل 15 دقيقة ليقرأ DHT22 وجهد البطارية على GPIO34، ويرسل حزمة JSON مشفرة واحدة ثم يعود فوراً إلى Deep Sleep.',
    },
    platform: 'ESP32 · Deep Sleep + Solar LiFePO4',
    voltage: '3.2V LiFePO4 + 5V Solar Charger',
    durationHours: 6,
    schematicBadge: 'RTC Deep Sleep · GPIO34 V_BATT · DHT22',
    bom: [
      'ESP32-WROOM-32E (Low-Quiescent Regulator Board)',
      'LiFePO4 3.2V 18650 Cell (Thermal-safe for Gulf outdoor heat)',
      '5V 2W Solar Panel + Solar Charge Controller',
      'DHT22 / BME280 Sensor + 100kΩ/100kΩ Battery Voltage Divider (GPIO34)',
      'Stevenson Radiation Shield (White Louvered Vent Enclosure)',
    ],
    wiringTable: [
      {
        componentPin: 'Battery (+) → 100kΩ → Node → 100kΩ → GND',
        boardPin: 'GPIO34 (ADC1_CH6)',
        railOrSignal: 'Halved Battery Voltage (Max 1.85V)',
        note: {
          en: 'High-value 100kΩ resistors draw only ~18 µA quiescent current during Deep Sleep.',
          ar: 'المقاومات العالية 100kΩ لا تسحب سوى ~18 µA أثناء السكون العميق.',
        },
      },
      {
        componentPin: 'DHT22 DATA / VCC',
        boardPin: 'GPIO4 / GPIO25 (Switched Power)',
        railOrSignal: '3.3V Switched Sensor Rail',
        note: {
          en: 'Cut sensor power before esp_deep_sleep_start() to save idle microamps.',
          ar: 'افصل تغذية المستشعر برمجياً قبل الدخول في السكون العميق لتقليل الاستهلاك.',
        },
      },
    ],
    starterCode: `// Level 4: Deep-Sleep Solar Weather Station (ESP32 RTC Wake)
#include <esp_sleep.h>
#include <DHT.h>

#define uS_TO_S_FACTOR 1000000ULL
const uint64_t SLEEP_SECONDS = 900; // 15 minutes
const int BATT_ADC_PIN = 34;        // ADC1 with 100k/100k divider
const int SENSOR_PWR_PIN = 25;
const int DHT_PIN = 4;

RTC_DATA_ATTR int bootCount = 0;    // Persists across Deep Sleep in RTC SRAM
DHT dht(DHT_PIN, DHT22);

void setup() {
  Serial.begin(115200);
  bootCount++;
  pinMode(SENSOR_PWR_PIN, OUTPUT);
  digitalWrite(SENSOR_PWR_PIN, HIGH);
  delay(2000); // Allow DHT22 stabilization

  dht.begin();
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  float vBatt = (analogRead(BATT_ADC_PIN) / 4095.0f) * 3.3f * 2.0f;

  Serial.printf("Boot #%d | T=%.1fC | RH=%.1f%% | V_batt=%.2fV\\n", bootCount, t, h, vBatt);

  // Shut down sensor rail & configure RTC timer wakeup
  digitalWrite(SENSOR_PWR_PIN, LOW);
  esp_sleep_enable_timer_wakeup(SLEEP_SECONDS * uS_TO_S_FACTOR);
  Serial.println("Entering ESP32 Deep Sleep for 15 min...");
  Serial.flush();
  esp_deep_sleep_start();
}

void loop() {
  // Never reached in Deep Sleep architecture
}`,
    realityChecks: [
      {
        en: 'Prefer LiFePO4 cells over standard LiPo for outdoor Gulf boxes — LiFePO4 tolerates higher ambient temperatures far more safely.',
        ar: 'فضّل بطاريات LiFePO4 على LiPo في الصناديق الخارجية بالخليج لأنها أكثر أماناً في الحرارة العالية.',
      },
      {
        en: 'Keep active Wi-Fi wake time under 5 seconds (use static IP or fast Wi-Fi reconnect) to maximize battery life.',
        ar: 'اجعل زمن الاستيقاظ وإرسال Wi-Fi أقل من 5 ثوانٍ لتعظيم عمر البطارية.',
      },
      {
        en: 'House temperature sensors inside a white ventilated radiation shield; direct Gulf sunlight heats sealed boxes past 65°C.',
        ar: 'ضع المستشعر داخل غطاء تهوية أبيض عاكس للشمس، فالصناديق المغلقة تتجاوز 65°C تحت الشمس.',
      },
    ],
    rubric: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        criteria: {
          en: 'Uses delay(900000) in loop() while keeping CPU and Wi-Fi fully powered.',
          ar: 'يستخدم delay() مع إبقاء المعالج و Wi-Fi يعملان بكامل الطاقة.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        criteria: {
          en: 'Implements esp_deep_sleep_start(), but omits battery monitoring or RTC boot counter.',
          ar: 'يفعّل السكون العميق لكن دون قياس البطارية أو عدّاد الإقلاع في RTC.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        criteria: {
          en: 'Complete wake-measure-transmit-sleep cycle with 100kΩ/100kΩ battery divider and switched sensor power.',
          ar: 'دورة استيقاظ وقياس وإرسال وسكون كاملة مع مقسم بطارية 100kΩ وفصل تغذية المستشعر.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        criteria: {
          en: 'Computes full mAh/day power budget, adaptive sleep extension when V_batt < 3.1V, and OWASP security audit.',
          ar: 'يحسب ميزانية الطاقة اليومية بـ mAh ويطيل زمن السكون تلقائياً عند انخفاض البطارية.',
        },
      },
    ],
  },
  {
    id: 'proj-l4-wadi-flood',
    category: 'water',
    level: 4,
    title: {
      en: 'Wadi Flash-Flood Early Warning Node (Ultrasonic + Rate-of-Rise)',
      ar: 'عقدة الإنذار المبكر لسيول الأودية (قياس المنسوب ومعدل الارتفاع)',
    },
    gulfContext: {
      en: 'Seasonal Wadi Flash-Flood Safety across Oman, UAE & Saudi Arabia',
      ar: 'السلامة العامة والإنذار المبكر لسيول الأودية في الخليج العربي',
    },
    gulfProblem: {
      en: 'Rare but intense desert cloudbursts turn dry Gulf wadis into dangerous flash floods within minutes. Monitoring both water height AND rate-of-rise (cm/min) provides critical early warning before low-lying roads submerge.',
      ar: 'تحوّل الأمطار الموسمية المفاجئة الأودية الجافة إلى سيول خطرة خلال دقائق؛ قياس المنسوب ومعدل الارتفاع (سم/دقيقة) يوفر إنذاراً مبكراً قبل غمر الطرق.',
    },
    summary: {
      en: 'Bridge-mounted ESP32 node with level-shifted ultrasonic depth sensing, rate-of-rise surge detection, hardware Watchdog Timer (WDT) recovery, and multi-stage beacon/IoT emergency alerts.',
      ar: 'عقدة ESP32 مثبتة فوق الجسور بمستشعر فوق صوتي محمي بمقسم 1kΩ/2kΩ، تكتشف التسارع المفاجئ للمنسوب مع مؤقت Watchdog وتنبيهات طوارئ متعددة المراحل.',
    },
    platform: 'ESP32 · Ultrasonic + WDT + Alert',
    voltage: '5V Sensor / 3.3V Level-Shifted ESP32',
    durationHours: 7,
    schematicBadge: '1kΩ/2kΩ ECHO · Rate-of-Rise · WDT',
    bom: [
      'ESP32-WROOM-32E DevKit V1',
      'Waterproof Ultrasonic Sensor (JSN-SR04T) + 1kΩ/2kΩ ECHO Divider',
      'High-Visibility Amber Strobe LED + Piezo Alarm Siren',
      'Solar LiFePO4 Power Bank + IP65 Sealed Enclosure',
      'Tilt / Mounting Bracket for Overhead Bridge Span',
    ],
    wiringTable: [
      {
        componentPin: 'Ultrasonic TRIG',
        boardPin: 'GPIO18',
        railOrSignal: '3.3V Trigger Output',
        note: {
          en: 'Fires 5-sample burst per check to filter turbulent water surface ripples.',
          ar: 'يأخذ 5 عينات متتالية لتصفية تموجات سطح السيل.',
        },
      },
      {
        componentPin: 'Ultrasonic ECHO → 1kΩ / 2kΩ Divider',
        boardPin: 'GPIO19 (3.33V Max)',
        railOrSignal: 'Level-Shifted Echo Input',
        note: {
          en: 'Mandatory 5V→3.3V protection on ESP32.',
          ar: 'حماية إلزامية لخفض 5V إلى 3.3V على ESP32.',
        },
      },
      {
        componentPin: 'Warning Beacon / Siren Driver',
        boardPin: 'GPIO26 (via MOSFET/Relay)',
        railOrSignal: 'Isolated Alert Output',
        note: {
          en: 'Activates immediately on LEVEL_CRITICAL or rapid SURGE_RATE > 5 cm/min.',
          ar: 'يعمل فوراً عند تجاوز المنسوب الحرج أو تسارع الارتفاع بأكثر من 5 سم/دقيقة.',
        },
      },
    ],
    starterCode: `// Level 4: Wadi Flash-Flood Early Warning Node (Height + Rate-of-Rise + WDT)
#include <esp_task_wdt.h>

const int TRIG_PIN = 18, ECHO_PIN = 19, ALARM_PIN = 26; // ECHO via 1k/2k divider!
const float BRIDGE_HEIGHT_CM = 300.0f;
const float WARN_LEVEL_CM = 60.0f;
const float CRIT_LEVEL_CM = 120.0f;
const float SURGE_RATE_CM_PER_MIN = 5.0f;

float prevLevelCm = 0.0f;
unsigned long prevSampleMs = 0;

float readMedianWaterLevelCm() {
  float samples[5];
  for (int i = 0; i < 5; i++) {
    digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);
    digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
    digitalWrite(TRIG_PIN, LOW);
    unsigned long us = pulseIn(ECHO_PIN, HIGH, 30000UL);
    float gap = (us == 0) ? BRIDGE_HEIGHT_CM : (us * 0.0343f) / 2.0f;
    samples[i] = constrain(BRIDGE_HEIGHT_CM - gap, 0.0f, BRIDGE_HEIGHT_CM);
    delay(65);
  }
  // Simple sort for median (index 2) to reject splash outliers
  for (int i = 0; i < 4; i++)
    for (int j = i + 1; j < 5; j++)
      if (samples[j] < samples[i]) { float tmp = samples[i]; samples[i] = samples[j]; samples[j] = tmp; }
  return samples[2];
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT); pinMode(ECHO_PIN, INPUT); pinMode(ALARM_PIN, OUTPUT);
  esp_task_wdt_init(15, true); // 15-second hardware watchdog auto-recovery
  esp_task_wdt_add(NULL);
  prevSampleMs = millis();
}

void loop() {
  esp_task_wdt_reset();
  float levelCm = readMedianWaterLevelCm();
  float dtMin = max(0.05f, (millis() - prevSampleMs) / 60000.0f);
  float rateCmPerMin = (levelCm - prevLevelCm) / dtMin;

  bool critical = (levelCm >= CRIT_LEVEL_CM) || (rateCmPerMin >= SURGE_RATE_CM_PER_MIN);
  digitalWrite(ALARM_PIN, critical ? HIGH : LOW);

  Serial.printf("Water=%.1fcm | Rate=%.1fcm/min | Status=%s\\n",
                levelCm, rateCmPerMin, critical ? "CRITICAL_FLOOD" : (levelCm >= WARN_LEVEL_CM ? "WATCH" : "DRY"));
  prevLevelCm = levelCm;
  prevSampleMs = millis();
  delay(5000);
}`,
    realityChecks: [
      {
        en: 'Turbulent flood water creates single-ping spikes — always apply a 5-sample median filter before firing public alarms.',
        ar: 'تُحدث أمواج السيل قراءات شاذة؛ طبّق دائماً مرشح الوسيط (Median) لـ 5 عينات قبل إطلاق الإنذار.',
      },
      {
        en: 'Enable the ESP32 hardware Watchdog Timer (esp_task_wdt) so a frozen network call automatically reboots the field node.',
        ar: 'فعّل مؤقت Watchdog العتادي ليعيد تشغيل العقدة تلقائياً إذا تجمد الاتصال بالشبكة.',
      },
      {
        en: 'Authenticate every emergency MQTT/HTTP payload with TLS + per-device tokens (OWASP IoT) to prevent spoofed flood alerts.',
        ar: 'وثّق كل رسالة إنذار بتشفير TLS ومفتاح جهاز فريد (OWASP IoT) لمنع البلاغات المزيفة.',
      },
    ],
    rubric: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        criteria: {
          en: 'Reads single ultrasonic ping without median filtering or rate-of-rise calculation.',
          ar: 'يعتمد على قراءة واحدة دون مرشح وسيط أو حساب معدل ارتفاع المياه.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        criteria: {
          en: 'Detects static flood depth safely via 1kΩ/2kΩ divider, but misses fast surge events.',
          ar: 'يكتشف المنسوب الثابت بمقسم 1kΩ/2kΩ لكن دون رصد التسارع المفاجئ.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        criteria: {
          en: '5-sample median filter, rate-of-rise surge logic, 3.3V ECHO protection, and Watchdog Timer.',
          ar: 'مرشح وسيط لـ 5 عينات، ومنطق تسارع الارتفاع، وحماية ECHO، ومؤقت Watchdog.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        criteria: {
          en: 'Complete signed/TLS IoT telemetry alert pipeline passing all 8 OWASP IoT Security Checklist items.',
          ar: 'منظومة تنبيه IoT مشفرة وموثّقة تجتاز جميع بنود قائمة أمان OWASP IoT الثمانية.',
        },
      },
    ],
  },
];
