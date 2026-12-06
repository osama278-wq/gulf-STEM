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
    linkedLessonId: 'L4-01',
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
      en: 'Compares a reference clean-glass LDR (GPIO34) against a panel-surface LDR (GPIO35) on ESP32 ADC1; when soiling attenuation reaches ≥15% in daylight, drives a 7.4V L298N differential-drive wiper and logs before/after recovery curves.',
      ar: 'يقارن بين LDR مرجعي نظيف (GPIO34) وآخر على سطح اللوح (GPIO35) عبر ADC1؛ وعند بلوغ التوهين ≥15% نهاراً يفعّل مسّاحة L298N المعزولة بجهد 7.4V ويسجّل منحنيات الاستعادة.',
    },
    platform: 'ESP32 · Dual ADC1 + L298N (7.4V)',
    voltage: '3.3V Logic / Isolated 7.4V Battery + Shared GND',
    durationHours: 6.5,
    linkedLessonId: 'L4-02',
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
      en: 'Zero-Waste Smart Classroom HVAC Controller (DHT22 + PIR + Reed + OLED)',
      ar: 'نظام التحكم الذكي بالتكييف وإشغال الفصول (DHT22 + PIR + OLED)',
    },
    gulfContext: {
      en: 'Reducing Peak Summer Cooling Loads in GCC Buildings',
      ar: 'خفض أحمال التكييف في ذروة الصيف بالمباني التعليمية الخليجية',
    },
    gulfProblem: {
      en: 'Air conditioning accounts for up to 70% of peak summer electricity in the Gulf. Classrooms cooled to 21°C while unoccupied or with doors propped open waste huge energy; fusing DHT22, PIR occupancy, and a door reed switch cuts HVAC waste dramatically.',
      ar: 'يستهلك التكييف حتى 70% من ذروة الكهرباء صيفاً في الخليج؛ دمج مستشعر DHT22 وحساس الحركة PIR ومفتاح الباب المغناطيسي يلغي هدر التبريد.',
    },
    summary: {
      en: 'Fuses DHT22 (GPIO4 + 10kΩ), HC-SR501 PIR (GPIO27), and door reed switch (GPIO32 INPUT_PULLUP) with a non-blocking 2-minute millis() setback timer and live SSD1306 OLED (0x3C) kWh readout.',
      ar: 'يدمج DHT22 (GPIO4 + 10kΩ) و PIR (GPIO27) ومفتاح الباب (GPIO32 INPUT_PULLUP) مع مؤقت توفير دقيقتين بـ millis() وشاشة SSD1306 OLED (0x3C).',
    },
    platform: 'ESP32 · DHT22 + PIR + Reed + OLED (0x3C)',
    voltage: '3.3V Logic (10kΩ Pull-Up & INPUT_PULLUP)',
    durationHours: 6,
    linkedLessonId: 'L4-03',
    imageUrl: '/src/assets/images/gulf_smart_cooling_1796537283496.jpg',
    bom: [
      'ESP32-WROOM-32E DevKit V1 (3.3V Logic)',
      'DHT22 (AM2302) Sensor + External 10kΩ Pull-Up Resistor to 3V3',
      'HC-SR501 PIR Motion Sensor (5V VIN, Native 3.3V OUT on GPIO27)',
      'Magnetic Door Reed Switch (GPIO32 ↔ GND using INPUT_PULLUP)',
      'SSD1306 128×64 I2C OLED Display (Address 0x3C · SDA=21, SCL=22)',
      'Opto-Isolated Low-Voltage HVAC/Relay Indicator Module (GPIO19)',
    ],
    wiringTable: [
      {
        componentPin: 'DHT22 DATA (+ 10kΩ → 3V3)',
        boardPin: 'GPIO4 (3V3 Powered)',
        railOrSignal: '3.3V 1-Wire (External 10kΩ Pull-Up)',
        note: {
          en: 'Rated −40°C to +80°C; DHT11 fails above 50°C in Gulf sunlit window sills and plenums. Poll every >= 2.5s.',
          ar: 'يعمل من −40°C حتى +80°C (يفشل DHT11 فوق 50°C)؛ أضف مقاومة رفع 10kΩ إلى 3V3 واقرأه كل 2.5 ثانية.',
        },
      },
      {
        componentPin: 'HC-SR501 PIR Motion OUT',
        boardPin: 'GPIO27 (5V VIN / GND)',
        railOrSignal: 'Native 3.3V Digital Output',
        note: {
          en: 'Onboard 3.3V regulator makes OUT safe directly on ESP32 GPIO27; allow 30–60s warm-up after boot.',
          ar: 'يمتلك HC-SR501 منظماً داخلياً يخرج إشارة 3.3V آمنة مباشرة لـ GPIO27.',
        },
      },
      {
        componentPin: 'Magnetic Door Reed Switch',
        boardPin: 'GPIO32 ↔ GND',
        railOrSignal: 'INPUT_PULLUP (LOW=Closed, HIGH=Open)',
        note: {
          en: 'Uses ESP32 internal pull-up so closed=LOW and open=HIGH without floating EMI noise (GPIO34–39 lack pull-ups).',
          ar: 'يستخدم INPUT_PULLUP الداخلي على GPIO32 لتجنب التذبذب العشوائي عند فتح الباب أو إغلاقه.',
        },
      },
      {
        componentPin: 'SSD1306 128×64 OLED (I2C)',
        boardPin: 'GPIO21 (SDA) / GPIO22 (SCL)',
        railOrSignal: '3.3V I2C Bus · Address 0x3C',
        note: {
          en: 'Displays live Temperature, Heat Index, Occupancy/Door status, and estimated daily kWh saved.',
          ar: 'يعرض الحرارة ومؤشر الحرارة وحالة الإشغال/الباب والطاقة الموفرة بـ kWh لحظياً على العنوان 0x3C.',
        },
      },
    ],
    starterCode: `// Level 4: Zero-Waste Smart Classroom HVAC Controller
// ESP32 + DHT22 (GPIO4+10k) + PIR (GPIO27) + Reed (GPIO32 INPUT_PULLUP) + OLED (0x3C)
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <DHT.h>
#include "secrets.h" // OWASP IoT: Keep Wi-Fi & MQTT credentials outside git!

#define PIN_DHT22      4     // + 10kOhm pull-up to 3V3 (DHT11 fails >50C!)
#define PIN_PIR        27    // HC-SR501 motion output (3.3V)
#define PIN_DOOR_REED  32    // Magnetic reed switch using INPUT_PULLUP
#define PIN_HVAC_RELAY 19    // Opto-isolated low-voltage AC relay
#define OLED_ADDR      0x3C  // SSD1306 I2C (SDA=21, SCL=22)

const unsigned long SETBACK_MS    = 120000UL; // Non-blocking 2-minute setback timer
const unsigned long DOOR_GRACE_MS = 30000UL;  // 30s door-open pause grace
const unsigned long DHT_PERIOD_MS = 2500UL;

DHT dht(PIN_DHT22, DHT22);
Adafruit_SSD1306 oled(128, 64, &Wire, -1);

unsigned long lastMotionMs = 0, doorOpenedMs = 0, lastDhtMs = 0;
bool wasDoorOpen = false;
float tempC = 24.5f, hum = 50.0f, heatIdx = 25.0f, kwhSaved = 0.0f;

void setup() {
  Serial.begin(115200);
  pinMode(PIN_PIR, INPUT);
  pinMode(PIN_DOOR_REED, INPUT_PULLUP); // LOW=closed, HIGH=open
  pinMode(PIN_HVAC_RELAY, OUTPUT);
  dht.begin();
  Wire.begin(21, 22);
  oled.begin(SSD1306_SWITCHCAPVCC, OLED_ADDR);
  lastMotionMs = millis();
}

void loop() {
  unsigned long now = millis();
  if (now - lastDhtMs >= DHT_PERIOD_MS) {
    lastDhtMs = now;
    float t = dht.readTemperature(), h = dht.readHumidity();
    if (!isnan(t) && !isnan(h)) {
      tempC = t; hum = h; heatIdx = dht.computeHeatIndex(t, h, false);
    }
  }
  bool occ = (digitalRead(PIN_PIR) == HIGH);
  bool doorClosed = (digitalRead(PIN_DOOR_REED) == LOW);
  if (occ) lastMotionMs = now;
  if (!doorClosed && !wasDoorOpen) { doorOpenedMs = now; wasDoorOpen = true; }
  else if (doorClosed) wasDoorOpen = false;

  bool doorPause = (!doorClosed && (now - doorOpenedMs >= DOOR_GRACE_MS));
  bool ecoMode   = (!occ && (now - lastMotionMs >= SETBACK_MS));
  bool acOn = doorPause ? false : (ecoMode ? tempC >= 27.0f : tempC >= 23.0f);
  if (doorPause || ecoMode) kwhSaved += 0.0004f;
  digitalWrite(PIN_HVAC_RELAY, acOn ? HIGH : LOW);

  oled.clearDisplay(); oled.setTextSize(1); oled.setTextColor(SSD1306_WHITE); oled.setCursor(0, 0);
  oled.printf("T:%.1fC HI:%.1fC\\nRH:%.0f%% %s\\nMODE:%s\\nSAVED:%.2f kWh",
              tempC, heatIdx, hum, !doorClosed ? "DOOR:OPEN" : (occ ? "OCC:YES" : "EMPTY"),
              doorPause ? "PAUSE(DOOR)" : (ecoMode ? "ECO 27C" : "COOL 23C"), kwhSaved);
  oled.display();
}`,
    realityChecks: [
      {
        en: 'Never substitute DHT11 for DHT22 in Gulf schools — DHT11 fails above 50°C and saturates above 80% coastal RH, corrupting Heat Index.',
        ar: 'لا تستبدل DHT22 بحساس DHT11 في مدارس الخليج، إذ يتعطل DHT11 فوق 50°C وفوق 80% رطوبة ساحلية.',
      },
      {
        en: 'Always enable pinMode(32, INPUT_PULLUP) for the door reed switch and NEVER use delay(120000) for the 2-minute setback timer.',
        ar: 'فعّل دائماً INPUT_PULLUP على GPIO32 لمفتاح الباب وتجنب delay(120000) حتى لا تتجمد الشاشة والمستشعرات.',
      },
      {
        en: 'Isolate Wi-Fi SSID/password and MQTT tokens inside a gitignored secrets.h file (OWASP IoT) and keep classroom prototypes on low-voltage loads only.',
        ar: 'اعزل كلمات مرور Wi-Fi ورموز MQTT داخل secrets.h المستثنى في .gitignore، واقتصر في النماذج المدرسية على أحمال منخفضة الجهد فقط.',
      },
    ],
    rubric: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        criteria: {
          en: 'Uses blocking delay() or DHT11 without door reed INPUT_PULLUP or OLED readout.',
          ar: 'يستخدم delay() المعطّلة أو DHT11 دون مفتاح باب INPUT_PULLUP أو شاشة OLED.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        criteria: {
          en: 'Reads DHT22, PIR, and reed switch, but omits 2-minute millis() setback or hardcodes Wi-Fi credentials.',
          ar: 'يقرأ المستشعرات الثلاثة لكن دون مؤقت millis() لدقيقتين أو يكتب كلمات المرور مباشرة في الكود.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        criteria: {
          en: 'Full non-blocking millis() 2-min setback, door-open pause, live 0x3C OLED telemetry, and secrets.h isolation.',
          ar: 'مؤقت دقيقتين غير معطّل بـ millis() مع إيقاف فتح الباب وشاشة OLED 0x3C وعزل secrets.h.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        criteria: {
          en: 'Passes all 8 OWASP IoT checks, verifies thermal kWh/CO₂ savings math, and resolves all 4 fault-injection bugs.',
          ar: 'يجتاز جميع بنود OWASP IoT الثمانية ويحسب وفر الطاقة و CO₂ ويصلح جميع الأعطال المحقونة الأربعة.',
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
      en: 'Solar Wadi Flash-Flood & Tank Telemetry Node (1kΩ/2kΩ + Deep Sleep)',
      ar: 'نظام الإنذار المبكر للأودية وخزانات المياه (مقسم 1kΩ/2kΩ + نوم عميق)',
    },
    gulfContext: {
      en: 'Seasonal Wadi Flash-Flood Safety & Rooftop Tank Telemetry across GCC',
      ar: 'السلامة العامة والإنذار المبكر لسيول الأودية وخزانات المياه في الخليج',
    },
    gulfProblem: {
      en: 'Rare but intense desert cloudbursts turn dry Gulf wadis into dangerous flash floods within minutes. Monitoring both water height AND rate-of-rise (cm/min) with solar ESP32 Deep Sleep provides early warning before low-lying roads submerge.',
      ar: 'تحوّل الأمطار الموسمية المفاجئة الأودية الجافة إلى سيول خطرة خلال دقائق؛ قياس المنسوب ومعدل الارتفاع (cm/min) عبر ESP32 شمسي بنوم عميق يوفر إنذاراً مبكراً قبل غمر الطرق.',
    },
    summary: {
      en: 'Solar-powered ESP32 node using a 1kΩ/2kΩ 5V-to-3.33V Echo divider on GPIO18, temperature-compensated speed of sound, 10 µA Deep Sleep duty cycling, and local strobe/siren plus cloud flood alerts.',
      ar: 'عقدة ESP32 شمسية بمقسم جهد 1kΩ/2kΩ على GPIO18 وتعويض سرعة الصوت بالحرارة ونوم عميق 10 µA مع إنذار ضوئي وصوتي وبلاغ سحابي فوري.',
    },
    platform: 'ESP32 Deep Sleep (10 µA) · Ultrasonic + Solar',
    voltage: '5V Sensor / 3.33V Scaled ECHO (GPIO18)',
    durationHours: 7,
    linkedLessonId: 'L4-04',
    schematicBadge: '1kΩ/2kΩ GPIO18 · Rate-of-Rise · 10 µA Sleep',
    bom: [
      'ESP32-WROOM-32E DevKit V1 (10 µA Deep-Sleep capable)',
      'Waterproof Ultrasonic Sensor (JSN-SR04T, 5V) + 1kΩ / 2kΩ ECHO Voltage Divider',
      'Shaded Ambient Temperature Probe (DS18B20 / DHT22 + 10kΩ pull-up) for v(T)',
      'High-Visibility Amber Strobe LED + Piezo Alarm Siren (2N2222 NPN Driver)',
      '6V Solar Panel + 3.2V 2000mAh LiFePO4 Cell + IP65 Sealed Enclosure',
    ],
    wiringTable: [
      {
        componentPin: 'JSN-SR04T ECHO → 1kΩ / 2kΩ Divider',
        boardPin: 'GPIO18 (3.33V Safe)',
        railOrSignal: '5V → 3.33V Level-Shifted Input',
        note: {
          en: '1kΩ series from ECHO to GPIO18, 2kΩ from GPIO18 to GND clamps 5V pulses to 3.33V.',
          ar: 'مقاومة 1kΩ على التوالي و2kΩ إلى GND تخفض نبضة 5V إلى 3.33V لحماية GPIO18.',
        },
      },
      {
        componentPin: 'JSN-SR04T TRIG',
        boardPin: 'GPIO5 (3.3V Output)',
        railOrSignal: '10 µs Ultrasonic Trigger',
        note: {
          en: 'Fires 5-sample median burst per wake cycle to reject turbulent flood splash noise.',
          ar: 'يرسل 5 نبضات وسيطة في كل استيقاظ لعزل تشويش تموجات السيل.',
        },
      },
      {
        componentPin: 'Ambient Temp Probe (v(T) Comp)',
        boardPin: 'GPIO4 (10kΩ Pull-Up)',
        railOrSignal: 'Shaded Air Temp Input',
        note: {
          en: 'Measures air temp for v(T) = 331.3 + 0.606·T so 45°C Gulf heat does not skew water height.',
          ar: 'يقيس حرارة الهواء لمعادلة v(T) = 331.3 + 0.606·T لمنع خطأ حرارة الخليج.',
        },
      },
      {
        componentPin: 'Amber Strobe LED (via MOSFET)',
        boardPin: 'GPIO25 (Visual Alarm)',
        railOrSignal: '3.3V Gate → Isolated 5V Beacon',
        note: {
          en: 'Activates immediately when rate-of-rise >= 10 cm/min or height crosses critical limit.',
          ar: 'يعمل فوراً عند تسارع المنسوب ≥ 10 cm/min أو بلوغ الارتفاع الحرج.',
        },
      },
      {
        componentPin: 'Piezo Siren (via 2N2222 NPN)',
        boardPin: 'GPIO26 (Audio Alarm)',
        railOrSignal: '1kΩ Base Resistor + Flyback Diode',
        note: {
          en: 'Sounds pulsed local flood alarm while ESP32 dispatches cloud TLS alert.',
          ar: 'يطلق صافرة إنذار محلية متقطعة بالتوازي مع إرسال البلاغ السحابي المشفر.',
        },
      },
      {
        componentPin: '6V Solar + 3.2V LiFePO4 Power',
        boardPin: 'VIN / 3V3 + Shared GND',
        railOrSignal: '10 µA Sleep / 120 mA Wake Rail',
        note: {
          en: 'LiFePO4 safely tolerates 55°C+ Gulf outdoor heat; star-ground all sensor/divider returns.',
          ar: 'بطارية LiFePO4 تتحمل حرارة الخليج (>55°C) مع توحيد خط GND لجميع العناصر.',
        },
      },
    ],
    starterCode: `// Level 4: Solar Wadi Flash-Flood & Tank Telemetry Node
// Hardware: ESP32 + JSN-SR04T ECHO on GPIO18 via 1kΩ/2kΩ Divider (3.33V safe)
// Features: Speed-of-sound v(T) compensation, cm/min surge detection, 10 µA Deep Sleep
#include <Arduino.h>
#include <esp_sleep.h>

constexpr int TRIG_PIN   = 5;
constexpr int ECHO_PIN   = 18;   // MUST pass through 1kΩ (series) / 2kΩ (to GND) -> 3.33V max!
constexpr int STROBE_PIN = 25;
constexpr int SIREN_PIN  = 26;

constexpr float MOUNT_HEIGHT_CM    = 300.0f; // 300 cm wadi bridge (200 cm rooftop tank)
constexpr float CRITICAL_HEIGHT_CM = 150.0f;
constexpr float SURGE_RATE_CM_MIN  = 10.0f;  // Flash-flood trigger threshold
constexpr uint64_t SLEEP_SECONDS   = 300ULL; // Wake every 5 min (10 µA Deep Sleep)

RTC_DATA_ATTR float prevWaterHeightCm = -1.0f;
RTC_DATA_ATTR uint32_t bootCount = 0;

float speedOfSoundCmPerUs(float tempC) {
  float speedMs = 331.3f + (0.606f * tempC);
  return speedMs * 0.0001f; // m/s -> cm/µs
}

float readMedianAirGapCm(float tempC) {
  float samples[5];
  float cCmUs = speedOfSoundCmPerUs(tempC);
  for (int i = 0; i < 5; i++) {
    digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);
    digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
    digitalWrite(TRIG_PIN, LOW);
    unsigned long echoUs = pulseIn(ECHO_PIN, HIGH, 30000UL);
    samples[i] = (echoUs == 0) ? MOUNT_HEIGHT_CM : (echoUs * cCmUs) / 2.0f;
    delay(65);
  }
  for (int i = 0; i < 4; i++)
    for (int j = i + 1; j < 5; j++)
      if (samples[j] < samples[i]) { float t = samples[i]; samples[i] = samples[j]; samples[j] = t; }
  return samples[2];
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(STROBE_PIN, OUTPUT);
  pinMode(SIREN_PIN, OUTPUT);
  bootCount++;

  float ambientTempC = 42.0f; // Replace with shaded GPIO4 DS18B20/DHT22 reading
  float airGapCm = readMedianAirGapCm(ambientTempC);
  float waterHeightCm = constrain(MOUNT_HEIGHT_CM - airGapCm, 0.0f, MOUNT_HEIGHT_CM);

  float dtMinutes = SLEEP_SECONDS / 60.0f;
  float rateCmPerMin = (prevWaterHeightCm < 0.0f) ? 0.0f : (waterHeightCm - prevWaterHeightCm) / dtMinutes;
  prevWaterHeightCm = waterHeightCm;

  bool flashFloodAlert = (rateCmPerMin >= SURGE_RATE_CM_MIN) || (waterHeightCm >= CRITICAL_HEIGHT_CM);
  if (flashFloodAlert) {
    digitalWrite(STROBE_PIN, HIGH);
    tone(SIREN_PIN, 2400, 1500);
    Serial.printf("{\"alert\":\"FLASH_FLOOD_ALERT\",\"h_cm\":%.1f,\"rate\":%.1f,\"v_ms\":%.2f}\\n",
                  waterHeightCm, rateCmPerMin, 331.3f + 0.606f * ambientTempC);
  } else {
    Serial.printf("{\"alert\":\"NORMAL\",\"boot\":%u,\"h_cm\":%.1f,\"rate\":%.1f}\\n",
                  bootCount, waterHeightCm, rateCmPerMin);
  }

  Serial.flush();
  esp_sleep_enable_timer_wakeup(SLEEP_SECONDS * 1000000ULL);
  esp_deep_sleep_start(); // Drops to ~10 µA between telemetry bursts
}

void loop() {}`,
    realityChecks: [
      {
        en: 'Never connect a 5V ultrasonic ECHO pin directly to ESP32 GPIO18 — always wire a 1kΩ / 2kΩ voltage divider (V_out = 5 × 2/3 = 3.33V) with shared GND.',
        ar: 'لا توصل طرف ECHO ذي 5V مباشرةً إلى GPIO18 في ESP32 — استخدم دائماً مقسم جهد 1kΩ/2kΩ لخفض الجهد إلى 3.33V مع GND مشترك.',
      },
      {
        en: 'At 45°C Gulf desert heat, sound travels at 358.6 m/s (+4.5% faster than 343 m/s at 20°C); without v(T) compensation, a 180 cm gap drifts by ~8 cm.',
        ar: 'عند حرارة الخليج 45°C تصل سرعة الصوت إلى 358.6 m/s (أسرع بـ 4.5% من 343 m/s)، وبدون تعويض v(T) يظهر خطأ ~8 cm في القياس.',
      },
      {
        en: 'Store previous water height in RTC_DATA_ATTR before calling esp_deep_sleep_start() (10 µA) so rate-of-rise (cm/min) persists across 5-minute sleep cycles (27.7 days on 2000 mAh LiFePO4).',
        ar: 'احفظ المنسوب السابق داخل RTC_DATA_ATTR قبل استدعاء esp_deep_sleep_start() (10 µA) لحساب معدل الارتفاع (cm/min) وتحقيق 27.7 يوماً من التشغيل الذاتي.',
      },
    ],
    rubric: [
      {
        level: 1,
        label: { en: '1 · Emerging', ar: '1 · مبتدئ' },
        criteria: {
          en: 'Reads single ultrasonic ping with hardcoded 343 m/s and always-on loop() draining battery in <1 day.',
          ar: 'يقرأ نبضة واحدة بسرعة صوت ثابتة 343 m/s وتشغيل مستمر يستنزف البطارية في أقل من يوم.',
        },
      },
      {
        level: 2,
        label: { en: '2 · Developing', ar: '2 · متطور' },
        criteria: {
          en: 'Includes 1kΩ/2kΩ Echo divider on GPIO18 and static height alert, but omits rate-of-rise or v(T) compensation.',
          ar: 'يطبّق مقسم 1kΩ/2kΩ على GPIO18 وتنبيه المنسوب الثابت لكن دون تعويض الحرارة أو معدل الارتفاع.',
        },
      },
      {
        level: 3,
        label: { en: '3 · Proficient', ar: '3 · متقن' },
        criteria: {
          en: 'Verified 3.33V Echo divider, v(T) temperature compensation, 10 µA Deep Sleep with RTC_DATA_ATTR, and >= 10 cm/min surge trigger.',
          ar: 'مقسم جهد 3.33V موثق، وتعويض v(T)، ونوم عميق 10 µA مع RTC_DATA_ATTR، وإنذار تسارع ≥ 10 cm/min.',
        },
      },
      {
        level: 4,
        label: { en: '4 · Exemplary', ar: '4 · متميز' },
        criteria: {
          en: 'Complete battery-budget proof (27.7 days), 8-point circuit verification, dual strobe/piezo + TLS cloud alert, and capstone technical defense.',
          ar: 'إثبات ميزانية البطارية الكاملة (27.7 يوماً)، وفحص الدائرة ذي 8 بنود، وإنذار مزدوج وبلاغ TLS مع عرض هندسي ختامي متقن.',
        },
      },
    ],
  },
];
