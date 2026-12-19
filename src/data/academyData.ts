import type { BilingualText, PrimmStage } from '../types';
import type { LabModuleId, TrackNumber } from '../lib/diagnosticQuiz';

export interface CredentialItem {
  id: string;
  metric: BilingualText;
  label: BilingualText;
  detail: BilingualText;
}

export interface AcademyTrackModule {
  id: string;
  code: string;
  title: BilingualText;
  hardware: string;
  durationMin: number;
  status: 'interactive' | 'guided';
  labModule?: LabModuleId;
  skills: string[];
  foundationAccessible?: boolean;
}

export interface AcademyTrack {
  track: TrackNumber;
  title: BilingualText;
  subtitle: BilingualText;
  stackSummary: string;
  voltageBadge: string;
  masteryGate: BilingualText;
  description: BilingualText;
  codeSampleTitle: BilingualText;
  codeSampleLang: string;
  codeSample: string;
  modules: AcademyTrackModule[];
}

export interface CareerTimelineItem {
  id: string;
  period: string;
  role: BilingualText;
  institution: BilingualText;
  location: BilingualText;
  category: 'leadership' | 'education' | 'award';
  highlights: BilingualText[];
}

export interface MentorCertification {
  id: string;
  issuer: BilingualText;
  title: BilingualText;
  year: string;
  domain: BilingualText;
}

export interface YouTubeLessonCompanion {
  id: string;
  stageOrTrack: string;
  title: BilingualText;
  duration: string;
  summary: BilingualText;
  channelUrl: string;
  keyTakeaways: BilingualText[];
}

export const ACADEMY_IMAGES = {
  heroLab: '/src/assets/images/academy_robotics_lab_hero_1796566755603.jpg',
  hardwareKit: '/src/assets/images/academy_mentor_showcase_1796566755425.jpg',
};

export const MENTOR_PROFILE = {
  academyName: {
    en: 'Arab Gulf STEM Lab',
    ar: 'مختبر STEM للخليج العربي',
  },
  shortBrand: {
    en: 'Arab Gulf STEM Lab',
    ar: 'مختبر STEM الخليجي',
  },
  fullName: {
    en: 'Osama Khairallah Omar Al-Sharif',
    ar: 'أسامة خير الله عمر الشريف',
  },
  roleTitle: {
    en: 'AI, Robotics & Educational Technology Specialist · STEM Mentor (Grades 10–12)',
    ar: 'أخصائي الذكاء الاصطناعي والروبوتات وتكنولوجيا التعليم · مرشد STEM للصفوف 10–12',
  },
  bio: {
    en: 'Combining a B.Sc. in Physics (Zarqa Private University, 2001) and an M.Sc. in Educational Technology & E-Learning (Al al-Bayt University, 2012) with 20+ years of science and robotics lab leadership in Oman and Jordan. Designed for Arab Gulf high school students to master circuits, Arduino C++, Python/ROS, 3.3V ESP32 IoT, MIT App Inventor, 3D printing, and Edge AI independently.',
    ar: 'يجمع بين بكالوريوس الفيزياء (جامعة الزرقاء الأهلية، 2001) وماجستير تكنولوجيا التعليم والتعلم الإلكتروني (جامعة آل البيت، 2012) مع خبرة تتجاوز 20 عاماً في قيادة مختبرات العلوم والروبوتات في سلطنة عُمان والأردن. صُمم المختبر لتمكين طلاب المرحلة الثانوية في الخليج العربي من إتقان الدوائر الكهربائية و Arduino C++ و Python/ROS و ESP32 و MIT App Inventor والطباعة ثلاثية الأبعاد والذكاء الطرفي ذاتياً.',
  },
  youtubeChannelName: 'Osama El Sharief',
  youtubeChannelUrl: 'https://www.youtube.com/results?search_query=Osama+El+Sharief+Arduino+Robotics',
  credentials: [
    {
      id: 'cred-award',
      metric: { en: '2nd Place · 2024', ar: 'المركز الثاني · 2024' },
      label: { en: 'Arab Embedded Systems Competition', ar: 'المسابقة العربية للأنظمة المدمجة' },
      detail: { en: 'Supervised the Python-controlled Smart Auto-Irrigation team', ar: 'الإشراف على فريق نظام الري الذكي المتحكَّم به عبر Python' },
    },
    {
      id: 'cred-aramco',
      metric: { en: 'Certified', ar: 'معتمد' },
      label: { en: 'Aramco Incubator', ar: 'حاضنة أرامكو للابتكار' },
      detail: { en: 'Engineering for Youth & Practical Electronics', ar: 'الهندسة للشباب والإلكترونيات العملية' },
    },
    {
      id: 'cred-limerick',
      metric: { en: 'AI in Schools', ar: 'الذكاء الاصطناعي بالمدارس' },
      label: { en: 'University of Limerick', ar: 'جامعة ليمريك (أيرلندا)' },
      detail: { en: 'Applied AI pedagogy for STEM labs', ar: 'توظيف الذكاء الاصطناعي في مختبرات STEM' },
    },
    {
      id: 'cred-exp',
      metric: { en: '20+ Years', ar: '+20 عاماً' },
      label: { en: 'Physics & Robotics Lab Supervision', ar: 'إشراف مختبرات الفيزياء والروبوتات' },
      detail: { en: 'Tajheez Private School (Muscat) & Omariya Schools (Zarqa)', ar: 'مدرسة التجهيز العلمي الخاصة (مسقط) ومدارس العمرية (الزرقاء)' },
    },
  ] as CredentialItem[],
};

