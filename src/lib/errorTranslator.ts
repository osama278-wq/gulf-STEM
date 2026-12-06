/**
 * Arab Gulf STEM Lab — Bilingual Error Translator (spec §7).
 * Turns cryptic Arduino/ESP32 compiler, upload and runtime messages into
 * encouraging Arabic/English explanations with step-by-step fixes.
 * Runs fully offline (no AI call), so it also works in guest mode.
 */
import type { BilingualText } from '../types';

export interface TranslatedError {
  id: string;
  category: 'syntax' | 'upload' | 'runtime' | 'wiring';
  title: BilingualText;
  meaning: BilingualText;
  steps: BilingualText[];
  /** Captured identifier, line number or token from the message, if any */
  token?: string;
  line?: number;
}

interface Rule {
  id: string;
  category: TranslatedError['category'];
  pattern: RegExp;
  title: BilingualText;
  meaning: (token?: string) => BilingualText;
  steps: BilingualText[];
}

const RULES: Rule[] = [
  {
    id: 'missing-semicolon',
    category: 'syntax',
    pattern: /expected\s+'[;,)]'\s+before\s+'([^']+)'/i,
    title: { en: 'Missing semicolon (or bracket)', ar: 'فاصلة منقوطة (أو قوس) مفقودة' },
    meaning: (tok) => ({
      en: `The compiler reached '${tok ?? '}'}' while it was still waiting for a ';'. The mistake is almost always at the END of the line ABOVE the one reported.`,
      ar: `وصل المترجم إلى '${tok ?? '}'}' وهو ما زال ينتظر ';'. الخطأ غالباً في نهاية السطر الذي يسبق السطر المذكور.`,
    }),
    steps: [
      { en: 'Go to the reported line, then look one line up.', ar: 'اذهب إلى السطر المذكور ثم انظر إلى السطر الذي قبله.' },
      { en: 'Add the missing ";" at the end of that statement.', ar: 'أضف ";" المفقودة في نهاية تلك العبارة.' },
      { en: 'Check every "(" has a matching ")" on that line.', ar: 'تأكد أن لكل "(" قوساً مقابلاً ")" في ذلك السطر.' },
    ],
  },
  {
    id: 'not-declared',
    category: 'syntax',
    pattern: /'([A-Za-z_][A-Za-z0-9_]*)'\s+was not declared in this scope/i,
    title: { en: 'Name not declared', ar: 'اسم غير معرَّف' },
    meaning: (tok) => ({
      en: `The code uses '${tok ?? 'something'}', but the compiler has never seen it defined — usually a typo, wrong capital letter, a missing #include, or a variable declared inside another function.`,
      ar: `تستخدم الشيفرة '${tok ?? 'اسماً'}' لكن المترجم لم يجد تعريفه — غالباً خطأ إملائي، أو حرف كبير/صغير خاطئ، أو #include مفقود، أو متغير معرَّف داخل دالة أخرى.`,
    }),
    steps: [
      { en: 'Compare the spelling and capitals with where you declared it (pinMode ≠ pinmode).', ar: 'قارن الإملاء والحروف الكبيرة مع مكان التعريف (pinMode ≠ pinmode).' },
      { en: 'If it is a library object (DHT, Servo), add the #include and install the library.', ar: 'إن كان كائن مكتبة (DHT, Servo) فأضف #include وثبّت المكتبة.' },
      { en: 'Move shared variables above setup() so loop() can see them.', ar: 'انقل المتغيرات المشتركة فوق setup() حتى تراها loop().' },
    ],
  },
  {
    id: 'does-not-name-type',
    category: 'syntax',
    pattern: /'([A-Za-z_][A-Za-z0-9_]*)'\s+does not name a type/i,
    title: { en: 'Unknown type', ar: 'نوع غير معروف' },
    meaning: (tok) => ({
      en: `'${tok ?? 'This word'}' is used like a type (e.g. DHT, Servo, Adafruit_SSD1306) but its library header is not included or not installed — or code sits outside a function.`,
      ar: `تُستخدم '${tok ?? 'هذه الكلمة'}' كنوع (مثل DHT أو Servo) لكن ملف المكتبة غير مضمَّن أو غير مثبَّت — أو أن هناك شيفرة خارج أي دالة.`,
    }),
    steps: [
      { en: 'Add the matching #include at the top of the sketch.', ar: 'أضف #include المناسب في أعلى البرنامج.' },
      { en: 'Install the library from Tools → Manage Libraries.', ar: 'ثبّت المكتبة من Tools ← Manage Libraries.' },
      { en: 'Make sure statements like digitalWrite() are inside setup() or loop().', ar: 'تأكد أن أوامر مثل digitalWrite() داخل setup() أو loop().' },
    ],
  },
  {
    id: 'no-such-file',
    category: 'syntax',
    pattern: /([A-Za-z0-9_./-]+\.h):\s*No such file or directory/i,
    title: { en: 'Library not installed', ar: 'المكتبة غير مثبتة' },
    meaning: (tok) => ({
      en: `The sketch includes ${tok ?? 'a header'}, but that library is not installed on this computer.`,
      ar: `يضمّن البرنامج ${tok ?? 'ملف مكتبة'} لكن هذه المكتبة غير مثبتة على هذا الحاسوب.`,
    }),
    steps: [
      { en: 'Open Tools → Manage Libraries and search for the library name.', ar: 'افتح Tools ← Manage Libraries وابحث عن اسم المكتبة.' },
      { en: 'For DHT.h install "DHT sensor library" AND "Adafruit Unified Sensor".', ar: 'لملف DHT.h ثبّت "DHT sensor library" و "Adafruit Unified Sensor" معاً.' },
      { en: 'For WiFi.h, select an ESP32 board — the Uno has no Wi-Fi library.', ar: 'لملف WiFi.h اختر لوحة ESP32 — لا توجد مكتبة Wi-Fi للوحة Uno.' },
    ],
  },
  {
    id: 'brownout',
    category: 'runtime',
    pattern: /brownout detector was triggered/i,
    title: { en: 'ESP32 brownout (voltage dip)', ar: 'هبوط جهد ESP32 (Brownout)' },
    meaning: () => ({
      en: 'The ESP32 supply dropped below safe voltage and it rebooted itself — usually when Wi-Fi transmits or a motor/servo/relay switches on.',
      ar: 'انخفض جهد تغذية ESP32 تحت الحد الآمن فأعاد تشغيل نفسه — غالباً عند إرسال Wi-Fi أو تشغيل محرك أو سيرفو أو مرحّل.',
    }),
    steps: [
      { en: 'Power motors, pumps and servos from a separate supply; share only GND.', ar: 'غذِّ المحركات والمضخات والسيرفو من مصدر منفصل واربط GND فقط.' },
      { en: 'Add a 470µF capacitor across 3V3/5V and GND near the board.', ar: 'أضف مكثف 470µF بين 3V3/5V و GND بالقرب من اللوحة.' },
      { en: 'Use a short, good-quality USB cable and a 2A port/adapter.', ar: 'استخدم كابل USB قصيراً وجيداً ومنفذاً أو محولاً بقدرة 2A.' },
    ],
  },
  {
    id: 'esp32-connect',
    category: 'upload',
    pattern: /failed to connect to esp32|wrong boot mode detected|timed out waiting for packet header/i,
    title: { en: 'ESP32 not entering upload mode', ar: 'ESP32 لا يدخل وضع الرفع' },
    meaning: () => ({
      en: 'The uploader could not put the ESP32 into bootloader mode — often a strapping pin (GPIO0/2/12/15) is held by your circuit, or the board needs a BOOT press.',
      ar: 'لم يستطع برنامج الرفع إدخال ESP32 في وضع الإقلاع — غالباً لأن الدائرة تسحب منفذ إقلاع (GPIO0/2/12/15) أو تحتاج اللوحة لضغط زر BOOT.',
    }),
    steps: [
      { en: 'Hold BOOT, press EN/RST, release BOOT when "Connecting…" appears.', ar: 'اضغط BOOT مع الاستمرار ثم EN/RST، وحرر BOOT عند ظهور "Connecting…".' },
      { en: 'Disconnect anything wired to GPIO0, 2, 12 or 15 and retry.', ar: 'افصل أي شيء موصول بـ GPIO0 أو 2 أو 12 أو 15 ثم أعد المحاولة.' },
      { en: 'Check the correct COM port and a data-capable USB cable.', ar: 'تحقق من منفذ COM الصحيح ومن أن كابل USB يدعم نقل البيانات.' },
    ],
  },
  {
    id: 'avrdude',
    category: 'upload',
    pattern: /avrdude:.*(not in sync|not responding|stk500_(recv|getsync))/i,
    title: { en: 'Arduino Uno upload failed', ar: 'فشل رفع البرنامج إلى Arduino Uno' },
    meaning: () => ({
      en: 'The Uno did not answer the uploader. Common causes: wrong board/port, something connected to D0/D1, or a charge-only USB cable.',
      ar: 'لم تستجب لوحة Uno لبرنامج الرفع. الأسباب الشائعة: لوحة/منفذ خاطئ، أو شيء موصول بـ D0/D1، أو كابل USB للشحن فقط.',
    }),
    steps: [
      { en: 'Tools → Board: "Arduino Uno"; Tools → Port: the one that appears when you plug in.', ar: 'Tools ← Board: "Arduino Uno"؛ و Tools ← Port: المنفذ الذي يظهر عند التوصيل.' },
      { en: 'Unplug wires on D0 (RX) and D1 (TX) while uploading.', ar: 'افصل أسلاك D0 (RX) و D1 (TX) أثناء الرفع.' },
      { en: 'Close the Python script or any program holding the serial port.', ar: 'أغلق برنامج Python أو أي برنامج يحجز المنفذ التسلسلي.' },
    ],
  },
  {
    id: 'port-busy',
    category: 'upload',
    pattern: /(access is denied|permission denied|resource busy|could not open port)/i,
    title: { en: 'Serial port is busy', ar: 'المنفذ التسلسلي مشغول' },
    meaning: () => ({
      en: 'Another program (Serial Monitor, a Python script, WebSerial tab) already has the port open — only one program can use it at a time.',
      ar: 'برنامج آخر (الشاشة التسلسلية، أو برنامج Python، أو تبويب WebSerial) يستخدم المنفذ حالياً — يمكن لبرنامج واحد فقط استخدامه في كل مرة.',
    }),
    steps: [
      { en: 'Close Serial Monitor / Plotter and stop any Python script.', ar: 'أغلق الشاشة/الراسم التسلسلي وأوقف أي برنامج Python.' },
      { en: 'Disconnect the WebSerial bridge in this lab before uploading.', ar: 'افصل جسر WebSerial في هذا المختبر قبل الرفع.' },
      { en: 'On Linux, add your user to the "dialout" group.', ar: 'في لينكس أضف المستخدم إلى مجموعة "dialout".' },
    ],
  },
  {
    id: 'guru-meditation',
    category: 'runtime',
    pattern: /guru meditation error|loadprohibited|storeprohibited/i,
    title: { en: 'ESP32 crash (Guru Meditation)', ar: 'تعطّل ESP32 (Guru Meditation)' },
    meaning: () => ({
      en: 'The program read or wrote memory it should not — often a null pointer, an array index past its size, or a very large local array.',
      ar: 'قرأ البرنامج أو كتب في ذاكرة غير مسموحة — غالباً مؤشر فارغ أو فهرس مصفوفة خارج حجمها أو مصفوفة محلية كبيرة جداً.',
    }),
    steps: [
      { en: 'Check array indexes stay below the array length.', ar: 'تأكد أن فهارس المصفوفات أقل من طولها.' },
      { en: 'Make big buffers global or static instead of local.', ar: 'اجعل المخازن الكبيرة عامة أو static بدلاً من محلية.' },
      { en: 'Add Serial.println() markers to find the last line that ran.', ar: 'أضف Serial.println() لتحديد آخر سطر نُفّذ.' },
    ],
  },
  {
    id: 'adc2-wifi',
    category: 'wiring',
    pattern: /adc2.*(in use|wifi|wi-fi)|adc2_get_raw/i,
    title: { en: 'ADC2 blocked by Wi-Fi', ar: 'ADC2 محجوز بسبب Wi-Fi' },
    meaning: () => ({
      en: 'You are reading an analog sensor on an ADC2 pin while Wi-Fi is on. ADC2 belongs to the radio, so the reading fails.',
      ar: 'تقرأ مجساً تماثلياً على منفذ ADC2 أثناء تشغيل Wi-Fi. وحدة ADC2 محجوزة للراديو فتفشل القراءة.',
    }),
    steps: [
      { en: 'Move the sensor to an ADC1 pin: GPIO32, 33, 34, 35, 36 or 39.', ar: 'انقل المجس إلى منفذ ADC1: ‏GPIO32 أو 33 أو 34 أو 35 أو 36 أو 39.' },
      { en: 'Update the pin number in analogRead().', ar: 'حدّث رقم المنفذ في analogRead().' },
    ],
  },
  {
    id: 'dht-nan',
    category: 'wiring',
    pattern: /\bnan\b|failed to read from dht/i,
    title: { en: 'Sensor returns NaN', ar: 'المجس يعيد NaN' },
    meaning: () => ({
      en: '"NaN" means "not a number": the DHT22 did not answer — wrong pin, missing pull-up, no power, or reading faster than every 2 seconds.',
      ar: '"NaN" تعني "ليس رقماً": لم يستجب DHT22 — منفذ خاطئ، أو مقاومة سحب مفقودة، أو لا تغذية، أو قراءة أسرع من كل ثانيتين.',
    }),
    steps: [
      { en: 'Check VCC, GND and DATA; add a 10kΩ pull-up from DATA to VCC.', ar: 'تحقق من VCC و GND و DATA؛ وأضف مقاومة سحب 10kΩ من DATA إلى VCC.' },
      { en: 'Read at most every 2–2.5 s using millis().', ar: 'اقرأ مرة كل 2–2.5 ثانية كحد أقصى باستخدام millis().' },
      { en: 'Confirm DHT22 (not DHT11) in the constructor.', ar: 'تأكد من اختيار DHT22 (وليس DHT11) عند تعريف الكائن.' },
    ],
  },
  {
    id: 'no-matching-function',
    category: 'syntax',
    pattern: /no matching function for call to '([^']+)'/i,
    title: { en: 'Wrong function arguments', ar: 'وسائط الدالة غير صحيحة' },
    meaning: (tok) => ({
      en: `'${tok ?? 'This call'}' was given the wrong number or type of values — or the function signature changed in a newer library/core version.`,
      ar: `تم تمرير عدد أو نوع خاطئ من القيم إلى '${tok ?? 'هذه الدالة'}' — أو تغيّر شكل الدالة في إصدار أحدث من المكتبة/النواة.`,
    }),
    steps: [
      { en: 'Count the arguments and compare with the library example.', ar: 'عُدّ الوسائط وقارنها بمثال المكتبة.' },
      { en: 'For ESP32 LEDC on core 3.x use ledcAttach(pin, freq, bits) and ledcWrite(pin, duty).', ar: 'في نواة ESP32 الإصدار 3.x استخدم ledcAttach(pin, freq, bits) و ledcWrite(pin, duty).' },
    ],
  },
];

