import type {
  AssessmentQuestion,
  BadgeItem,
  ChallengeScenario,
  EducationalArticle,
  FoodItem,
  GameLevel,
  MealPlan,
  PlateEvaluationRule,
  PortionGuideline,
  SkillAssessmentRecord,
  SkillIndicator,
  StaffParticipantSummary,
  ToddlerProfileScenario,
} from "@/types";

/**
 * Data template awal Fase 2 untuk pratinjau UI interaktif sebelum database
 * dan materi final tervalidasi pemilik proyek dikonfigurasi di Fase 3–6.
 */

export const INITIAL_LEVELS: GameLevel[] = [
  {
    id: "lvl-1",
    orderNumber: 1,
    slug: "kenali-balita",
    title: "Kenali Balitaku",
    subtitle: "Level 1 • Profil & Kebutuhan Makan",
    description:
      "Pahami karakteristik usia, kebiasaan makan, dan kebutuhan gizi balita melalui profil fiktif.",
    passingScore: 60,
    isCompleted: false,
    isUnlocked: true,
    bestScore: 0,
    attemptsCount: 0,
  },
  {
    id: "lvl-2",
    orderNumber: 2,
    slug: "food-hunter",
    title: "Food Hunter",
    subtitle: "Level 2 • Klasifikasi Pangan",
    description:
      "Kelompokkan bahan makanan ke dalam 5 kategori gizi utama dengan tepat.",
    passingScore: 60,
    isCompleted: false,
    isUnlocked: false,
    bestScore: 0,
    attemptsCount: 0,
  },
  {
    id: "lvl-3",
    orderNumber: 3,
    slug: "build-my-plate",
    title: "Build My Plate",
    subtitle: "Level 3 • Piring Seimbang",
    description:
      "Susun kombinasi makanan di atas piring berdasarkan kriteria edukatif yang terkonfigurasi.",
    passingScore: 60,
    isCompleted: false,
    isUnlocked: false,
    bestScore: 0,
    attemptsCount: 0,
  },
  {
    id: "lvl-4",
    orderNumber: 4,
    slug: "solve-challenge",
    title: "Solve The Challenge",
    subtitle: "Level 4 • Studi Kasus Masalah Makan",
    description:
      "Pecahkan 6 kasus nyata seperti picky eater, menolak sayur, hingga anggaran terbatas.",
    passingScore: 60,
    isCompleted: false,
    isUnlocked: false,
    bestScore: 0,
    attemptsCount: 0,
  },
  {
    id: "lvl-5",
    orderNumber: 5,
    slug: "nutrition-plan",
    title: "My Nutrition Plan",
    subtitle: "Level 5 • Perencana Menu Harian",
    description:
      "Rancang menu harian 5 waktu makan balita dan ekspor hasilnya menjadi PDF.",
    passingScore: 60,
    isCompleted: false,
    isUnlocked: false,
    bestScore: 0,
    attemptsCount: 0,
  },
];

export const INITIAL_BADGES: BadgeItem[] = [
  {
    id: "badge-1",
    code: "food_explorer",
    name: "Food Explorer",
    description: "Berhasil mengenal profil gizi balita & menaklukkan klasifikasi pangan.",
    earned: false,
  },
  {
    id: "badge-2",
    code: "healthy_plate",
    name: "Healthy Plate",
    description: "Berhasil menyusun komposisi piring seimbang di Build My Plate.",
    earned: false,
  },
  {
    id: "badge-3",
    code: "nutrition_hero",
    name: "Nutrition Hero",
    description: "Menyelesaikan seluruh 5 level dan membuat rencana menu harian balita.",
    earned: false,
  },
];