export const ACADEMY_TRACKS: AcademyTrack[] = [
  {
    track: 1,
    title: {
      en: 'Track 1 · Physics of Circuits & Arduino C++',
      ar: 'المسار 1 · فيزياء الدوائر الكهربائية و Arduino C++',
    },
    subtitle: {
      en: 'Ohm’s Law, Voltage Dividers, Analog Sensors, Hardware PWM & Non-Blocking millis()',
      ar: 'قانون أوم، مقسمات الجهد، المجسات التماثلية، تعديل عرض النبضة PWM ودالة millis()',
    },
    stackSummary: 'Arduino Uno R3 · 5V TTL · C++ · PRIMM Lab',
    voltageBadge: '5V Logic',
    masteryGate: {
      en: 'Entry Open · Master Ohm’s law & complete the Smart Lamp PRIMM Modify challenge',
      ar: 'مفتوح للبداية · أتقن قانون أوم وأكمل تحدي Modify في مختبر المصباح الذكي',
    },
    description: {
      en: 'Ground every line of C++ in real circuit physics. Calculate current-limiting resistors with V = I·R, measure LDR voltage dividers on 10-bit ADC (A0), dim LEDs via hardware PWM (~D9), and replace blocking delay() with responsive millis() state machines.',
      ar: 'اربط كل سطر برمجي بلغة C++ بفيزياء الدوائر الحقيقية: احسب مقاومات تحديد التيار بقانون V = I·R، واقرأ مقسمات الجهد بدقة 10-bit ADC، وتحكم بالسطوع عبر PWM (~D9)، واستبدل delay() بآلات حالات millis().',
    },
    codeSampleTitle: {
      en: 'Non-Blocking millis() Blink + ADC Telemetry (Arduino C++)',
      ar: 'مؤقت millis() غير المعطّل مع قراءة ADC (لغة Arduino C++)',
    },
    codeSampleLang: 'Arduino C++',
    codeSample: `// Track 1: Physics-First Non-Blocking Sensor Loop
const int LDR_PIN = A0;
const int LED_PIN = 9;
unsigned long lastSampleMs = 0;

void loop() {
  if (millis() - lastSampleMs >= 100UL) {
    lastSampleMs = millis();
    int adc = analogRead(LDR_PIN);           // 0..1023 across 0..5.0V
    float vOut = (adc / 1023.0f) * 5.0f;     // V_A0 = 5V * (10k / (R_LDR + 10k))
    int pwm = map(constrain(adc, 0, 500), 0, 500, 255, 0);
    analogWrite(LED_PIN, pwm);
  }
}`,
    modules: [
      {
        id: 'T1-M1',
        code: 'T1.1',
        title: {
          en: 'Ohm’s Law, Breadboard Rails & LED Thermal Safety',
          ar: 'قانون أوم وخطوط لوحة التجارب وحماية مصابيح LED',
        },
        hardware: '5V Uno · 220Ω · 10kΩ · Multimeter',
        durationMin: 35,
        status: 'interactive',
        labModule: 'lamp',
        skills: ['V = I·R', 'Voltage Divider', 'Current Limiting'],
        foundationAccessible: true,
      },
      {
        id: 'T1-M2',
        code: 'T1.2',
        title: {
          en: 'Smart Light-Adaptive Lamp (Full PRIMM Lab)',
          ar: 'المصباح الذكي المتكيف مع الإضاءة (مختبر PRIMM كامل)',
        },
        hardware: 'Arduino Uno · LDR (A0) · PWM LED (~D9)',
        durationMin: 45,
        status: 'interactive',
        labModule: 'lamp',
        skills: ['10-bit ADC', 'Hardware PWM', 'Serial Monitor'],
        foundationAccessible: true,
      },
      {
        id: 'T1-M3',
        code: 'T1.3',
        title: {
          en: 'Non-Blocking millis() State Machines for Gulf Crosswalks',
          ar: 'آلات الحالات بـ millis() لمعابر المشاة الذكية',
        },
        hardware: 'Uno · INPUT_PULLUP Button · Multi-LED Timing',
        durationMin: 40,
        status: 'guided',
        skills: ['millis() FSM', 'Debouncing', 'Zero-Blocking Loops'],
        foundationAccessible: true,
      },
    ],
  },
  {
    track: 2,
    title: {
      en: 'Track 2 · Robotics, Actuators & Python/ROS Control',
      ar: 'المسار 2 · الروبوتات والمشغلات والتحكم بـ Python و ROS',
    },
    subtitle: {
      en: 'Servo Kinematics, L298N H-Bridges, Ultrasonic/IR Navigation, Python-Arduino Serial & ROS Nodes',
      ar: 'كينماتيكا السيرفو، جسور L298N، الملاحة بالموجات فوق الصوتية والأشعة تحت الحمراء، ربط Python و Arduino ومفاهيم ROS',
    },
    stackSummary: 'L298N 7.4V · HC-SR04 · Python pyserial · ROS 2 Nodes',
    voltageBadge: '5V + 7.4V Isolated',
    masteryGate: {
      en: 'Gate: Complete Track 1 PRIMM Predict & Run · Master Shared-GND Actuator Isolation',
      ar: 'شرط العبور: إتقان مراحل PRIMM في المسار 1 وقواعد عزل تغذية المحركات مع GND مشترك',
    },
    description: {
      en: 'Transition from static breadboards to moving autonomous machines. Master SG90/MG996R servo angle kinematics, L298N differential H-bridge control (accounting for the ~2V Darlington drop), ultrasonic/IR obstacle avoidance, and streaming live drive commands from Python & ROS 2 publisher/subscriber nodes over UART serial.',
      ar: 'انتقل من الدوائر الثابتة إلى الروبوتات المتحركة: أتقن كينماتيكا محركات السيرفو، وجسور L298N التفاضلية مع حساب هبوط الجهد (~2V)، والملاحة بـ HC-SR04 و IR، وإرسال أوامر القيادة من Python وعقد ROS 2 عبر UART.',
    },
    codeSampleTitle: {
      en: 'ROS 2 + pyserial Bridge (Uno)',
      ar: 'جسر ROS 2 و pyserial (Uno)',
    },
    codeSampleLang: 'Python / ROS 2',
    codeSample: `# Track 2: ROS 2 / Python Bridge -> Arduino Uno
import serial, rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist

class RoverSerialBridge(Node):
    def __init__(self):
        super().__init__('rover_bridge')
        self.ser = serial.Serial('/dev/ttyACM0', 115200)
        self.create_subscription(
            Twist, '/cmd_vel', self.on_cmd_vel, 10
        )

    def on_cmd_vel(self, msg: Twist):
        pwm = int(min(255, abs(msg.linear.x) * 255))
        cmd = 'FWD' if msg.linear.x > 0 else 'STOP'
        self.ser.write(f'<CMD,{cmd},{pwm}>\\n'.encode())`,
    modules: [
      {
        id: 'T2-M1',
        code: 'T2.1',
        title: {
          en: 'Servo Kinematics & L298N Differential H-Bridge Safety',
          ar: 'كينماتيكا السيرفو وأمان جسور L298N التفاضلية',
        },
        hardware: 'L298N · 7.4V 2S LiPo · Flyback Diodes · Shared GND',
        durationMin: 50,
        status: 'interactive',
        labModule: 'solar',
        skills: ['H-Bridge Torque', '2.0V Darlington Drop', 'Inductive Spikes'],
        foundationAccessible: true,
      },
      {
        id: 'T2-M2',
        code: 'T2.2',
        title: {
          en: 'HC-SR04 Ultrasonic & IR Line/Obstacle Navigation',
          ar: 'الملاحة وتفادي العوائق بمجسات HC-SR04 و IR',
        },
        hardware: 'HC-SR04 (D7/D8) · IR Array · Differential Rover',
        durationMin: 45,
        status: 'interactive',
        labModule: 'rover',
        skills: ['Time-of-Flight', 'Median Filtering', 'Reactive Avoidance'],
        foundationAccessible: true,
      },
      {
        id: 'T2-M3',
        code: 'T2.3',
        title: {
          en: 'Python `pyserial` Integration & Intro to ROS 2 Topics',
          ar: 'التكامل التسلسلي بـ Python ومقدمة في عقد ومواضيع ROS 2',
        },
        hardware: 'Python 3 · pyserial 115200 · ROS 2 /cmd_vel',
        durationMin: 55,
        status: 'guided',
        skills: ['UART Framing', 'Python Serial', 'ROS 2 Pub/Sub'],
      },
    ],
  },
  {
    track: 3,
    title: {
      en: 'Track 3 · 3.3V ESP32, IoT & Android App Inventor',
      ar: 'المسار 3 · متحكم ESP32 3.3V وإنترنت الأشياء و MIT App Inventor',
    },
    subtitle: {
      en: '5V→3.3V Voltage Dividers, ADC1 Wi-Fi Rules, MQTT/JSON Telemetry & MIT App Inventor Mobile Dashboards',
      ar: 'مقسمات الجهد 5V→3.3V، قواعد ADC1 مع Wi-Fi، بث MQTT/JSON وبناء لوحات التحكم عبر MIT App Inventor',
    },
    stackSummary: 'ESP32 3.3V · ADC1 GPIO32–39 · MQTT/JSON · MIT App Inventor',
    voltageBadge: '3.3V Strict',
    masteryGate: {
      en: 'Gate: Pass 3.3V Safety Check (1kΩ/2kΩ Divider & ADC1 Wi-Fi Rule)',
      ar: 'شرط العبور: اجتياز فحص أمان 3.3V (مقسم 1kΩ/2kΩ وقواعد ADC1 مع Wi-Fi)',
    },
    description: {
      en: 'Protect 3.3V ESP32 silicon with 1kΩ/2kΩ level shifting, prevent Wi-Fi analog dropouts by wiring sensors strictly to ADC1 (GPIO32–39), publish structured MQTT/JSON payloads, and build custom Android IoT control apps visually with MIT App Inventor Web/JSON blocks.',
      ar: 'احمِ معالج ESP32 ذي 3.3V بمقسمات 1kΩ/2kΩ، وتجنب تعارض Wi-Fi عبر منافذ ADC1 (GPIO32–39)، وانشر حزم MQTT/JSON، ثم صمّم لوحة تحكم جوال بنظام Android باستخدام MIT App Inventor.',
    },
    codeSampleTitle: {
      en: 'ESP32 JSON Telemetry Endpoint for MIT App Inventor Web Component',
      ar: 'واجهة JSON على ESP32 للربط مع مكون Web في MIT App Inventor',
    },
    codeSampleLang: 'ESP32 C++ + JSON',
    codeSample: `// Track 3: ESP32 HTTP/JSON Endpoint -> MIT App Inventor Android App
// App Inventor Block: Web1.Url = "http://192.168.4.1/telemetry" -> Web1.Get
int rawSoil = analogRead(34); // ADC1_CH6 (Safe while Wi-Fi is ON!)
String json = "{\\"soil_pct\\":" + String(moisturePct) +
              ",\\"gate_deg\\":" + String(gateAngle) +
              ",\\"pump\\":\\"" + String(pumpOn ? "ON" : "OFF") + "\\"}";
server.send(200, "application/json", json);`,
    modules: [
      {
        id: 'T3-M1',
        code: 'T3.1',
        title: {
          en: 'Smart Falaj & Drip Controller (ESP32 ADC1 + Hysteresis + MQTT)',
          ar: 'نظام الري بالتنقيط وبوابة الفلج الذكية (ESP32 + ADC1 + MQTT)',
        },
        hardware: 'ESP32 3.3V · GPIO34 ADC1 · GPIO18 Servo · 15s Timeout',
        durationMin: 60,
        status: 'interactive',
        labModule: 'falaj',
        skills: ['ADC1 Wi-Fi Safety', 'Hysteresis 30–55%', 'MQTT/JSON'],
      },
      {
        id: 'T3-M2',
        code: 'T3.2',
        title: {
          en: 'Zero-Waste Smart Classroom HVAC (DHT22 + PIR + Reed + OLED)',
          ar: 'نظام التحكم الذكي بالتكييف وإشغال الفصول (DHT22 + PIR + OLED)',
        },
        hardware: 'ESP32 · GPIO4 DHT22 · GPIO27 PIR · GPIO32 Reed · OLED 0x3C',
        durationMin: 65,
        status: 'interactive',
        labModule: 'hvac',
        skills: ['Sensor Fusion', 'OWASP secrets.h', 'OLED I2C 0x3C'],
      },
      {
        id: 'T3-M3',
        code: 'T3.3',
        title: {
          en: 'Building Mobile IoT Dashboards with MIT App Inventor',
          ar: 'بناء تطبيقات لوحات IoT للهاتف باستخدام MIT App Inventor',
        },
        hardware: 'ESP32 REST/MQTT · MIT App Inventor · JSON Dictionary Blocks',
        durationMin: 50,
        status: 'interactive',
        labModule: 'esp32_mqtt',
        skills: ['MIT App Inventor', 'JSON Parsing', 'Mobile Teleop'],
      },
    ],
  },
  {
    track: 4,
    title: {
      en: 'Track 4 · Gulf Applied Capstones, 3D Printing & Edge AI',
      ar: 'المسار 4 · مشاريع التخرج الخليجية والطباعة ثلاثية الأبعاد والذكاء الطرفي',
    },
    subtitle: {
      en: 'CAD / 3D-Printed IP65 Enclosures, CoSpaces VR Digital Twins, OpenCV / TinyML Edge AI & GCC Sustainability Systems',
      ar: 'تصميم الأغلفة بالطباعة ثلاثية الأبعاد، التوائم الرقمية بالواقع الافتراضي CoSpaces، مفاهيم OpenCV و TinyML، وهندسة الاستدامة في دول الخليج',
    },
    stackSummary: 'PETG/ASA 3D CAD · OpenCV / TinyML · 10 µA Deep Sleep · GCC Field Systems',
    voltageBadge: 'Multi-Rail Solar',
    masteryGate: {
      en: 'Capstone Gate: Complete OWASP IoT Checklist & Save 1 Verified Lab Notebook',
      ar: 'بوابة التخرج: اجتياز قائمة أمن OWASP IoT وحفظ دفتر مختبر هندسي موثق',
    },
    description: {
      en: 'Engineer complete field-ready Gulf prototypes. Design UV-resistant PETG/ASA 3D-printed enclosures for 50°C desert sun, deploy lightweight OpenCV/TinyML anomaly detection concepts, optimize 10 µA ESP32 Deep Sleep solar budgets, and defend your system with 4-level engineering rubrics.',
      ar: 'صمّم نماذج خليجية جاهزة للميدان: أغلفة مطبوعة ثلاثياً بـ PETG/ASA مقاومة لشمس 50°C، ومفاهيم الرؤية الحاسوبية OpenCV و TinyML، وميزانيات الطاقة الشمسية بالنوم العميق 10 µA مع التقييم الهندسي الختامي.',
    },
    codeSampleTitle: {
      en: 'Edge AI + Deep Sleep Field Pipeline (OpenCV / TinyML + ESP32)',
      ar: 'مسار الذكاء الطرفي والنوم العميق (OpenCV / TinyML + ESP32)',
    },
    codeSampleLang: 'Python OpenCV + ESP32',
    codeSample: `# Track 4: Edge AI Dust-Soiling Vision Concept (OpenCV -> ESP32 Alert)
import cv2, numpy as np
frame = cv2.imread('pv_panel_sample.jpg', cv2.IMREAD_GRAYSCALE)
contrast_score = float(np.std(frame))
dust_alert = contrast_score < 28.0  # Triggers ESP32 dry-wiper robot pass
# Pair with PETG/ASA 3D-printed IP65 sun-shield enclosure for 50°C Gulf heat`,
    modules: [
      {
        id: 'T4-M1',
        code: 'T4.1',
        title: {
          en: 'Solar Wadi Flash-Flood & Tank Telemetry Node (10 µA Deep Sleep)',
          ar: 'نظام الإنذار المبكر للأودية وخزانات المياه (النوم العميق 10 µA)',
        },
        hardware: 'ESP32 10 µA Sleep · GPIO18 1kΩ/2kΩ · v(T) Acoustics · Solar LiFePO4',
        durationMin: 75,
        status: 'interactive',
        labModule: 'wadi',
        skills: ['10 µA Deep Sleep', 'Speed of Sound v(T)', 'Rate-of-Rise cm/min'],
      },
      {
        id: 'T4-M2',
        code: 'T4.2',
        title: {
          en: 'Autonomous Solar PV Dust-Wiper Robot (Dual-LDR + L298N)',
          ar: 'روبوت تنظيف ومراقبة غبار الألواح الشمسية (Dual-LDR + L298N)',
        },
        hardware: 'ESP32 GPIO34/35 · L298N 7.4V · 3D-Printed Wiper Carriage',
        durationMin: 75,
        status: 'interactive',
        labModule: 'solar',
        skills: ['Soiling Ratio %', '3D-Printed Chassis', 'Recovery Curves'],
      },
      {
        id: 'T4-M3',
        code: 'T4.3',
        title: {
          en: 'CAD / 3D-Printed Enclosures & OpenCV / TinyML Edge AI Lab',
          ar: 'الأغلفة المطبوعة ثلاثياً ومفاهيم OpenCV و TinyML للذكاء الطرفي',
        },
        hardware: 'PETG/ASA Enclosures · OpenCV · Edge Impulse TinyML',
        durationMin: 65,
        status: 'guided',
        skills: ['Thermal CAD', 'OpenCV Vision', 'TinyML Classification'],
      },
      {
        id: 'T4-M4',
        code: 'T4.4',
        title: {
          en: 'CoSpaces VR Digital Twin & Competition Pitch Documentation',
          ar: 'التوأم الرقمي بالواقع الافتراضي CoSpaces وتوثيق العرض التنافسي',
        },
        hardware: 'CoSpaces Edu · Tinkercad Export · Battery-Life Budget Sheet',
        durationMin: 60,
        status: 'guided',
        skills: ['VR Digital Twin', 'Battery-Life Energy Calc', 'STEM Pitch'],
      },
    ],
  },
];

