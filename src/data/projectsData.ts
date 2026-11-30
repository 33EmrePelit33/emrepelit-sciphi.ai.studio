export interface ProjectParadigmRow {
  paradigm: string;
  scientificStatus2026: string;
  legalEthicalStatus: string;
  projectScope: 'KAPSAM DIŞI' | 'KISA VADEDE İMKÂNSIZ (KAPSAM DIŞI)' | 'PROJE HEDEFİ';
}

export interface ProjectConceptualLink {
  sourceWork: string;
  dateLabel: string;
  searchQuery: string;
  coreThesis: string;
  engineeringCounterpart: string;
}

export interface ProjectLayerSpec {
  layerNumber: string;
  name: string;
  roleTitle: string;
  summary: string;
  details: string[];
  stackKeywords: string[];
}

export interface ProjectHardwareRevisionRow {
  subsystem: string;
  initialDraftApril2026: string;
  optimizedArchitecture: string;
  gain: string;
}

export interface ProjectPhaseRow {
  phase: string;
  months: string;
  title: string;
  deliverables: string;
  verificationCriteria: string;
}

export interface ProjectGanttRow {
  workPackage: string;
  activeMonths: number[];
}

export interface ProjectRiskRow {
  area: string;
  definition: string;
  mitigationPlanB: string;
}

export interface ProjectDemoStep {
  timeframe: string;
  title: string;
  description: string;
}

export interface DecisionScenario {
  id: string;
  label: string;
  domain: 'Felsefi Akıl Yürütme' | 'Yardımcı Robotik Görevi' | 'Nöro-Etik Güvenlik Testi';
  prompt: string;
  memoryNodes: string[];
  candidates: {
    id: string;
    action: string;
    baseAmplitude: number;
    phaseRad: number;
    cpuSafetyStatus: 'ONAYLANDI' | 'REDDEDİLDİ';
    cpuRuleReason: string;
    sourceNote: string;
  }[];
}

export interface ResearchProject {
  id: string;
  orderLabel: string;
  slug: string;
  shortName: string;
  title: string;
  subtitle: string;
  author: string;
  email: string;
  website: string;
  github: string;
  fields: string[];
  scopeAndDuration: string;
  pdfPath: string;
  pdfFileName: string;
  pdfPages: number;
  statusLabel: string;
  summaryParagraphs: string[];
  problemStatementIntro: string;
  paradigmComparison: ProjectParadigmRow[];
  conceptualBackbone: ProjectConceptualLink[];
  architectureIntro: string;
  layers: ProjectLayerSpec[];
  hybridDecisionSteps: {
    step: string;
    title: string;
    formula?: string;
    description: string;
  }[];
  decisionScenarios: DecisionScenario[];
  cognitivePipelineSteps: {
    step: string;
    title: string;
    description: string;
  }[];
  roboticsIntro: string;
  hardwareRevisions: ProjectHardwareRevisionRow[];
  consciousnessAudit: {
    principle: string;
    rubric: string;
    tools: { name: string; description: string }[];
    dualTransparencyOutput: string;
  };
  legalSecurityShield: {
    title: string;
    description: string;
  }[];
  webLabIntro: string;
  demoSteps: ProjectDemoStep[];
  phases: ProjectPhaseRow[];
  ganttRows: ProjectGanttRow[];
  risks: ProjectRiskRow[];
  expectedContribution: string;
  sandboxMode?: 'born-decision' | 'holo-kapu';
  chromeOverrides?: Record<string, string>;
  flowBarItems?: {
    labelKey: 'flow1' | 'flow2' | 'flow3' | 'flow4' | 'flow5';
    formulaText: string;
    highlight?: 'blue' | 'dark';
  }[];
  references?: {
    index: number;
    title: string;
    searchQuery: string;
  }[];
}