export const FOOD_ITEMS: FoodItem[] = [
  {
    id: "food-nasi",
    name: "Nasi Putih",
    category: "karbohidrat",
    illustrationKey: "nasi",
    description: "Sumber energi utama yang mudah dicerna oleh balita.",
    defaultPortionHint: "3–5 sendok makan (sesuai usia & selera balita)",
  },
  {
    id: "food-kentang",
    name: "Kentang Kukus",
    category: "karbohidrat",
    illustrationKey: "kentang",
    description: "Alternatif karbohidrat lembut yang dapat diolah menjadi pure atau perkedel.",
    defaultPortionHint: "1/2–1 buah ukuran sedang",
  },
  {
    id: "food-roti",
    name: "Roti Tawar Gandum",
    category: "karbohidrat",
    illustrationKey: "roti",
    description: "Pilihan praktis karbohidrat untuk sarapan atau selingan sehat.",
    defaultPortionHint: "1/2–1 lembar",
  },
  {
    id: "food-telur",
    name: "Telur Ayam",
    category: "protein_hewani",
    illustrationKey: "telur",
    description: "Protein hewani ekonomis dan padat gizi untuk pertumbuhan balita.",
    defaultPortionHint: "1 butir (rebus, orak-arik, atau dadar)",
  },
  {
    id: "food-ikan",
    name: "Ikan Kembung",
    category: "protein_hewani",
    illustrationKey: "ikan",
    description: "Ikan lokal kaya protein hewani dan asam lemak baik.",
    defaultPortionHint: "1 potong sedang tanpa duri",
  },
  {
    id: "food-ayam",
    name: "Daging Ayam",
    category: "protein_hewani",
    illustrationKey: "ayam",
    description: "Sumber protein hewani yang mudah diolah lembut untuk balita.",
    defaultPortionHint: "1 potong kecil / suwir",
  },
  {
    id: "food-tempe",
    name: "Tempe",
    category: "protein_nabati",
    illustrationKey: "tempe",
    description: "Protein nabati fermentasi khas Indonesia yang ramah di perut balita.",
    defaultPortionHint: "1–2 potong dadu kecil",
  },
  {
    id: "food-tahu",
    name: "Tahu Putih",
    category: "protein_nabati",
    illustrationKey: "tahu",
    description: "Tekstur lembut, cocok untuk balita yang sedang belajar mengunyah.",
    defaultPortionHint: "1 potong kecil kukus/tumis",
  },
  {
    id: "food-bayam",
    name: "Sayur Bayam",
    category: "sayuran",
    illustrationKey: "bayam",
    description: "Sayuran hijau lembut untuk lauk kuah bening kesukaan balita.",
    defaultPortionHint: "2–3 sendok makan sayur matang",
  },
  {
    id: "food-wortel",
    name: "Wortel",
    category: "sayuran",
    illustrationKey: "wortel",
    description: "Sayuran berwarna cerah dengan rasa manis alami setelah dikukus.",
    defaultPortionHint: "2–3 potong kukus lunak",
  },
  {
    id: "food-brokoli",
    name: "Brokoli",
    category: "sayuran",
    illustrationKey: "brokoli",
    description: "Sayuran hijau berbentuk pohon mini yang menarik dijadikan finger food.",
    defaultPortionHint: "2–3 kuntum kukus lunak",
  },
  {
    id: "food-pisang",
    name: "Pisang Ambon",
    category: "buah_buahan",
    illustrationKey: "pisang",
    description: "Buah manis lembut yang praktis sebagai selingan harian.",
    defaultPortionHint: "1/2–1 buah",
  },
  {
    id: "food-pepaya",
    name: "Pepaya Matang",
    category: "buah_buahan",
    illustrationKey: "pepaya",
    description: "Tekstur lembut berair, membantu kelancaran pencernaan balita.",
    defaultPortionHint: "1–2 potong dadu besar",
  },
  {
    id: "food-jeruk",
    name: "Jeruk Manis",
    category: "buah_buahan",
    illustrationKey: "jeruk",
    description: "Sumber vitamin C segar tanpa tambahan gula.",
    defaultPortionHint: "1/2–1 buah kupas tanpa biji",
  },
];

/**
 * Additional local foods for more varied menus (Misi 5). Seeded once on top of
 * FOOD_ITEMS; descriptions carry [DRAFT] until a nutritionist reviews them.
 * An `emoji:` illustration key renders the emoji in a soft circle.
 */
export const EXTRA_FOOD_ITEMS: FoodItem[] = [
  { id: "food-nasi-merah", name: "Nasi Merah", category: "karbohidrat", illustrationKey: "emoji:🍚", description: "[DRAFT] Karbohidrat berserat, bisa dicampur nasi putih agar lebih lembut.", defaultPortionHint: "3–5 sendok makan, dimasak lunak" },
  { id: "food-ubi", name: "Ubi Jalar Kukus", category: "karbohidrat", illustrationKey: "emoji:🍠", description: "[DRAFT] Sumber energi manis alami dan vitamin A.", defaultPortionHint: "1/2 buah ukuran sedang" },
  { id: "food-jagung", name: "Jagung Manis", category: "karbohidrat", illustrationKey: "emoji:🌽", description: "[DRAFT] Sumber energi dan serat; pipil dan haluskan untuk balita kecil.", defaultPortionHint: "3–4 sendok makan pipilan" },
  { id: "food-bubur", name: "Bubur Nasi", category: "karbohidrat", illustrationKey: "emoji:🥣", description: "[DRAFT] Tekstur lembut, cocok untuk balita yang baru belajar mengunyah.", defaultPortionHint: "1 mangkuk kecil" },
  { id: "food-mi", name: "Mi Telur Rebus", category: "karbohidrat", illustrationKey: "emoji:🍜", description: "[DRAFT] Variasi makanan pokok; pilih yang direbus, bukan mi instan.", defaultPortionHint: "1/2 mangkuk kecil" },
  { id: "food-daging-sapi", name: "Daging Sapi", category: "protein_hewani", illustrationKey: "emoji:🥩", description: "[DRAFT] Kaya zat besi untuk mencegah anemia.", defaultPortionHint: "1 potong kecil cincang/giling" },
  { id: "food-hati-ayam", name: "Hati Ayam", category: "protein_hewani", illustrationKey: "emoji:🍖", description: "[DRAFT] Sumber zat besi dan vitamin A yang tinggi.", defaultPortionHint: "1 potong kecil, dimasak matang" },
  { id: "food-lele", name: "Ikan Lele", category: "protein_hewani", illustrationKey: "emoji:🐟", description: "[DRAFT] Protein hewani terjangkau, dagingnya lembut.", defaultPortionHint: "1 potong sedang tanpa duri" },
  { id: "food-udang", name: "Udang", category: "protein_hewani", illustrationKey: "emoji:🦐", description: "[DRAFT] Protein dan mineral; perhatikan bila ada alergi.", defaultPortionHint: "3–4 ekor kecil, dicincang" },
  { id: "food-telur-puyuh", name: "Telur Puyuh", category: "protein_hewani", illustrationKey: "emoji:🥚", description: "[DRAFT] Praktis untuk lauk maupun selingan.", defaultPortionHint: "2–3 butir rebus" },
  { id: "food-kacang-hijau", name: "Kacang Hijau", category: "protein_nabati", illustrationKey: "emoji:🫘", description: "[DRAFT] Protein nabati, enak dijadikan bubur untuk selingan.", defaultPortionHint: "3–4 sendok makan bubur" },
  { id: "food-kacang-merah", name: "Kacang Merah", category: "protein_nabati", illustrationKey: "emoji:🫘", description: "[DRAFT] Protein dan serat; masak sampai sangat lunak.", defaultPortionHint: "2–3 sendok makan" },
  { id: "food-labu", name: "Labu Kuning", category: "sayuran", illustrationKey: "emoji:🎃", description: "[DRAFT] Manis alami dan kaya vitamin A.", defaultPortionHint: "2–3 sendok makan kukus/lumat" },
  { id: "food-kangkung", name: "Kangkung", category: "sayuran", illustrationKey: "emoji:🥬", description: "[DRAFT] Sayur hijau yang mudah didapat; potong kecil.", defaultPortionHint: "2–3 sendok makan" },
  { id: "food-buncis", name: "Buncis", category: "sayuran", illustrationKey: "emoji:🫛", description: "[DRAFT] Sayur renyah, potong kecil dan rebus lunak.", defaultPortionHint: "2–3 sendok makan potongan" },
  { id: "food-tomat", name: "Tomat", category: "sayuran", illustrationKey: "emoji:🍅", description: "[DRAFT] Segar dan kaya vitamin C; bisa untuk sup.", defaultPortionHint: "2–3 iris" },
  { id: "food-sawi", name: "Sawi Hijau", category: "sayuran", illustrationKey: "emoji:🥬", description: "[DRAFT] Sayur hijau untuk sup atau tumisan.", defaultPortionHint: "2–3 sendok makan" },
  { id: "food-alpukat", name: "Alpukat", category: "buah_buahan", illustrationKey: "emoji:🥑", description: "[DRAFT] Lemak baik untuk tumbuh kembang otak.", defaultPortionHint: "2–3 sendok makan dikerok" },
  { id: "food-mangga", name: "Mangga", category: "buah_buahan", illustrationKey: "emoji:🥭", description: "[DRAFT] Manis dan kaya vitamin A.", defaultPortionHint: "3–4 potong dadu" },
  { id: "food-semangka", name: "Semangka", category: "buah_buahan", illustrationKey: "emoji:🍉", description: "[DRAFT] Segar dan banyak air; buang bijinya.", defaultPortionHint: "2–3 potong kecil" },
  { id: "food-apel", name: "Apel", category: "buah_buahan", illustrationKey: "emoji:🍎", description: "[DRAFT] Kaya serat; kukus atau parut untuk balita kecil.", defaultPortionHint: "1/2 buah, diparut/kukus" },
];