export const OSAMA_PHYSICS_TIPS: Record<
  PrimmStage,
  { title: BilingualText; body: BilingualText; formula: string }
> = {
  predict: {
    title: {
      en: 'Osama’s Physics & Lab Tip · Think Like a Physicist Before Coding',
      ar: 'نصيحة أسامة في الفيزياء والمختبر · فكّر كفيزيائي قبل كتابة الشيفرة',
    },
    body: {
      en: 'Picture an Omani falaj: voltage is the water pressure (the height of the source), current is the flow along the channel, and a resistor is a narrow stone section that slows the flow. Predict the voltage node first — because the LDR sits on the 5V top leg, more darkness raises R_LDR (a narrower channel) and pulls A0 voltage DOWN. Never guess the direction of analogRead().',
      ar: 'تخيّل فلجاً عُمانياً: الجهد هو ضغط الماء (ارتفاع المنبع)، والتيار هو تدفّق الماء في الساقية، والمقاومة جزء ضيّق من القناة يبطئ التدفق. توقّع جهد العقدة أولاً — بما أن LDR في الطرف العلوي 5V، فزيادة الظلام ترفع R_LDR (قناة أضيق) وتخفض جهد A0. لا تخمّن اتجاه قراءة analogRead() أبداً.',
    },
    formula: 'V_A0 = 5.0V × [10kΩ / (R_LDR + 10kΩ)]',
  },
  run: {
    title: {
      en: 'Osama’s Physics & Lab Tip · Measure Average Power, Not Just Brightness',
      ar: 'نصيحة أسامة في الفيزياء والمختبر · قِس القدرة المتوسطة لا السطوع فقط',
    },
    body: {
      en: 'Hardware PWM on ~D9 switches cleanly between 0V and 5V at ~490 Hz. Your eye integrates the light pulses, while the 220Ω resistor caps instantaneous current at 13.6 mA so the ATmega328P pin stays cool.',
      ar: 'إشارة PWM على ~D9 تبدّل بين 0V و 5V بتردد ~490 Hz؛ تدمج عينك النبضات الضوئية بينما تحدّ مقاومة 220Ω التيار اللحظي عند 13.6 mA لحماية منفذ المعالج.',
    },
    formula: 'I_peak = (5.0V − 2.0V) / 220Ω = 13.6 mA  |  P_avg ∝ Duty%',
  },
  investigate: {
    title: {
      en: 'Osama’s Physics & Lab Tip · Always Inspect Units & Quantization',
      ar: 'نصيحة أسامة في الفيزياء والمختبر · تحقّق دائماً من الوحدات والتكميم',
    },
    body: {
      en: 'Arduino’s 10-bit ADC divides 5.0V into 1024 discrete steps (~4.88 mV per step). Always pair map() with constrain()—without clamping, values outside your calibrated range silently wrap PWM integers!',
      ar: 'يقسّم محوّل ADC ذو 10 بت جهد 5.0V إلى 1024 خطوة (~4.88 mV لكل خطوة). اربط دالة map() دائماً مع constrain() لمنع التفاف قيم PWM خارج النطاق.',
    },
    formula: 'ΔV_ADC = 5.0V / 1024 ≈ 4.88 mV/step',
  },
  modify: {
    title: {
      en: 'Osama’s Physics & Lab Tip · Engineer Hysteresis & Safety Floors',
      ar: 'نصيحة أسامة في الفيزياء والمختبر · صمّم عتبات أمان واضحة ومستقرة',
    },
    body: {
      en: 'Real Gulf school corridors never want pitch darkness during sudden cloud cover. Adding a deterministic MIN_PWM floor (25–60) and structured Serial telemetry (MODE=) turns a classroom circuit into a verifiable engineering prototype.',
      ar: 'الممرات المدرسية الواقعية لا تحتاج إطفاءً كاملاً مفاجئاً؛ إضافة حد أمان MIN_PWM (25–60) مع طباعة منظمة (MODE=) تحوّل التجربة الصفية إلى نموذج هندسي قابل للتحقق.',
    },
    formula: 'MIN_PWM ∈ [25, 60]  →  Duty ≥ 10% Nightlight Floor',
  },
  make: {
    title: {
      en: 'Osama’s Physics & Lab Tip · Document Empirical Evidence Like a Competition Judge',
      ar: 'نصيحة أسامة في الفيزياء والمختبر · وثّق القياسات كما يطلب محكّمو المسابقات',
    },
    body: {
      en: 'At the Arab Embedded Systems Competition, winning teams back every claim with measured numbers: record exact ADC, Voltage (V), PWM duty %, and LED current (mA) at Night, Dusk, and Noon inside your Lab Notebook.',
      ar: 'في المسابقة العربية للأنظمة المدمجة، تفوز الفرق التي تسند كل ادعاء بأرقام مقاسة: سجّل قيم ADC والجهد (V) ونسبة PWM وتيار LED (mA) عند الليل والغروب والظهيرة داخل دفترك.',
    },
    formula: 'Claim → Measured Table (Night / Dusk / Noon) → Engineering Iteration',
  },
};

