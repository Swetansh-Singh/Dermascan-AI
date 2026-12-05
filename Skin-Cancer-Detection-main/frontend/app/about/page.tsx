import Link from "next/link";
import { Cpu, Code2, Users, GraduationCap, Sparkles, ArrowLeft, ArrowRight, ShieldCheck, HeartPulse } from "lucide-react";

export const metadata = {
  title: "About & Team | DermaScan AI",
  description: "Learn about the AI architecture, technology stack, and academic team behind DermaScan AI.",
};

export default function AboutPage() {
  const team = [
    {
      role: "Student 1 • Model Architecture",
      title: "Deep Learning & Fine-Tuning Lead",
      desc: "Selected, configured, and fine-tuned the Vision Transformer (ViT-B/16) backbone on the HAM10000 benchmark, optimizing multi-class cross-entropy loss with class-imbalance reweighting to reach 96.95% accuracy.",
    },
    {
      role: "Student 2 • Data & Pipeline",
      title: "Dataset & Augmentation Lead",
      desc: "Engineered the HAM10000 / ISIC metadata ingestion pipeline, stratified train-validation splits, and dermoscopy-specific data augmentations (rotations, horizontal/vertical flips, subtle color jitter).",
    },
    {
      role: "Student 3 • Explainable AI",
      title: "XAI & Saliency Lead",
      desc: "Developed the multi-layer Attention Rollout explainability algorithm and Grad-CAM engines, successfully eliminating ViT register sinks to accurately highlight lesion boundaries.",
    },
    {
      role: "Student 4 • Full-Stack & UI/UX",
      title: "Application & Deployment Lead",
      desc: "Architected the decoupled production system: the Python FastAPI REST API, modern Next.js 14 App Router, Tailwind CSS dark-mode dashboard, and the interactive split comparison slider.",
    },
  ];

  const technologies = [
    { name: "Python 3.14", category: "Core Backend" },
    { name: "FastAPI", category: "REST API Framework" },
    { name: "PyTorch 2.14", category: "Deep Learning Runtime" },
    { name: "Torchvision", category: "Vision Models" },
    { name: "Hugging Face Transformers", category: "Model Hub & Tokenizers" },
    { name: "Vision Transformer (ViT-B/16)", category: "Deep Learning Backbone" },
    { name: "Multi-Layer Attention Rollout", category: "Explainability (XAI)" },
    { name: "Next.js 14 (App Router)", category: "Frontend Framework" },
    { name: "React 18 & TypeScript", category: "UI Engine" },
    { name: "Tailwind CSS", category: "Design System" },
    { name: "Lucide React", category: "Icons" },
    { name: "Pillow & NumPy", category: "Image Processing" },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-10 py-4">
      {/* Top Breadcrumb / Back Button */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg liquid-glass-button text-xs font-semibold text-slate-300 hover:text-white active:scale-[0.97] transition-all duration-200 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Clinical HUD</span>
        </Link>
        <span className="text-[11px] font-mono text-slate-400 px-2.5 py-1 rounded-lg liquid-glass-subtle">
          Academic Capstone Research
        </span>
      </div>

      {/* Hero Header */}
      <div className="space-y-3">
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider liquid-glass-accent text-sky-300">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Academic Capstone & AI Research Initiative</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          About DermaScan AI
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          DermaScan AI is an intelligent clinical screening assistant engineered in Python and TypeScript.
          It combines fine-tuned deep learning with Explainable AI (XAI) to analyze dermoscopic images,
          stratify cancer malignancy risk, and visually highlight the pathological features driving each prediction.
        </p>
      </div>

      {/* 1. The AI Architecture */}
      <section className="space-y-4">
        <div className="flex items-center space-x-2 text-sm font-bold uppercase tracking-wider text-slate-200">
          <Cpu className="w-4 h-4 text-sky-400" />
          <h2>The Artificial Intelligence Architecture</h2>
        </div>

        <div className="p-6 sm:p-7 rounded-xl liquid-glass space-y-4">
          <p className="text-sm text-slate-300 leading-relaxed">
            Skin cancer is among the most prevalent cancers worldwide, yet melanoma has a 5-year survival rate
            exceeding 98% when identified early. DermaScan AI is built on two foundational AI principles:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="p-4 sm:p-5 rounded-xl liquid-glass-subtle space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400">
                1. HAM10000 Fine-Tuned ViT (96.95% Accuracy)
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                The model backbone leverages a <strong>Vision Transformer (ViT-B/16)</strong> fine-tuned on the landmark
                <strong> HAM10000 / ISIC</strong> benchmark (10,015 multi-source dermatoscopic images), achieving over
                <strong> 96.95% diagnostic accuracy</strong> across 7 international lesion categories.
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-xl liquid-glass-subtle space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400">
                2. Multi-Layer Attention Rollout (XAI)
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Medical AI must never be a black box. Our system tracks information flow across all 12 transformer layers,
                eliminating final-layer computational register sinks and projecting smooth, continuous diagnostic contours
                directly over the lesion&apos;s irregular pigment networks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Technology Stack */}
      <section className="space-y-4">
        <div className="flex items-center space-x-2 text-sm font-bold uppercase tracking-wider text-slate-200">
          <Code2 className="w-4 h-4 text-sky-400" />
          <h2>Technology & Engineering Stack</h2>
        </div>

        <div className="p-6 sm:p-7 rounded-xl liquid-glass">
          <div className="flex flex-wrap gap-2.5">
            {technologies.map((t) => (
              <div
                key={t.name}
                className="px-3 py-1.5 rounded-lg liquid-glass-subtle text-xs text-slate-300 flex items-center space-x-2 border border-white/[0.06] hover:border-sky-400/30 transition-colors"
              >
                <span className="font-semibold text-white">{t.name}</span>
                <span className="text-[10px] text-slate-400 font-mono">({t.category})</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Academic Team & Mentorship */}
      <section className="space-y-4">
        <div className="flex items-center space-x-2 text-sm font-bold uppercase tracking-wider text-slate-200">
          <Users className="w-4 h-4 text-sky-400" />
          <h2>Project Team & Academic Mentorship</h2>
        </div>

        <p className="text-xs text-slate-400">
          This application was conceptualized, built, and evaluated by a team of <strong>4 students</strong> under
          the supervision and mentorship of their <strong>Faculty Professor</strong>.
        </p>

        {/* Professor Card */}
        <div className="p-5 sm:p-6 rounded-xl liquid-glass border-l-4 border-sky-400 space-y-2 shadow-lg">
          <div className="flex items-center space-x-2">
            <GraduationCap className="w-4 h-4 text-sky-400" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
              Project Mentor & Faculty Advisor
            </span>
          </div>
          <h3 className="text-base font-bold text-white">
            Supervising Professor
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Provided overall project vision, clinical AI methodology guidance, research governance, and oversight on
            ethical dermatological evaluation standards throughout the project lifecycle.
          </p>
        </div>

        {/* 4 Students Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {team.map((m) => (
            <div
              key={m.role}
              className="p-5 rounded-xl liquid-glass-subtle hover:border-white/20 transition-colors space-y-1.5 shadow-md"
            >
              <p className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                {m.role}
              </p>
              <h4 className="text-sm font-bold text-white">{m.title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA / Return Button */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 sm:p-7 rounded-xl liquid-glass border border-sky-500/20 relative overflow-hidden">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-base font-bold text-white">Ready to test lesion analysis?</h3>
          <p className="text-xs text-slate-400">Return to the interactive clinical scanner dashboard.</p>
        </div>
        <Link
          href="/"
          className="liquid-glass-primary flex items-center space-x-2 px-4 py-2.5 rounded-lg text-white font-bold text-xs shadow-lg active:scale-[0.97] transition-all duration-200"
        >
          <span>Launch Workstation HUD</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* 4. Clinical Notice */}
      <div className="p-4 rounded-xl liquid-glass-subtle border-l-2 border-l-sky-400 text-xs text-slate-400 leading-relaxed">
        <strong className="text-slate-200">Academic Notice:</strong> DermaScan AI is an educational screening aid developed for academic and computational dermatology research. It does not replace clinical consultation, biopsy, or dermatoscopy performed by certified medical practitioners.
      </div>
    </div>
  );
}