export const LEVEL1_SCENARIOS: ToddlerProfileScenario[] = [
  {
    id: "sc-1",
    childName: "Raka (Profil Fiktif)",
    ageLabel: "Usia 18 Bulan (1–2 Tahun)",
    avatarKey: "raka",
    eatingHabits: "Makan 3x sehari dengan porsi kecil, senang memegang makanan sendiri.",
    favoriteFoods: ["Telur orak-arik", "Pisang", "Nasi tim lembut"],
    dislikedFoods: ["Sayur berkuah terlalu panas", "Potongan daging yang keras"],
    feedingDifficulties: "Cepat bosan duduk lama dan menolak makanan jika teksturnya terlalu alot.",
    question:
      "Berdasarkan profil Raka, pendekatan makan mana yang paling sesuai untuk usianya?",
    options: [
      {
        id: "sc-1-a",
        text: "Menyajikan makanan keluarga dengan tekstur lembut/cincang dan membiarkan Raka mencoba finger food secara bertahap.",
        isCorrect: true,
      },
      {
        id: "sc-1-b",
        text: "Memaksa Raka menghabiskan satu porsi orang dewasa sambil menonton gawai agar duduk tenang.",
        isCorrect: false,
      },
      {
        id: "sc-1-c",
        text: "Mengganti semua makanan utama dengan susu saja sampai usia 3 tahun.",
        isCorrect: false,
      },
    ],
    explanation:
      "[DRAFT - MENUNGGU VALIDASI] Balita usia 1–2 tahun berada pada fase transisi ke makanan keluarga dengan tekstur tetap disesuaikan kemampuan mengunyah, porsi kecil namun padat gizi, dan latihan makan mandiri tanpa distraksi gawai.",
    points: 25,
  },
  {
    id: "sc-2",
    childName: "Naya (Profil Fiktif)",
    ageLabel: "Usia 3 Tahun",
    avatarKey: "naya",
    eatingHabits: "Aktif bermain, sering menolak makan siang jika baru saja minum minuman manis.",
    favoriteFoods: ["Nugget rumahan", "Roti", "Jeruk"],
    dislikedFoods: ["Bayam", "Ikan berbau amis"],
    feedingDifficulties: "Sudah kenyang sebelum jam makan utama karena camilan manis kemasan.",
    question:
      "Apa langkah terbaik untuk membantu nafsu makan Naya di jam makan utama?",
    options: [
      {
        id: "sc-2-a",
        text: "Memberi jarak teratur antara jam makan utama dan selingan sehat, serta membatasi minuman manis menjelang makan.",
        isCorrect: true,
      },
      {
        id: "sc-2-b",
        text: "Memberikan biskuit manis kapan saja Naya meminta agar perutnya tetap terisi.",
        isCorrect: false,
      },
      {
        id: "sc-2-c",
        text: "Menghilangkan waktu selingan pagi dan sore sepenuhnya.",
        isCorrect: false,
      },
    ],
    explanation:
      "[DRAFT - MENUNGGU VALIDASI] Jadwal makan dan selingan yang teratur membantu balita mengenali rasa lapar dan kenyang secara alami, sehingga makanan utama lebih mudah diterima.",
    points: 25,
  },
  {
    id: "sc-3",
    childName: "Bima (Profil Fiktif)",
    ageLabel: "Usia 4 Tahun",
    avatarKey: "bima",
    eatingHabits: "Suka memilih lauk sendiri, makan bersama keluarga di meja makan.",
    favoriteFoods: ["Ayam suwir", "Kentang", "Pepaya"],
    dislikedFoods: ["Makanan yang terlihat terlalu ramai atau tercampur aduk"],
    feedingDifficulties: "Menolak piring jika semua lauk dan sayur dicampur jadi satu.",
    question:
      "Bagaimana strategi penyajian yang paling membantu Bima mau mencoba variasi menu?",
    options: [
      {
        id: "sc-3-a",
        text: "Menyajikan komponen makanan terpisah di piring bersekat dengan porsi kecil dan warna menarik.",
        isCorrect: true,
      },
      {
        id: "sc-3-b",
        text: "Menghaluskan kembali semua makanan menjadi bubur saring.",
        isCorrect: false,
      },
      {
        id: "sc-3-c",
        text: "Hanya menyajikan ayam dan kentang setiap hari tanpa mengenalkan sayur.",
        isCorrect: false,
      },
    ],
    explanation:
      "[DRAFT - MENUNGGU VALIDASI] Sebagian balita lebih nyaman melihat komponen makanan secara terpisah dan mencoba makanan baru dalam porsi kecil secara berulang tanpa paksaan.",
    points: 25,
  },
];