const GENERIC: Omit<TranslatedError, 'id'> = {
  category: 'syntax',
  title: { en: 'Unrecognised message', ar: 'رسالة غير معروفة' },
  meaning: {
    en: 'This message is not in the translator yet. Read the FIRST error line (later ones are often side-effects), note the line number, and ask Eng. Osama for a Tier 1 diagnosis.',
    ar: 'هذه الرسالة غير موجودة في المترجم بعد. اقرأ أول سطر خطأ (الأسطر اللاحقة غالباً نتائج له)، وسجّل رقم السطر، واطلب من م. أسامة تشخيص المستوى الأول.',
  },
  steps: [
    { en: 'Fix only the first error, then compile again.', ar: 'أصلح الخطأ الأول فقط ثم أعد الترجمة.' },
  ],
};

export function translateError(message: string): TranslatedError[] {
  const text = message.slice(0, 6000);
  const lineMatch = text.match(/:(\d+):\d*:?\s*(?:fatal\s+)?error/i) ?? text.match(/line\s+(\d+)/i);
  const line = lineMatch ? Number(lineMatch[1]) : undefined;
  const hits: TranslatedError[] = [];
  for (const rule of RULES) {
    const m = text.match(rule.pattern);
    if (!m) continue;
    const token = m[1] && !/^(in use|wifi|wi-fi)$/i.test(m[1]) ? m[1] : undefined;
    hits.push({
      id: rule.id,
      category: rule.category,
      title: rule.title,
      meaning: rule.meaning(token),
      steps: rule.steps,
      token,
      line,
    });
  }
  if (hits.length === 0 && text.trim()) return [{ id: 'generic', ...GENERIC, line }];
  return hits;
}

export const ERROR_TRANSLATOR_EXAMPLES = [
  "sketch.ino:24:3: error: expected ';' before '}' token",
  'Brownout detector was triggered',
  "sketch.ino:12:5: error: 'dht' was not declared in this scope",
  'A fatal error occurred: Failed to connect to ESP32: Wrong boot mode detected',
];