export const OSAMA_YOUTUBE_LESSONS: YouTubeLessonCompanion[] = [
  {
    id: 'yt-l1-divider',
    stageOrTrack: 'Track 1 · PRIMM Lab',
    title: {
      en: 'Physics of LDR Voltage Dividers & Hardware PWM on Arduino Uno',
      ar: 'فيزياء مقسم الجهد مع LDR وتعتيم PWM العتادي على Arduino Uno',
    },
    duration: '14:20',
    summary: {
      en: 'Step-by-step bench walkthrough by Osama El Sharief showing oscilloscope PWM duty cycles alongside Serial Monitor calibration.',
      ar: 'شرح عملي من مختبر أسامة الشريف يعرض موجات PWM على راسم الإشارة بالتوازي مع معايرة Serial Monitor.',
    },
    channelUrl: 'https://www.youtube.com/results?search_query=Osama+El+Sharief+Arduino+PWM+LDR',
    keyTakeaways: [
      {
        en: 'Measuring V_A0 across 10kΩ pull-down with a digital multimeter',
        ar: 'قياس جهد V_A0 عبر مقاومة 10kΩ باستخدام الملتيميتر الرقمي',
      },
      {
        en: 'Avoiding blocking delay() when sampling sensors in real time',
        ar: 'تجنب دالة delay() المعطّلة عند قراءة المجسات بالزمن الحقيقي',
      },
    ],
  },
  {
    id: 'yt-l2-python-ros',
    stageOrTrack: 'Track 2 · Robotics & ROS',
    title: {
      en: 'Controlling Arduino Robotics with Python pyserial & L298N H-Bridges',
      ar: 'التحكم بروبوتات Arduino عبر Python pyserial وجسور المحركات L298N',
    },
    duration: '18:45',
    summary: {
      en: 'How to wire an isolated 7.4V battery pack with common GND and stream structured commands from Python and ROS 2 nodes.',
      ar: 'كيفية توصيل بطارية 7.4V معزولة مع خط GND مشترك وبث أوامر القيادة من Python وعقد ROS 2.',
    },
    channelUrl: 'https://www.youtube.com/results?search_query=Osama+El+Sharief+Robotics+Arduino+Python',
    keyTakeaways: [
      {
        en: 'Why L298N drops ~2.0V across internal Darlington transistors',
        ar: 'لماذا يستهلك مشغّل L298N هبوط جهد ~2.0V عبر ترانزستورات Darlington',
      },
      {
        en: 'Parsing delimited <CMD> frames safely without Serial.readString()',
        ar: 'قراءة حزم <CMD> المؤطّرة بأمان دون استخدام Serial.readString()',
      },
    ],
  },
  {
    id: 'yt-l3-esp32-app',
    stageOrTrack: 'Track 3 · ESP32 & App Inventor',
    title: {
      en: 'ESP32 3.3V Protection (1kΩ/2kΩ) & MIT App Inventor IoT Dashboards',
      ar: 'حماية ESP32 بجهد 3.3V (مقسم 1kΩ/2kΩ) وبناء تطبيقات MIT App Inventor',
    },
    duration: '16:10',
    summary: {
      en: 'Complete workflow connecting ESP32 ADC1 sensors to a custom Android mobile app built with MIT App Inventor Web & JSON blocks.',
      ar: 'شرح متكامل لربط مجسات ESP32 على ADC1 بتطبيق هاتف Android مخصص عبر كتل Web و JSON في MIT App Inventor.',
    },
    channelUrl: 'https://www.youtube.com/results?search_query=Osama+El+Sharief+ESP32+App+Inventor',
    keyTakeaways: [
      {
        en: 'Never connect 5V ultrasonic ECHO directly to ESP32 GPIO pins',
        ar: 'عدم توصيل طرف ECHO ذي 5V مباشرةً بمنافذ ESP32 إطلاقاً',
      },
      {
        en: 'Using ADC1 (GPIO32–39) exclusively whenever Wi-Fi is enabled',
        ar: 'استخدام منافذ ADC1 (GPIO32–39) حصرياً عند تفعيل Wi-Fi',
      },
    ],
  },
];

