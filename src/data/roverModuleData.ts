import type { BilingualText as LocalizedText, WiringRow } from '../types';

export interface RoverProtocolRule {
  id: string;
  code: string;
  title: LocalizedText;
  spec: string;
  rationale: LocalizedText;
}

export interface RoverTradeoffPrompt {
  id: 'partition' | 'levelShift' | 'baudChoice' | 'safetyLoop';
  dimension: LocalizedText;
  question: LocalizedText;
  options: Array<{
    id: string;
    label: LocalizedText;
  }>;
  rationale: LocalizedText;
}

export const ROVER_MODULE_META = {
  code: {
    en: 'Grade 12 · Dual-MCU Robotics Capstone L4.5',
    ar: 'الصف الثاني عشر · مشروع تخرج الروبوتات ثنائي المعالجات L4.5',
  },
  title: {
    en: 'Dual-Brain Wi-Fi Telemetry Rover',
    ar: 'روبوت الاستكشاف ثنائي المعالجات المتصل بالواي فاي',
  },
  drivingQuestion: {
    en: 'How do robotics engineers combine a real-time 5V motor controller (Arduino Uno) with a 3.3V wireless processor (ESP32) to build a teleoperated inspection rover?',
    ar: 'كيف يدمج مهندسو الروبوتات بين متحكم محركات فوري بجهد 5V (Arduino Uno) ومعالج لاسلكي بجهد 3.3V (ESP32) لبناء روبوت استكشاف يُتحكَّم به عن بُعد؟',
  },
  hardwareLine: {
    en: 'Arduino Uno (5V Real-Time Motors + HC-SR04) ⇄ 1kΩ/2kΩ UART Bridge ⇄ ESP32 (3.3V Wi-Fi JSON)',
    ar: 'Arduino Uno (محركات 5V + HC-SR04) ⇄ جسر UART بمقسم 1kΩ/2kΩ ⇄ ESP32 (واي فاي و JSON بجهد 3.3V)',
  },
};

export const ROVER_HIGHLIGHTS: Array<{ value: string; label: LocalizedText }> = [
  {
    value: '5V Uno + 3.3V ESP32',
    label: {
      en: 'Deterministic vs Wireless Split',
      ar: 'فصل التحكم الفوري عن الواي فاي',
    },
  },
  {
    value: '1kΩ / 2kΩ → 3.33V',
    label: {
      en: 'Safe UART TX→RX2 Divider',
      ar: 'مقسم جهد آمن لخط UART',
    },
  },
  {
    value: '<CMD,*XOR> · 115200',
    label: {
      en: 'Framed Checksum Protocol',
      ar: 'بروتوكول إطارات محمي بـ XOR',
    },
  },
  {
    value: '< 25 cm Auto-Halt',
    label: {
      en: 'Local Uno Reflex Override',
      ar: 'إيقاف تلقائي محلي على Uno',
    },
  },
];