export const PLATE_RULES: PlateEvaluationRule[] = [
  {
    id: "rule-balanced-1",
    ruleName:
      "Komposisi Piring Edukatif Balita [DRAFT - Dapat Dikonfigurasi Admin]",
    requiredCategories: [
      "karbohidrat",
      "protein_hewani",
      "sayuran",
      "buah_buahan",
    ],
    minCategoriesCount: 4,
    feedbackSuccess:
      "Hebat! Piring Anda sudah memuat komponen karbohidrat, sumber protein, sayuran, dan buah sesuai kriteria edukatif terkonfigurasi. (Catatan: ini merupakan latihan komposisi kelompok pangan, bukan perhitungan kebutuhan kalori individu).",
    feedbackIncomplete:
      "Susunan piring belum lengkap. Lengkapi minimal komponen karbohidrat, protein hewani, sayuran, dan buah-buahan (serta dapat ditambah protein nabati).",
    referenceNote:
      "Kriteria ini dapat disesuaikan oleh Administrator sesuai pedoman resmi pemilik proyek.",
  },
];

export const LEVEL4_CHALLENGES: ChallengeScenario[] = [
  {
    id: "ch-1",
    topicTag: "Picky Eater",
    title: "Balita Memilih-milih Makanan (Picky Eater)",
    situation:
      "Anak usia 2,5 tahun tiba-tiba hanya mau makan nasi dengan kecap dan menolak lauk baru yang dimasak ibu.",
    illustrationKey: "picky",
    options: [
      {
        id: "ch-1-a",
        text: "Tetap menawarkan lauk baru dalam porsi sangat kecil berdampingan dengan makanan yang sudah dikenal, tanpa memaksa atau memarahi.",
        isCorrect: true,
      },
      {
        id: "ch-1-b",
        text: "Menuruti nasi kecap setiap hari agar anak tidak menangis.",
        isCorrect: false,
      },
      {
        id: "ch-1-c",
        text: "Mengancam anak tidak boleh bermain jika piring tidak bersih.",
        isCorrect: false,
      },
    ],
    explanation:
      "[DRAFT - MENUNGGU VALIDASI] Pengenalan berulang secara tenang (responsive feeding) membantu anak merasa aman menerima makanan baru tanpa trauma makan.",
    points: 20,
  },
  {
    id: "ch-2",
    topicTag: "Menolak Sayur",
    title: "Balita Menolak Sayuran",
    situation:
      "Setiap melihat potongan sayur hijau di mangkuk, anak langsung mendorong piring menjauh.",
    illustrationKey: "veggie",
    options: [
      {
        id: "ch-2-a",
        text: "Mengolah sayur dengan variasi tekstur/bentuk menarik (misal wortel kukus lunak atau campuran dadar telur) dan mengajak anak ikut memilih saat memasak.",
        isCorrect: true,
      },
      {
        id: "ch-2-b",
        text: "Berhenti memasak sayur sama sekali di rumah.",
        isCorrect: false,
      },
      {
        id: "ch-2-c",
        text: "Menyuapi secara paksa saat anak menangis.",
        isCorrect: false,
      },
    ],
    explanation:
      "[DRAFT - MENUNGGU VALIDASI] Keterlibatan anak dan variasi pengolahan membantu menurunkan penolakan terhadap tekstur atau aroma sayur tertentu.",
    points: 20,
  },
  {
    id: "ch-3",
    topicTag: "Preferensi Terbatas",
    title: "Hanya Menyukai Makanan Tertentu",
    situation:
      "Balita hanya mau makan ayam goreng tepung dan menolak sumber protein lain seperti ikan atau telur.",
    illustrationKey: "limited",
    options: [
      {
        id: "ch-3-a",
        text: "Melakukan food chaining bertahap, misalnya mengenalkan perkedel ikan atau telur dadar renyah dengan bentuk serupa sebelum beralih ke olahan lain.",
        isCorrect: true,
      },
      {
        id: "ch-3-b",
        text: "Membiarkan anak makan ayam goreng tepung saja pagi, siang, dan malam.",
        isCorrect: false,
      },
      {
        id: "ch-3-c",
        text: "Langsung menyembunyikan ayam dan tidak memberikannya makan sampai mau ikan.",
        isCorrect: false,
      },
    ],
    explanation:
      "[DRAFT - MENUNGGU VALIDASI] Pendekatan bertahap menjembatani rasa/tekstur yang sudah disukai menuju bahan makanan baru yang lebih beragam.",
    points: 20,
  },
  {
    id: "ch-4",
    topicTag: "Anggaran Terbatas",
    title: "Anggaran Belanja Keluarga Terbatas",
    situation:
      "Ibu ingin memenuhi gizi seimbang balita, namun harga daging sapi dan buah impor terasa terlalu mahal.",
    illustrationKey: "budget",
    options: [
      {
        id: "ch-4-a",
        text: "Memanfaatkan pangan lokal bergizi dan terjangkau seperti telur, ikan kembung/lele, tempe, tahu, bayam, pisang, dan pepaya.",
        isCorrect: true,
      },
      {
        id: "ch-4-b",
        text: "Membeli mi instan dan sosis kemasan setiap hari karena paling murah.",
        isCorrect: false,
      },
      {
        id: "ch-4-c",
        text: "Mengurangi porsi lauk menjadi kuah saja tanpa sumber protein.",
        isCorrect: false,
      },
    ],
    explanation:
      "[DRAFT - MENUNGGU VALIDASI] Pangan lokal musiman (telur, ikan lokal, tempe, tahu, sayuran hijau, buah lokal) menyediakan gizi berkualitas dengan biaya jauh lebih hemat.",
    points: 20,
  },
  {
    id: "ch-5",
    topicTag: "Makanan Baru",
    title: "Kesulitan Mengenalkan Makanan Baru",
    situation:
      "Anak langsung meludahkan makanan baru pada suapan pertama karena merasa asing dengan rasanya.",
    illustrationKey: "newfood",
    options: [
      {
        id: "ch-5-a",
        text: "Tetap tenang, menghargai respons anak, dan mengenalkan kembali makanan tersebut di lain hari dalam porsi kecil tanpa label negatif.",
        isCorrect: true,
      },
      {
        id: "ch-5-b",
        text: "Menyimpulkan anak alergi atau selamanya benci makanan tersebut setelah 1 kali coba.",
        isCorrect: false,
      },
      {
        id: "ch-5-c",
        text: "Memarahi anak karena membuang makanan.",
        isCorrect: false,
      },
    ],
    explanation:
      "[DRAFT - MENUNGGU VALIDASI] Balita sering membutuhkan paparan berkali-kali sebelum terbiasa menerima rasa dan tekstur baru.",
    points: 20,
  },
  {
    id: "ch-6",
    topicTag: "Pola Tidak Teratur",
    title: "Kebiasaan Makan Tidak Teratur",
    situation:
      "Anak sering ngemil sepanjang hari sambil bermain sehingga tidak mau makan saat jam makan keluarga tiba.",
    illustrationKey: "schedule",
    options: [
      {
        id: "ch-6-a",
        text: "Menerapkan jadwal makan terstruktur (3 makan utama + 2 selingan sehat, jeda sekitar 2–3 jam hanya air putih) dan makan bersama di meja makan.",
        isCorrect: true,
      },
      {
        id: "ch-6-b",
        text: "Mengejar anak keliling rumah sambil menyuapi sepanjang sore.",
        isCorrect: false,
      },
      {
        id: "ch-6-c",
        text: "Menyalakan televisi keras-keras agar anak tidak sadar sedang disuapi.",
        isCorrect: false,
      },
    ],
    explanation:
      "[DRAFT - MENUNGGU VALIDASI] Aturan makan terstruktur membantu sinyal lapar alami bekerja baik dan membangun kebiasaan makan sehat jangka panjang.",
    points: 20,
  },
];

