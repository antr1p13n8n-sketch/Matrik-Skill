import { SkillCategory, SkillDefinition } from '../types/skills';
import { INITIAL_BENCHMARK_TARGETS } from './initialData';

export interface CompetencyDetailContent {
  detailedExplanation: string;
  levelCriteria: Record<1 | 2 | 3 | 4 | 5, string>;
  deliverables: string[];
}

export const COMPETENCY_DETAIL_MAP: Record<string, CompetencyDetailContent> = {
  cad_solid_modeling: {
    detailedExplanation:
      'Kompetensi pemodelan padat parametrik 3D mencakup arsitektur desain berbasis fitur (feature-based modeling) dengan SolidWorks, PTC Creo, atau Siemens NX. Insinyur harus mampu membangun master model dan top-down assembly yang tangguh terhadap revisi desain (zero rebuild errors), mengelola sketsa berelasi penuh (fully defined sketches), menerapkan konfigurasi keluarga komponen, serta mengoptimalkan performa assembly besar (large assembly management). Kesalahan struktur feature tree atau referensi eksternal yang rapuh dapat memicu kegagalan gambar kerja saat fase produksi.',
    levelCriteria: {
      1: 'Mampu membuat part 3D sederhana (extrude, revolve, fillet) dengan bantuan instruksi langkah demi langkah.',
      2: 'Mampu memodelkan komponen manufaktur tunggal dan sub-assembly kecil secara parametrik tanpa error relasi.',
      3: 'Menguasai top-down assembly, konfigurasi tabel desain, sheet metal/weldments, dan merilis model siap produksi secara mandiri.',
      4: 'Merancang arsitektur skeleton/master model kompleks, mengatasi circular reference, serta mengaudit kualitas model CAD tim.',
      5: 'Menetapkan standar template CAD perusahaan, otomasi desain berbasis API/iLogic/DriveWorks, dan membimbing kandidat CSWP/CSWE.',
    },
    deliverables: [
      'File Master Model 3D (.SLDPRT/.SLDASM) dengan seluruh sketsa fully defined tanpa warning',
      'Struktur Assembly Tree terstandarisasi dan bebas tabrakan geometris (Interference Check = 0)',
      'Paket gambar kerja 2D asosiatif lengkap dengan Bill of Materials (BOM) dan tabel revisi',
    ],
  },
  cad_gdt_asme: {
    detailedExplanation:
      'Geometric Dimensioning & Tolerancing (GD&T) berdasarkan ASME Y14.5-2018 dan ISO 1101 adalah bahasa teknik presisi untuk mendefinisikan geometri fungsional komponen agar pasti dapat dirakit dan berfungsi sesuai rancangan. Mencakup penetapan Datum Reference Frame (DRF 3-2-1), kontrol bentuk (flatness, cylindricity), orientasi (perpendicularity, parallelism), lokasi (true position), runout, serta penggunaan modifier MMC/LMC untuk memaksimalkan batas toleransi manufaktur tanpa mengorbankan fungsi rakitan.',
    levelCriteria: {
      1: 'Mengenali 14 simbol GD&T dasar dan perbedaan toleransi ukuran linear dengan toleransi geometrik.',
      2: 'Mampu membaca Feature Control Frame pada gambar kerja standar dan menerapkan datum dasar untuk komponen sederhana.',
      3: 'Menetapkan skema datum fungsional (A-B-C), true position, profile of a surface, dan modifier MMC pada gambar produksi secara mandiri.',
      4: 'Mengaudit skema GD&T lintas sub-assembly kritis, menentukan strategi inspeksi CMM, dan memvalidasi gauge/fixture fungsional.',
      5: 'Otoritas utama standar ASME Y14.5 divisi, menyusun pedoman GD&T korporat, dan menjadi arbitrator antara R&D, CNC Shop, dan QA.',
    },
    deliverables: [
      'Gambar teknik Production Release yang mematuhi skema datum ASME Y14.5-2018 secara utuh',
      'Rencana inspeksi CMM & desain functional gauge berbasis bonus tolerance MMC',
      'Laporan Review & Koreksi GD&T untuk gambar kerja vendor manufaktur',
    ],
  },
  cad_tolerance_stackup: {
    detailedExplanation:
      'Analisis akumulasi toleransi (Tolerance Stack-up) menjamin celah (clearance), interferensi (press-fit), dan fungsi mekanisme tetap terpenuhi ketika puluhan komponen dirakit dengan variasi manufaktur nyata. Meliputi metode Worst-Case (100% jaminan rakitan), Root Sum Square (RSS) berbasis distribusi normal 3-sigma/6-sigma, serta simulasi Monte Carlo 3D untuk mekanisme kompleks. Kompetensi ini mencegah komponen macet di lini perakitan atau pembengkakan biaya akibat toleransi terlalu ketat.',
    levelCriteria: {
      1: 'Memahami konsep batas atas/bawah ukuran, clearance fit, transition fit, dan interference fit (ISO 286).',
      2: 'Mampu menyusun loop toleransi 1D metode Worst-Case pada rakitan linear hingga 4 komponen.',
      3: 'Melakukan analisis RSS dan Worst-Case multi-komponen serta merekomendasikan penyesuaian toleransi demi efisiensi biaya CNC.',
      4: 'Menjalankan simulasi stack-up 3D (CETOL/3DCS/Monte Carlo) termasuk pergeseran datum dan deviasi geometris GD&T.',
      5: 'Merumuskan kebijakan kapabilitas proses Cpk berbasis data inspeksi produksi dan memimpin optimasi desain toleransi strategis.',
    },
    deliverables: [
      'Spreadsheet / Laporan Analisis Loop Toleransi 1D (Worst-Case & RSS) dengan Cpk target',
      'Model simulasi Monte Carlo 3D untuk mekanisme presisi tinggi atau sealing interface',
      'Rekomendasi Engineering Change Notice (ECN) pelonggaran toleransi untuk penurunan biaya produksi',
    ],
  },
  cad_dfm_dfa: {
    detailedExplanation:
      'Design for Manufacturing & Assembly (DFM/DFA) mengintegrasikan kendala proses produksi langsung sejak tahap konsep agar komponen mudah dibuat, cepat dirakit, minim cacat, dan ekonomis. Mengacu pada metode Boothroyd-Dewhurst untuk reduksi jumlah part, penyederhanaan arah perakitan (top-down Z-axis assembly), pencegahan salah pasang (poka-yoke), akses kunci/perkakas, radius sudut dalam CNC, sudut kemiringan cetakan (draft angle), dan ketebalan dinding seragam.',
    levelCriteria: {
      1: 'Memahami aturan dasar manufaktur seperti menghindari undercut sederhana dan memastikan akses baut perakitan.',
      2: 'Menerapkan checklist DFM dasar (radius internal CNC, ketebalan plat minimum, draft angle) pada komponen yang dirancang.',
      3: 'Mengurangi jumlah komponen dan waktu perakitan melalui integrasi fitur, desain poka-yoke, dan tinjauan bersama tim produksi.',
      4: 'Memimpin lokakarya DFA/Value Engineering sistem lengkap dengan analisis biaya per part dan waktu siklus perakitan.',
      5: 'Menetapkan standar DFM lintas teknologi (CNC, casting, sheet metal, injection molding) sebagai syarat gerbang rilis desain (Design Gate).',
    },
    deliverables: [
      'Laporan Skor Efisiensi DFA & Pengurangan Part Count (Before vs After)',
      'Checklist Verifikasi DFM yang ditandatangani bersama Manufacturing & Tooling Engineer',
      'Dokumen analisis estimasi biaya manufaktur (Should-Cost Analysis)',
    ],
  },
  fea_static_stress: {
    detailedExplanation:
      'Analisis Tegangan Statis & Lendutan menggunakan Finite Element Analysis (Ansys Mechanical / Abaqus) memverifikasi kekuatan struktur terhadap beban statis, tekanan internal, dan beban termal. Mencakup penyederhanaan geometri (defeaturing), kualitas elemen mesh (skewness, aspect ratio), studi konvergensi mesh (mesh independence), pemodelan kontak (bonded, frictionless, frictional), penerapan kondisi batas realistis tanpa over-constraint, serta evaluasi tegangan Von Mises, Principal Stress, dan Faktor Keamanan (Safety Factor) terhadap verifikasi analitis manual.',
    levelCriteria: {
      1: 'Memahami konsep tegangan normal/geser, hukum Hooke, kriteria luluh Von Mises, dan menjalankan simulasi statis linear tutorial.',
      2: 'Mampu membuat model FEA komponen tunggal, mengatur tumpuan & beban sederhana, serta membaca kontur tegangan dan defleksi.',
      3: 'Melakukan mesh convergence study, memodelkan kontak multi-body, baut pre-load, dan memverifikasi hasil FEA dengan rumus analitis.',
      4: 'Menangani analisis nonlinier (kontak gesek besar, plastisitas material, large deflection), mengevaluasi singularitas tegangan secara tepat.',
      5: 'Menetapkan metodologi standar validasi FEA perusahaan, mengaudit laporan FEA kritis, dan mengkalibrasi model hingga deviasi uji fisik ≤ 5%.',
    },
    deliverables: [
      'Laporan FEA lengkap (asumsi beban, boundary conditions, mesh convergence plot, sanity check manual)',
      'Evaluasi Safety Factor berdasarkan kekuatan luluh (yield) dan batas tekuk (buckling) struktur',
      'Rekomendasi penguatan struktur / optimasi topologi untuk pengurangan massa',
    ],
  },
  fea_modal_vibration: {
    detailedExplanation:
      'Dinamika Getaran & Analisis Modal bertujuan mengidentifikasi frekuensi natural dan mode shape struktur agar terhindar dari resonansi berbahaya akibat putaran mesin, aliran fluida, atau guncangan transportasi. Meliputi pre-stressed modal analysis, harmonic response, random vibration (Power Spectral Density / PSD), transient shock response, serta korelasi terhadap pengujian shaker table atau hammer impact modal test sesuai klasifikasi getaran mesin ISO 10816 / ISO 20816.',
    levelCriteria: {
      1: 'Memahami konsep frekuensi natural, redaman (damping), dan bahaya fenomena resonansi pada komponen berputar.',
      2: 'Mampu menjalankan ekstraksi frekuensi natural (Free-Free & Fixed Modal Analysis) pada komponen tunggal di Ansys.',
      3: 'Melakukan analisis harmonic dan random vibration PSD serta memodifikasi kekakuan struktur untuk memisahkan frekuensi eksitasi ≥ 20%.',
      4: 'Mengintegrasikan rotor dynamics (Campbell diagram, critical speed), transmissibility isolator getaran, dan korelasi uji shaker.',
      5: 'Pakar diagnostik getaran kompleks dan peredaman struktural aktif/pasif untuk peralatan kecepatan tinggi dan dirgantara.',
    },
    deliverables: [
      'Laporan Ekstraksi Mode Shape & Campbell Diagram dengan margin separasi resonansi',
      'Simulasi Random Vibration (3-sigma RMS stress) & Shock Response Spectrum',
      'Laporan korelasi data eksperimen accelerometer/modal impact hammer terhadap FEA',
    ],
  },
  fea_fatigue_durability: {
    detailedExplanation:
      'Analisis Kelelahan Material & Umur Pakai (Fatigue & Durability) memprediksi umur struktur terhadap beban siklik berulang jauh di bawah kekuatan luluh statis. Mencakup pendekatan Stress-Life (S-N Curve, koreksi tegangan rata-rata Goodman/Gerber/Soderberg, High-Cycle Fatigue), Strain-Life (E-N Coffin-Manson untuk Low-Cycle Fatigue), aturan kerusakan kumulatif Palmgren-Miner dari spektrum beban waktu nyata (Rainflow Cycle Counting), serta efek konsentrasi tegangan takik (Kf) dan kekasaran permukaan sesuai ASTM E466 / BS 7608.',
    levelCriteria: {
      1: 'Memahami perbedaan kegagalan statis vs kelelahan (fatigue), batas ketahanan (endurance limit), dan pengaruh takik tajam.',
      2: 'Mampu menghitung umur fatigue komponen sederhana menggunakan kurva S-N dan faktor koreksi Marin dasar.',
      3: 'Melaksanakan simulasi Fatigue Tool berbasis FEA (Goodman/Mean Stress) termasuk spektrum pembebanan variabel dan lasan (weld fatigue).',
      4: 'Menggunakan pendekatan Strain-Life (E-N) untuk area plastis lokal, Rainflow counting data lapangan, dan analisis propagasi retak dasar.',
      5: 'Merancang program Accelerated Life Testing (ALT) dan menandatangani sertifikasi umur struktur kritis berstandar dirgantara/ASME.',
    },
    deliverables: [
      'Laporan Prediksi Siklus Hidup (Fatigue Life Contour & Damage Ratio Miner Rule)',
      'Hasil Rainflow Cycle Counting dari spektrum beban operasional lapangan',
      'Rekomendasi detail pengurangan stress concentration (shot peening, fillet radius, weld profile)',
    ],
  },
  cfd_heat_transfer: {
    detailedExplanation:
      'Perpindahan Panas Konjugat & Manajemen Termal memodelkan interaksi perpindahan kalor konduksi padat, konveksi paksa/alami, dan radiasi dalam satu sistem terpadu. Sangat krusial untuk desain heat sink, liquid cold plate, penukar kalor (heat exchanger), casing elektronika daya, serta manajemen termal ruang mesin agar komponen tidak mengalami overheating atau tegangan termal berlebih.',
    levelCriteria: {
      1: 'Memahami persamaan dasar konduksi Fourier, konveksi Newton, radiasi Stefan-Boltzmann, dan resistansi termal rangkaian.',
      2: 'Mampu menghitung kebutuhan luas sirip pendingin dasar dan menjalankan simulasi steady-state thermal konduksi di CAD/FEA.',
      3: 'Membangun simulasi Conjugate Heat Transfer (CHT) lengkap antara fluida pendingin dan bodi padat serta mengevaluasi penurunan suhu.',
      4: 'Mengoptimalkan geometri micro-channel cold plate, two-phase cooling, dan memetakan tegangan akibat ekspansi termal (thermo-mechanical).',
      5: 'Merancang arsitektur manajemen termal sistem terintegrasi dan memvalidasi korelasi simulasi terhadap thermal imaging/thermocouple.',
    },
    deliverables: [
      'Peta Distribusi Temperatur 3D & Heat Flux Budget seluruh subsistem',
      'Perhitungan analitis efektivitas heat exchanger (NTU / LMTD) dan resistansi termal',
      'Laporan uji chamber termal dan korelasi sensor termokopel terhadap model CHT',
    ],
  },
  cfd_fluid_dynamics: {
    detailedExplanation:
      'Computational Fluid Dynamics (CFD) menggunakan Ansys Fluent / CFX / OpenFOAM untuk menyelesaikan persamaan Navier-Stokes secara numerik guna menganalisis aliran internal (katup, manifold, pompa, pipa) maupun eksternal (aerodinamika, drag/lift). Menuntut penguasaan kualitas mesh lapisan batas (inflation layer & nilai target y+), pemilihan model turbulensi yang tepat (k-epsilon, k-omega SST, LES), keseimbangan massa-momentum (residual & monitor convergence), serta evaluasi pressure drop dan kavitasi.',
    levelCriteria: {
      1: 'Memahami konsep bilangan Reynolds, aliran laminar vs turbulen, persamaan kontinuitas, dan prinsip Bernoulli.',
      2: 'Mampu menyiapkan domain volume fluida (fluid extraction) dan menjalankan simulasi aliran pipa sederhana.',
      3: 'Menguasai pembuatan boundary layer mesh (y+ terkontrol), pemilihan model k-omega SST, dan analisis pressure drop/koefisien aliran Cv.',
      4: 'Menjalankan simulasi multifasa (kavitasi/VOF), mesin turbo berputar (MRF/Sliding Mesh), dan aliran kompresibel kecepatan tinggi.',
      5: 'Otoritas simulasi CFD tingkat lanjut; menyusun standar metodologi turbulensi dan mengkorelasikan data wind tunnel / flow bench.',
    },
    deliverables: [
      'Laporan CFD berisi analisis kualitas mesh (y+, orthogonal quality), kurva konvergensi mass imbalance < 0.1%',
      'Visualisasi streamline kecepatan, kontur tekanan, dan kurva karakteristik ΔP vs Flow Rate',
      'Laporan validasi uji aliran fisik (flow bench / pitot tube)',
    ],
  },
  mfg_material_selection: {
    detailedExplanation:
      'Pemilihan Material & Metalurgi Terapan berfokus pada penentuan material logam (baja karbon, baja paduan, stainless steel, paduan aluminium/titanium), polimer teknik, dan komposit menggunakan pendekatan sistematis Ashby Chart berdasarkan rasio kekuatan-berat, ketangguhan retak, ketahanan korosi/kimia, suhu kerja, dan biaya. Mencakup spesifikasi perlakuan panas (annealing, quenching & tempering, carburizing, anodizing) serta identifikasi mekanisme kerusakan material.',
    levelCriteria: {
      1: 'Mengenali keluarga material teknik umum (Al 6061, AISI 304/316, AISI 4140, ABS/Nylon) dan sifat mekanik dasarnya.',
      2: 'Mampu membaca lembar data material (datasheet) dan memilih material standar untuk beban statis serta lingkungan non-korosif.',
      3: 'Menggunakan metode Ashby & standar ASTM untuk menyeimbangkan kekuatan, kekakuan, korosi galvanik, perlakuan panas, dan harga.',
      4: 'Menentukan spesifikasi heat treatment, pelapisan permukaan (hard chrome, nitriding), serta menginvestigasi kegagalan metalografi.',
      5: 'Merumuskan standar material korporat, menyetujui substitusi material strategis (supply chain alternative), dan audit vendor foundry/heat-treat.',
    },
    deliverables: [
      'Matriks Keputusan Pemilihan Material (Ashby Trade-off & Compatibility Table)',
      'Spesifikasi Material & Heat Treatment Callout pada gambar kerja beserta sertifikat Mill Test (EN 10204 3.1)',
      'Laporan analisis kegagalan material (mikrostruktur, fraktografi, uji kekerasan HRC/HV)',
    ],
  },
  mfg_cnc_tooling: {
    detailedExplanation:
      'Pemesinan CNC & Desain Perkakas (Jig & Fixture) menjembatani desain virtual menjadi komponen presisi di bengkel produksi melalui pemesinan milling 3-axis/5-axis dan turning. Mencakup penentuan urutan setup pemesinan, pemilihan alat potong, perhitungan kecepatan potong dan pemakanan (feeds & speeds), perancangan jig/fixture pencekaman kaku berbasis prinsip locator 3-2-1 tanpa distorsi komponen, serta pengendalian kekasaran permukaan (Ra/Rz).',
    levelCriteria: {
      1: 'Memahami operasi dasar bubut (turning), frais (milling), pengeboran, dan keterbatasan jangkauan pahat standar.',
      2: 'Mampu merancang komponen ramah pemesinan CNC 3-axis dengan pemilihan toleransi dan kekasaran permukaan Ra yang realistis.',
      3: 'Merancang fixture pencekaman sederhana, menentukan urutan datum proses pemesinan, dan menyimulasikan lintasan pahat CAM dasar.',
      4: 'Merancang fixture presisi multi-axis (4/5-axis) hidraulik/pneumatik, mengoptimalkan parameter pemotongan anti-chatter, dan mengaudit CAM.',
      5: 'Pakar manufaktur presisi tinggi; menyusun strategi otomasi sel CNC, optimasi waktu siklus mass production, dan standar perkakas.',
    },
    deliverables: [
      'Model & Gambar Kerja Assembly Jig/Fixture dengan skema locator & clamping force calculation',
      'Process Sheet / Routing Pemesinan CNC beserta daftar kebutuhan cutting tools standar',
      'Laporan First Article Inspection (FAI AS9102) hasil pemesinan perdana',
    ],
  },
  mfg_sheetmetal_plastics: {
    detailedExplanation:
      'Fabrikasi Plat Logam & Cetakan Injeksi Plastik mencakup perancangan komponen produksi massal berbasis lembaran logam (laser cutting, turret punching, press brake bending dengan K-factor dan bend deduction DIN 6935, stamping/deep drawing) maupun komponen plastik cetakan injeksi (penempatan parting line, gate, ejector pin, living hinge, boss/rib ratio untuk mencegah sink mark, warp, dan air trap via Moldflow).',
    levelCriteria: {
      1: 'Memahami parameter dasar tekukan plat (radius tekuk minimum) dan konsep cetakan dua belah (core & cavity) plastik.',
      2: 'Mampu membuat flat pattern plat logam di CAD menggunakan K-factor standar serta mendesain box plastik sederhana dengan draft.',
      3: 'Merancang enclosure plat kompleks (hem, gusset, louver, PEM fastener) serta komponen plastik dengan rib/boss sesuai aturan rasio ketebalan.',
      4: 'Menjalankan simulasi Moldflow (fill, pack, warp, cooling) dan berkolaborasi memodifikasi desain cetakan bersama pembuat mold.',
      5: 'Pakar desain produksi volume tinggi; menentukan spesifikasi progressive die stamping dan multi-cavity hot-runner injection mold.',
    },
    deliverables: [
      'File DXF Flat Pattern terverifikasi bend table bengkel fabrikasi',
      'Laporan analisis DFM Cetakan Injeksi / Simulasi Moldflow (Fill time, Weld lines, Warpage)',
      'Laporan uji coba sampel cetakan (T0 / T1 Trial Report) dan daftar koreksi mold',
    ],
  },
  mech_actuators_sensors: {
    detailedExplanation:
      'Integrasi Aktuator, Motor Listrik & Sensor Industri mencakup pemilihan dan perhitungan sizing penggerak mekanikal (motor servo AC, stepper, BLDC, gearbox planetary, ball screw, timing belt) berdasarkan profil gerak, inersia beban, torsi puncak, dan efisiensi transmisi. Disertai integrasi sensor industri (rotary encoder, load cell, LVDT, proximity, limit switch, thermocouple) dengan pemetaan sinyal I/O dan keandalan pengkabelan mekanikal.',
    levelCriteria: {
      1: 'Mengenali jenis motor (AC/DC/Servo/Stepper) serta fungsi dasar sensor posisi dan beban industri.',
      2: 'Mampu menghitung rasio reduksi gearbox dan memilih sensor switch/proximity dasar sesuai jarak deteksi dan tegangan kerja.',
      3: 'Melakukan sizing torsi-kecepatan-inersia (torque-speed curve) lengkap untuk sistem gerak linier/rotari serta integrasi feedback encoder.',
      4: 'Merancang arsitektur motion multi-axis tersinkronisasi, menghitung akurasi repeatability sistem, dan mengatasi gangguan sinyal/backlash.',
      5: 'Arsitek sistem mekatronika utama; menetapkan standar pemilihan penggerak presisi dan integrasi sensor keselamatan berstandar industri.',
    },
    deliverables: [
      'Perhitungan Motor & Gearbox Sizing (Inersia refleksi, RMS torque, Peak torque, Duty cycle)',
      'Skema Interkoneksi Sensor & Daftar I/O Mekatronika beserta mounting bracket tahan getaran',
      'Laporan komisioning uji akurasi gerak, kecepatan, dan repeatability sistem',
    ],
  },
  mech_pneumatics_hydraulics: {
    detailedExplanation:
      'Sistem Pneumatik & Tenaga Hidrolik mencakup perancangan sirkuit tenaga fluida berstandar diagram skematik ISO 1219-1. Meliputi pemilihan kompresor, FRL (Filter-Regulator-Lubricator), pompa hidrolik, katup proporsional/arah, silinder aktuator, perhitungan gaya dorong dan kecepatan langkah (flow rate vs bore diameter), pencegahan pressure spike dengan akumulator, analisis panas oli hidrolik, serta fitur keselamatan gagal-aman (fail-safe load holding).',
    levelCriteria: {
      1: 'Mengenali simbol dasar silinder, katup 3/2 atau 5/2, dan perbedaan karakteristik udara tekan (pneumatik) vs oli bertekanan (hidrolik).',
      2: 'Mampu menghitung gaya dorong silinder standar (F = P × A) dan membaca diagram rangkaian pneumatik dasar.',
      3: 'Menyusun skematik ISO 1219-1 lengkap, menentukan ukuran selang/manifold, kebutuhan kompresor/pompa, dan urutan katup kontrol.',
      4: 'Merancang sirkuit hidrolik proporsional/servo bertekanan tinggi dengan katup penyeimbang beban (counterbalance), akumulator, dan analisis termal oli.',
      5: 'Pakar sistem tenaga fluida industri berat; mengaudit keselamatan sirkuit hidrolik bertekanan tinggi dan troubleshooting kavitasi/kebocoran kronis.',
    },
    deliverables: [
      'Diagram Skematik Rangkaian Pneumatik/Hidrolik lengkap sesuai simbol ISO 1219-1',
      'Bill of Materials komponen fluida beserta lembar kalkulasi tekanan kerja, debit (LPM), dan daya pompa',
      'Prosedur uji tekanan hidrostatik, flushing oli (ISO 4406), dan uji kebocoran sistem',
    ],
  },
  mech_plc_automation: {
    detailedExplanation:
      'Pemrograman PLC & Kontrol Industri berbasis standar IEC 61131-3 (Ladder Logic, Structured Text, Function Block) menghubungkan mekanisme mesin dengan logika otomasi yang aman dan andal. Mencakup pemetaan arsitektur state machine (Init, Auto, Manual, Homing, E-Stop/Fault), komunikasi fieldbus industri (Modbus, Profinet, EtherCAT), integrasi HMI, serta interlock keselamatan perangkat keras/lunak.',
    levelCriteria: {
      1: 'Memahami prinsip logika dasar digital (AND/OR/Latch), kontak NO/NC, serta alur kerja input-proses-output pada PLC.',
      2: 'Mampu membaca program Ladder Logic sederhana dan melakukan monitoring I/O untuk diagnosa gangguan sensor/aktuator.',
      3: 'Menulis program urutan sekuensial (state machine) di TIA Portal / Studio 5000 lengkap dengan mode manual, auto, dan alarm handling.',
      4: 'Mengintegrasikan kontrol PID, komunikasi EtherCAT/Profinet ke servo drive/VFD, antarmuka HMI, serta blok fungsi Safety PLC.',
      5: 'Arsitek sistem otomasi pabrik; merancang standar kerangka pemrograman PLC korporat, integrasi SCADA/MES, dan validasi Factory Acceptance Test.',
    },
    deliverables: [
      'Dokumen Urutan Operasi Mesin (Sequence of Operation / State Diagram) & Tabel Alokasi I/O',
      'Arsip program PLC & HMI terstruktur lengkap dengan komentar dan manajemen fault recovery',
      'Protokol & Laporan Hasil Pengujian Factory Acceptance Test (FAT) / Site Acceptance Test (SAT)',
    ],
  },
  qual_fmea_risk: {
    detailedExplanation:
      'Design & Process Failure Mode and Effects Analysis (DFMEA/PFMEA) berstandar AIAG-VDA merupakan metode proaktif sistematis untuk mengidentifikasi potensi kegagalan desain atau proses manufaktur sebelum produk diproduksi massal. Insinyur harus mampu memetakan Function Tree, Failure Chain (Effect-Mode-Cause), menetapkan peringkat Severity, Occurrence, Detection, menghitung Action Priority (AP), serta merancang tindakan pencegahan dan deteksi yang efektif.',
    levelCriteria: {
      1: 'Memahami tujuan FMEA dan arti parameter Severity (S), Occurrence (O), serta Detection (D).',
      2: 'Berpartisipasi sebagai kontributor teknis dalam menyusun daftar mode kegagalan komponen yang dirancangnya.',
      3: 'Menyusun dokumen DFMEA tingkat sub-assembly sesuai struktur 7 langkah AIAG-VDA dan menurunkan Action Priority tinggi melalui revisi desain.',
      4: 'Memimpin sesi DFMEA/PFMEA lintas departemen untuk sistem kompleks serta mengintegrasikan Special Characteristics (CC/SC) ke Control Plan.',
      5: 'Master Fasilitator FMEA & keandalan korporat; menyusun pustaka FMEA generik dan mengaudit kepatuhan manajemen risiko proyek.',
    },
    deliverables: [
      'Dokumen DFMEA / PFMEA 7-Langkah AIAG-VDA lengkap dengan bukti penutupan Action Priority High',
      'Matriks Karakteristik Khusus (Critical / Significant Characteristics) yang terhubung ke gambar kerja',
      'Laporan Root Cause Analysis (8D / Fishbone) bila ditemukan insiden kualitas di lapangan',
    ],
  },
  qual_lab_testing: {
    detailedExplanation:
      'Pengujian Fisik & Instrumentasi Lab memverifikasi performa aktual prototipe melalui pengujian eksperimental terkontrol dan akuisisi data (DAQ) kecepatan tinggi menggunakan LabVIEW / Dewesoft. Meliputi pemasangan strain gauge untuk mengukur regangan riil, load cell, akselerometer, uji siklus termal di environmental chamber, uji getaran shaker table, kalibrasi sensor tertelusur, serta pengolahan sinyal untuk membandingkan hasil eksperimen terhadap prediksi simulasi.',
    levelCriteria: {
      1: 'Memahami prinsip kerja sensor uji dasar (strain gauge, termokopel, load cell) dan aturan keselamatan laboratorium uji.',
      2: 'Mampu membantu setup rig pengujian, mencatat data pembacaan instrumen, dan merangkum grafik dasar hasil uji.',
      3: 'Merancang prosedur uji (Test Plan), memasang dan mengkalibrasi sensor DAQ, serta menjalankan pengujian validasi secara mandiri.',
      4: 'Menganalisis sinyal domain frekuensi (FFT), menghitung ketidakpastian pengukuran, dan merekonsiliasi penyimpangan antara uji fisik dan FEA/CFD.',
      5: 'Kepala Lab Validasi & Metrologi; merancang bangku uji otomatis kustom (HIL/Endurance Rig) sesuai standar sertifikasi ISO/IEC 17025.',
    },
    deliverables: [
      'Dokumen Design Verification Plan & Report (DVP&R) dengan kriteria lulus/gagal terukur',
      'Rekaman data mentah DAQ, skrip pemrosesan sinyal (FFT/filtering), dan sertifikat kalibrasi alat uji',
      'Laporan Korelasi Simulasi vs Pengujian Fisik dengan analisis deviasi persentase error',
    ],
  },
  std_asme_pressure: {
    detailedExplanation:
      'Kode Bejana Tekan & Perpipaan Proses mengacu pada ASME Boiler and Pressure Vessel Code (BPVC) Section VIII Div 1/2 serta ASME B31.3 untuk menjamin keselamatan peralatan bertekanan tinggi dan temperatur ekstrem. Mencakup perhitungan ketebalan dinding shell dan head (torispherical/ellipsoidal), desain nozzle reinforcement, pemilihan kelas flensa ASME B16.5, analisis tegangan ekspansi termal perpipaan (CAESAR II), serta spesifikasi uji hidrostatik dan NDT (RT/UT).',
    levelCriteria: {
      1: 'Memahami definisi desain tekanan (MAWP), suhu desain, allowance korosi, serta klasifikasi pipa & flensa standar.',
      2: 'Mampu menghitung ketebalan dinding pipa/silinder tipis dasar serta memilih rating flensa dan gasket sesuai katalog ASME B16.5.',
      3: 'Melakukan perhitungan komponen bejana tekan ASME VIII Div 1 (shell, head, bukaan nozzle) dan analisis fleksibilitas pipa sederhana.',
      4: 'Menangani analisis tegangan detail (Design by Analysis ASME VIII Div 2), skenario beban angin/gempa, dan audit MDR (Manufacturer Data Report).',
      5: 'Otoritas Peninjau Kode ASME perusahaan; menandatangani dokumen kalkulasi resmi untuk sertifikasi pihak ketiga / Authorized Inspector.',
    },
    deliverables: [
      'Laporan Kalkulasi Mekanikal Bejana Tekan (PV Elite / Compress) sesuai ASME BPVC Section VIII',
      'Laporan Analisis Tegangan Perpipaan (Pipe Stress Analysis) & Daftar Beban Nozzle peralatan statis/rotari',
      'Spesifikasi ITP (Inspection & Test Plan), persyaratan NDT (RT/UT/PT), dan parameter Uji Hidrostatik',
    ],
  },
  std_iso_quality_safety: {
    detailedExplanation:
      'Sistem Mutu ISO 9001 / AS9100 & Keselamatan Mesin (CE Machinery Directive / ISO 13849-1) memastikan seluruh proses rekayasa tertelusur dan mesin yang dirancang aman bagi operator. Meliputi tata kelola Engineering Change Request/Order (ECR/ECO), pengendalian revisi dokumen, identifikasi bahaya mesin ISO 12100, serta penetapan Performance Level (PL a–e) pada rangkaian interlock keselamatan, light curtain, dan katup dual-channel.',
    levelCriteria: {
      1: 'Memahami aturan dasar pengendalian dokumen revisi desain dan kewajiban pelindung fisik mesin (machine guarding).',
      2: 'Mematuhi alur ECR/ECO perusahaan saat merevisi gambar dan menerapkan daftar periksa keselamatan dasar pada desain.',
      3: 'Melakukan Penilaian Risiko Mesin (Risk Assessment ISO 12100) serta menentukan kategori keselamatan dan perhitungan PL di SISTEMA.',
      4: 'Mengaudit kesiapan berkas teknis CE Marking (Technical Construction File), kepatuhan klausul 7.2 & 8.3 ISO 9001/AS9100 di divisi.',
      5: 'Lead Auditor & Otoritas Keselamatan Fungsional Mesin; mewakili perusahaan pada audit sertifikasi eksternal (TÜV, BSI, pelanggan dirgantara).',
    },
    deliverables: [
      'Dokumen Penilaian Risiko Mesin (ISO 12100 Hazard & Risk Reduction Matrix)',
      'Laporan Validasi Performance Level (SISTEMA Report ISO 13849-1) untuk rangkaian keselamatan',
      'Technical Construction File (TCF) & Catatan Audit Perubahan Desain (ECR/ECO Log)',
    ],
  },
};