export const MENTOR_CAREER_TIMELINE: CareerTimelineItem[] = [
  {
    id: 'career-award-2024',
    period: '2024',
    role: {
      en: '2nd Place — Arab Embedded Systems Competition (Supervisor)',
      ar: 'المركز الثاني — المسابقة العربية للأنظمة المدمجة (مشرفاً)',
    },
    institution: {
      en: 'Arab Embedded Systems Competition (Regional Engineering Distinction)',
      ar: 'المسابقة العربية للأنظمة المدمجة (تميّز هندسي إقليمي)',
    },
    location: {
      en: 'Arab World · Embedded Systems & IoT',
      ar: 'العالم العربي · الأنظمة المدمجة وإنترنت الأشياء',
    },
    category: 'award',
    highlights: [
      {
        en: 'Supervised the student team behind a Python-controlled Smart Auto-Irrigation System powered by Arduino — now the platform’s flagship capstone case study.',
        ar: 'أشرف على الفريق الطلابي الذي صمّم نظام الري الذكي التلقائي بـ Arduino والمتحكَّم به عبر Python — وهو اليوم مشروع التخرج الرئيسي في المنصة.',
      },
    ],
  },
  {
    id: 'career-tajheez',
    period: 'Oman · Leadership',
    role: {
      en: 'AI, Robotics & STEM Innovation Lab Specialist',
      ar: 'أخصائي مختبرات الذكاء الاصطناعي والروبوتات وتكنولوجيا التعليم',
    },
    institution: {
      en: 'Tajheez Private School',
      ar: 'مدرسة التجهيز العلمي الخاصة',
    },
    location: {
      en: 'Muscat, Sultanate of Oman',
      ar: 'مسقط، سلطنة عُمان',
    },
    category: 'leadership',
    highlights: [
      {
        en: 'Leads high-school robotics, embedded Arduino/ESP32 engineering, 3D printing, and AI in Schools innovation labs for Gulf students.',
        ar: 'قيادة مختبرات الروبوتات والأنظمة المدمجة (Arduino و ESP32) والطباعة ثلاثية الأبعاد والذكاء الاصطناعي لطلاب المرحلة الثانوية.',
      },
      {
        en: 'Mentors student teams for regional robotics, embedded systems, and sustainability competitions across the GCC.',
        ar: 'توجيه الفرق الطلابية في مسابقات الروبوتات والأنظمة المدمجة والابتكار المستدام على مستوى دول الخليج.',
      },
    ],
  },
  {
    id: 'career-omariya',
    period: 'Jordan · Foundation & Lab Supervision',
    role: {
      en: 'Physics Educator, Science Lab Supervisor & EdTech Lead',
      ar: 'معلم الفيزياء ومشرف مختبرات العلوم وتكنولوجيا التعليم',
    },
    institution: {
      en: 'Omariya Schools',
      ar: 'مدارس العمرية',
    },
    location: {
      en: 'Zarqa, Jordan',
      ar: 'الزرقاء، المملكة الأردنية الهاشمية',
    },
    category: 'leadership',
    highlights: [
      {
        en: 'Built a 20+ year track record integrating experimental physics labs with educational technology, inquiry pedagogy, and hands-on electronics.',
        ar: 'مسيرة تمتد لأكثر من 20 عاماً في دمج مختبرات الفيزياء التجريبية مع تكنولوجيا التعليم والتعلم الاستقصائي والإلكترونيات العملية.',
      },
      {
        en: 'Trained educators in digital learning integration through Intel Teach Essentials and British Council ICT in Education methodologies.',
        ar: 'تدريب المعلمين على دمج التعليم الرقمي عبر برامج Intel Teach والمجلس الثقافي البريطاني (British Council).',
      },
    ],
  },
  {
    id: 'edu-msc',
    period: '2012 · M.Sc.',
    role: {
      en: 'Master of Science in Educational Technology & E-Learning',
      ar: 'ماجستير في تكنولوجيا التعليم والتعلم الإلكتروني',
    },
    institution: {
      en: 'Al al-Bayt University (2012)',
      ar: 'جامعة آل البيت (2012)',
    },
    location: {
      en: 'Mafraq, Jordan',
      ar: 'المفرق، الأردن',
    },
    category: 'education',
    highlights: [
      {
        en: 'Specialized in instructional design for self-directed STEM environments, interactive simulations, and project-based digital pedagogy.',
        ar: 'التخصص في التصميم التعليمي لبيئات STEM الذاتية، والمحاكاة التفاعلية، والتعلم القائم على المشاريع الرقمية.',
      },
    ],
  },
  {
    id: 'edu-bsc',
    period: '2001 · B.Sc.',
    role: {
      en: 'Bachelor of Science in Physics',
      ar: 'بكالوريوس في الفيزياء',
    },
    institution: {
      en: 'Zarqa Private University (2001)',
      ar: 'جامعة الزرقاء الأهلية (2001)',
    },
    location: {
      en: 'Zarqa, Jordan',
      ar: 'الزرقاء، الأردن',
    },
    category: 'education',
    highlights: [
      {
        en: 'Deep grounding in classical electromagnetism, circuit physics, optics, acoustics, and experimental measurement precision.',
        ar: 'تأسيس علمي متين في الكهرومغناطيسية، وفيزياء الدوائر الكهربائية، والبصريات، والصوتيات، ودقة القياس المختبري.',
      },
    ],
  },
];

