import type { BilingualText, EncyclopediaCard, EncyclopediaRuleTag } from '../types';

/**
 * Component & Lab Safety Encyclopedia — interactive cards for the Signature Series.
 * Every card ties a part to a physics principle, its voltage/power protection rules,
 * a pre-power safety checklist, and the projects that use it.
 */

export const ENCYCLOPEDIA_RULES: Record<
  EncyclopediaRuleTag,
  { label: BilingualText; rule: BilingualText }
> = {
  '5V_TTL': {
    label: { en: '5V Arduino logic', ar: 'منطق 5V في Arduino' },
    rule: {
      en: 'Uno pins are 5V: ≤ 20 mA per pin (40 mA absolute max), ≤ 200 mA total. 5V sensors connect directly.',
      ar: 'منافذ Uno بجهد 5V: ‏≤ 20 mA لكل منفذ (40 mA حد مطلق) و ≤ 200 mA إجمالاً. مجسات 5V توصل مباشرة.',
    },
  },
  '3V3_ONLY': {
    label: { en: '3.3V max (ESP32)', ar: 'حد 3.3V (ESP32)' },
    rule: {
      en: 'ESP32 GPIOs are not 5V-tolerant (absolute max 3.6V). Shift every 5V signal down — e.g. a 1kΩ/2kΩ divider gives 3.33V.',
      ar: 'منافذ ESP32 لا تتحمل 5V (الحد المطلق 3.6V). خفّض كل إشارة 5V — مثلاً مقسم 1kΩ/2kΩ يعطي 3.33V.',
    },
  },
  ADC1_WIFI: {
    label: { en: 'ADC1 vs ADC2 Wi-Fi', ar: 'ADC1 مقابل ADC2 مع Wi-Fi' },
    rule: {
      en: 'ADC2 is owned by the Wi-Fi radio. With Wi-Fi on, read analog sensors only on ADC1: GPIO32, 33, 34, 35, 36, 39.',
      ar: 'يستخدم راديو Wi-Fi وحدة ADC2. عند تشغيل Wi-Fi اقرأ المجسات التماثلية فقط على ADC1: ‏GPIO32 و33 و34 و35 و36 و39.',
    },
  },
  ISOLATED_POWER: {
    label: { en: 'Isolated actuator power', ar: 'طاقة معزولة للمشغّلات' },
    rule: {
      en: 'Motors, pumps and servos get their own supply. Share GND for signal reference (or isolate fully via relay/opto). Add bulk capacitors and flyback diodes.',
      ar: 'المحركات والمضخات والسيرفو لها مصدر طاقة خاص. اربط GND مشتركاً كمرجع للإشارة (أو اعزل كلياً عبر مرحّل/عازل ضوئي). أضف مكثفات وثنائيات حماية.',
    },
  },
  LAB_SAFETY: {
    label: { en: 'Lab & fabrication safety', ar: 'سلامة المختبر والتصنيع' },
    rule: {
      en: 'Heat, fumes, batteries and moving parts: ventilate, never leave printers or chargers unattended, and keep a CO₂/ABC extinguisher nearby.',
      ar: 'الحرارة والأبخرة والبطاريات والأجزاء المتحركة: هوِّ المكان، لا تترك الطابعات أو الشواحن دون مراقبة، واحتفظ بطفاية CO₂ أو ABC قريبة.',
    },
  },
};