export const PORTION_GUIDELINES: PortionGuideline[] = [
  {
    ageGroup: "1-2_tahun",
    category: "karbohidrat",
    recommendedPortionText: "Porsi kecil bertahap (mis. 3–4 sdm nasi lembut per makan utama) — [DRAFT]",
    referenceNote: "Menunggu konfirmasi tabel acuan porsi resmi pemilik proyek.",
  },
  {
    ageGroup: "1-2_tahun",
    category: "protein_hewani",
    recommendedPortionText: "1 potong kecil lembut / 1 butir telur — [DRAFT]",
    referenceNote: "Menunggu konfirmasi tabel acuan porsi resmi pemilik proyek.",
  },
  {
    ageGroup: "2-3_tahun",
    category: "karbohidrat",
    recommendedPortionText: "Porsi sedang anak (mis. 4–6 sdm nasi per makan utama) — [DRAFT]",
    referenceNote: "Menunggu konfirmasi tabel acuan porsi resmi pemilik proyek.",
  },
  {
    ageGroup: "3-5_tahun",
    category: "karbohidrat",
    recommendedPortionText: "Porsi bertahap mendekati 1/2 porsi dewasa — [DRAFT]",
    referenceNote: "Menunggu konfirmasi tabel acuan porsi resmi pemilik proyek.",
  },
];