export const ROVER_PINOUT_TABLE: WiringRow[] = [
  {
    componentPin: 'Arduino Uno TX (D1, 5V) → 1kΩ / 2kΩ Divider',
    boardPin: 'ESP32 RX2 (GPIO16, 3.33V Safe)',
    railOrSignal: '5V → 3.33V Level-Shifted UART',
    note: {
      en: 'Mandatory resistor divider (1kΩ series, 2kΩ to GND) clamps 5V Uno TX to 3.33V before ESP32 GPIO16.',
      ar: 'مقسم جهد إلزامي (1kΩ على التوالي و2kΩ إلى GND) يخفض إشارة 5V إلى 3.33V لحماية منفذ GPIO16 في ESP32.',
    },
  },
  {
    componentPin: 'ESP32 TX2 (GPIO17, 3.3V)',
    boardPin: 'Arduino Uno RX (D0, 5V Tolerant)',
    railOrSignal: 'Direct 3.3V UART Command Line',
    note: {
      en: 'No step-up needed: ATmega328P reads >= 3.0V (0.6 × 5V) as logic HIGH reliably at 115200 baud.',
      ar: 'لا يحتاج رافع جهد لأن معالج ATmega328P يقرأ ≥ 3.0V كمستوى منطقي HIGH بدقة عند 115200 baud.',
    },
  },
  {
    componentPin: 'HC-SR04 Ultrasonic (TRIG / ECHO)',
    boardPin: 'Arduino Uno D7 (TRIG) · D8 (ECHO)',
    railOrSignal: 'Native 5V Real-Time Sensor',
    note: {
      en: 'Lives directly on 5V Uno with zero level shifting, guaranteeing <15 ms emergency obstacle braking.',
      ar: 'يتصل مباشرة بمنطق 5V على Uno دون محول جهد ليضمن كبحاً طارئاً خلال أقل من 15 ms.',
    },
  },
  {
    componentPin: 'L298N Dual H-Bridge Inputs',
    boardPin: 'Uno ~D5 (ENA), D4/D6 · ~D9 (ENB), D10/D11',
    railOrSignal: '5V PWM + Direction Control',
    note: {
      en: 'Differential drive PWM on hardware timer pins ~D5 and ~D9 keeps torque smooth without Wi-Fi interrupts.',
      ar: 'إشارات PWM للتوجيه التفاضلي على المنافذ ~D5 و ~D9 تضمن حركة سلسة دون تقطيع من مقاطعات Wi-Fi.',
    },
  },
  {
    componentPin: 'Isolated 7.4V 2S LiPo Battery',
    boardPin: 'L298N 12V/VS Terminal (NOT 5V Rail)',
    railOrSignal: 'High-Current Motor Power Bus',
    note: {
      en: 'Isolates 1.5A+ stall spikes from ESP32 3.3V regulator so Wi-Fi never brownout-reboots on acceleration.',
      ar: 'يعزل ذروات تيار المحركات (>1.5A) عن منظم 3.3V في ESP32 لمنع إعادة التشغيل بسبب Brownout.',
    },
  },
  {
    componentPin: 'Star Common Ground (GND)',
    boardPin: 'Uno GND ── ESP32 GND ── L298N GND ── 2kΩ',
    railOrSignal: 'Shared 0V Reference Bus',
    note: {
      en: 'Without a common GND wire between Uno and ESP32, UART bytes arrive as garbled framing errors.',
      ar: 'دون ربط سلك GND مشترك بين Uno و ESP32 ستصل حزم UART كرموز مشوهة وأخطاء تأطير.',
    },
  },
];

export const UART_PROTOCOL_RULES: RoverProtocolRule[] = [
  {
    id: 'rule-framing',
    code: 'Rule 01',
    title: {
      en: 'Explicit Start & End Delimiters',
      ar: 'محارِف بداية ونهاية صريحة للإطار',
    },
    spec: '<TYPE,FIELD1,FIELD2,...*CS>\\n',
    rationale: {
      en: 'Wrapping every packet between "<" and ">" lets the receiver resynchronize cleanly if a board boots mid-transmission.',
      ar: 'تأطير كل حزمة بين "<" و ">" يمكّن المستقبل من إعادة المزامنة فوراً إذا أقلعت إحدى اللوحتين في منتصف البث.',
    },
  },
  {
    id: 'rule-xor',
    code: 'Rule 02',
    title: {
      en: '8-Bit XOR Checksum Integrity',
      ar: 'التحقق من السلامة بمجموع XOR ثنائي',
    },
    spec: 'CS = XOR(all bytes between < and *) in 2-digit HEX',
    rationale: {
      en: 'L298N brushed DC motors radiate EMI noise; any flipped UART bit mismatches *CS and triggers an instant safe discard.',
      ar: 'تولّد محركات L298N تشويشاً كهرومغناطيسياً (EMI)؛ أي بت تالف يخالف *CS ويُرفض فوراً لحماية الروبوت.',
    },
  },
  {
    id: 'rule-8n1',
    code: 'Rule 03',
    title: {
      en: 'Matched 115200 8N1 Baud & Wire Budget',
      ar: 'تطابق سرعة 115200 8N1 وميزانية الإرسال',
    },
    spec: '115200 baud · 8 data, No parity, 1 stop (10 bits/byte)',
    rationale: {
      en: 'At 9600 baud a 44-byte round-trip wastes 45.8 ms on the wire alone; 115200 baud slashes wire time to 3.82 ms.',
      ar: 'عند 9600 baud تستغرق حزمة 44 بايت نحو 45.8 ms على السلك، بينما يخفضها 115200 baud إلى 3.82 ms فقط.',
    },
  },
  {
    id: 'rule-nonblocking',
    code: 'Rule 04',
    title: {
      en: 'Non-Blocking Byte State Machine',
      ar: 'آلة حالات غير معطّلة لقراءة البايتات',
    },
    spec: 'while (Serial.available()) — NEVER Serial.readString()',
    rationale: {
      en: 'Serial.readString() stalls loop() for 1000 ms by default, blinding the HC-SR04 obstacle reflex while moving.',
      ar: 'دالة Serial.readString() تجمد loop() لمدة 1000 ms افتراضياً، مما يعطل استجابة تفادي العوائق أثناء السير.',
    },
  },
  {
    id: 'rule-watchdog',
    code: 'Rule 05',
    title: {
      en: '500 ms Dead-Man Failsafe Timeout',
      ar: 'مؤقت أمان تلقائي 500 ms عند انقطاع الإشارة',
    },
    spec: 'if (millis() - lastCmdMs > 500) setMotors("STOP", 0, 0);',
    rationale: {
      en: 'If Wi-Fi drops inside a concrete Gulf tunnel or ESP32 resets, the Uno automatically brakes both motors within 0.5 s.',
      ar: 'إذا انقطع Wi-Fi داخل نفق خرساني أو أعاد ESP32 التشغيل، يوقف Uno المحركين تلقائياً خلال نصف ثانية.',
    },
  },
];