export const LAB_ENCYCLOPEDIA: EncyclopediaCard[] = [
  /* ---------------- Arduino Uno ---------------- */
  {
    id: 'enc-uno',
    kind: 'board',
    name: { en: 'Arduino Uno R3', ar: 'لوحة Arduino Uno R3' },
    partCode: 'ATmega328P · 16 MHz · 10-bit ADC',
    logicVoltage: '5V',
    supplyVoltage: 'USB 5V or 7–12V barrel/VIN',
    ruleTags: ['5V_TTL'],
    summary: {
      en: 'The robust 5V workhorse for real-time control: motors, relays and 5V sensors connect without level shifting.',
      ar: 'اللوحة الموثوقة بجهد 5V للتحكم الفوري: المحركات والمرحّلات ومجسات 5V توصل دون تحويل مستويات.',
    },
    physics: {
      title: { en: 'ADC quantisation', ar: 'تكميم المحوّل التماثلي-الرقمي' },
      formula: 'V = raw × 5 V / 1023   ·   1 LSB ≈ 4.9 mV',
      explanation: {
        en: 'The successive-approximation ADC compares the input against fractions of the 5V reference, giving 1024 levels. If USB sags to 4.7V, every reading scales with it — measure Vref for precision work.',
        ar: 'يقارن المحوّل ذو التقريب المتتالي الإشارة بأجزاء من مرجع 5V فيعطي 1024 مستوى. إذا هبط USB إلى 4.7V تتغير كل القراءات معه — قِس جهد المرجع في الأعمال الدقيقة.',
      },
    },
    pinout: [
      { pin: 'A0–A5', role: { en: '10-bit analog inputs (A4/A5 = I2C SDA/SCL)', ar: 'مداخل تماثلية 10-bit (‏A4/A5 = I2C)' } },
      { pin: '~3, ~5, ~6, ~9, ~10, ~11', role: { en: 'Hardware PWM (D9/D10 lost when Servo.h is used)', ar: 'PWM عتادي (يُفقد D9/D10 مع مكتبة Servo)' } },
      { pin: 'D0 / D1', role: { en: 'USB serial RX/TX — keep free while uploading', ar: 'خطا USB التسلسليان — اتركهما فارغين أثناء الرفع' } },
      { pin: '5V / 3V3', role: { en: '5V ≈ 500 mA via USB · 3V3 ≤ 50 mA', ar: '5V ≈ 500 mA عبر USB · ‏3V3 ≤ 50 mA' } },
    ],
    protection: [
      { en: '≤ 20 mA continuous per pin; use a transistor or relay module for anything bigger than an LED.', ar: '≤ 20 mA مستمر لكل منفذ؛ استخدم ترانزستوراً أو وحدة مرحّل لأي حمل أكبر من LED.' },
      { en: 'Never feed motor or pump current through the 5V pin — brown-outs reset the board mid-control.', ar: 'لا تمرر تيار المحرك أو المضخة عبر منفذ 5V — هبوط الجهد يعيد تشغيل اللوحة أثناء التحكم.' },
      { en: 'Opening the serial port auto-resets the Uno: Python hosts must wait ≈ 2 s before sending.', ar: 'فتح المنفذ التسلسلي يعيد تشغيل Uno: يجب أن ينتظر Python نحو 2 ثانية قبل الإرسال.' },
    ],
    safetyChecklist: [
      { en: 'No bare wire can short 5V to GND', ar: 'لا يوجد سلك مكشوف قد يقصر 5V مع GND' },
      { en: 'Actuators on their own supply', ar: 'المشغّلات على مصدر طاقة خاص' },
      { en: 'D0/D1 free during upload', ar: 'المنفذان D0/D1 فارغان أثناء الرفع' },
    ],
    commonMistake: {
      en: 'Powering a servo or pump from the 5V pin and blaming the code when the board keeps resetting.',
      ar: 'تغذية سيرفو أو مضخة من منفذ 5V ثم لوم البرنامج عندما تستمر اللوحة في إعادة التشغيل.',
    },
    codeSnippet: 'int raw = analogRead(A0);            // 0..1023\nfloat v = raw * 5.0 / 1023.0;          // volts',
    usedInProjectIds: ['sig-flagship-irrigation', 'sig-ros-inspection-rover', 'sig-prosthetic-arm'],
  },

  /* ---------------- ESP32 ---------------- */
  {
    id: 'enc-esp32',
    kind: 'board',
    name: { en: 'ESP32-WROOM-32E', ar: 'وحدة ESP32-WROOM-32E' },
    partCode: 'Dual-core 240 MHz · Wi-Fi/BLE · 12-bit ADC',
    logicVoltage: '3.3V (NOT 5V-tolerant)',
    supplyVoltage: 'USB 5V → on-board 3.3V LDO',
    ruleTags: ['3V3_ONLY', 'ADC1_WIFI'],
    summary: {
      en: 'The connected brain for IoT projects: Wi-Fi, MQTT, deep sleep — but every pin is a 3.3V pin and analog inputs follow the ADC1/ADC2 rule.',
      ar: 'العقل المتصل لمشاريع إنترنت الأشياء: Wi-Fi و MQTT والسكون العميق — لكن كل منفذ بجهد 3.3V والمداخل التماثلية تخضع لقاعدة ADC1/ADC2.',
    },
    physics: {
      title: { en: 'Logic thresholds & ADC attenuation', ar: 'عتبات المنطق وتوهين ADC' },
      formula: 'V_IH ≥ 0.75·VDD ≈ 2.5 V   ·   raw 0–4095 @ 11 dB ≈ 0–3.1 V',
      explanation: {
        en: 'A divider must land between ≈ 2.5V (reliably HIGH) and 3.3V (safe). The 12-bit ADC is non-linear near 0V and the top of its range, so calibrate or use analogReadMilliVolts().',
        ar: 'يجب أن يقع خرج المقسم بين ≈ 2.5V (منطق HIGH مؤكد) و 3.3V (آمن). محوّل 12-bit غير خطي قرب الصفر وأعلى المدى، لذا عاير أو استخدم analogReadMilliVolts().',
      },
    },
    pinout: [
      { pin: 'GPIO32–39', role: { en: 'ADC1 — safe with Wi-Fi on', ar: 'ADC1 — آمن مع تشغيل Wi-Fi' } },
      { pin: 'GPIO34, 35, 36, 39', role: { en: 'Input-only, no internal pull-ups', ar: 'إدخال فقط، دون مقاومات سحب داخلية' } },
      { pin: 'GPIO0, 2, 4, 12–15, 25–27', role: { en: 'ADC2 — unusable for analogRead while Wi-Fi runs', ar: 'ADC2 — لا يصلح لـ analogRead أثناء عمل Wi-Fi' } },
      { pin: 'GPIO0, 2, 5, 12, 15', role: { en: 'Strapping pins — avoid pull-ups/loads at boot', ar: 'منافذ الإقلاع — تجنب الأحمال والسحب عند التشغيل' } },
      { pin: 'GPIO6–11', role: { en: 'Internal flash — never use', ar: 'الذاكرة الداخلية — لا تستخدمها أبداً' } },
      { pin: 'GPIO21 / 22', role: { en: 'Default I2C SDA / SCL', ar: 'خطا I2C الافتراضيان SDA / SCL' } },
    ],
    protection: [
      { en: 'Any 5V output (HC-SR04 ECHO, 5V modules) must be divided: 1kΩ/2kΩ → 3.33V.', ar: 'أي خرج 5V (مثل ECHO في HC-SR04) يجب تقسيمه: ‏1kΩ/2kΩ → 3.33V.' },
      { en: 'Wi-Fi transmit bursts draw several hundred mA — add a 470µF bulk capacitor and a good USB cable to avoid "Brownout detector was triggered".', ar: 'نبضات إرسال Wi-Fi تسحب مئات mA — أضف مكثف 470µF وكابل USB جيداً لتجنب رسالة Brownout.' },
      { en: '5V active-LOW relay modules may never fully release from a 3.3V pin — use 3.3V-trigger modules or a transistor.', ar: 'وحدات المرحّل 5V منخفضة التفعيل قد لا تتحرر تماماً من منفذ 3.3V — استخدم وحدات 3.3V أو ترانزستوراً.' },
    ],
    safetyChecklist: [
      { en: 'Every 5V signal passes through a divider or level shifter', ar: 'كل إشارة 5V تمر عبر مقسم أو محوّل مستويات' },
      { en: 'Analog sensors on ADC1 only', ar: 'المجسات التماثلية على ADC1 فقط' },
      { en: 'Nothing pulls GPIO0/2/12/15 at boot', ar: 'لا شيء يسحب GPIO0/2/12/15 عند الإقلاع' },
      { en: 'Wi-Fi credentials in secrets.h, not in Git', ar: 'بيانات Wi-Fi في secrets.h وليس في Git' },
    ],
    commonMistake: {
      en: 'Wiring a soil sensor to GPIO25 (ADC2): it reads fine until WiFi.begin(), then returns garbage or errors.',
      ar: 'توصيل مجس التربة بـ GPIO25 (ADC2): يقرأ جيداً حتى WiFi.begin() ثم يعطي قيماً خاطئة أو أخطاء.',
    },
    codeSnippet: 'analogReadResolution(12);\nint mv = analogReadMilliVolts(34);   // ADC1, Wi-Fi safe',
    usedInProjectIds: ['sig-solar-wiper-tracker', 'sig-hvac-occupancy', 'sig-tank-wadi-gauge'],
  },

  /* ---------------- HC-SR04 ---------------- */
  {
    id: 'enc-hcsr04',
    kind: 'sensor',
    name: { en: 'HC-SR04 Ultrasonic Ranger', ar: 'مستشعر المسافة بالموجات فوق الصوتية HC-SR04' },
    partCode: '40 kHz · 2–400 cm · ≈ 15° cone',
    logicVoltage: '5V (ECHO outputs 5V)',
    supplyVoltage: '5V, ≈ 15 mA',
    ruleTags: ['5V_TTL', '3V3_ONLY'],
    summary: {
      en: 'Measures distance by timing a 40 kHz ping’s echo. Direct on an Uno; on an ESP32 the ECHO line must be divided to 3.3V.',
      ar: 'يقيس المسافة بحساب زمن صدى نبضة 40 kHz. يوصل مباشرة بـ Uno؛ ومع ESP32 يجب تقسيم خط ECHO إلى 3.3V.',
    },
    physics: {
      title: { en: 'Time of flight & speed of sound', ar: 'زمن الطيران وسرعة الصوت' },
      formula: 'd = v·t / 2   ·   v ≈ 331.3 + 0.606·T  (m/s)',
      explanation: {
        en: 'The pulse travels out and back, so halve the time. Sound is ≈ 4.5 % faster at 45 °C than at 20 °C — compensate with a DHT22 reading on Gulf rooftops.',
        ar: 'تذهب النبضة وتعود، لذا نقسم الزمن على 2. الصوت أسرع بنحو 4.5% عند 45 °C مقارنة بـ 20 °C — صحّح بقراءة DHT22 على أسطح الخليج.',
      },
    },
    pinout: [
      { pin: 'VCC', role: { en: '5V', ar: '5V' } },
      { pin: 'TRIG', role: { en: '≥ 10 µs HIGH pulse (3.3V is enough)', ar: 'نبضة HIGH ‏≥ 10 µs (جهد 3.3V يكفي)' } },
      { pin: 'ECHO', role: { en: '5V pulse; width = round-trip time', ar: 'نبضة 5V؛ عرضها = زمن الذهاب والإياب' } },
      { pin: 'GND', role: { en: 'Common ground', ar: 'أرضي مشترك' } },
    ],
    protection: [
      { en: 'ESP32: ECHO → 1kΩ → GPIO node → 2kΩ → GND (Vout = 3.33V).', ar: 'مع ESP32: ‏ECHO → 1kΩ → عقدة المنفذ → 2kΩ → GND ‏(Vout = 3.33V).' },
      { en: 'Always pass a timeout to pulseIn() (≈ 25–30 ms) so a missing echo cannot freeze the loop.', ar: 'مرر دائماً مهلة لـ pulseIn() (≈ 25–30 ms) حتى لا يجمّد غياب الصدى الحلقة.' },
    ],
    safetyChecklist: [
      { en: 'ECHO divider measured with a multimeter (≈ 3.3V)', ar: 'قياس خرج مقسم ECHO بالملتيميتر (≈ 3.3V)' },
      { en: 'pulseIn timeout set', ar: 'ضبط مهلة pulseIn' },
      { en: 'Sensor shaded / waterproof variant outdoors', ar: 'المستشعر مظلل أو نسخة مقاومة للماء خارجياً' },
    ],
    commonMistake: {
      en: 'Wiring ECHO straight into an ESP32 because "it works" — it slowly damages the input protection.',
      ar: 'توصيل ECHO مباشرة بـ ESP32 لأنه "يعمل" — وهذا يتلف حماية المدخل تدريجياً.',
    },
    codeSnippet: 'unsigned long us = pulseIn(ECHO, HIGH, 30000UL);\nfloat cm = us * 0.0343 / 2.0;',
    usedInProjectIds: ['sig-tank-wadi-gauge', 'sig-ros-inspection-rover'],
  },

  /* ---------------- DHT22 ---------------- */
  {
    id: 'enc-dht22',
    kind: 'sensor',
    name: { en: 'DHT22 / AM2302 Temperature & Humidity', ar: 'مستشعر الحرارة والرطوبة DHT22 / AM2302' },
    partCode: '−40…80 °C ±0.5 °C · 0–100 % RH ±2–5 %',
    logicVoltage: 'Matches its supply (3.3–6V)',
    supplyVoltage: '3.3–6V, ≈ 1.5 mA while measuring',
    ruleTags: ['5V_TTL', '3V3_ONLY'],
    summary: {
      en: 'Single-wire digital sensor for climate control and heat index — slow (one reading per 2 s) but accurate enough for classrooms and greenhouses.',
      ar: 'مستشعر رقمي بسلك واحد للتحكم المناخي ومؤشر الحرارة — بطيء (قراءة كل ثانيتين) لكنه دقيق بما يكفي للفصول والبيوت المحمية.',
    },
    physics: {
      title: { en: 'Capacitive humidity & heat index', ar: 'الرطوبة السعوية ومؤشر الحرارة' },
      formula: 'RH ∝ ΔC(polymer)   ·   HI = f(T, RH)',
      explanation: {
        en: 'A polymer film absorbs water vapour and changes capacitance; a thermistor measures temperature. Gulf summers with high humidity raise the heat index far above the air temperature — the real comfort metric.',
        ar: 'تمتص طبقة بوليمر بخار الماء فتتغير سعتها؛ ويقيس الثرمستور الحرارة. صيف الخليج الرطب يرفع مؤشر الحرارة كثيراً فوق حرارة الهواء — وهو مقياس الراحة الحقيقي.',
      },
    },
    pinout: [
      { pin: 'VCC', role: { en: '3.3V on ESP32 · 5V on Uno', ar: '3.3V مع ESP32 · ‏5V مع Uno' } },
      { pin: 'DATA', role: { en: 'Single-wire bus + 10kΩ pull-up to VCC', ar: 'ناقل بسلك واحد + مقاومة سحب 10kΩ إلى VCC' } },
      { pin: 'GND', role: { en: 'Ground', ar: 'أرضي' } },
    ],
    protection: [
      { en: 'On an ESP32 power it from 3V3 so the pulled-up DATA line never reaches 5V.', ar: 'مع ESP32 غذّه من 3V3 حتى لا يصل خط DATA المسحوب إلى 5V.' },
      { en: 'Read no faster than every 2 s and keep the last good value when a read returns NaN.', ar: 'لا تقرأ أسرع من كل ثانيتين واحتفظ بآخر قيمة صحيحة عند ظهور NaN.' },
    ],
    safetyChecklist: [
      { en: 'Pull-up present (module or 10kΩ)', ar: 'وجود مقاومة السحب (في الوحدة أو 10kΩ)' },
      { en: 'Shaded, ventilated mounting', ar: 'تركيب مظلل وجيد التهوية' },
      { en: 'NaN handled in code', ar: 'معالجة NaN في البرنامج' },
    ],
    commonMistake: {
      en: 'Reading every loop() iteration — the sensor returns NaN and the controller acts on stale data.',
      ar: 'القراءة في كل دورة loop() — فيعيد المستشعر NaN ويتصرف المتحكم وفق بيانات قديمة.',
    },
    codeSnippet: 'float t = dht.readTemperature(), h = dht.readHumidity();\nif (!isnan(t) && !isnan(h)) { tempC = t; rh = h; }',
    usedInProjectIds: ['sig-flagship-irrigation', 'sig-hvac-occupancy'],
  },

  /* ---------------- Capacitive Soil Sensor ---------------- */
  {
    id: 'enc-soil-cap',
    kind: 'sensor',
    name: { en: 'Capacitive Soil Moisture Sensor v1.2', ar: 'مجس رطوبة التربة السعوي v1.2' },
    partCode: 'Analog out · 555-based oscillator · no exposed metal',
    logicVoltage: 'Analog ≈ 1.2–3.0V',
    supplyVoltage: '3.3–5.5V (calibrate at the voltage you use)',
    ruleTags: ['5V_TTL', '3V3_ONLY', 'ADC1_WIFI'],
    summary: {
      en: 'Corrosion-resistant soil sensor at the heart of the flagship irrigation project. Output voltage falls as the soil gets wetter.',
      ar: 'مجس تربة مقاوم للتآكل وهو قلب مشروع الري الرئيسي. ينخفض جهد الخرج كلما زادت رطوبة التربة.',
    },
    physics: {
      title: { en: 'Dielectric permittivity of water', ar: 'السماحية العازلة للماء' },
      formula: 'C = ε₀·εr·A / d   ·   εr(water) ≈ 80, εr(dry soil) ≈ 3–5',
      explanation: {
        en: 'The PCB traces form a capacitor whose dielectric is the soil. More water → higher εr → higher C → the on-board RC filter outputs a lower voltage. Two-point DRY/WET calibration converts that voltage to %.',
        ar: 'مسارات اللوحة تشكّل مكثفاً عازله التربة. ماء أكثر → εr أعلى → سعة أكبر → خرج مرشح RC أقل جهداً. المعايرة ثنائية النقاط (جاف/رطب) تحوّل الجهد إلى نسبة مئوية.',
      },
    },
    pinout: [
      { pin: 'VCC', role: { en: '5V (Uno) or 3.3V (ESP32) — recalibrate if changed', ar: '5V مع Uno أو 3.3V مع ESP32 — أعد المعايرة عند التغيير' } },
      { pin: 'AOUT', role: { en: 'A0 on Uno · GPIO34/35 (ADC1) on ESP32', ar: 'A0 مع Uno · ‏GPIO34/35 (ADC1) مع ESP32' } },
      { pin: 'GND', role: { en: 'Ground', ar: 'أرضي' } },
    ],
    protection: [
      { en: 'On ESP32, check AOUT never exceeds 3.3V at your supply voltage (measure it in dry air).', ar: 'مع ESP32 تأكد أن AOUT لا يتجاوز 3.3V بجهد التغذية المستخدم (قِسه في الهواء الجاف).' },
      { en: 'Seal the top edge and components — brackish Gulf irrigation water creeps up and shorts the circuit.', ar: 'اعزل الحافة العلوية والمكونات — مياه الري المالحة في الخليج تزحف وتقصر الدائرة.' },
    ],
    safetyChecklist: [
      { en: 'DRY − WET difference > 100 counts (sensor is genuine)', ar: 'الفرق بين الجاف والرطب > 100 عدّة (المجس سليم)' },
      { en: 'Inserted only up to the warning line', ar: 'مغروس حتى خط التحذير فقط' },
      { en: 'Analog pin on ADC1 when using Wi-Fi', ar: 'المنفذ التماثلي على ADC1 عند استخدام Wi-Fi' },
    ],
    commonMistake: {
      en: 'Using raw / 1023 × 100 as "moisture %" — the scale is inverted and never reaches 0 or 100.',
      ar: 'استخدام raw / 1023 × 100 كنسبة رطوبة — المقياس معكوس ولا يصل أبداً إلى 0 أو 100.',
    },
    codeSnippet: 'float pct = (dryAdc - raw) * 100.0 / (dryAdc - wetAdc);\npct = constrain(pct, 0, 100);',
    usedInProjectIds: ['sig-flagship-irrigation'],
  },

  /* ---------------- SG90 Servo ---------------- */
  {
    id: 'enc-sg90',
    kind: 'actuator',
    name: { en: 'SG90 Micro Servo', ar: 'محرك السيرفو الصغير SG90' },
    partCode: '0–180° · 50 Hz PWM · ≈ 1.8 kg·cm @ 4.8V',
    logicVoltage: '3.3V or 5V signal',
    supplyVoltage: '4.8–6V · stall ≈ 650–750 mA',
    ruleTags: ['ISOLATED_POWER'],
    summary: {
      en: 'Position-controlled actuator for trackers, grippers and arms. The signal is tiny; the power is not.',
      ar: 'مشغّل بتحكم موضعي للمتتبعات والقوابض والأذرع. الإشارة صغيرة؛ أما الطاقة فليست كذلك.',
    },
    physics: {
      title: { en: 'Closed-loop position control & torque', ar: 'التحكم الموضعي بحلقة مغلقة والعزم' },
      formula: 'pulse 0.5–2.4 ms ↦ 0–180°   ·   τ = F·r',
      explanation: {
        en: 'An internal potentiometer feeds back the shaft angle; the controller drives the motor until the error is zero. Torque falls with lever length — 1.8 kg·cm means 0.9 kg at 2 cm but only 0.18 kg at 10 cm.',
        ar: 'مقياس جهد داخلي يعيد زاوية العمود؛ ويشغّل المتحكم المحرك حتى ينعدم الخطأ. يقل الحمل الممكن مع طول الذراع — 1.8 kg·cm تعني 0.9 kg على بعد 2 cm لكن 0.18 kg فقط على بعد 10 cm.',
      },
    },
    pinout: [
      { pin: 'Orange / Yellow', role: { en: 'Signal (PWM)', ar: 'الإشارة (PWM)' } },
      { pin: 'Red', role: { en: '+5–6V from external supply', ar: '+5–6V من مصدر خارجي' } },
      { pin: 'Brown', role: { en: 'GND — tie to MCU GND', ar: 'GND — يربط بأرضي المتحكم' } },
    ],
    protection: [
      { en: 'Power from a separate 5–6V supply sized ≥ 1A per servo; share GND with the MCU.', ar: 'غذّه من مصدر 5–6V منفصل بقدرة ≥ 1A لكل محرك؛ واربط GND مع المتحكم.' },
      { en: 'Put a 470–1000µF capacitor across the servo rail to absorb start-up surges.', ar: 'ضع مكثف 470–1000µF على خط المحركات لامتصاص تيار البدء.' },
      { en: 'Limit travel in code (e.g. 15–165°) so the gears never grind against mechanical stops.', ar: 'حدّد مدى الحركة برمجياً (مثلاً 15–165°) حتى لا تحتك التروس بالمصدّات.' },
    ],
    safetyChecklist: [
      { en: 'External servo supply + common GND', ar: 'مصدر خارجي للمحرك + أرضي مشترك' },
      { en: 'Bulk capacitor on the rail', ar: 'مكثف على خط التغذية' },
      { en: 'Fingers clear of horns during first power-up', ar: 'إبعاد الأصابع عن الأذرع عند أول تشغيل' },
    ],
    commonMistake: {
      en: 'Powering three servos from the Arduino 5V pin — the board resets every time they move together.',
      ar: 'تغذية ثلاثة محركات من منفذ 5V في Arduino — فتعيد اللوحة التشغيل كلما تحركت معاً.',
    },
    codeSnippet: '#include <Servo.h>\nServo s; s.attach(9);\ns.write(90);   // centre',
    usedInProjectIds: ['sig-solar-wiper-tracker', 'sig-prosthetic-arm'],
  },

  /* ---------------- L298N ---------------- */
  {
    id: 'enc-l298n',
    kind: 'driver',
    name: { en: 'L298N Dual H-Bridge Driver', ar: 'مشغّل المحركات L298N (جسر H مزدوج)' },
    partCode: '2 × 2A · 5–35V motor supply · BJT bridge',
    logicVoltage: '5V logic (≥ 2.3V reads HIGH)',
    supplyVoltage: 'Motor 5–35V · on-board 5V regulator (≤ 12V input)',
    ruleTags: ['ISOLATED_POWER', '5V_TTL'],
    summary: {
      en: 'Drives two DC motors forward/backward with PWM speed. Simple and tough, but wastes ≈ 2V as heat.',
      ar: 'يشغّل محركين بتيار مستمر للأمام والخلف مع التحكم بالسرعة عبر PWM. بسيط ومتين لكنه يهدر نحو 2V كحرارة.',
    },
    physics: {
      title: { en: 'H-bridge current reversal & power loss', ar: 'عكس التيار في جسر H وفقد القدرة' },
      formula: 'P_loss ≈ V_drop · I   (V_drop ≈ 1.8–3V)',
      explanation: {
        en: 'Four transistors steer current through the motor in either direction. Because they are bipolar, each path drops ≈ 2V: at 1A that is ≈ 2W of heat — why the heatsink gets hot and the motors run slower than the battery voltage suggests.',
        ar: 'أربعة ترانزستورات توجّه التيار عبر المحرك في أي اتجاه. ولأنها ثنائية القطب يهبط كل مسار ≈ 2V: عند 1A تكون الحرارة ≈ 2W — ولهذا يسخن المبدد وتدور المحركات أبطأ مما يوحي به جهد البطارية.',
      },
    },
    pinout: [
      { pin: 'ENA / ENB', role: { en: 'PWM speed (remove jumpers)', ar: 'سرعة PWM (أزل الجسور)' } },
      { pin: 'IN1–IN4', role: { en: 'Direction inputs', ar: 'مداخل الاتجاه' } },
      { pin: '12V / GND / 5V', role: { en: 'Motor supply / common GND / regulator out (jumper on only if ≤ 12V)', ar: 'تغذية المحرك / أرضي مشترك / خرج المنظم (الجسر فقط إذا ≤ 12V)' } },
      { pin: 'OUT1–OUT4', role: { en: 'Motor terminals', ar: 'أطراف المحركات' } },
    ],
    protection: [
      { en: 'Motor battery → L298N only; MCU GND must join L298N GND.', ar: 'بطارية المحركات → L298N فقط؛ ويجب ربط GND المتحكم مع GND المشغّل.' },
      { en: 'Remove the 5V regulator jumper when the motor supply is above 12V.', ar: 'أزل جسر منظم 5V عندما تتجاوز تغذية المحركات 12V.' },
      { en: 'Fuse the battery; a stalled motor can draw several amps.', ar: 'ضع منصهراً للبطارية؛ المحرك المتوقف قد يسحب عدة أمبيرات.' },
    ],
    safetyChecklist: [
      { en: 'Common GND between MCU and driver', ar: 'أرضي مشترك بين المتحكم والمشغّل' },
      { en: 'Fuse on the battery lead', ar: 'منصهر على سلك البطارية' },
      { en: 'Wheels off the bench for first test', ar: 'رفع العجلات عن الطاولة في أول اختبار' },
    ],
    commonMistake: {
      en: 'Forgetting the shared GND — the motors twitch randomly because the direction signals have no reference.',
      ar: 'نسيان الأرضي المشترك — فترتجف المحركات عشوائياً لأن إشارات الاتجاه بلا مرجع.',
    },
    codeSnippet: 'digitalWrite(IN1, HIGH); digitalWrite(IN2, LOW);\nanalogWrite(ENA, 180);   // ≈ 70 % speed',
    usedInProjectIds: ['sig-solar-wiper-tracker', 'sig-ros-inspection-rover'],
  },

  /* ---------------- Relay Modules ---------------- */
  {
    id: 'enc-relay',
    kind: 'driver',
    name: { en: 'Relay Modules (1–4 channel)', ar: 'وحدات المرحّل (1–4 قنوات)' },
    partCode: 'SRD-05VDC coil ≈ 70 mA · opto-isolated · COM/NO/NC',
    logicVoltage: '5V modules: usually ACTIVE-LOW',
    supplyVoltage: 'Coil 5V (or 3.3V-trigger variants)',
    ruleTags: ['ISOLATED_POWER', '5V_TTL', '3V3_ONLY'],
    summary: {
      en: 'An electrically separate switch: a small coil current closes heavy contacts. In the classroom we switch low-voltage DC pumps, fans and lamps only.',
      ar: 'مفتاح منفصل كهربائياً: تيار صغير في الملف يغلق نقاط تلامس قوية. في الصف نشغّل فقط مضخات ومراوح ومصابيح بتيار مستمر منخفض الجهد.',
    },
    physics: {
      title: { en: 'Electromagnetism & inductive kickback', ar: 'الكهرومغناطيسية والقفزة الحثية' },
      formula: 'V = −L · di/dt',
      explanation: {
        en: 'Current in the coil creates a magnetic field that pulls the armature. Switching it off collapses the field and induces a large reverse voltage — the module’s flyback diode clamps it. Motors on the contact side need their own diode too.',
        ar: 'التيار في الملف يولد مجالاً مغناطيسياً يجذب الذراع. عند الإيقاف ينهار المجال ويولد جهداً عكسياً كبيراً — يحدّه ثنائي الحماية في الوحدة. والمحركات على جانب التلامس تحتاج ثنائياً خاصاً بها أيضاً.',
      },
    },
    pinout: [
      { pin: 'IN', role: { en: 'Control (LOW = ON on most 5V modules)', ar: 'التحكم (LOW = تشغيل في معظم وحدات 5V)' } },
      { pin: 'VCC / GND', role: { en: 'Logic + coil supply', ar: 'تغذية المنطق والملف' } },
      { pin: 'JD-VCC', role: { en: 'Separate coil supply (remove jumper for full isolation)', ar: 'تغذية منفصلة للملف (أزل الجسر للعزل الكامل)' } },
      { pin: 'COM / NO / NC', role: { en: 'Load switch: NO closes when energised', ar: 'مفتاح الحمل: NO يغلق عند التفعيل' } },
    ],
    protection: [
      { en: 'Write the OFF level before pinMode(OUTPUT) so the load never pulses at boot.', ar: 'اكتب مستوى الإيقاف قبل pinMode(OUTPUT) حتى لا ينبض الحمل عند الإقلاع.' },
      { en: 'School rule: low-voltage DC loads only. Mains (230V) switching is for licensed electricians in enclosed panels.', ar: 'قاعدة المدرسة: أحمال تيار مستمر منخفض الجهد فقط. تشغيل الكهرباء المنزلية (230V) للكهربائيين المرخصين داخل لوحات مغلقة.' },
      { en: 'ESP32: choose 3.3V-trigger modules or drive the coil through an NPN transistor + diode.', ar: 'مع ESP32: اختر وحدات تعمل بـ 3.3V أو شغّل الملف عبر ترانزستور NPN مع ثنائي.' },
    ],
    safetyChecklist: [
      { en: 'Active-LOW/HIGH confirmed with a test sketch', ar: 'تأكيد منطق التفعيل ببرنامج اختبار' },
      { en: 'Load is ≤ 24V DC', ar: 'الحمل ≤ 24V تيار مستمر' },
      { en: 'Flyback diode across motor/pump loads', ar: 'ثنائي حماية على أحمال المحركات/المضخات' },
    ],
    commonMistake: {
      en: 'Assuming HIGH = ON: on an active-LOW module the pump runs the moment the board boots.',
      ar: 'افتراض أن HIGH = تشغيل: في الوحدة منخفضة التفعيل تعمل المضخة لحظة إقلاع اللوحة.',
    },
    codeSnippet: 'digitalWrite(RELAY, HIGH);   // OFF for active-LOW\npinMode(RELAY, OUTPUT);',
    usedInProjectIds: ['sig-flagship-irrigation', 'sig-hvac-occupancy'],
  },

  /* ---------------- 3D Printing & Lab Safety ---------------- */
  {
    id: 'enc-lab-safety',
    kind: 'safety',
    name: { en: '3D Printing & Lab Safety', ar: 'سلامة الطباعة ثلاثية الأبعاد والمختبر' },
    partCode: 'FDM printers · soldering · Li-ion · hand tools',
    logicVoltage: '—',
    supplyVoltage: 'Mains-powered equipment (teacher-managed)',
    ruleTags: ['LAB_SAFETY'],
    summary: {
      en: 'The rules that keep a maker lab safe: hot ends and beds, fumes, lithium batteries, and the Gulf-specific effect of heat on printed parts and cells.',
      ar: 'القواعد التي تحافظ على سلامة مختبر التصنيع: رؤوس الطباعة والأسرّة الساخنة، الأبخرة، بطاريات الليثيوم، وأثر حرارة الخليج على القطع المطبوعة والخلايا.',
    },
    physics: {
      title: { en: 'Glass transition & thermal runaway', ar: 'التحول الزجاجي والانفلات الحراري' },
      formula: 'PLA T_g ≈ 55–60 °C · PETG ≈ 80 °C · nozzle 200–240 °C',
      explanation: {
        en: 'Above its glass-transition temperature a polymer softens and creeps. A car dashboard in a Gulf summer exceeds PLA’s T_g, so outdoor parts need PETG/ASA. Li-ion cells heated, punctured or over-charged can enter thermal runaway.',
        ar: 'فوق درجة التحول الزجاجي يلين البوليمر ويتشوه. لوحة سيارة في صيف الخليج تتجاوز T_g لمادة PLA، لذا تحتاج القطع الخارجية إلى PETG/ASA. خلايا الليثيوم المسخنة أو المثقوبة أو المشحونة زيادة قد تدخل في انفلات حراري.',
      },
    },
    pinout: [
      { pin: 'Hot end', role: { en: '200–240 °C — never touch, wait to cool before nozzle changes', ar: '200–240 °C — لا تلمسه وانتظر تبريده قبل تغيير الفوهة' } },
      { pin: 'Heated bed', role: { en: '60–80 °C — remove prints with a scraper, away from your hand', ar: '60–80 °C — انزع القطع بالمكشطة بعيداً عن يدك' } },
      { pin: 'Soldering iron', role: { en: '≈ 350 °C — stand, fume extractor, safety glasses', ar: '≈ 350 °C — حامل، شفاط أبخرة، نظارات واقية' } },
      { pin: 'Li-ion / LiPo', role: { en: 'Charge on a fire-safe surface, never unattended', ar: 'اشحن على سطح مقاوم للحريق ولا تتركه دون مراقبة' } },
    ],
    protection: [
      { en: 'Print in a ventilated area — FDM printing releases ultrafine particles and VOCs (ABS especially).', ar: 'اطبع في مكان جيد التهوية — الطباعة تطلق جسيمات دقيقة ومركبات عضوية متطايرة (خصوصاً ABS).' },
      { en: 'Store batteries below ≈ 40 °C, out of cars and direct sun; discard swollen packs safely.', ar: 'احفظ البطاريات دون ≈ 40 °C بعيداً عن السيارات والشمس المباشرة؛ وتخلّص من المنتفخة بأمان.' },
      { en: 'Only the teacher handles mains-powered equipment internals; students work on ≤ 24V DC circuits.', ar: 'المعلم فقط يتعامل مع داخل الأجهزة الموصولة بالكهرباء المنزلية؛ يعمل الطلاب على دوائر ≤ 24V تيار مستمر.' },
    ],
    safetyChecklist: [
      { en: 'Safety glasses on when cutting, soldering or testing motors', ar: 'ارتداء النظارات عند القص أو اللحام أو اختبار المحركات' },
      { en: 'Printer and chargers supervised at all times', ar: 'مراقبة الطابعة والشواحن طوال الوقت' },
      { en: 'Extinguisher location known; long hair tied back', ar: 'معرفة مكان الطفاية؛ ربط الشعر الطويل' },
      { en: 'Workbench clear of liquids near circuits', ar: 'خلو طاولة العمل من السوائل قرب الدوائر' },
    ],
    commonMistake: {
      en: 'Leaving a long print or a LiPo charger running overnight in an empty lab.',
      ar: 'ترك طباعة طويلة أو شاحن LiPo يعمل طوال الليل في مختبر فارغ.',
    },
    usedInProjectIds: ['sig-prosthetic-arm', 'sig-solar-wiper-tracker', 'sig-ros-inspection-rover'],
  },
];