export function getDetailedSkillGuide(skill: SkillDefinition): CompetencyDetailContent {
  const catalogFallback = COMPETENCY_DETAIL_MAP[skill.id];

  const defaultExplanation =
    skill.detailedExplanation?.trim() ||
    catalogFallback?.detailedExplanation ||
    `${skill.description} Kompetensi ini merupakan standar teknis penting pada domain ${skill.category.replace('_', ' ')} yang mengacu pada acuan ${skill.unitOrStandard || 'standar industri berlaku'}. Insinyur diharapkan menguasai landasan teori, eksekusi perangkat kerja secara presisi, validasi hasil terhadap batasan keselamatan, serta dokumentasi teknis yang tertelusur sesuai ISO 9001:2015.`;

  const defaultLevels: Record<1 | 2 | 3 | 4 | 5, string> = {
    1:
      skill.levelCriteria?.[1]?.trim() ||
      catalogFallback?.levelCriteria[1] ||
      `Memahami konsep dasar dan terminologi ${skill.nameId || skill.name}; mampu menjalankan tugas awal dengan supervisi penuh.`,
    2:
      skill.levelCriteria?.[2]?.trim() ||
      catalogFallback?.levelCriteria[2] ||
      `Mampu mengerjakan aplikasi standar ${skill.nameId || skill.name} dengan review berkala dari insinyur senior.`,
    3:
      skill.levelCriteria?.[3]?.trim() ||
      catalogFallback?.levelCriteria[3] ||
      `Mampu mengeksekusi proyek ${skill.nameId || skill.name} secara mandiri sesuai acuan ${skill.unitOrStandard || 'SOP'} tanpa pengawasan harian.`,
    4:
      skill.levelCriteria?.[4]?.trim() ||
      catalogFallback?.levelCriteria[4] ||
      `Menguasai kasus non-standar/kompleks, melakukan verifikasi silang, dan bertindak sebagai reviewer/mentor untuk level L1–L3.`,
    5:
      skill.levelCriteria?.[5]?.trim() ||
      catalogFallback?.levelCriteria[5] ||
      `Otoritas teknis puncak pada bidang ${skill.nameId || skill.name}; merumuskan standar internal dan mengesahkan rilis desain kritis.`,
  };

  const defaultDeliverables =
    skill.deliverables && skill.deliverables.length > 0
      ? skill.deliverables
      : catalogFallback?.deliverables || [
          `Dokumen/model teknis ${skill.nameId || skill.name} yang diverifikasi sesuai standar ${skill.unitOrStandard || 'internal'}`,
          'Laporan verifikasi perhitungan, simulasi, atau uji kelayakan desain',
          'Bukti sertifikasi profesi atau catatan evaluasi proyek dari Manager/Supervisor',
        ];

  return {
    detailedExplanation: defaultExplanation,
    levelCriteria: defaultLevels,
    deliverables: defaultDeliverables,
  };
}

export function getSkillTargetLevel(
  skill: SkillDefinition,
  targetBenchmark: string,
  customTargets?: Record<string, number>
): number {
  if (customTargets && typeof customTargets[skill.id] === 'number') {
    return customTargets[skill.id];
  }
  const benchmarkMap = INITIAL_BENCHMARK_TARGETS[targetBenchmark];
  if (benchmarkMap && typeof benchmarkMap[skill.id] === 'number') {
    return benchmarkMap[skill.id];
  }
  switch (targetBenchmark) {
    case 'junior_mechanical':
      return skill.targetByRole?.junior ?? 2;
    case 'mid_mechanical':
      return skill.targetByRole?.mid ?? 3;
    case 'senior_mechanical':
      return skill.targetByRole?.senior ?? 4;
    case 'lead_specialist':
      return skill.targetByRole?.lead ?? 5;
    default:
      return skill.targetByRole?.senior ?? 3;
  }
}