export const INITIAL_MEAL_PLANS: MealPlan[] = [
  {
    id: "plan-1",
    planName: "Menu Sehat Harian Minggu Ini",
    toddlerAgeGroup: "2-3_tahun",
    updatedAt: "2026-12-12T10:00:00Z",
    items: [
      {
        id: "mpi-1",
        mealTime: "sarapan",
        foodItemId: "food-nasi",
        portionDescription: "4 sdm nasi hangat",
      },
      {
        id: "mpi-2",
        mealTime: "sarapan",
        foodItemId: "food-telur",
        portionDescription: "1 butir telur dadar lembut",
      },
      {
        id: "mpi-3",
        mealTime: "selingan_pagi",
        foodItemId: "food-pisang",
        portionDescription: "1 buah pisang matang",
      },
      {
        id: "mpi-4",
        mealTime: "makan_siang",
        foodItemId: "food-ikan",
        portionDescription: "1 potong ikan kukus tanpa duri",
      },
      {
        id: "mpi-5",
        mealTime: "makan_siang",
        foodItemId: "food-bayam",
        portionDescription: "3 sdm sayur bayam bening",
      },
    ],
  },
];

export const EDUCATIONAL_ARTICLES: EducationalArticle[] = [
  {
    id: "edu-1",
    slug: "kebutuhan-gizi-balita-usia-1-5-tahun",
    title: "Memahami Kebutuhan Gizi Balita Usia 1–5 Tahun",
    summary:
      "Ringkasan dasar mengapa usia 1–5 tahun membutuhkan ragam zat gizi makro dan mikro dalam porsi sesuai kapasitas lambung balita.",
    content: [
      "[DRAFT - MENUNGGU VALIDASI PEMILIK PROYEK] Artikel ini merupakan kerangka konten edukasi yang dapat diperbarui melalui Admin Dashboard setelah naskah resmi pemilik proyek dimasukkan.",
      "Masa balita usia 1–5 tahun merupakan periode pertumbuhan dan perkembangan pesat. Pada fase ini, ukuran lambung balita masih relatif kecil sehingga makanan perlu diberikan dalam porsi kecil namun padat gizi dan bervariasi.",
      "Orang tua perlu memperhatikan keseimbangan antara sumber energi (karbohidrat), zat pembangun (protein hewani dan nabati), serta zat pengatur (sayuran dan buah-buahan).",
    ],
    category: "kebutuhan_gizi_balita",
    sourceReference: "[Menunggu sumber referensi resmi dari Pemilik Proyek]",
    readTimeMinutes: 4,
    publishedAt: "2026-12-01",
  },
  {
    id: "edu-2",
    slug: "mengenal-5-kelompok-bahan-makanan",
    title: "Mengenal 5 Kelompok Bahan Makanan di Piring Balita",
    summary:
      "Cara praktis membedakan karbohidrat, protein hewani, protein nabati, sayuran, dan buah-buahan dari bahan lokal.",
    content: [
      "[DRAFT - MENUNGGU VALIDASI PEMILIK PROYEK] Mengenal kelompok bahan makanan membantu ibu menyusun variasi hidangan harian dengan bahan yang mudah ditemukan di pasar lokal.",
      "1. Karbohidrat: nasi, kentang, ubi, jagung, roti. 2. Protein hewani: telur, ikan, daging ayam, daging sapi. 3. Protein nabati: tempe, tahu, kacang hijau. 4. Sayuran: bayam, wortel, brokoli, labu siam. 5. Buah-buahan: pisang, pepaya, jeruk, alpukat.",
    ],
    category: "kelompok_bahan_makanan",
    sourceReference: "[Menunggu sumber referensi resmi dari Pemilik Proyek]",
    readTimeMinutes: 3,
    publishedAt: "2026-12-02",
  },
  {
    id: "edu-3",
    slug: "prinsip-gizi-seimbang-piring-balita",
    title: "Prinsip Gizi Seimbang untuk Piring Harian Balita",
    summary:
      "Menerapkan keberagaman pangan, pola makan teratur, dan kebiasaan hidup bersih dalam keseharian keluarga.",
    content: [
      "[DRAFT - MENUNGGU VALIDASI PEMILIK PROYEK] Prinsip gizi seimbang menekankan konsumsi aneka ragam makanan pokok, lauk-pauk, sayuran, dan buah disertai pembiasaan minum air putih cukup dan perilaku hidup bersih.",
    ],
    category: "prinsip_gizi_seimbang",
    sourceReference: "[Menunggu sumber referensi resmi dari Pemilik Proyek]",
    readTimeMinutes: 4,
    publishedAt: "2026-12-03",
  },
  {
    id: "edu-4",
    slug: "pentingnya-variasi-makanan-harian",
    title: "Menghadirkan Variasi Makanan agar Balita Tidak Bosan",
    summary:
      "Ide sederhana memutar jenis lauk, warna sayur, dan cara pengolahan tanpa menambah beban biaya.",
    content: [
      "[DRAFT - MENUNGGU VALIDASI PEMILIK PROYEK] Tidak ada satu jenis bahan makanan pun yang mengandung seluruh zat gizi secara lengkap. Merotasi jenis lauk dan warna sayuran membantu melengkapi asupan harian sekaligus melatih penerimaan rasa anak.",
    ],
    category: "variasi_makanan",
    sourceReference: "[Menunggu sumber referensi resmi dari Pemilik Proyek]",
    readTimeMinutes: 3,
    publishedAt: "2026-12-04",
  },
  {
    id: "edu-5",
    slug: "pemberian-makan-sesuai-tahap-usia",
    title: "Tekstur dan Jadwal Pemberian Makan Sesuai Usia",
    summary:
      "Penyesuaian tekstur makanan dan frekuensi makan utama serta selingan bagi anak usia 1–2 tahun hingga 3–5 tahun.",
    content: [
      "[DRAFT - MENUNGGU VALIDASI PEMILIK PROYEK] Kemampuan mengunyah dan koordinasi tangan balita terus berkembang dari usia 1 tahun ke 5 tahun. Tekstur makanan perlu ditingkatkan bertahap menuju makanan keluarga yang aman dan tidak berisiko tersedak.",
    ],
    category: "pemberian_makan_sesuai_usia",
    sourceReference: "[Menunggu sumber referensi resmi dari Pemilik Proyek]",
    readTimeMinutes: 4,
    publishedAt: "2026-12-05",
  },
  {
    id: "edu-6",
    slug: "mengenal-pendekatan-responsive-feeding",
    title: "Responsive Feeding: Membangun Jam Makan yang Hangat",
    summary:
      "Membaca sinyal lapar dan kenyang anak serta menciptakan suasana makan bebas paksaan dan bebas gawai.",
    content: [
      "[DRAFT - MENUNGGU VALIDASI PEMILIK PROYEK] Responsive feeding berarti orang tua menyediakan makanan sehat sesuai jadwal, sementara anak belajar mengenali rasa lapar dan kenyangnya dalam suasana penuh kasih sayang.",
    ],
    category: "responsive_feeding",
    sourceReference: "[Menunggu sumber referensi resmi dari Pemilik Proyek]",
    readTimeMinutes: 5,
    publishedAt: "2026-12-06",
  },
  {
    id: "edu-7",
    slug: "strategi-mengatasi-picky-eater",
    title: "Strategi Praktis Mengatasi Balita Picky Eater",
    summary:
      "Langkah bertahap mengenalkan makanan baru secara sabar dan konsisten tanpa memicu drama di meja makan.",
    content: [
      "[DRAFT - MENUNGGU VALIDASI PEMILIK PROYEK] Perilaku pilih-pilih makanan umum terjadi pada fase balita. Tetap sajikan makanan baru dalam porsi kecil bersama makanan kesukaan anak secara berulang dan tenang.",
    ],
    category: "mengatasi_picky_eater",
    sourceReference: "[Menunggu sumber referensi resmi dari Pemilik Proyek]",
    readTimeMinutes: 5,
    publishedAt: "2026-12-07",
  },
  {
    id: "edu-8",
    slug: "panduan-perencanaan-menu-harian-balita",
    title: "Cara Menyusun Perencanaan Menu Harian Balita",
    summary:
      "Menyusun 3 kali makan utama dan 2 kali selingan sehat secara terencana agar belanja keluarga lebih hemat.",
    content: [
      "[DRAFT - MENUNGGU VALIDASI PEMILIK PROYEK] Merencanakan menu mingguan membantu ibu memadukan bahan pangan lokal yang ada di rumah menjadi sarapan, selingan pagi, makan siang, selingan sore, dan makan malam yang seimbang.",
    ],
    category: "perencanaan_menu_harian",
    sourceReference: "[Menunggu sumber referensi resmi dari Pemilik Proyek]",
    readTimeMinutes: 4,
    publishedAt: "2026-12-08",
  },
];