export const MENTOR_CERTIFICATIONS: MentorCertification[] = [
  {
    id: 'cert-arab-embedded',
    issuer: {
      en: 'Arab Embedded Systems Competition',
      ar: 'المسابقة العربية للأنظمة المدمجة',
    },
    title: {
      en: '2nd Place — Supervised Smart Auto-Irrigation Team',
      ar: 'المركز الثاني — الإشراف على فريق نظام الري الذكي',
    },
    year: '2024',
    domain: { en: 'Embedded Systems', ar: 'الأنظمة المدمجة' },
  },
  {
    id: 'cert-aramco',
    issuer: {
      en: 'Aramco Incubator',
      ar: 'حاضنة أرامكو للابتكار',
    },
    title: {
      en: 'Engineering for Youth & Practical Electronics',
      ar: 'الهندسة للشباب والإلكترونيات العملية',
    },
    year: 'Certified',
    domain: { en: 'EdTech & Innovation', ar: 'الابتكار وتقنية التعليم' },
  },
  {
    id: 'cert-limerick',
    issuer: {
      en: 'University of Limerick',
      ar: 'جامعة ليمريك (أيرلندا)',
    },
    title: {
      en: 'Artificial Intelligence in Schools',
      ar: 'توظيف الذكاء الاصطناعي في المدارس',
    },
    year: 'AI STEM',
    domain: { en: 'AI Education', ar: 'الذكاء الاصطناعي التربوي' },
  },
  {
    id: 'cert-intel',
    issuer: {
      en: 'Intel Education',
      ar: 'برنامج إنتل للتعليم (Intel Teach)',
    },
    title: {
      en: 'Intel Teach Essentials',
      ar: 'برنامج إنتل للتعليم — الأساسيات (Intel Teach Essentials)',
    },
    year: 'EdTech',
    domain: { en: 'Digital Pedagogy', ar: 'التعليم الرقمي' },
  },
  {
    id: 'cert-british-council',
    issuer: {
      en: 'British Council',
      ar: 'المجلس الثقافي البريطاني (British Council)',
    },
    title: {
      en: 'ICT in Education',
      ar: 'تكنولوجيا المعلومات والاتصالات في التعليم',
    },
    year: 'STEM',
    domain: { en: 'Global Pedagogy', ar: 'القيادة التربوية' },
  },
  {
    id: 'cert-youtube',
    issuer: {
      en: 'Osama El Sharief YouTube Channel',
      ar: 'قناة أسامة الشريف على يوتيوب (Osama El Sharief)',
    },
    title: {
      en: 'Open Arabic STEM & Robotics Video Library',
      ar: 'مكتبة مرئية مفتوحة لتعليم الروبوتات والأنظمة المدمجة بالعربية',
    },
    year: 'Open',
    domain: { en: 'Community Impact', ar: 'الأثر المجتمعي' },
  },
];
