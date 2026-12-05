import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Eye,
  AlertTriangle,
  Sun,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Camera,
  HeartPulse,
  Activity,
  Droplets,
  HandMetal
} from "lucide-react";

export const metadata = {
  title: "Melanoma ABCDE & Clinical Guide | DermaScan AI",
  description: "Learn about melanoma detection types, pathology, causes, the square ABCDE criteria, and safe non-prescription daily skin care advice.",
};

export default function AbcdeGuidePage() {
  const abcdeCriteria = [
    {
      letter: "A",
      name: "Asymmetry",
      badge: "Shape Irregularity",
      summary: "One half does not match the other.",
      details: "Benign moles are usually circular and symmetrical. If you draw a line through the center and the two halves do not match in outline or elevation, this is an asymmetry flag.",
      warningSign: "Unequal halves or irregular geometric contour",
    },
    {
      letter: "B",
      name: "Border",
      badge: "Margin Definition",
      summary: "Edges are ragged, notched, or blurred.",
      details: "Healthy moles typically have smooth, distinct, well-defined boundaries. Early melanomas frequently present with ragged, scalloped, notched, or hazy borders fading into surrounding skin.",
      warningSign: "Notched, scalloped, or poorly defined margins",
    },
    {
      letter: "C",
      name: "Color",
      badge: "Pigment Variance",
      summary: "Variegated shades within one spot.",
      details: "Benign moles tend to be a single uniform shade of brown or tan. Melanomas often present with mixed pigmentation: patches of tan, dark brown, deep black, or areas of red, white, and blue.",
      warningSign: "Multiple colors or mottled pigmentation",
    },
    {
      letter: "D",
      name: "Diameter",
      badge: "Size Threshold",
      summary: "Larger than 6 mm across (~pencil eraser).",
      details: "Melanomas are often larger than 6 millimeters (approx. 1/4 inch or the size of a standard pencil eraser) when diagnosed, though early melanomas can be detected at smaller sizes.",
      warningSign: "Diameter exceeds 6 mm or shows steady expansion",
    },
    {
      letter: "E",
      name: "Evolving",
      badge: "Dynamic Changes",
      summary: "Noticeable changes in size, shape, or feel.",
      details: "The most important clinical indicator. Any mole or spot that is changing in size, shape, surface texture, elevation, or that begins itching, tingling, crusting, or bleeding demands attention.",
      warningSign: "Rapid morphologic shift or new bleeding/itching",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 py-4">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg liquid-glass-button text-xs font-semibold text-slate-300 hover:text-white active:scale-[0.97] transition-all duration-200 group w-fit"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Scanner HUD</span>
        </Link>
        <div className="flex items-center space-x-2">
          <span className="text-[11px] font-mono text-sky-400 px-3 py-1 rounded-lg liquid-glass-subtle border border-sky-500/20">
            Clinical Reference Standard &bull; AAD / ISIC
          </span>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="p-6 sm:p-8 rounded-2xl liquid-glass relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex items-center space-x-2.5 mb-3">
          <div className="w-9 h-9 rounded-xl liquid-glass-accent flex items-center justify-center text-sky-400">
            <BookOpen className="w-5 h-5" />
          </div>
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-sky-400">
            Dermatological Reference & Patient Guide
          </span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
          Melanoma ABCDE & Clinical Skin Guide
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
          A patient-centered clinical guide explaining screening detection methods, melanoma disease pathology, environmental causes, the square ABCDE criteria, and safe non-prescription daily care advice.
        </p>
      </div>

      {/* Section 1: Melanoma ABCDE Diagnostic Criteria in Small Squares */}
      <div className="space-y-4">
        <div>
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-sky-400" />
            <h2 className="text-base sm:text-lg font-black text-white tracking-tight uppercase">
              Melanoma ABCDE Criteria (Square Screening Tiles)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Five classic morphological indicators developed by dermatologists for visual self-examination and clinical triage.
          </p>
        </div>

        {/* 5 Small Square Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {abcdeCriteria.map((c) => (
            <div
              key={c.letter}
              className="p-4 rounded-xl liquid-glass flex flex-col justify-between border border-white/[0.08] hover:border-sky-400/40 transition-all duration-200 group hover:shadow-[0_8px_25px_rgba(56,189,248,0.15)]"
            >
              <div>
                {/* Square Badge for Letter */}
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl liquid-glass-accent border border-sky-400/30 flex items-center justify-center text-lg font-mono font-black text-sky-300 shadow-[0_0_15px_rgba(56,189,248,0.25)] group-hover:scale-105 transition-transform">
                    {c.letter}
                  </div>
                  <span className="text-[10px] font-mono font-semibold text-slate-400 px-2 py-0.5 rounded-md bg-white/[0.05]">
                    {c.badge}
                  </span>
                </div>

                <h3 className="text-sm font-extrabold text-white group-hover:text-sky-300 transition-colors">
                  {c.name}
                </h3>
                <p className="text-[11px] font-medium text-sky-400 mt-1 leading-snug">
                  {c.summary}
                </p>
                <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                  {c.details}
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center space-x-1.5 text-[10px] text-amber-300 font-medium">
                <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
                <span className="truncate">{c.warningSign}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Clinical Detection Types & Disease Pathology */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card: What the Type of Detection Is */}
        <div className="p-5 sm:p-6 rounded-xl liquid-glass space-y-4 border-t border-sky-500/30">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg liquid-glass-accent flex items-center justify-center text-sky-400">
              <Eye className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">
                What the Type of Detection Is
              </h3>
              <p className="text-[11px] text-slate-400">Multimodal examination modalities</p>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Skin cancer screening operates across four progressive tiers of inspection, combining patient awareness with advanced optical and computational tools:
          </p>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-lg liquid-glass-subtle border border-white/[0.06]">
              <p className="font-bold text-slate-200 flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                <span>1. Visual Patient Self-Screening (ABCDE Method)</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                Macroscopic naked-eye observation using the ABCDE mnemonic to detect high-risk asymmetries or evolution before lesions progress.
              </p>
            </div>

            <div className="p-3 rounded-lg liquid-glass-subtle border border-white/[0.06]">
              <p className="font-bold text-slate-200 flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>2. Dermoscopy (Epiluminescence Microscopy)</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                Specialized handheld optical dermatoscopes with cross-polarized illumination that magnify and render deep pigment networks and vascular telangiectasias invisible to the naked eye.
              </p>
            </div>

            <div className="p-3 rounded-lg liquid-glass-subtle border border-white/[0.06]">
              <p className="font-bold text-slate-200 flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                <span>3. Deep Learning Computer-Aided Triage (DermaScan AI)</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                Vision Transformers and Attention Rollout neural heatmaps that rapidly analyze dermatoscopic image textures to quantify malignancy probability and assist triage decisions.
              </p>
            </div>

            <div className="p-3 rounded-lg liquid-glass-subtle border border-white/[0.06]">
              <p className="font-bold text-slate-200 flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                <span>4. Histopathological Biopsy (Definitive Standard)</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                Full-thickness excisional biopsy reviewed under light microscopy by a dermatopathologist. The only definitive clinical diagnosis for malignant lesions.
              </p>
            </div>
          </div>
        </div>

        {/* Card: Disease & Pathology (Melanoma) */}
        <div className="p-5 sm:p-6 rounded-xl liquid-glass space-y-4 border-t border-rose-500/30">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg liquid-glass-accent flex items-center justify-center text-rose-400">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">
                Disease Profile & Pathology (Melanoma)
              </h3>
              <p className="text-[11px] text-slate-400">Cellular nature and clinical progression</p>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            <strong className="text-white">Cutaneous Malignant Melanoma</strong> is the most aggressive form of skin cancer. It originates when <span className="text-sky-300 font-semibold">melanocytes</span>—the specialized pigment-producing cells in the basal layer of the epidermis—undergo uncontrolled neoplastic proliferation.
          </p>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-lg liquid-glass-subtle border border-white/[0.06]">
              <p className="font-bold text-slate-200">Why Early Detection Is Crucial</p>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                When diagnosed in its earliest stage (<span className="text-emerald-400 font-medium">Stage 0 / Melanoma in situ</span>), the 5-year survival rate exceeds <strong className="text-emerald-300">99%</strong>. Once melanoma penetrates deep into the dermis (measured by Breslow thickness), it can enter lymphatic channels and blood vessels, spreading rapidly to vital organs.
              </p>
            </div>

            <div className="p-3 rounded-lg liquid-glass-subtle border border-white/[0.06]">
              <p className="font-bold text-slate-200">Main Clinical Subtypes</p>
              <ul className="text-[11px] text-slate-400 mt-1 space-y-1 list-disc list-inside">
                <li><strong className="text-slate-300">Superficial Spreading Melanoma (~70%):</strong> Expands laterally across the epidermis before invading deeper layers.</li>
                <li><strong className="text-slate-300">Nodular Melanoma (~15-20%):</strong> Early vertical invasion; typically appears as a raised, firm, dark nodule.</li>
                <li><strong className="text-slate-300">Lentigo Maligna Melanoma (~10%):</strong> Slow-growing, sun-damaged areas in older adults (face, neck).</li>
                <li><strong className="text-slate-300">Acral Lentiginous Melanoma:</strong> Occurs on palms, soles, and under fingernails.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Root Causes & Risk Factors */}
      <div className="p-5 sm:p-6 rounded-xl liquid-glass space-y-4 border-t border-amber-500/30">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg liquid-glass-accent flex items-center justify-center text-amber-400">
            <Sun className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white">
              Causes & Key Risk Factors
            </h3>
            <p className="text-[11px] text-slate-400">Biological and environmental triggers</p>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Melanoma develops from a combination of environmental mutagens and genetic susceptibility:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-lg liquid-glass-subtle border border-white/[0.06]">
            <p className="font-bold text-amber-300 mb-1">Ultraviolet (UV) Radiation</p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Excessive solar UVA/UVB exposure and artificial tanning lamps cause direct DNA photoproducts (thymine dimers), leading to somatic mutations in melanocytes.
            </p>
          </div>

          <div className="p-3.5 rounded-lg liquid-glass-subtle border border-white/[0.06]">
            <p className="font-bold text-amber-300 mb-1">Severe Sunburn History</p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              A history of five or more sunburns—or even one severe, blistering sunburn in childhood or adolescence—more than doubles the lifetime risk of melanoma.
            </p>
          </div>

          <div className="p-3.5 rounded-lg liquid-glass-subtle border border-white/[0.06]">
            <p className="font-bold text-amber-300 mb-1">Skin Phototype & Freckles</p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Individuals with fair skin (Fitzpatrick types I & II), red or blonde hair, blue or green eyes, or a tendency to burn easily have less protective melanin.
            </p>
          </div>

          <div className="p-3.5 rounded-lg liquid-glass-subtle border border-white/[0.06]">
            <p className="font-bold text-amber-300 mb-1">Atypical Moles (Dysplastic Nevi)</p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Having more than 50 standard moles or having atypical (dysplastic) nevi with irregular borders increases your risk profile and warrants routine screening.
            </p>
          </div>

          <div className="p-3.5 rounded-lg liquid-glass-subtle border border-white/[0.06]">
            <p className="font-bold text-amber-300 mb-1">Genetics & Family History</p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              About 10% of melanoma patients have a first-degree family member with melanoma. Inherited germline mutations (e.g. CDKN2A/p16) heighten vulnerability.
            </p>
          </div>

          <div className="p-3.5 rounded-lg liquid-glass-subtle border border-white/[0.06]">
            <p className="font-bold text-amber-300 mb-1">Immunosuppression</p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Organ transplant recipients, patients on chronic immunosuppressive therapy, or individuals with weakened immune systems face elevated risks.
            </p>
          </div>
        </div>
      </div>

      {/* Section 4: Active Non-Prescription Care & Simple Advice */}
      <div className="p-6 sm:p-7 rounded-2xl liquid-glass space-y-5 border-t border-emerald-500/30">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.25)]">
            <HeartPulse className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
              Active Non-Prescription Care & Simple Daily Advice
            </h2>
            <p className="text-xs text-slate-400">
              Safe, everyday skin hygiene and preventative guidelines without medications or prescriptions
            </p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          While skin lesions and suspected melanomas require evaluation by a board-certified dermatologist, here is safe, essential daily advice you can practice actively at home without any prescription:
        </p>

        {/* 6 Square/Modular Advice Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {/* Tile 1: Gentle Cleaning */}
          <div className="p-4 rounded-xl liquid-glass-subtle border border-emerald-500/20 space-y-2">
            <div className="flex items-center space-x-2 text-emerald-400 font-bold">
              <Droplets className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wider font-mono">1. Gentle Cleaning</span>
            </div>
            <p className="text-slate-200 font-semibold text-xs">Clean with mild soap & water</p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Wash the area softly using lukewarm water and a mild, fragrance-free, hypoallergenic soap. Pat dry gently with a soft towel.
            </p>
            <div className="pt-2 text-[10px] text-rose-300 flex items-center space-x-1">
              <XCircle className="w-3 h-3 shrink-0 text-rose-400" />
              <span>Do not scrub, rub abrasively, or use alcohol.</span>
            </div>
          </div>

          {/* Tile 2: Strict No Scratching */}
          <div className="p-4 rounded-xl liquid-glass-subtle border border-emerald-500/20 space-y-2">
            <div className="flex items-center space-x-2 text-rose-400 font-bold">
              <HandMetal className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wider font-mono">2. Do Not Scratch</span>
            </div>
            <p className="text-slate-200 font-semibold text-xs">Never pick, scratch, or peel</p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Avoid scratching or picking at any mole, bump, or lesion. Scratching damages tissues, introduces bacterial infection, and causes ulceration or bleeding.
            </p>
            <div className="pt-2 text-[10px] text-rose-300 flex items-center space-x-1">
              <XCircle className="w-3 h-3 shrink-0 text-rose-400" />
              <span>Never try to shave, squeeze, or burn off moles.</span>
            </div>
          </div>

          {/* Tile 3: Daily Sun Protection */}
          <div className="p-4 rounded-xl liquid-glass-subtle border border-emerald-500/20 space-y-2">
            <div className="flex items-center space-x-2 text-amber-400 font-bold">
              <Sun className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wider font-mono">3. Sun Defense</span>
            </div>
            <p className="text-slate-200 font-semibold text-xs">Broad-spectrum SPF 30+ daily</p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Apply a broad-spectrum sunscreen (SPF 30 or higher) every morning to all exposed skin. Reapply every 2 hours if outdoors, swimming, or sweating.
            </p>
            <div className="pt-2 text-[10px] text-emerald-300 flex items-center space-x-1">
              <CheckCircle2 className="w-3 h-3 shrink-0 text-emerald-400" />
              <span>Wear UPF clothing, wide hats, and UV sunglasses.</span>
            </div>
          </div>

          {/* Tile 4: Friction Protection */}
          <div className="p-4 rounded-xl liquid-glass-subtle border border-emerald-500/20 space-y-2">
            <div className="flex items-center space-x-2 text-sky-400 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wider font-mono">4. Protect from Friction</span>
            </div>
            <p className="text-slate-200 font-semibold text-xs">Shield against rubbing clothing</p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              If a mole is located under a tight belt, collar, or bra line, wear looser clothing or protect it with a breathable bandage to prevent repeated irritation.
            </p>
            <div className="pt-2 text-[10px] text-emerald-300 flex items-center space-x-1">
              <CheckCircle2 className="w-3 h-3 shrink-0 text-emerald-400" />
              <span>Keep adhesive tape off the lesion itself.</span>
            </div>
          </div>

          {/* Tile 5: Monthly Photo Log */}
          <div className="p-4 rounded-xl liquid-glass-subtle border border-emerald-500/20 space-y-2">
            <div className="flex items-center space-x-2 text-indigo-400 font-bold">
              <Camera className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wider font-mono">5. Photographic Tracking</span>
            </div>
            <p className="text-slate-200 font-semibold text-xs">Take a photo once a month</p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Take a well-lit monthly smartphone photo of any spot you want to track, placing a small coin or ruler next to it for consistent scale and comparison.
            </p>
            <div className="pt-2 text-[10px] text-emerald-300 flex items-center space-x-1">
              <CheckCircle2 className="w-3 h-3 shrink-0 text-emerald-400" />
              <span>Log changes in size, symmetry, or color.</span>
            </div>
          </div>

          {/* Tile 6: When to See a Doctor */}
          <div className="p-4 rounded-xl liquid-glass-subtle border border-rose-500/30 bg-rose-500/[0.04] space-y-2">
            <div className="flex items-center space-x-2 text-rose-400 font-bold">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wider font-mono">6. When to See a Doctor</span>
            </div>
            <p className="text-slate-200 font-semibold text-xs">Seek clinical evaluation</p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              If a spot begins bleeding spontaneously, itches persistently, changes noticeably, or matches any ABCDE criteria, consult a dermatologist immediately.
            </p>
            <div className="pt-2 text-[10px] text-amber-300 flex items-center space-x-1">
              <AlertTriangle className="w-3 h-3 shrink-0 text-amber-400" />
              <span>Home care cannot treat or cure melanoma.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Clinical Disclaimer Banner */}
      <div className="p-4 rounded-xl liquid-glass border-l-2 border-l-sky-400 text-xs text-slate-400 leading-relaxed">
        <strong className="text-slate-200 font-semibold">Educational & Screening Notice:</strong> This reference guide provides general patient education and everyday skin hygiene tips. It is not intended to provide a medical prescription or replace professional clinical diagnosis. Always have suspicious or evolving skin lesions assessed by a qualified board-certified dermatologist.
      </div>
    </div>
  );
}