export const ASSESSMENT_QUESTIONS_DRAFT: AssessmentQuestion[] = [
  {
    id: "aq-1",
    orderNumber: 1,
    questionText:
      "[DRAFT] Manakah kelompok bahan makanan yang termasuk sumber protein hewani untuk balita?",
    points: 20,
    options: [
      { id: "aq-1-a", text: "Telur ayam dan ikan kembung", isCorrect: true },
      { id: "aq-1-b", text: "Nasi putih dan kentang kukus", isCorrect: false },
      { id: "aq-1-c", text: "Bayam dan wortel", isCorrect: false },
    ],
  },
  {
    id: "aq-2",
    orderNumber: 2,
    questionText:
      "[DRAFT] Sikap mana yang mencerminkan prinsip responsive feeding saat balita menolak sayur?",
    points: 20,
    options: [
      {
        id: "aq-2-a",
        text: "Tetap menawarkan kembali di kesempatan lain dengan cara penyajian menarik tanpa memaksa",
        isCorrect: true,
      },
      {
        id: "aq-2-b",
        text: "Memaksa membuka mulut anak agar sayur cepat habis",
        isCorrect: false,
      },
      {
        id: "aq-2-c",
        text: "Memberi camilan manis tepat sebelum jam makan utama",
        isCorrect: false,
      },
    ],
  },
  {
    id: "aq-3",
    orderNumber: 3,
    questionText:
      "[DRAFT] Berapa pembagian waktu makan harian yang umumnya diterapkan pada perencana menu balita di NutriQuest?",
    points: 20,
    options: [
      {
        id: "aq-3-a",
        text: "3 kali makan utama dan 2 kali selingan (Sarapan, Selingan pagi, Makan siang, Selingan sore, Makan malam)",
        isCorrect: true,
      },
      {
        id: "aq-3-b",
        text: "1 kali makan utama saja pada malam hari",
        isCorrect: false,
      },
      {
        id: "aq-3-c",
        text: "Selingan bebas setiap 30 menit tanpa jadwal makan utama",
        isCorrect: false,
      },
    ],
  },
  {
    id: "aq-4",
    orderNumber: 4,
    questionText:
      "[DRAFT] Jika anggaran keluarga terbatas, kombinasi pangan lokal mana yang paling baik untuk memenuhi kebutuhan protein balita?",
    points: 20,
    options: [
      {
        id: "aq-4-a",
        text: "Telur ayam, ikan lokal, tempe, dan tahu",
        isCorrect: true,
      },
      {
        id: "aq-4-b",
        text: "Minuman berperisa dan kerupuk saja",
        isCorrect: false,
      },
      {
        id: "aq-4-c",
        text: "Teh manis hangat setiap pagi",
        isCorrect: false,
      },
    ],
  },
  {
    id: "aq-5",
    orderNumber: 5,
    questionText:
      "[DRAFT] Mengapa variasi warna dan jenis makanan penting dalam piring makan balita?",
    points: 20,
    options: [
      {
        id: "aq-5-a",
        text: "Membantu melengkapi ragam zat gizi serta melatih anak mengenal berbagai rasa dan tekstur",
        isCorrect: true,
      },
      {
        id: "aq-5-b",
        text: "Agar anak hanya mau makan satu jenis lauk tertentu",
        isCorrect: false,
      },
      {
        id: "aq-5-c",
        text: "Supaya porsi nasi harus selalu sangat besar",
        isCorrect: false,
      },
    ],
  },
];