export const ROVER_TRADEOFF_PROMPTS: RoverTradeoffPrompt[] = [
  {
    id: 'partition',
    dimension: {
      en: '1. Compute Partitioning',
      ar: '1. تقسيم المهام بين المعالجين',
    },
    question: {
      en: 'Why place HC-SR04 obstacle braking and L298N PWM on the Arduino Uno instead of running everything on the ESP32?',
      ar: 'لماذا نضع كبح العوائق HC-SR04 وتوليد PWM لـ L298N على Arduino Uno بدلاً من تشغيل كل شيء على ESP32 وحده؟',
    },
    options: [
      {
        id: 'a',
        label: {
          en: 'Because Arduino Uno has a faster CPU clock and built-in Wi-Fi.',
          ar: 'لأن Arduino Uno يملك سرعة معالج أعلى وواي فاي مدمج.',
        },
      },
      {
        id: 'b',
        label: {
          en: 'Uno delivers deterministic 5V real-time PWM/sensor control isolated from ESP32 Wi-Fi stalls and brownouts.',
          ar: 'يوفر Uno تحكماً فورياً ثابتاً بجهد 5V للمحركات والمجسات معزولاً عن تأخيرات Wi-Fi وإعادة تشغيل ESP32.',
        },
      },
      {
        id: 'c',
        label: {
          en: 'Because ESP32 has zero PWM-capable GPIO pins.',
          ar: 'لأن ESP32 لا يحتوي على أي منافذ تدعم إشارات PWM.',
        },
      },
    ],
    rationale: {
      en: 'In robotics, separating hard real-time actuation (5V Uno) from high-level networking/JSON (3.3V ESP32) keeps safety braking predictable even if Wi-Fi reconnects.',
      ar: 'في هندسة الروبوتات، فصل التحكم الفوري بالعتاد (Uno 5V) عن الشبكة و JSON (ESP32 3.3V) يحافظ على كبح أمان موثوق حتى أثناء إعادة اتصال Wi-Fi.',
    },
  },
  {
    id: 'levelShift',
    dimension: {
      en: '2. Mixed-Voltage UART Safety',
      ar: '2. سلامة ربط UART بين جهدي 5V و 3.3V',
    },
    question: {
      en: 'Which hardware interface safely links Uno TX (5V) to ESP32 RX2 (GPIO16, 3.3V max) and ESP32 TX2 to Uno RX?',
      ar: 'ما هي التوصيلة العتادية الآمنة لربط Uno TX (5V) مع ESP32 RX2 (GPIO16) وربط ESP32 TX2 مع Uno RX؟',
    },
    options: [
      {
        id: 'a',
        label: {
          en: '1kΩ / 2kΩ divider on Uno TX → ESP32 RX2 (3.33V), direct ESP32 TX2 → Uno RX (3.3V > 3.0V V_IH), plus shared GND.',
          ar: 'مقسم 1kΩ / 2kΩ على خط Uno TX → ESP32 RX2 (3.33V)، وربط مباشر لـ ESP32 TX2 → Uno RX مع GND مشترك.',
        },
      },
      {
        id: 'b',
        label: {
          en: 'Direct jumper wires on both TX/RX lines without GND because UART is differential.',
          ar: 'أسلاك مباشرة على خطي TX/RX دون GND لأن بروتوكول UART تفاضلي.',
        },
      },
      {
        id: 'c',
        label: {
          en: 'Put the 1kΩ / 2kΩ divider on ESP32 TX2 instead of Uno TX.',
          ar: 'وضع مقسم 1kΩ / 2kΩ على خط ESP32 TX2 بدلاً من Uno TX.',
        },
      },
    ],
    rationale: {
      en: '5V × (2kΩ / 3kΩ) = 3.33V safely protects ESP32 GPIO16, while ESP32 3.3V TX naturally satisfies Arduino Uno’s 3.0V logic-HIGH threshold.',
      ar: 'المعادلة 5V × (2kΩ / 3kΩ) = 3.33V تحمي منفذ ESP32، بينما تكفي إشارة 3.3V من ESP32 لتجاوز عتبة 3.0V في Arduino Uno.',
    },
  },
  {
    id: 'baudChoice',
    dimension: {
      en: '3. Serial Baud-Rate Trade-Off',
      ar: '3. موازنة سرعة الباود التسلسلية',
    },
    question: {
      en: 'When streaming 44-byte framed packets at 10 Hz for live teleoperation, why choose 115200 baud over 9600 baud?',
      ar: 'عند إرسال حزم مؤطرة بحجم 44 بايت بتردد 10 Hz للتحكم عن بُعد، لماذا نختار 115200 baud بدلاً من 9600 baud؟',
    },
    options: [
      {
        id: 'a',
        label: {
          en: '9600 baud cannot transmit ASCII characters like "<" and "*".',
          ar: 'سرعة 9600 baud لا تستطيع إرسال محارف ASCII مثل "<" و "*".',
        },
      },
      {
        id: 'b',
        label: {
          en: '115200 baud eliminates the need for an XOR checksum.',
          ar: 'سرعة 115200 baud تلغي الحاجة إلى مجموع التحقق XOR.',
        },
      },
      {
        id: 'c',
        label: {
          en: '115200 baud cuts 8N1 wire serialization time from 45.8 ms down to 3.82 ms, keeping total teleop latency under 50 ms.',
          ar: 'تخفض 115200 baud زمن الإرسال على السلك من 45.8 ms إلى 3.82 ms، مما يبقي زمن الاستجابة الكلي دون 50 ms.',
        },
      },
    ],
    rationale: {
      en: 'Wire time equals (bytes × 10 bits) / baud. Jumping from 9600 to 115200 baud saves ~42 ms per cycle, shrinking rover braking drift.',
      ar: 'زمن السلك يساوي (عدد البايتات × 10 بت) / الباود؛ الانتقال إلى 115200 baud يوفر ~42 ms في كل دورة ويقلل مسافة الانزلاق.',
    },
  },
  {
    id: 'safetyLoop',
    dimension: {
      en: '4. Teleop Failsafe Authority',
      ar: '4. صلاحية الأمان عند الكبح الطارئ',
    },
    question: {
      en: 'An inspection rover approaches a 20 cm concrete ledge while Wi-Fi spikes to 120 ms RTT. Which brain MUST halt the motors?',
      ar: 'يقترب روبوت الاستكشاف من حافة خرسانية على بُعد 20 cm بينما يرتفع تأخير Wi-Fi إلى 120 ms؛ أي معالج يجب أن يوقف المحركات؟',
    },
    options: [
      {
        id: 'a',
        label: {
          en: 'Wait for the browser operator to read the JSON alert and click STOP.',
          ar: 'الانتظار حتى يقرأ المشغّل تنبيه JSON في المتصفح ويضغط زر STOP.',
        },
      },
      {
        id: 'b',
        label: {
          en: 'Arduino Uno halts motors locally in <15 ms and reports HALT status up to ESP32.',
          ar: 'يوقف Arduino Uno المحركات محلياً خلال <15 ms ويرسل حالة HALT فوراً إلى ESP32.',
        },
      },
      {
        id: 'c',
        label: {
          en: 'ESP32 disables Wi-Fi so the rover coasts gently into the obstacle.',
          ar: 'يعطّل ESP32 الواي فاي ليتوقف الروبوت تدريجياً بالاحتكاك.',
        },
      },
    ],
    rationale: {
      en: 'Safety-critical reflexes always run at the lowest deterministic layer (Uno local loop) so wireless jitter or packet loss can never cause a collision.',
      ar: 'تُنفَّذ ردود الأمان الحرجة دائماً في الطبقة الفورية الدنيا (حلقة Uno المحلية) كي لا يؤدي تذبذب الشبكة إلى اصطدام.',
    },
  },
];