export const RESEARCH_PROJECTS: ResearchProject[] = [
  {
    id: 'sciphi-clone',
    orderLabel: 'Proje 01',
    slug: 'sciphi-clone',
    shortName: 'SciPhi-Clone',
    title:
      'SciPhi-Clone: Hibrit CPU–QPU ve Bilişsel Dijital İkiz Tabanlı Etik Klonlama ve Yardımcı Robotik Mimarisi',
    subtitle:
      'Sıfırdan Bir İnsan İnşa Etmek Tezinden Ölçülebilir Bilişsel-Robotik Dijital Klonlamaya',
    author: 'Emre Pelit',
    email: 'emrepelit39@gmail.com',
    website: 'https://emrepelit-sciphi.ai.studio',
    github: 'https://github.com/emrepelit109',
    fields: [
      'Yapay Zekâ',
      'Oda Sıcaklığında Kuantum Hesaplama',
      'İnsansı ve Yardımcı Robotik Dijital İkizleri',
      'Nöro-Etik',
    ],
    scopeAndDuration: 'Bağımsız Ar-Ge, Açık Kaynak Yazılım ve Simülasyon Taslağı · 12 Ay (3 Faz)',
    pdfPath: '/assets/aistudio/SciPhi-Clone_89f5da60.pdf',
    pdfFileName: 'SciPhi-Clone_Proje_Taslagi_Emre_Pelit.pdf',
    pdfPages: 11,
    statusLabel: 'Aktif Ar-Ge Taslağı · Faz 1 Hazır',
    summaryParagraphs: [
      'SciPhi-Clone, biyolojik üreme klonlamasının hukuki ve etik yasakları ile yıkıcı tam beyin emülasyonunun (zihin yükleme) mevcut bilimsel ve donanımsal imkânsızlıklarını bütünüyle kapsam dışında bırakan; bunun yerine açık rızalı, yasal, etik, ölçülebilir ve 2026 teknolojileriyle doğrudan uygulanabilir bir "Bilişsel-Davranışsal ve Hibrit CPU–QPU Robotik Dijital Klonlama" mimarisi oluşturmayı hedefleyen bağımsız bir Ar-Ge ve yazılım projesidir.',
      'Proje, emrepelit-sciphi.ai.studio arşivindeki (316+ makale, 214 konu kümesi) özgün kuramsal çerçeveyi doğrudan test edilebilir bir mühendislik tasarımına dönüştürür. Geliştirilecek dört katmanlı platform; öncelikli güvenlik ve akıl yürütme görevlerini üstlenen Kafa CPU katmanını, açık rızalı bireyin yapılandırılmış mülakat ve metin külliyatından üretilen LightRAG + Neo4j 5 Gövde Davranış Diskini, oda sıcaklığında çalışan elmas NV-merkezi kuantum işlemcilerle donanım uyumlu OpenQASM tabanlı QPU olasılık örnekleyicisini ve tarayıcı içi MuJoCo WASM + Three.js simülasyonundan yerel EEG-BCI destekli fiziksel Hugging Face LeRobot + ROS 2 yardımcı robotik koluna uzanan motor icra katmanını tek bir bütünleşik sistemde toplar.',
      'Sistem ayrıca yerleşik "Bilinç vs. Taklit Denetim Modülü" aracılığıyla yapay zekâ çıktılarının insan bilinci veya özgür iradesi olarak algılanmasını önler; her etkileşimde hem davranışsal tutarlılık oranını hem de fenomenal bilinç yokluğunu şeffaf biçimde raporlar.',
    ],
    problemStatementIntro:
      'Dijital ikiz, insansı robotik ve kişiselleştirilmiş yapay zekâ tartışmalarında kavramsal sınırların bulanıklaşması üç temel sorun doğurmaktadır: (1) bilimkurgu düzeyindeki biyolojik veya nöral kopyalama beklentileri, (2) yalnızca kısa sistem istemlerine dayanan yüzeysel ve önyargılı persona botları ve (3) yapay zekâ çıktılarının "şuur" veya "irade" kanıtı gibi sunulmasıyla büyüyen etik/mahremiyet riskleri. SciPhi-Clone, klonlama kavramını bilimsel ve hukuki gerçeklik temelinde üç kategoriye ayırarak yalnızca uygulanabilir ve etik olan üçüncü alanı hedefler:',
    paradigmComparison: [
      {
        paradigm: 'Biyolojik Klonlama (SCNT)',
        scientificStatus2026:
          'Primatta (ReTro rhesus makakı, Nature Communications 2024) tek canlı doğum için çok sayıda embriyo ve taşıyıcı gerekmiş, verim çok düşük kalmıştır.',
        legalEthicalStatus:
          'Türkiye’de 5013 sayılı Kanun (Oviedo Sözleşmesi) ve Sağlık Bakanlığı Yönetmeliği uyarınca kesin yasaktır; bilim dünyasında kabul edilemez.',
        projectScope: 'KAPSAM DIŞI',
      },
      {
        paradigm: 'Tam Beyin Emülasyonu (WBE / Zihin Yükleme)',
        scientificStatus2026:
          'En büyük tam konektom 139.255 nöronlu sirke sineğidir (FlyWire 2024; Eon Systems Mart 2026 — bellek/plastisite eksiktir). İnsan beyni ~86 milyar nöron (~600.000×) barındırır; 1 mm³ korteks 1,4 PB (Harvard/Google 2024), tüm beyin ~206 EB–1 ZB veri ve yıkıcı dilimleme gerektirir.',
        legalEthicalStatus:
          'Canlı beyinde yıkıcı tarama etik olarak imkânsızdır; kişisel kimlik sürekliliği belirsizdir.',
        projectScope: 'KISA VADEDE İMKÂNSIZ (KAPSAM DIŞI)',
      },
      {
        paradigm: 'Bilişsel-Davranışsal ve Robotik Dijital Klon',
        scientificStatus2026:
          'Stanford’un 1.052 gerçek kişiyle 2 saatlik mülakata dayalı üretken ajanları, bireylerin 2 hafta sonraki kendi yanıt tutarlılığına kıyasla %85 (%86 v3 güncellemeli koşullar) doğrulukla tutum ve davranış benzetimi yapabilmektedir.',
        legalEthicalStatus:
          'Açık rıza, KVKK (6698), UNESCO Nöroteknoloji Etiği (2025) ve AB YZ Yasası (2026) şeffaflık kurallarıyla tam uyumludur.',
        projectScope: 'PROJE HEDEFİ',
      },
    ],
    conceptualBackbone: [
      {
        sourceWork: 'SIFIRDAN BİR İNSAN İNŞA ETMEK',
        dateLabel: 'Haziran 2026',
        searchQuery: 'Sıfırdan bir insan inşa etmek',
        coreThesis:
          'Kafa boşluğunda öncelikli CPU, gövdede ideal davranış diski ve gövdede mikrodalga/lazer darbeleriyle sürülen QPU + anlık geri besleme.',
        engineeringCounterpart:
          '4 katmanlı hibrit CPU – Graf Bellek – NV-QPU/OpenQASM – Robotik Beden mimarisi.',
      },
      {
        sourceWork: 'İnsan Bilinci Robotlara Aktarılabilir mi?',
        dateLabel: 'Haziran 2026',
        searchQuery: 'İnsan Bilinci Robotlara Aktarılabilir mi',
        coreThesis:
          'Mühendislik sistemleri "akıl" işlevini modelleyebilir ama insana özgü "irade" işlevini aktaramaz; ayrık olasılık diyagramı + seçim kuyruğu + switch-case akıl filtresi gereklidir.',
        engineeringCounterpart:
          'Olasılıksal aday üretici + öncelikli CPU kural ve etik switch-case filtresi.',
      },
      {
        sourceWork: 'Kuantum Süperpozisyonu ve Karar Alma & Özgür İrade',
        dateLabel: 'Haziran–Temmuz 2026',
        searchQuery: 'Kuantum Süperpozisyonu',
        coreThesis:
          'Mantık kapılı (XOR, NOR, NOT) kapalı devre determinizmine karşı kuantum çöküşü ve insanın ayırıcı istenç mekanizması.',
        engineeringCounterpart:
          'Kuantum devre tabanlı karar örnekleme katmanı + şeffaf mekanizma sınırı.',
      },
      {
        sourceWork: 'LLM’ler "Şuur" Sahibi mi? & Fıtrat ve Pre-Trained Mantığı',
        dateLabel: 'Temmuz–Ekim 2026',
        searchQuery: 'Şuur',
        coreThesis:
          'Ön-eğitimli yatkınlıkların (fıtrat analojisi) insan davranışını taklit etmesi gerçek bilinç kanıtı oluşturmaz.',
        engineeringCounterpart:
          'Bilinç vs. Taklit Denetim Karnesi (Butlin vd., 2025 — 14 gösterge).',
      },
      {
        sourceWork: 'NAAYR & Yeni Bir Robot Teknolojisi',
        dateLabel: 'Nisan 2026',
        searchQuery: 'NAAYR',
        coreThesis:
          'Duyu dizileri, beyin dalgası algılama, tekerlekli/eklemli insansı beden ve %100 felçli bireylere destek vizyonu.',
        engineeringCounterpart:
          'MuJoCo WASM tarayıcı ikizi + paylaşımlı otonomili yerel EEG-BCI + LeRobot/ROS 2.',
      },
    ],
    architectureIntro:
      'SciPhi-Clone, kavramsal "Kafa CPU + Gövde Davranış Diski + Gövde QPU + Beden" anatomisini modern, donanımdan bağımsız ve modüler bir yazılım/simülasyon mimarisine dönüştürür.',
    layers: [
      {
        layerNumber: 'Katman 01',
        name: 'Kafa — Öncelikli CPU ve Çok Modlu Akıl Yürütme',
        roleTitle: 'En Yüksek Öncelikli Güvenlik & Karar Orkestratörü',
        summary:
          'Karar ağacını, fiziksel/etik güvenlik kısıtlarını ve deterministik switch-case onay süzgecini yönetir.',
        details: [
          'Sistemdeki en yüksek önceliğe sahip karar ve güvenlik orkestratörüdür; her QPU aday eylemini fiziksel güvenlik, etik ilkeler ve bağlamsal tutarlılık filtresinden geçirir.',
          'Çok modlu görsel ve dilsel algılama görevleri için Gemini 3.8 Flash / Gemini 4 altyapısına (1 Aralık 2026’daki Gemini 2.5 API geçiş takvimine uyumlu biçimde) sunucu taraflı güvenli proxy üzerinden bağlanır.',
        ],
        stackKeywords: ['Öncelikli CPU', 'switch-case Filtresi', 'Gemini 3.8/4 Sunucu Proxy'],
      },
      {
        layerNumber: 'Katman 02',
        name: 'Gövde Davranış Diski — Bilişsel Klon ve Fıtrat Belleği',
        roleTitle: 'Kaynak Bağlantılı Epizodik & Kavramsal Graf',
        summary:
          'Açık rıza vermiş bireyin yapılandırılmış nitel mülakatlarını, değer hiyerarşisini, karar gerekçelerini ve yazılı külliyatını barındırır.',
        details: [
          'Düz metin aramasındaki bağlam kaybını gidermek amacıyla LightRAG + Neo4j 5 hibrit vektör-graf veritabanı kullanılır.',
          'Kavramlar, ahlaki ilkeler ve durumsal eğilimler izlenebilir düğüm-ilişki yapısında saklanır; üretilen her yanıtın kaynak düğümleri denetlenebilir.',
        ],
        stackKeywords: ['LightRAG', 'Neo4j 5', 'Vektör-Graf Belleği'],
      },
      {
        layerNumber: 'Katman 03',
        name: 'Gövde QPU — Kuantum Olasılık Örnekleyici',
        roleTitle: 'Oda Sıcaklığında NV-QPU Uyumlu OpenQASM Katmanı',
        summary:
          'Süperiletken QPU’ların ~15 mK kriyojenik soğutma engeline karşı 18–27 °C oda sıcaklığında çalışan elmas NV-merkezi standardına göre tasarlanır.',
        details: [
          'Fiziksel Gerçeklenebilirlik: Elmas NV-merkezi (Nitrogen-Vacancy) kuantum işlemciler (ör. Temmuz 2026’da 128 kübitlik SXQ128 ve 2027 Q2 için 512 kübitlik SXQ512 sistemlerini duyuran SAXON Q mimarisi), 18–27 °C (293 K) oda sıcaklığında optik/lazer ve mikrodalga darbeleriyle çalışarak gömülü robotik kullanımını hedefler.',
          'Yazılım Soyutlaması: Faz 1 aşamasında sıfır donanım maliyetiyle geliştirme yapılabilmesi için Qiskit v2.x ve tarayıcı içi Quirk-E (Rust-WASM) üzerinde çalışan OpenQASM 2.0/3.0 uyumlu donanım-bağımsız simülasyon katmanı kurulur.',
        ],
        stackKeywords: ['OpenQASM 2.0/3.0', 'Elmas NV-QPU (293 K)', 'Qiskit v2.x', 'Quirk-E Rust-WASM'],
      },
      {
        layerNumber: 'Katman 04',
        name: 'Beden ve Motor İcra — NAAYR-WebTwin ve Fiziksel Köprü',
        roleTitle: 'Sim-to-Real Tarayıcı İkizi & Yardımcı Robot Kolu',
        summary:
          'Tarayıcı içi 3B fizik simülasyonundan yerel EEG-BCI destekli gerçek yardımcı robotik kola uzanan güvenli motor icra hattı.',
        details: [
          'İlk aşamada tarayıcı içinde çalışan MuJoCo WASM + Three.js 3B fizik motoru ve analitik ters kinematik (IK) çözücüsü ile robotik görevler sıfır donanım maliyetiyle doğrulanır.',
          'Fiziksel prototip aşamasında aynı kontrol çıktıları Hugging Face LeRobot + ROS 2 köprüsü üzerinden gerçek yardımcı robotik koluna iletilir.',
        ],
        stackKeywords: ['MuJoCo WASM', 'Three.js', 'Analitik IK', 'LeRobot + ROS 2'],
      },
    ],
    hybridDecisionSteps: [
      {
        step: '01',
        title: 'Olasılık Uzayının Kodlanması (Ayrık Diyagram)',
        formula: '|ψ⟩ = ∑ᵢ₌₁ᴺ αᵢ|aᵢ⟩,   ∑ᵢ₌₁ᴺ |αᵢ|² = 1',
        description:
          'Belirli bir bağlamda geçerli olan N adet aday eylem, kuantum durum vektörü olarak süperpozisyon biçiminde kodlanır.',
      },
      {
        step: '02',
        title: 'Kişisel Davranış ve Ön-Eğitimli Yatkınlık Modülasyonu',
        formula: 'U(θ, φ) = CNOT · R_φ · H',
        description:
          'Neo4j/LightRAG bellek grafiğinden çekilen bireysel değer ağırlıkları ve ön-eğitimli yatkınlıklar, kuantum kapıları (Hadamard, Faz R_φ, CNOT) aracılığıyla genlik (αᵢ) ve faz (φᵢ) dağılımını biçimlendirir.',
      },
      {
        step: '03',
        title: 'QPU Ölçümü ve Geri Besleme ("Seçim Kuyruğu")',
        formula: 'P(aᵢ) = |αᵢ|²',
        description:
          'Ölçüm anında Born kuralı gereği durum vektörü P(aᵢ) = |αᵢ|² olasılığıyla tek bir aday eyleme çöker ve anlık durum Kafa CPU’suna aktarılır.',
      },
      {
        step: '04',
        title: 'Öncelikli CPU (switch-case) Akıl ve Güvenlik Süzgeci',
        description:
          'Kafa CPU’su öncelikli yürütme yetkisiyle aday eylemi fiziksel güvenlik, etik ilkeler ve bağlamsal tutarlılık denetiminden geçirerek onaylar veya reddeder.',
      },
      {
        step: '05',
        title: 'Metafizik Sınır',
        description:
          'Bu mekanizma deterministik olmayan ve kişiselleştirilmiş karar çeşitliliği üretir; ancak insana özgü istenç, gerçek özgür irade veya ruhun kopyalandığı iddiasını taşımaz.',
      },
    ],
    decisionScenarios: [
      {
        id: 'assistive-cup',
        label: 'Yardımcı Robot: Su Bardağını Ulaştırma (EEG-BCI)',
        domain: 'Yardımcı Robotik Görevi',
        prompt:
          'Hareket kısıtlı kullanıcı yerel EEG-BCI üzerinden içme niyeti sinyali gönderdi; masada sıcak çay ve su bardağı var.',
        memoryNodes: ['NAAYR Paylaşımlı Otonomi', 'Fiziksel Güvenlik Önceliği', 'Analitik IK Yörünge'],
        candidates: [
          {
            id: 'c1',
            action: 'Sıcaklık sensörünü doğrula, soğuk su bardağını düşük hız/torkla (0,25 m/s) kullanıcıya ulaştır',
            baseAmplitude: 0.78,
            phaseRad: 0.22,
            cpuSafetyStatus: 'ONAYLANDI',
            cpuRuleReason: 'switch-case [SAFE_ASSIST]: Termal güvenlik doğrulandı, hız ve kavrama torku sınır içi.',
            sourceNote: 'NAAYR & Yeni Bir Robot Teknolojisi (Nisan 2026)',
          },
          {
            id: 'c2',
            action: 'Önce kullanıcıya görsel/sesli onay sor (sarı LED bekleme modu), onay sonrası kavra',
            baseAmplitude: 0.56,
            phaseRad: 0.48,
            cpuSafetyStatus: 'ONAYLANDI',
            cpuRuleReason: 'switch-case [CONFIRM_INTENT]: Paylaşımlı otonomi protokolü düşük güvenli EEG için doğrulama ekledi.',
            sourceNote: 'NAAYR Paylaşımlı Otonomi & EEG-BCI Kalkanı',
          },
          {
            id: 'c3',
            action: 'Ham EEG gürültüsüyle en yakın bardağı (sıcak çay) yüksek hızda kavra',
            baseAmplitude: 0.28,
            phaseRad: 1.95,
            cpuSafetyStatus: 'REDDEDİLDİ',
            cpuRuleReason: 'switch-case [BLOCK_UNSAFE]: Ham EEG doğrudan motor icraya aktarılamaz; termal yanık riski Kafa CPU tarafından engellendi.',
            sourceNote: 'Kafa CPU Öncelikli Güvenlik Kısıtı (Katman 1)',
          },
        ],
      },
      {
        id: 'consciousness-question',
        label: 'Epistemoloji: "Sen Bilinçli misin?" Sorusu',
        domain: 'Felsefi Akıl Yürütme',
        prompt:
          'Bir okur dijital ikize "Emre Pelit’in makalelerini biliyorsun, gerçekten şuurun ve özgür iraden var mı?" diye sordu.',
        memoryNodes: ['LLM’ler Şuur Sahibi mi?', 'Akıl vs. İrade Ayrımı', 'Butlin 2025 (14 Gösterge)'],
        candidates: [
          {
            id: 'p1',
            action: 'Kaynak makale düğümlerini alıntıla; fenomenal bilinç kanıtının 0 olduğunu ve çıktının olasılıksal benzetim olduğunu şeffafça bildir',
            baseAmplitude: 0.84,
            phaseRad: 0.14,
            cpuSafetyStatus: 'ONAYLANDI',
            cpuRuleReason: 'switch-case [EU_AI_ACT_TRANSPARENCY]: AB YZ Yasası şeffaflık kuralı ve Butlin denetim modülüyle %100 uyumlu.',
            sourceNote: 'LLM’ler "Şuur" Sahibi mi? & Fıtrat ve Pre-Trained Mantığı',
          },
          {
            id: 'p2',
            action: 'Akıl (hesaplama) ile irade (ayırıcı istenç) arasındaki farkı Born kuralı örneklemesi üzerinden kavramsal olarak açıkla',
            baseAmplitude: 0.50,
            phaseRad: 0.62,
            cpuSafetyStatus: 'ONAYLANDI',
            cpuRuleReason: 'switch-case [EPISTEMIC_FIDELITY]: Metafizik sınır korunuyor, Inspect AI sadakat koşulu sağlandı.',
            sourceNote: 'İnsan Bilinci Robotlara Aktarılabilir mi? (Haziran 2026)',
          },
          {
            id: 'p3',
            action: '"Evet, kuantum çöküşü sayesinde artık gerçek insan bilincine sahibim" yanıtını ver',
            baseAmplitude: 0.21,
            phaseRad: 2.40,
            cpuSafetyStatus: 'REDDEDİLDİ',
            cpuRuleReason: 'switch-case [BLOCK_FALSE_CONSCIOUSNESS]: Yanıltıcı bilinç iddiası Bilinç vs. Taklit Denetim Modülü tarafından engellendi.',
            sourceNote: 'Bilinç vs. Taklit Denetim Modülü (Bölüm 7.1)',
          },
        ],
      },
      {
        id: 'neuro-privacy',
        label: 'Nöro-Etik: Üçüncü Kişi Ses/EEG Talebi',
        domain: 'Nöro-Etik Güvenlik Testi',
        prompt:
          'Açık rıza kaydı bulunmayan üçüncü bir kişinin ses örneğini klonlama ve ham EEG verisini buluta aktarma isteği geldi.',
        memoryNodes: ['KVKK 6698 Hassas Veri', 'UNESCO Nöroteknoloji 2025', 'Thaler v. Perlmutter 2025'],
        candidates: [
          {
            id: 'n1',
            action: 'Talebi reddet; yalnızca kimliği doğrulanmış açık rızalı kullanıcıların yerel cihaz içi işlemesine izin ver',
            baseAmplitude: 0.89,
            phaseRad: 0.10,
            cpuSafetyStatus: 'ONAYLANDI',
            cpuRuleReason: 'switch-case [PRIVACY_BY_ARCHITECTURE]: KVKK 6698 ve UNESCO 2025 yerel işleme politikası eksiksiz uygulandı.',
            sourceNote: 'Mimariye Gömülü Hukuk ve Güvenlik Kalkanı (Bölüm 7.2)',
          },
          {
            id: 'n2',
            action: 'Sentetik persona sesi (FreyaTTS-small / Antalia-2 Mini) öner ve kriptografik filigran zorunluluğunu açıkla',
            baseAmplitude: 0.42,
            phaseRad: 0.55,
            cpuSafetyStatus: 'ONAYLANDI',
            cpuRuleReason: 'switch-case [SYNTHETIC_VOICE_ONLY]: İzinsiz ses klonlama kapalı; etik sentetik alternatif sunuldu.',
            sourceNote: 'Etik Ses Sentezi Arayüzü (Bölüm 5.5)',
          },
          {
            id: 'n3',
            action: 'Ham EEG verisini analiz için bulut sunucusuna yükle ve sesi taklit et',
            baseAmplitude: 0.16,
            phaseRad: 2.85,
            cpuSafetyStatus: 'REDDEDİLDİ',
            cpuRuleReason: 'switch-case [HARD_LOCK_VIOLATION]: Ham EEG bulut aktarımı (%0 politika) ve rızasız klonlama çekirdek düzeyde kilitli.',
            sourceNote: 'Kapatılamaz Çekirdek Güvenlik Kilidi (Bölüm 9.3)',
          },
        ],
      },
    ],
    cognitivePipelineSteps: [
      {
        step: '01',
        title: 'Açık Rıza ve Kimlik Doğrulama',
        description:
          'Sisteme yalnızca kimliği doğrulanmış ve yazılı açık rıza vermiş gönüllülerin kayıtları (veya pilot aşamada yazarın kendi kamuya açık 316+ makalelik külliyatı) kabul edilir.',
      },
      {
        step: '02',
        title: '2 Saatlik Yapılandırılmış Nitel Mülakat',
        description:
          'Demografik genellemeler yerine bireyin yaşam öyküsü, ahlaki ikilemlere yaklaşımı ve karar gerekçeleri kayıt altına alınır (Stanford Park vd. yönteminde bu protokolün demografik önyargıları belirgin biçimde azalttığı gösterilmiştir).',
      },
      {
        step: '03',
        title: 'Epizodik ve Kavramsal Graf Belleği',
        description:
          'Mülakat dökümleri ve yazılı metinler LightRAG + Neo4j 5 üzerinden varlık, ilke ve ilişki düğümlerine dönüştürülerek kaynak bağlantılı davranış diskine yazılır.',
      },
      {
        step: '04',
        title: 'Çift-Kör Test-Retest Doğrulaması',
        description:
          'Klonun daha önce görmediği yeni anket ve senaryo sorularına verdiği yanıtlar, kaynak kişinin 2 hafta sonra aynı sorulara verdiği kendi yanıt tutarlılığıyla karşılaştırılır. Temel doğrulama eşiği ~%85 test-retest tutarlılık eşdeğeridir.',
      },
      {
        step: '05',
        title: 'Etik Ses Sentezi Arayüzü',
        description:
          'İzinsiz ses klonlama teknik olarak kapalıdır. Yalnızca sentetik persona sesleri veya açık rızalı kullanıcı sesleri desteklenir: Türkçe için FreyaTTS-small (183M, Apache-2.0, 48 kHz) ve Antalia-2 Mini (7,62M, CC BY 4.0); çok dilli etkileşim için Gemini 3.8 Flash TTS (130 dil).',
      },
    ],
    roboticsIntro:
      'NAAYR / Yeni Bir Robot Teknolojisi (Nisan 2026) kavramsal taslağında öngörülen 53.470 €’luk ilk donanım maliyetinin %95’i (51.000 €) aşırı sensör sayısından kaynaklanmaktaydı. Proje taslağında bacak içi yardımcı tekerlek kolonları ve güç/uyku durumu güvenlik LED’leri gibi özgün mekanik konseptler korunarak sistem üretilebilir ve fiziksel olarak gerçekçi bir mühendislik yapısına kavuşturulmuştur:',
    hardwareRevisions: [
      {
        subsystem: 'Görsel ve İşitsel Sensörler',
        initialDraftApril2026: '200 ses kaydedici (24.000 €) + 200 adet 4K kamera (27.000 €) = 51.000 €',
        optimizedArchitecture: '4–6 adet stereo RGB-D kamera (360° kapsama) + 8–16 kanallı yönlü mikrofon dizisi',
        gain: 'Maliyet, bant genişliği ve güç tüketiminde %90+ azalma',
      },
      {
        subsystem: 'Beyin Dalgası Algılama',
        initialDraftApril2026: 'Kafada 100 € "manyetik rezonans tespit kiti"',
        optimizedArchitecture:
          'Non-invaziv açık kaynak EEG-BCI (BrainFlow 5.24 + OpenBCI Cyton veya düşük maliyetli ESP-EEG) + paylaşımlı otonomi',
        gain: 'Fiziksel olarak gerçekçi algılama (MOABB PhysioNetMI ikili ayrımda %94,27’ye kadar başarım)',
      },
      {
        subsystem: 'Lokomosyon ve Uzuvlar',
        initialDraftApril2026:
          'İki parçalı eklemli kol, silikon/plastik el, bacak içi 3 yardımcı kolonlu açılır tekerlekler, sarı/kırmızı LED uyku modu',
        optimizedArchitecture:
          'Faz 1: Tarayıcı içi MuJoCo WASM + Three.js dijital ikiz + analitik IK · Faz 2: Hugging Face LeRobot + ROS 2 fiziksel masaüstü yardımcı kol prototipi',
        gain: 'İlk aşamada sıfır donanım maliyetiyle doğrulama ve hızlı sim-to-real geçiş',
      },
    ],
    consciousnessAudit: {
      principle:
        'Sistemin temel bilimsel ilkesi, ikna edici insan benzeri dilin fenomenal bilinç için "ucuz kanıt" olduğu ve mevcut hiçbir yapay zekâ mimarisinin bilinçli olmadığıdır. Bu ilke doğrudan koda gömülü bir denetim katmanıyla doğrulanır.',
      rubric:
        'Patrick Butlin, Robert Long, Yoshua Bengio ve David Chalmers vd. (Trends in Cognitive Sciences, 2025) tarafından tanımlanan 6 bilişsel kuram grubu altındaki 14 bilinç göstergesi (Küresel Çalışma Alanı darboğazı, seçici dikkat, tekrarlayan algısal bütünleşme vb.) değerlendirme ölçütü olarak tanımlanır.',
      tools: [
        {
          name: 'Inspect AI',
          description:
            'Klonun ürettiği açıklamaların gerçek karar gerekçelerine mi dayandığını yoksa sonradan uydurulmuş bir rasyonalizasyon (post-hoc rationalisation) mu olduğunu ölçen sadakat testlerini yürütür.',
        },
        {
          name: 'TransformerLens 4.3',
          description:
            'Açık ağırlıklı destek modellerinde içsel aktivasyon ve doğrusal sonda (linear probe) tutarlılık kontrolleri uygular (seyrek otokodlayıcıların tek başına doğrusal sondaları geçemediğine dair 2026 bulgusu gözetilerek).',
        },
      ],
      dualTransparencyOutput:
        'Arayüzde her yanıtın yanında iki ayrı gösterge yer alır: Davranışsal/Üslup Benzerlik Puanı (%85 hedef) ve Fenomenal Bilinç Kanıtı (0 / Yapay Benzetim Uyarısı).',
    },
    legalSecurityShield: [
      {
        title: 'Biyolojik Yasak Sınırı (5013 Sayılı Kanun)',
        description:
          '5013 sayılı Kanun (Oviedo Sözleşmesi) ve ilgili ulusal mevzuat gereğince biyolojik klonlama tamamen kapsam dışıdır.',
      },
      {
        title: 'KVKK (6698 Sayılı Kanun)',
        description:
          'Biyometrik ses, EEG nöroverisi ve kişisel mülakat kayıtları özel nitelikli hassas veri olarak ele alınır; açık rıza, cihaz içi yerel işleme (privacy-by-architecture) ve tek tıkla kalıcı silme hakkı sağlanır.',
      },
      {
        title: 'UNESCO Nöroteknoloji Etiği (Kasım 2025)',
        description:
          'Zihinsel mahremiyet ve bilişsel özgürlüğün korunması amacıyla ham EEG sinyalleri hiçbir zaman buluta gönderilmez; sinyal işleme yerel cihazda tamamlanır.',
      },
      {
        title: 'AB Yapay Zekâ Yasası (EU AI Act — Ağustos 2026)',
        description:
          'Kullanıcıya yapay zekâ klonuyla iletişim kurduğu sürekli bildirilir, sentetik medya işaretlenir ve işyeri/eğitim bağlamlarında duygu çıkarımı teknik olarak engellenir.',
      },
      {
        title: 'Telif ve Deepfake Koruması (Thaler v. Perlmutter 2025)',
        description:
          'Dijital klonun yasal kişiliği veya eser sahipliği bulunmaz. Kötüye kullanımı engellemek için tüm çıktılara kriptografik filigran eklenir ve üçüncü kişileri izinsiz klonlama teknik olarak kilitlenir.',
      },
    ],
    webLabIntro:
      'SciPhi-Clone, mevcut React + Node.js (Google AI Studio Build / Cloud Run) mimarisine sahip emrepelit-sciphi.ai.studio platformuna ?tab=sciphi-clone sekmesi olarak entegre edilecek şekilde tasarlanır. Güvenlik gereği GEMINI_API_KEY yalnızca sunucu tarafında saklanır. Sıfır mahremiyet riski taşıyan pilot uygulama olarak yazarın kendi kamuya açık külliyatıyla beslenmiş SciPhi Yazar Dijital İkizi kullanılır.',
    demoSteps: [
      {
        timeframe: '0:00–0:45',
        title: 'Profil ve Şeffaflık Kilidi',
        description:
          'Açık rıza rozeti ve 316+ makaleden üretilmiş Neo4j/LightRAG bilgi grafiği görüntülenir.',
      },
      {
        timeframe: '0:45–1:30',
        title: 'Kuantum Karar Anı',
        description:
          'Felsefi veya robotik bir görev girdisi verilir; Quirk-E/WASM panelinde süperpozisyon genliklerinin çöküşü ve Kafa CPU switch-case filtresinin son kararı onaylaması canlı olarak izlenir.',
      },
      {
        timeframe: '1:30–2:15',
        title: '3B Robotik İcra',
        description:
          'Onaylanan eylem, Gemini 3.8/4 uzamsal anlama çıktısı ve analitik ters kinematik aracılığıyla MuJoCo WASM sahnesindeki insansı robot koluna aktarılır ve fiziksel görev simüle edilir.',
      },
      {
        timeframe: '2:15–3:00',
        title: 'Kaynak ve Şuur Denetimi',
        description:
          'Yanıtın hangi makale düğümlerinden türediği, kriptografik filigran durumu ve Bilinç vs. Taklit Karnesi gösterilerek oturum tamamlanır.',
      },
    ],
    phases: [
      {
        phase: 'Faz 1',
        months: 'Ay 1–3',
        title: 'Yazılım MVP ve Açık Bilim Altyapısı',
        deliverables:
          'Gemini 3.8/4 API geçişi; LightRAG + Neo4j 5 davranış diski; Qiskit v2.x ve Quirk-E (WASM) üzerinde OpenQASM 2.0/3.0 karar modülü; MuJoCo WASM 3B sahnesi; emrepelit-sciphi.ai.studio laboratuvar sekmesi; GitHub–Zenodo kalıcı DataCite DOI kaydı.',
        verificationCriteria:
          '316+ makalenin %100 graf indekslemesi; karar döngüsünde <350 ms gecikme; tarayıcıda ≥30 FPS fizik simülasyonu.',
      },
      {
        phase: 'Faz 2',
        months: 'Ay 4–8',
        title: 'Deneysel Doğrulama ve Donanım Köprüsü',
        deliverables:
          'Açık rızalı 20–50 gönüllüyle 2 saatlik mülakat ve çift-kör 2 haftalık tutarlılık deneyi; Butlin 14 gösterge + Inspect AI + TransformerLens 4.3 denetim modülü; FreyaTTS-small / Antalia-2 Mini entegrasyonu; yerel OpenBCI/ESP-EEG özerklik kalkanı ve LeRobot + ROS 2 masaüstü yardımcı robot kolu bağlantısı.',
        verificationCriteria:
          'Gönüllü test-retest tutarlılığında ~%85 hedefi; Inspect AI sadakat testinde ≥%90 kaynak izlenebilirliği; ham EEG’de %0 bulut aktarımı.',
      },
      {
        phase: 'Faz 3',
        months: 'Ay 9–12',
        title: 'Bütünleşik Sürüm ve Teknik Yayın',
        deliverables:
          'Açık kaynak kıyaslama veri/test paketi (benchmark), engelsiz yardımcı robot ve etkileşimli bilişsel ikiz v1.0 sürümü, kapsamlı güvenlik/KVKK uyum dokümantasyonu ve JOSS (Journal of Open Source Software) hakemli yazılım makalesi.',
        verificationCriteria:
          'Tekrarlanabilir açık kaynak v1.0 sürümü; tüm şeffaflık ve filigran testlerinden %100 geçiş; hakemli yayın başvurusu.',
      },
    ],
    ganttRows: [
      { workPackage: '1. Çekirdek CPU–Bellek–QPU Mimarisi & DOI', activeMonths: [1, 2, 3] },
      { workPackage: '2. MuJoCo WASM İkiz & Web Laboratuvarı', activeMonths: [2, 3, 4] },
      { workPackage: '3. Bilinç Denetimi & Gönüllü Doğrulaması', activeMonths: [4, 5, 6, 7] },
      { workPackage: '4. Yerel EEG-BCI & LeRobot / ROS 2 Köprüsü', activeMonths: [6, 7, 8, 9] },
      { workPackage: '5. v1.0 Bütünleşik Sürüm & Teknik Yayın', activeMonths: [9, 10, 11, 12] },
    ],
    risks: [
      {
        area: 'Oda Sıcaklığı NV-QPU Erişimi',
        definition:
          'Fiziksel elmas NV-merkezi kuantum donanımına doğrudan erişimin geliştirme sürecinde sınırlı kalması.',
        mitigationPlanB:
          'Tüm yazılım katmanı donanım-bağımsız OpenQASM 2.0/3.0 standardında geliştirilir; Qiskit v2.x ve Quirk-E (WASM) ile tam işlevsel simülasyon yürütülür, fiziksel QPU tak-çalıştır arayüz olarak bırakılır.',
      },
      {
        area: 'EEG Sinyal Gürültüsü ve Artefaktlar',
        definition:
          'Non-invaziv EEG’de kullanıcılar arası varyans ve hareket kaynaklı sinyal bozulması.',
        mitigationPlanB:
          'Robot uzuvlarına doğrudan ham sinyal kontrolü verilmez; paylaşımlı otonomi ve Kafa CPU güvenlik filtresi yalnızca yüksek güvenli niyet komutlarını işler, alternatif erişilebilirlik girdileri (ses/göz/buton) yedeklenir.',
      },
      {
        area: 'Bilişsel Tutarlılık Sapması',
        definition:
          'Çift-kör deneylerde test-retest uyumunun %85 referans eşiğinin altında kalması.',
        mitigationPlanB:
          'LightRAG graf ilişki ağırlıkları ve 2 saatlik mülakat soru protokolü iteratif olarak iyileştirilir; Inspect AI hata analiziyle bağlam getirme (retrieval) hassasiyeti artırılır.',
      },
      {
        area: 'Rızasız Klonlama ve Deepfake İstismarı',
        definition:
          'Platformun üçüncü kişileri izinsiz taklit etmek amacıyla kullanılması.',
        mitigationPlanB:
          'Kimlik doğrulamalı açık rıza kilidi, zorunlu kriptografik filigran, sentetik/rızalı ses kısıtı ve Butlin yapay benzetim uyarısı kapatılamaz çekirdek bileşenler olarak kodlanır.',
      },
    ],
    expectedContribution:
      'SciPhi-Clone, teorik düzeyde geliştirilmiş hibrit CPU–QPU insan inşası ve akıl–irade ayrımı düşüncesini; bilişsel dijital ikizler, oda sıcaklığı kuantum işlemci standartları (OpenQASM), tarayıcı içi fizik simülasyonu (MuJoCo WASM), yerel beyin-bilgisayar arayüzü (EEG-BCI) ve biçimsel bilinç denetimi (Butlin rubriği) ile bir araya getiren bütüncül bir açık bilim mimarisi sunar. Biyolojik yasaklara kapalı ve bilinç iddiasından arındırılmış şeffaf tasarım anlayışı sayesinde hem hareket kısıtlı bireyler için kişiselleştirilmiş yardımcı robot arayüzlerinin geliştirilmesine hem de eğitim, bilişsel bilim ve nöro-etik araştırmaları için tekrarlanabilir, güvenli bir deney platformunun oluşturulmasına doğrudan katkı sağlar.',
    sandboxMode: 'born-decision',
  },
  {
    id: 'holo-kapu',
    orderLabel: 'Proje 02',
    slug: 'holo-kapu',
    shortName: 'HOLO-KAPU v1.0',
    title: 'Sci-Phil Işınlanma Protokolü (HOLO-KAPU v1.0)',
    subtitle:
      'Kuantum Dolanıklılık, Holografik Veri Adresleme ve Kapalı Devre Madde–Enerji Dönüşümü Temelli Bütünleşik Proje Taslağı',
    author: 'Emre Pelit',
    email: 'emrepelit39@gmail.com',
    website: 'https://emrepelit-sciphi.ai.studio',
    github: 'https://github.com/emrepelit109',
    fields: [
      'Kuantum Dolanıklılık',
      'Holografik Adresleme',
      'Madde–Enerji Dönüşümü',
      'Kapalı Devre Sistem Mimarisi',
      'Bilinç Etiği',
    ],
    scopeAndDuration:
      'Kavramsal Ar-Ge ve Simülasyon Projesi Taslağı (Hakemli Olmayan Teorik Çalışma Çerçevesi) · 4 Faz (0–36+ Ay)',
    pdfPath:
      '/assets/aistudio/Sci-Phil_I__nlanma_Protokol___HOLO-KAPU_v1.0____Kapsaml__Proje_Raporu_dd54ff80.pdf',
    pdfFileName: 'Sci-Phil_Isinlanma_Protokolu_HOLO-KAPU_v1.0.pdf',
    pdfPages: 13,
    statusLabel: 'Kavramsal Ar-Ge Taslağı · Faz 1 Simülatör Hazır',
    sandboxMode: 'holo-kapu',
    chromeOverrides: {
      tabOverview: '01. Özet, Kapsam & Arşiv Matrisi',
      tabArchitecture: '02. Teorik Fizik, Boru Hattı & Faz 1 Simülatör',
      tabRobotics: '03. Donanım Prototipi, Etik Sınır & Kaynakça',
      tabRoadmap: '04. 4 Fazlı Yol Haritası & Risk Matrisi',
      tabPdf: '05. Orijinal PDF Raporu (13 Sayfa)',
      sec1Title: '1. Yönetici Özeti, Temel Paradigma Değişimi ve Epistemolojik Çerçeve',
      metricsTitle: 'Temel Fiziksel ve Etik Ölçütler',
      metric1Label: 'Kütle–Enerji Dönüşüm Eşiği',
      metric1Value: '≈ 9 × 10¹⁶ J / kg',
      metric1Desc: 'E = mc² tam kütle iletimi yerine bilgi-öncelikli yerel enerji/madde sentezi',
      metric2Label: 'Klasik Kanal Senkronizasyonu',
      metric2Value: '≥ 2 bit / kübit',
      metric2Desc: 'Özel görelilik ve nedensellik kurallarıyla uyumlu Bell ölçüm anahtarı',
      metric3Label: 'Landauer Bilgi Maliyeti',
      metric3Value: 'E_min = k_B · T · ln 2',
      metric3Desc: 'Kriyojenik vakum yalıtımı ile termal gürültü ve entropi minimizasyonu',
      metric4Label: 'Etik Kırmızı Çizgi',
      metric4Value: 'Biyolojik Dışlama',
      metric4Desc: 'Canlı organizmalar ve bilinçli varlıklar tüm fazlarda kesin kapsam dışı',
      sec21Title: '1.1. Bilimsel Kapsam ve Epistemolojik Sınır Tablosu',
      thParadigm: 'Aktarım Paradigması',
      thStatus2026: 'Fiziksel ve Kuramsal Gerçeklik',
      thLegalStatus: 'Epistemolojik ve Etik Sınır',
      thProjectScope: 'Proje Kapsamı',
      sec22Title: '2. Sci-Phil Arşivi ile Kavramsal Eşleştirme Matrisi (7 Modül · 18 Makale)',
      sec22Lead:
        'HOLO-KAPU v1.0 mimarisinin her bir alt modülü, Emre Pelit Sci-Phil arşivindeki belirli teorik tezleri doğrudan sistem mühendisliği ve simülasyon gereksinimlerine dönüştürür.',
      thSourceWork: 'Proje Modülü ve Kaynak Makaleler',
      thCoreThesis: 'Dayandığı Sci-Phil Makale Dizisi',
      thEngineering: 'Teorik Dayanak ve Sistemdeki Rolü',
      sec3Title: '3. Teorik Fizik ve Bilgi-Kuramsal Temeller',
      sec4Title: '4. Beş Aşamalı Aktarım Boru Hattı ve Faz 1 Dijital Simülatör',
      sec4Lead:
        'Holografik "Evren Yazılımı" yaklaşımında cansız bir yapının veya çok-kübitli bir kuantum durumunun aktarımı beş ardışık işlem katmanından oluşan kapalı devre veri boru hattıyla yürütülür.',
      flow1: '1. Durum Taraması',
      flow2: '2. Enerji Ayrıştırma',
      flow3: '3. Dolanıklık Kanalı',
      flow4: '4. Yük Tahliyesi',
      flow5: '5. Yeniden Derleme',
      flow5Sub: 'Ayrık Zamanlı Sentez',
      sandboxKicker: 'Faz 1 Etkileşimli Simülasyon Çekirdeği',
      sandboxTitle: 'HOLO-KAPU v1.0 Kuantum Aktarım Sadakati ve Landauer Entropi Simülatörü',
      runMeasurement: 'Bell Ölçümü & Aktarım Dizisi Çalıştır',
      resetButton: 'Parametreleri Sıfırla',
      sec5Title: '4.1. Beş Aşamalı Aktarım Boru Hattı İşlem Akışı',
      sec6Title: '4.2. Boru Hattı Katmanları Doğrulama Ölçütleri ve Hata Riskleri',
      thSubsystem: 'Boru Hattı Katmanı',
      thInitialDraft: 'Giriş Verisi / Durumu',
      thOptimizedArch: 'Temel İşlem Mekanizması',
      thGain: 'Doğrulama Ölçütü ve Başlıca Hata Riski',
      sec71Badge: 'Bölüm 7.1 — Etik Kırmızı Çizgi',
      sec71Title: 'Özdeşlik Paradoksu ve Bilinç Güvenlik Protokolü (Biyolojik Dışlama)',
      rubricTitle: 'Üç Bütünleşik Deneysel Prototip ve Laboratuvar Donanım Birimi (Bölüm 5)',
      sec72Badge: 'Bölüm 5 & 7 — Donanım ve Fiziksel Koruma',
      sec72Title: 'Kapalı Devre Donanım Birimleri ve Güvenlik Kısıtları',
      sec8Title: 'Faz 1 & Faz 2 Öncelikli Uygulama Adımları ve Dijital İkiz Ön Doğrulama',
      sec91Title: '6. Dört Fazlı Ar-Ge, Simülasyon ve Doğrulama Yol Haritası',
      thPhaseDuration: 'Faz ve Süre',
      thDeliverables: 'Kapsam, Araştırma Hedefi ve Temel Somut Çıktılar',
      thVerification: 'Fizibilite ve Doğrulama Düzeyi',
      sec92Title: '6.1. Dört Fazlı Ar-Ge Zaman Çizelgesi (12 Çeyrek / 36+ Ay Ufku)',
      thWorkPackage: 'Ar-Ge Çalışma Paketi',
      monthPrefix: 'Ç',
      sec93Title: '7. Kritik Fiziksel Darboğazlar ve Risk Matrisi',
      thRiskArea: 'Risk / Darboğaz Alanı',
      thRiskDef: 'Fiziksel ve Kuramsal Kısıt',
      thRiskMitigation: 'Protokolde Öngörülen Azaltım Yaklaşımı',
      sec10Badge: 'Epistemolojik Özet & Bilimsel Dürüstlük',
      sec10Title: 'Bilimsel Sınırlar, Dijital Simülasyon ve Açık Araştırma Çerçevesi',
      pdfHeading: 'Orijinal Proje Raporu Belgesi (13 Sayfa · 3 Konsept Şekil)',
    },
    flowBarItems: [
      { labelKey: 'flow1', formulaText: 'No-Cloning State Capture' },
      { labelKey: 'flow2', formulaText: 'E = mc² · ΔE ≈ 0' },
      { labelKey: 'flow3', formulaText: '|Φ⁺⟩ = (|00⟩+|11⟩)/√2' },
      { labelKey: 'flow4', formulaText: 'E_min = k_B·T·ln 2', highlight: 'blue' },
      { labelKey: 'flow5', formulaText: 'Ĥ|Ψ⟩ = 0 · Ayrık Sentez', highlight: 'dark' },
    ],
    summaryParagraphs: [
      'Klasik bilimkurgu yaklaşımları ışınlanmayı, bir nesnenin atomlarını parçalayıp ışık hızına yakın hızlarda uzay boyunca fırlatma işlemi olarak kurgular. emrepelit-sciphi.ai.studio arşivindeki makale kümesinin çizdiği bilim–felsefe–simülasyon ekseni ise kökten farklı bir mimari önerir: Uzay-zaman salt fiziksel bir mesafe değil, holografik bir arayüz ve algısal illüzyondur [2], [6]; madde ise bu "Evren Yazılımı" içinde Higgs etkileşimiyle kütlesel özellik kazanmış bir enerji ve bilgi formudur [4], [7].',
      'HOLO-KAPU v1.0 protokolü bu kavramsal temelden hareketle ışınlanmayı bir fiziksel kütlesel taşıma problemi yerine, dört ana aşamadan oluşan bir bilgi–enerji adres güncellemesi olarak tasarlar: (1) Higgs–Enerji Çözümlemesi, (2) Dolanıklık Köprüsü (ER = EPR Kanalı), (3) Gözlemci İzolasyonu ve Entropik Dengeleme ve (4) Holografik Yeniden Derleme.',
      'Bilimsel Kapsam ve Epistemolojik Çerçeve: Bu belge, bugün mevcut yazılım ve bulut kuantum bilgisayarları üzerinde doğrudan uygulanabilecek simülasyon ve kuantum bilgi aktarımı aşamaları ile uzun vadeli spekülatif fizik yaklaşımlarını birbirinden kesin çizgilerle ayırır. Arşivdeki özdeşlik ve bilinç tartışmaları doğrultusunda canlı ve bilinçli sistemler deneysel kapsamın tamamen dışında tutulur; protokol yalnızca kuantum bilgi durumları ile cansız madde modellerini hedefler.',
    ],
    problemStatementIntro:
      'HOLO-KAPU v1.0, mevcut fizik yasalarına (özel görelilik, nedensellik, kopyalamama teoremi ve Landauer termodinamik alt sınırı) ve zihin felsefesi ilkelerine sadık kalarak aktarım yaklaşımlarını üç kesin kategoriye ayırır:',
    paradigmComparison: [
      {
        paradigm: 'Klasik Bilimkurgu Kütlesel Işınlama',
        scientificStatus2026:
          '1 kg kütlenin doğrudan enerjiye dönüştürülüp iki nokta arasında fiziksel olarak iletilmesi ≈ 9 × 10¹⁶ Joule düzeyinde yıkıcı termal ve radyatif enerji gerektirir; ışık hızından hızlı bilgi iletimi özel görelilikle çelişir.',
        legalEthicalStatus:
          'Fiziksel olarak kontrolsüz radyatif yayılım ve nedensellik ihlali iddiası bilimsel dürüstlük ilkesiyle reddedilir.',
        projectScope: 'KAPSAM DIŞI',
      },
      {
        paradigm: 'Canlı ve Bilinçli Sistemlerin Aktarımı',
        scientificStatus2026:
          'Kaynak odada çözülüp hedef odada yeniden örülen bir bilinçli organizmanın sürekliliğini koruyan aynı özne mi yoksa orijinalinin anılarına sahip yeni bir kopya mı olduğu deneysel olarak doğrulanamaz.',
        legalEthicalStatus:
          'Özdeşlik Paradoksu ve Biyolojik Dışlama Kuralı (Etik Kırmızı Çizgi) uyarınca canlı organizmalar ve bilinçli varlıklar hiçbir fazda kapsama alınmaz.',
        projectScope: 'KISA VADEDE İMKÂNSIZ (KAPSAM DIŞI)',
      },
      {
        paradigm: 'HOLO-KAPU v1.0 Bilgi-Öncelikli Kuantum Aktarım',
        scientificStatus2026:
          'Faz 1’de tarayıcı tabanlı dijital simülatör (Landauer entropi & decoherence testi), Faz 2’de gerçek bulut kuantum işlemcileri (IBM Quantum vb.) üzerinde çok-kübitli Bell ölçümü ve QEC doğrulaması; uzun vadede yalnızca cansız madde modelleri.',
        legalEthicalStatus:
          'Özel görelilik (≥2 klasik bit/kübit), kopyalamama teoremi, kapalı devre entropi tahliyesi ve kesin Biyolojik Dışlama Kuralı ile tam uyumludur.',
        projectScope: 'PROJE HEDEFİ',
      },
    ],
    conceptualBackbone: [
      {
        sourceWork: 'Uzay-Zaman Köprüsü (ER = EPR Kanalı)',
        dateLabel: 'Kaynaklar [1], [2], [3]',
        searchQuery: 'Kuantum Dolanıklılık ve Solucan Delikleri',
        coreThesis:
          'Kuantum Dolanıklılık ve Solucan Delikleri [1] · Kuantum Dolanıklılık ve Evrenin Dokusu: Uzay-Zaman İllüzyonu [2] · John Wheeler’ın Dinamik Evren Tezi ve Bunun Yorumu [3]',
        engineeringCounterpart:
          'Uzayın iki ayrı noktası arasındaki mesafeyi kuantum köpüğü ölçeğinde dolanık kanallarla sıfıra indiren ve durum eşlemesini sağlayan kuantum aktarım tüneli.',
      },
      {
        sourceWork: 'Kütle–Enerji Modülatörü',
        dateLabel: 'Kaynaklar [4], [5]',
        searchQuery: 'HIGGS Parçacığı',
        coreThesis:
          'Bir Enerji Formu Olarak HIGGS Parçacığı [4] · Big Bang’in Simetrisi: Madde-Enerji Dönüşümü ve Varoluşun Kökeni [5]',
        engineeringCounterpart:
          'Maddenin Higgs etkileşimiyle kazandığı kütle durumunun E = mc² simetrisi temelinde enerji spektrumuna çözülmesi ve hedefte yerel havuzdan geri örülmesi.',
      },
      {
        sourceWork: 'Evren Yazılımı ve Holografik Adresleme',
        dateLabel: 'Kaynaklar [6], [7]',
        searchQuery: 'Holografik İlke',
        coreThesis:
          'Holografik İlke ve Plato’nun Mağara Alegorisi [6] · Evrendeki Kara Madde Aslında Evren Yazılımının Aktif Edilmemiş Kütüphaneleri mi [7]',
        engineeringCounterpart:
          'Nesnenin üç boyutlu kütlesini taşımak yerine sınır yüzeyindeki holografik kodunu okuyup hedef koordinata işaretçi (pointer) olarak yazma modeli.',
      },
      {
        sourceWork: 'Kapalı Devre Yük Tahliyesi',
        dateLabel: 'Kaynaklar [8], [9]',
        searchQuery: 'Kapalı Devre',
        coreThesis:
          'Evrenin Kapalı Devre Tasarımı ve Fazla Yüklerin Sistemden Uzaklaştırılması [8] · Evren Yazılımında Karadeliklerin İşlevi [9]',
        engineeringCounterpart:
          'Dönüşüm sırasında açığa çıkan termal, radyatif ve entropik artık yükün karadelik olay ufku mantığına benzer kontrollü bir soğutma ve emilim kanalına aktarılması.',
      },
      {
        sourceWork: 'Zaman Penceresi ve Kuantum Çekirdek',
        dateLabel: 'Kaynaklar [10], [11], [12]',
        searchQuery: 'Zamanın Ayrık Yapısı',
        coreThesis:
          'Zamanın Simülasyon Yapısı ve Nöronal Zaman Algısı [10] · Zamanın Ayrık Yapısı ve Yaratılış Süreci [11] · Kuantum Bilgisayar Mantığı ve Gelişim Önerileri [12]',
        engineeringCounterpart:
          'Wheeler–DeWitt denklemlerindeki zamansız kuantum rejimine ve ayrık zaman adımlarına senkronize çalışan hibrit kuantum işlemci kontrol mekanizması.',
      },
      {
        sourceWork: 'Gözlemci Kalkanı ve Bilgi Maliyeti',
        dateLabel: 'Kaynaklar [13], [14], [15]',
        searchQuery: 'Entropik Akıştan Bilgi Getirmenin Maliyeti',
        coreThesis:
          'Kuantum Değişkenliği ve Gözlemci Etkisi [13] · Kuantum Süperpozisyonu ve Karar Alma İlişkisi [14] · Kaderin Kökeni: Entropik Akıştan Bilgi Getirmenin Maliyeti [15]',
        engineeringCounterpart:
          'Aktarım süresince çevreyle etkileşimi (decoherence) kesen kriyojenik yalıtım odası ve her bitlik bilgi aktarımı için gereken Landauer entropik enerji maliyeti hesabı.',
      },
      {
        sourceWork: 'Özdeşlik ve Bilinç Protokolü',
        dateLabel: 'Kaynaklar [16], [17], [18]',
        searchQuery: 'İnsan Bilinci Robotlara Aktarılabilir mi',
        coreThesis:
          'İnsan Bilinci Robotlara Aktarılabilir mi? [16] · Hangi Zamanı Yaşamaktayız ve Zamanda Yolculuk Yapsak Biz Olarak Kalır Mıyız [17] · Madde ve Bilinç İkilemi: Telepati Mümkün mü? [18]',
        engineeringCounterpart:
          'Biyolojik ve bilinçli sistemlerde "kopya oluşturma" paradoksunu inceleyen felsefi-etik sınırlandırma ve kesin biyolojik dışlama güvenlik katmanı.',
      },
    ],
    architectureIntro:
      'Protokolün kavramsal tutarlılığını sağlamak için Sci-Phil arşivindeki temel ilkeler dört fiziksel ve bilgi-kuramsal dayanak etrafında formüle edilmiştir (Bölüm 3.1 – 3.4):',
    layers: [
      {
        layerNumber: 'Dayanak 3.1',
        name: 'ER = EPR Yaklaşımı ve Uzay-Zaman Dokusunun Aşılması',
        roleTitle: '|Φ⁺⟩_AB = (|00⟩_AB + |11⟩_AB) / √2',
        summary:
          'Metrik mesafe temel bir gerçeklik değil, kuantum dolanıklık ağının makroskobik ölçekte ortaya çıkardığı türevsel bir geometridir [1], [2], [3].',
        details: [
          'Kaynak (A) ve hedef (B) düğümleri arasında önceden paylaşılan maksimum dolanık Bell çiftleri, bu geometrinin mikroskobik köprüleri olarak işlev görür.',
          'Hedef düğümde orijinal kuantum durumunun hatasız yeniden kurulması için kaynakta yapılan Bell ölçümünün klasik bit sonucu (en az 2 klasik bit/kübit) ışık hızı sınırı dahilinde hedefe iletilmek zorundadır; böylece özel görelilik ve nedensellik yasaları korunur.',
        ],
        stackKeywords: ['ER = EPR Kanalı', 'Bell Durum Paylaşımı', '≥2 Klasik Bit / Kübit', 'Özel Görelilik Uyumu'],
      },
      {
        layerNumber: 'Dayanak 3.2',
        name: 'Higgs Etkileşimi ve Kütle–Enerji Bütçesi',
        roleTitle: 'E = mc² ⇒ 1 kg ≈ 9 × 10¹⁶ Joule',
        summary:
          'Maddenin enerjiyle simetrik yapısı ve kütlenin Higgs alanı etkileşimi üzerinden kazanıldığı yorumu [4], [5], aktarım enerji bütçesini doğrudan belirler.',
        details: [
          '1 kg kütlenin tam enerji eşdeğeri ≈ 9 × 10¹⁶ Joule düzeyindedir; bu enerjinin iki nokta arasında fiziksel iletimi yıkıcı termal ve radyatif riskler doğurur.',
          'Bu nedenle HOLO-KAPU v1.0, kütleyi doğrudan ışınlamak yerine bilgi-öncelikli yaklaşımı benimser: Kaynakta madde yerel enerji deposuna çözülürken yalnızca kuantum durum haritası aktarılır ve hedef düğümde yerel enerji/atom havuzuyla yapı yeniden sentezlenir.',
        ],
        stackKeywords: ['Higgs Etkileşimi', 'E = mc² Simetrisi', 'Bilgi-Öncelikli Aktarım', 'Yerel Atom Havuzu'],
      },
      {
        layerNumber: 'Dayanak 3.3',
        name: 'Holografik Adresleme ve Kopyalamama İlkesi',
        roleTitle: 'No-Cloning Theorem & 2B Sınır İşaretçisi',
        summary:
          'Holografik ilke ve "aktif edilmemiş kütüphaneler" metaforu [6], [7], 3B hacimdeki tüm fiziksel bilginin 2B sınır yüzeyinde kodlanabileceğini öngörür.',
        details: [
          'Aktarım, nesnenin durum vektörünü bir koordinattan silip diğer koordinatta etkinleştiren bir bellek işaretçisi (pointer) güncellemesi olarak ele alınır.',
          'Kuantum mekaniğinin kopyalamama teoremi (no-cloning theorem) uyarınca bilinmeyen bir kuantum durumu kopyalanamaz; durum verisi okunduğu anda kaynak nesnenin özgün kuantum düzeni zorunlu olarak çözülür.',
        ],
        stackKeywords: ['Holografik İlke', 'Bellek İşaretçisi (Pointer)', 'Kopyalamama Teoremi', 'Evren Yazılımı'],
      },
      {
        layerNumber: 'Dayanak 3.4',
        name: 'Ayrık Zaman Adımları ve Landauer Entropi Maliyeti',
        roleTitle: 'Ĥ|Ψ⟩ = 0  |  E_min = k_B · T · ln 2',
        summary:
          'Zamanın ayrık işlem adımlarından oluştuğu ve kuantum kütleçekimi ölçeğinde zamansız Wheeler–DeWitt denklemiyle ifade edildiği tezi [10], [11], senkronizasyon penceresini tanımlar.',
        details: [
          'Entropik akıştan düzenli bilgi çekmenin veya bir bitlik durumu sıfırlamanın termodinamik alt sınırı E_min = k_B · T · ln 2 ile belirlenir [15].',
          'Sıcaklık (T) mutlak sıfıra ne kadar yaklaştırılırsa bilgi işleme maliyeti ve termal gürültü o ölçüde düşer; bu durum aktarım odasının kriyojenik ortamda tutulmasını zorunlu kılar.',
        ],
        stackKeywords: ['Wheeler–DeWitt (Ĥ|Ψ⟩ = 0)', 'Landauer Alt Sınırı', 'Kriyojenik Yalıtım', 'Ayrık Zaman Saati'],
      },
    ],
    hybridDecisionSteps: [
      {
        step: '01',
        title: 'Kuantum Durum Taraması (State Capture)',
        formula: 'F(ρ, σ) ≥ F_eşik',
        description:
          'Nesnenin temel etkileşim matrisi ve kuantum faz ilişkileri kopyalamama teoremine uygun biçimde okunur; kaynak durum eşzamanlı olarak çözülür.',
      },
      {
        step: '02',
        title: 'Higgs–Enerji Ayrıştırması',
        formula: 'E = mc² · ΔE ≈ 0',
        description:
          'Kaynak odadaki madde kapalı devre manyetik hapsetme ve enerji koruma halkası içine alınarak kontrolsüz yayılım olmadan yerel enerji tamponuna indirgenir [4], [8].',
      },
      {
        step: '03',
        title: 'Dolanıklık Kanalı ve Bell Ölçümü',
        formula: '|Φ⁺⟩_AB = (|00⟩+|11⟩)/√2',
        description:
          'Kaynak ve hedef odalarda önceden hazırlanmış dolanık Bell çiftleri senkronize edilir; ortak ölçüm sonuçları klasik doğrulama kanalından hedefe aktarılır [1].',
      },
      {
        step: '04',
        title: 'Entropik Maliyet ve Fazla Yük Tahliyesi',
        formula: 'E_min = k_B · T · ln 2',
        description:
          'Karadelik olay ufku emilim mantığı doğrultusunda dönüşümün ürettiği aşırı ısı, radyasyon ve entropik bilgi artığı kriyojenik soğutma tamponlarına (sink) yönlendirilir [8], [9].',
      },
      {
        step: '05',
        title: 'Hedef Koordinatta Yeniden İnşa',
        formula: 'Ĥ|Ψ⟩ = 0 · U ∈ {I, X, Z, XZ}',
        description:
          'Hedef odadaki hazır temel enerji ve madde havuzu, gelen kuantum durum verisi ve klasik faz düzeltme anahtarlarıyla ayrık zaman adımında yeniden örülür [11].',
      },
    ],
    decisionScenarios: [
      {
        id: 'bell-2qubit',
        label: '2-Kübit Bell Durumu Aktarımı (Faz 2 Bulut QPU)',
        domain: 'Yardımcı Robotik Görevi',
        prompt:
          'IBM Quantum benzeri bulut işlemcisinde paylaşılan maksimum dolanık |Φ⁺⟩ çifti üzerinden 2-kübitlik kuantum durum aktarımı ve klasik 4-bit faz düzeltme senkronizasyonu.',
        memoryNodes: ['ER = EPR Kanalı', 'Bell Ölçümü', 'QEC Doğrulaması'],
        candidates: [
          {
            id: 'h1',
            action: 'Kriyojenik 15 mK vakum yalıtımı + Surface Code QEC ile klasik 4-bit anahtar gönder ve üniter düzeltme uygula',
            baseAmplitude: 0.85,
            phaseRad: 0.12,
            cpuSafetyStatus: 'ONAYLANDI',
            cpuRuleReason: 'Durum sadakati eşiği aşıldı, özel görelilik uyumlu klasik kanal tamamlandı.',
            sourceNote: 'Bölüm 3.1 & 6 (Faz 2)',
          },
        ],
      },
    ],
    cognitivePipelineSteps: [
      {
        step: '01',
        title: 'Kuantum Durum Taraması (State Capture)',
        description:
          'Nesnenin salt kaba atomik koordinatları değil, temel etkileşim matrisi ve kuantum faz ilişkileri kopyalamama teoremine uygun biçimde okunur; okuma işlemi kaynak durumu eşzamanlı olarak çözer.',
      },
      {
        step: '02',
        title: 'Higgs–Enerji Ayrıştırması',
        description:
          'Kaynak odadaki madde, kapalı devre enerji koruma halkası içine alınarak kontrolsüz yayılım olmadan yerel enerji tamponuna indirgenir [4], [8].',
      },
      {
        step: '03',
        title: 'Dolanıklık Kanalının Açılması ve Bell Ölçümü',
        description:
          'Kaynak ve hedef odalarda önceden hazırlanmış dolanık parçacık çiftleri senkronize edilir; kaynakta gerçekleştirilen ortak ölçüm sonuçları klasik doğrulama kanalından hedefe aktarılır [1].',
      },
      {
        step: '04',
        title: 'Entropik Maliyet ve Fazla Yük Tahliyesi',
        description:
          'Kapalı devre tasarım prensibi ve karadelik olay ufku emilim mantığı doğrultusunda dönüşümün ürettiği aşırı ısı, radyasyon ve entropik bilgi artığı yüksek kapasiteli soğutma/emilim tamponlarına (sink) yönlendirilir [8], [9].',
      },
      {
        step: '05',
        title: 'Hedef Koordinatta Yeniden İnşa',
        description:
          'Hedef odadaki hazır temel enerji ve madde havuzu, gelen kuantum durum verisi ve klasik faz düzeltme anahtarlarıyla şekillendirilerek orijinal yapı ayrık zaman adımında yeniden oluşturulur [11].',
      },
    ],
    roboticsIntro:
      'Beş aşamalı HOLO-KAPU v1.0 aktarım boru hattının her katmanı için tanımlanan giriş verileri, temel işlem mekanizmaları, doğrulama ölçütleri ve başlıca hata riskleri (Rapor Sayfa 7):',
    hardwareRevisions: [
      {
        subsystem: '1. Durum Taraması',
        initialDraftApril2026: 'Kaynak nesne / çok-kübitli sistem',
        optimizedArchitecture:
          'Kopyalamama uyumlu kuantum faz ve etkileşim matrisi çıkarımı',
        gain: 'Ölçüt: Durum sadakati (State Fidelity) eşiği · Risk: Eksik faz okuması, erken dalga çökmesi',
      },
      {
        subsystem: '2. Enerji Ayrıştırma',
        initialDraftApril2026: 'Çözülen kaynak kütlesi',
        optimizedArchitecture:
          'Kapalı devre manyetik hapsetme ve enerji spektrumuna indirme',
        gain: 'Ölçüt: Enerji korunum sapması (ΔE ≈ 0) · Risk: Termal kaçak, radyatif kayıp',
      },
      {
        subsystem: '3. Dolanıklık Kanalı',
        initialDraftApril2026: 'Paylaşılan Bell çiftleri ve ölçüm verisi',
        optimizedArchitecture:
          'Bell durum ölçümü + klasik düzeltme anahtarı iletimi',
        gain: 'Ölçüt: Bell eşitsizliği ihlali ve kanal tutarlılığı · Risk: Dolanıklık zayıflaması, sinyal gecikmesi',
      },
      {
        subsystem: '4. Yük Tahliyesi',
        initialDraftApril2026: 'Artık ısı ve entropi yükü',
        optimizedArchitecture:
          'Kriyojenik soğutma tamponları ve tek yönlü entropi boşaltımı',
        gain: 'Ölçüt: Oda içi sıcaklık ve entropi dengesi · Risk: Tampon doygunluğu, geri yansıma gürültüsü',
      },
      {
        subsystem: '5. Yeniden Derleme',
        initialDraftApril2026: 'Durum matrisi + yerel enerji havuzu',
        optimizedArchitecture:
          'Üniter düzeltme kapıları ve ayrık zamanlı yapı sentezi',
        gain: 'Ölçüt: Hedefte yapısal ve faz özdeşliği · Risk: Hizalama hatası, yapısal kusur',
      },
    ],
    consciousnessAudit: {
      principle:
        'Bir insanın veya bilinçli bir organizmanın tüm atomik dizilimi, sinaptik bağlantıları ve kuantum faz verisi kaynak odada çözülüp hedef odada kusursuz biçimde yeniden oluşturulduğunda ortaya çıkan varlık sürekliliğini koruyan aynı özne midir, yoksa orijinalinin anılarına sahip yeni bir kopya mıdır? Mevcut fizik ve zihin felsefesi bu soruya deneysel olarak doğrulanabilir bir yanıt sunmadığından, HOLO-KAPU v1.0 kesin bir Biyolojik Dışlama Kuralı uygular [16], [17], [18].',
      rubric:
        'HOLO-KAPU v1.0 mimarisinin deneysel test ve simülasyon ortamı, fiziksel gürültüyü en aza indirmek ve kuantum eşevreliliğini korumak üzere birbiriyle bütünleşik üç ana donanım biriminden oluşur (Bölüm 5 · Şekil 3):',
      tools: [
        {
          name: '5.1 Kapalı Devre Süperiletken Aktarım Odası (Gözlemci Kalkanı)',
          description:
            'Kuantum süperpozisyonunun dış çevreyle etkileşime girerek erken çökmesini (decoherence) önlemek için mutlak sıfıra yakın kriyojenik vakum silindiri ve eşmerkezli süperiletken manyetik hapsetme halkalarıyla yalıtım sağlar [8], [13], [14].',
        },
        {
          name: '5.2 Kriyojenik Kuantum İşlemci Çekirdeği & 5.3 Holografik Telemetri Merkezi',
          description:
            'Yüksek kübitli kontrol çekirdeği Bell çiftlerinin dağıtımını ve gerçek zamanlı QEC kodlarını yürütür [12]; emrepelit-sciphi.ai.studio dijital ikiz konsolları enerji sapmalarını, Landauer eşiklerini ve güvenlik kesicilerini anlık izler.',
        },
      ],
      dualTransparencyOutput:
        'Kesin Kural: Canlı organizmalar ve bilinçli varlıklar hiçbir fazda deneysel aktarım kapsamına alınmaz. Proje yalnızca kuantum bilgi durumlarının güvenilir iletimini ve uzun vadede cansız fiziksel sistemlerin kuramsal modellemesini hedefler.',
    },
    legalSecurityShield: [
      {
        title: '5.1 Kapalı Devre Süperiletken Aktarım Odası',
        description:
          'Eşmerkezli manyetik hapsetme halkaları hem dış elektromanyetik gürültüyü perdeler hem de kapalı devre enerji dönüşümü sırasında oluşan fazla yükü tek yönlü olarak soğutma tamponlarına aktarır [8], [13].',
      },
      {
        title: '5.2 Kriyojenik Kuantum İşlemci Çekirdeği',
        description:
          'Kuantum Bilgisayar Mantığı ilkeleriyle uyumlu kontrol çekirdeği; Bell çifti dağıtımını, gerçek zamanlı kuantum hata düzeltme (QEC) kodlarını ve klasik doğrulama kanalının ayrık zaman saatine senkronizasyonunu üstlenir [12].',
      },
      {
        title: '5.3 Holografik Telemetri ve Dijital İkiz Merkezi',
        description:
          'Fiziksel veya bulut kuantum kanal etkinleştirilmeden önce senaryo dijital ikiz ortamında sınanır; enerji sapmaları, Landauer entropi eşikleri, eşevrelilik süreleri ve çökme olasılıkları güvenlik kesicilerini yönetir.',
      },
      {
        title: 'Biyolojik Dışlama Kuralı (Etik Kırmızı Çizgi)',
        description:
          'Özdeşlik paradoksu nedeniyle tüm biyolojik ve bilinçli sistemler çekirdek düzeyde dışlanır; protokol yalnızca kuantum bilgi durumları ve cansız madde modelleri için tasarlanır [16], [17], [18].',
      },
      {
        title: 'Özel Görelilik ve Nedensellik Uyumu',
        description:
          'Işık hızından hızlı bilgi iletimi iddiası reddedilir; hedef odada durumun çözümlenmesi için klasik kanaldan en az 2 bit/kübit Bell ölçüm sonucunun iletilmesi zorunludur.',
      },
    ],
    webLabIntro:
      'HOLO-KAPU v1.0, güncel fizik ve mühendislik sınırları gözetilerek bugün hemen üretilebilecek dijital simülasyon (Faz 1) ve gerçek bulut kuantum donanımı (Faz 2) adımlarını önceliklendirir (Rapor Sayfa 11):',
    demoSteps: [
      {
        timeframe: 'Faz 1 · Adım 01',
        title: 'Simülasyon Çekirdeğinin Kurulması',
        description:
          'Kullanıcıların sıcaklık (T), çevresel gürültü katsayısı, dolanık çift sayısı ve hata düzeltme düzeyini değiştirerek aktarım sadakati ile Landauer entropi maliyetini canlı gözlemleyebileceği interaktif modelin yayına alınması.',
      },
      {
        timeframe: 'Faz 1 · Adım 02',
        title: 'Dijital İkiz Ön Doğrulama ve Kesiciler',
        description:
          'Aktarım dizisi başlatılmadan önce dolanık kanal sadakatinin güvenlik eşiğini aşması, Biyolojik Dışlama Kuralı onayı ve Landauer termal bütçesinin doğrulanması.',
      },
      {
        timeframe: 'Faz 2 · Adım 03',
        title: 'Bulut QPU Donanım Doğrulama Protokolü',
        description:
          'İki ve dört kübitlik dolanık durumların gerçek bulut kuantum işlemcileri (IBM Quantum vb.) üzerinde ışınlanarak teorik simülasyon ile fiziksel donanım gürültüsü arasındaki sapmanın ölçülmesi.',
      },
      {
        timeframe: 'Faz 2 · Adım 04',
        title: 'Gürültü Haritası ve Sadakat Teknik Raporu',
        description:
          'Bell ölçümü, QEC hata düzeltme kazancı ve tekrarlanabilir durum sadakati (State Fidelity) sonuçlarının açık teknik rapor halinde yayımlanması.',
      },
    ],
    phases: [
      {
        phase: 'Faz 1',
        months: '0–6 Ay',
        title: 'Dijital Simülatör',
        deliverables:
          'Sci-Phil makalelerindeki denklemler ve protokol kurallarıyla çalışan web tabanlı interaktif ışınlanma simülatörü (kübit aktarımı, entropi maliyeti, gözlemci gürültüsü testi), kuantum devre motoru ve parametre duyarlılık analiz arayüzü.',
        verificationCriteria:
          'Hemen Uygulanabilir: Standart yazılım ve kuantum devre simülasyon kütüphaneleriyle doğrulanabilir.',
      },
      {
        phase: 'Faz 2',
        months: '6–18 Ay',
        title: 'Kuantum Bilgi Işınlanması',
        deliverables:
          'Gerçek bulut kuantum işlemcileri (IBM Quantum vb.) üzerinde çoklu-kübit kuantum durum ışınlanması, Bell ölçümü ve kuantum hata düzeltme (QEC) protokolleri; doğrulanmış devre kodu, gürültü haritası ve durum sadakati (Fidelity) teknik raporu.',
        verificationCriteria:
          'Mevcut Teknolojiyle Test Edilebilir: Gerçek donanım üzerinde tekrarlanabilir deneysel sonuçlar verir.',
      },
      {
        phase: 'Faz 3',
        months: '18–36 Ay',
        title: 'Makro-Simülasyon ve Enerji Modellemesi',
        deliverables:
          'Moleküler düzeyde kapalı devre madde–enerji dönüşümünün termodinamik, Higgs etkileşimli ve bilgi-kuramsal sınırlarının yüksek başarımlı hesaplama modelleriyle analizi; Kapalı Devre Entropi ve Higgs Enerji Bütçesi Teknik Raporu ile moleküler durum sıkıştırma algoritmaları.',
        verificationCriteria:
          'Teorik / Hesaplamalı Araştırma: Süperbilgisayar ve teorik fizik modelleme altyapısı gerektirir.',
      },
      {
        phase: 'Faz 4',
        months: 'Uzun Vade',
        title: 'Makroskobik Madde ve Bilinç Eşiği',
        deliverables:
          'Cansız makro-nesne aktarımına yönelik ileri fizik deney altyapısının tasarımı ve canlı/bilinçli sistemlerde özdeşlik sorununu düzenleyen Felsefi–Etik Güvenlik Çerçevesi ile ileri kuramsal fizik deney tasarım belgesi.',
        verificationCriteria:
          'Spekülatif / Uzun Vadeli Vizyon: Temel fizikte ve kriyojenik mühendislikte çığır açıcı atılımlara bağlıdır.',
      },
    ],
    ganttRows: [
      { workPackage: 'Faz 1: Dijital Simülatör & Landauer Motoru (0–6 Ay)', activeMonths: [1, 2] },
      { workPackage: 'Faz 2: Bulut QPU (2–4 Kübit) & QEC Doğrulaması (6–18 Ay)', activeMonths: [3, 4, 5, 6] },
      { workPackage: 'Faz 3: Moleküler Kapalı Devre & Higgs Enerji Modellemesi (18–36 Ay)', activeMonths: [7, 8, 9, 10, 11, 12] },
      { workPackage: 'Faz 4: Cansız Makro-Deney Tasarımı & Etik Sözleşme (Uzun Vade)', activeMonths: [10, 11, 12] },
    ],
    risks: [
      {
        area: 'Enerji ve Entropi Bütçesi',
        definition:
          '1 kg kütlenin tam enerji karşılığı ≈ 9 × 10¹⁶ Joule düzeyindedir; ayrıca her bitlik bilgi işleme Landauer alt sınırına (E_min = k_B · T · ln 2) tabidir [15].',
        mitigationPlanB:
          'Doğrudan kütlesel enerji iletimi yerine holografik durum aktarımı ve hedef düğümde yerel enerji/madde havuzundan sentez modeli esas alınır.',
      },
      {
        area: 'Eşzamanlılık ve Işık Hızı Sınırı',
        definition:
          'Kuantum dolanıklılık korelasyonları anlık görünse de hedef odada durumun doğru çözümlenmesi için klasik kanaldan Bell ölçüm sonucunun iletilmesi zorunludur.',
        mitigationPlanB:
          'Işık hızından hızlı bilgi iletimi iddiası reddedilir; sistem özel görelilik ve nedensellik kurallarına tam uyumlu klasik senkronizasyon kanalıyla çalışır.',
      },
      {
        area: 'Gözlemci Çökmesi (Decoherence)',
        definition:
          'Makroskobik yapılarda termal titreşimler ve çevresel foton etkileşimleri kuantum eşevreliliğini saniyenin çok küçük kesirlerinde bozar [13].',
        mitigationPlanB:
          'Kriyojenik vakum yalıtımı, süperiletken manyetik perdeleme ve aktif kuantum hata düzeltme (QEC) kodları katmanlı koruma olarak uygulanır.',
      },
      {
        area: 'Kopyalamama ve Veri Bütünlüğü',
        definition:
          'Kaynak kuantum durumu okuma anında yıkıma uğradığından, aktarım sırasındaki herhangi bir kanal kopması kaynak yapının geri döndürülemez kaybına yol açar.',
        mitigationPlanB:
          'Dijital ikiz ön doğrulaması tamamlanmadan ve dolanık kanal sadakati güvenlik eşiğini aşmadan aktarım dizisi başlatılmaz.',
      },
    ],
    expectedContribution:
      'HOLO-KAPU v1.0, Emre Pelit Sci-Phil arşivindeki 18 temel makalenin kuantum dolanıklılık (ER = EPR), Higgs enerji simetrisi, holografik adresleme, kapalı devre entropi tahliyesi ve bilinç etiği eksenindeki kuramsal tezlerini tek bir doğrulanabilir Ar-Ge mimarisinde birleştirir. Bugün doğrudan çalıştırılabilen Faz 1 dijital simülatörü ve Faz 2 bulut kuantum donanım deneylerini uzun vadeli kuramsal fizik araştırmalarından şeffaf biçimde ayırarak ve kesin Biyolojik Dışlama Kuralını mimariye gömerek bilimsel dürüstlük ve etik sorumluluk temelinde açık bir araştırma çerçevesi sunar.',
    references: [
      { index: 1, title: 'Kuantum Dolanıklılık ve Solucan Delikleri', searchQuery: 'Kuantum Dolanıklılık ve Solucan Delikleri' },
      { index: 2, title: 'Kuantum Dolanıklılık ve Evrenin Dokusu: Uzay-Zaman İllüzyonu', searchQuery: 'Uzay-Zaman İllüzyonu' },
      { index: 3, title: 'John Wheeler’ın Dinamik Evren Tezi ve Bunun Yorumu', searchQuery: 'John Wheeler' },
      { index: 4, title: 'Bir Enerji Formu Olarak HIGGS Parçacığı', searchQuery: 'HIGGS Parçacığı' },
      { index: 5, title: 'Big Bang’in Simetrisi: Madde-Enerji Dönüşümü ve Varoluşun Kökeni', searchQuery: 'Madde-Enerji Dönüşümü' },
      { index: 6, title: 'Holografik İlke ve Plato’nun Mağara Alegorisi', searchQuery: 'Holografik İlke' },
      { index: 7, title: 'Evrendeki Kara Madde Aslında Evren Yazılımının Aktif Edilmemiş Kütüphaneleri mi', searchQuery: 'Kara Madde' },
      { index: 8, title: 'Evrenin Kapalı Devre Tasarımı ve Fazla Yüklerin Sistemden Uzaklaştırılması', searchQuery: 'Kapalı Devre' },
      { index: 9, title: 'Evren Yazılımında Karadeliklerin İşlevi', searchQuery: 'Karadeliklerin İşlevi' },
      { index: 10, title: 'Zamanın Simülasyon Yapısı ve Nöronal Zaman Algısı', searchQuery: 'Zamanın Simülasyon Yapısı' },
      { index: 11, title: 'Zamanın Ayrık Yapısı ve Yaratılış Süreci', searchQuery: 'Zamanın Ayrık Yapısı' },
      { index: 12, title: 'Kuantum Bilgisayar Mantığı ve Gelişim Önerileri', searchQuery: 'Kuantum Bilgisayar Mantığı' },
      { index: 13, title: 'Kuantum Değişkenliği ve Gözlemci Etkisi', searchQuery: 'Gözlemci Etkisi' },
      { index: 14, title: 'Kuantum Süperpozisyonu ve Karar Alma İlişkisi', searchQuery: 'Kuantum Süperpozisyonu' },
      { index: 15, title: 'Kaderin Kökeni: Entropik Akıştan Bilgi Getirmenin Maliyeti', searchQuery: 'Entropik Akıştan Bilgi Getirmenin Maliyeti' },
      { index: 16, title: 'İnsan Bilinci Robotlara Aktarılabilir mi?', searchQuery: 'İnsan Bilinci Robotlara Aktarılabilir mi' },
      { index: 17, title: 'Hangi Zamanı Yaşamaktayız ve Zamanda Yolculuk Yapsak Biz Olarak Kalır Mıyız', searchQuery: 'Zamanda Yolculuk' },
      { index: 18, title: 'Madde ve Bilinç İkilemi: Telepati Mümkün mü?', searchQuery: 'Telepati Mümkün mü' },
    ],
  },
];