export const SKILL_INDICATORS: SkillIndicator[] = [
  {
    id: "ind-1",
    indicatorName: "Kemampuan mengidentifikasi kebutuhan makan balita",
    description:
      "Peserta mampu mengenali karakteristik usia balita dan menyesuaikan jenis/tekstur makanan.",
    maxScale: 4,
    scaleLabels: ["1 - Perlu Bimbingan", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
  },
  {
    id: "ind-2",
    indicatorName: "Kemampuan mengklasifikasikan kelompok bahan makanan",
    description:
      "Peserta mampu membedakan karbohidrat, protein hewani, protein nabati, sayuran, dan buah.",
    maxScale: 4,
    scaleLabels: ["1 - Perlu Bimbingan", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
  },
  {
    id: "ind-3",
    indicatorName: "Kemampuan menyusun komposisi piring seimbang",
    description:
      "Peserta mampu memadukan kelompok bahan pangan dalam satu sajian piring balita.",
    maxScale: 4,
    scaleLabels: ["1 - Perlu Bimbingan", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
  },
  {
    id: "ind-4",
    indicatorName: "Kemampuan memecahkan masalah makan balita",
    description:
      "Peserta mampu memilih strategi responsive feeding dalam menghadapi picky eater atau penolakan makan.",
    maxScale: 4,
    scaleLabels: ["1 - Perlu Bimbingan", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
  },
  {
    id: "ind-5",
    indicatorName: "Kemampuan menyusun rencana menu harian balita",
    description:
      "Peserta mampu menyusun jadwal 5 waktu makan dengan variasi bahan pangan yang tersedia.",
    maxScale: 4,
    scaleLabels: ["1 - Perlu Bimbingan", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
  },
];

export const MOCK_PARTICIPANTS_FOR_STAFF: StaffParticipantSummary[] = [
  {
    id: "part-1",
    profileId: "profile-1",
    participantCode: "NQ-2026-001",
    fullName: "Ibu Siti Rahmawati",
    toddlerAgeGroup: "2-3_tahun" as const,
    completedLevels: 4,
    totalPoints: 340,
    preTestScore: 60,
    postTestScore: 85,
  },
  {
    id: "part-2",
    profileId: "profile-2",
    participantCode: "NQ-2026-002",
    fullName: "Ibu Dewi Lestari",
    toddlerAgeGroup: "1-2_tahun" as const,
    completedLevels: 5,
    totalPoints: 460,
    preTestScore: 65,
    postTestScore: 95,
  },
  {
    id: "part-3",
    profileId: "profile-3",
    participantCode: "NQ-2026-003",
    fullName: "Ibu Rina Kusuma",
    toddlerAgeGroup: "3-5_tahun" as const,
    completedLevels: 2,
    totalPoints: 180,
    preTestScore: 55,
    postTestScore: null,
  },
  {
    id: "part-4",
    profileId: "profile-4",
    participantCode: "NQ-2026-004",
    fullName: "Ibu Maya Putri",
    toddlerAgeGroup: "2-3_tahun" as const,
    completedLevels: 3,
    totalPoints: 260,
    preTestScore: 70,
    postTestScore: 90,
  },
];

export const INITIAL_SKILL_RECORDS: SkillAssessmentRecord[] = [
  {
    id: "sa-1",
    participantId: "part-1",
    participantName: "Ibu Siti Rahmawati",
    participantCode: "NQ-2026-001",
    facilitatorName: "Bidan Ratna Sari",
    totalScore: 17,
    maxPossibleScore: 20,
    notes: "Ibu sangat antusias menyusun piring dengan bahan pangan lokal.",
    assessedAt: "2026-12-10T09:30:00Z",
    items: [
      { indicatorId: "ind-1", indicatorName: SKILL_INDICATORS[0]!.indicatorName, score: 4 },
      { indicatorId: "ind-2", indicatorName: SKILL_INDICATORS[1]!.indicatorName, score: 4 },
      { indicatorId: "ind-3", indicatorName: SKILL_INDICATORS[2]!.indicatorName, score: 3 },
      { indicatorId: "ind-4", indicatorName: SKILL_INDICATORS[3]!.indicatorName, score: 3 },
      { indicatorId: "ind-5", indicatorName: SKILL_INDICATORS[4]!.indicatorName, score: 3 },
    ],
  },
];
