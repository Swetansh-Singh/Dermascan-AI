"use client";

import { Cpu, Code2, Users, GraduationCap, Sparkles, BookOpen, ShieldCheck } from "lucide-react";

export default function AboutSection() {
  const team = [
    {
      role: "Student 1 • Model Architecture",
      title: "Deep Learning & Fine-Tuning Lead",
      desc: "Selected, configured, and fine-tuned the Vision Transformer (ViT) backbone on the HAM10000 benchmark, optimizing multi-class cross-entropy loss with class-imbalance reweighting.",
    },
    {
      role: "Student 2 • Data & Pipeline",
      title: "Dataset & Augmentation Lead",
      desc: "Engineered the HAM10000 / ISIC metadata ingestion pipeline, stratified train-validation splits, and dermoscopy-specific data augmentations (flips, rotations, subtle color jitter).",
    },
    {
      role: "Student 3 • Explainable AI",
      title: "XAI & Saliency Lead",
      desc: "Developed the multi-layer Attention Rollout explainability algorithm and Grad-CAM engines, eliminating ViT register sinks to accurately highlight lesion boundaries.",
    },
    {
      role: "Student 4 • Full-Stack & UI/UX",
      title: "Application & Deployment Lead",
      desc: "Architected the decoupled production system: the Python FastAPI REST API, modern Next.js 14 App Router, Tailwind CSS dark-mode workstation, and the interactive split comparison slider.",
    },
  ];

  const technologies = [
    { name: "Python 3.14", category: "Core Backend" },
    { name: "FastAPI", category: "REST API Framework" },
    { name: "PyTorch 2.14", category: "Deep Learning Runtime" },
    { name: "Torchvision", category: "Vision Models" },
    { name: "Hugging Face Transformers", category: "Model Hub & Tokenizers" },
    { name: "Vision Transformer (ViT)", category: "Deep Learning Backbone" },
    { name: "Attention Rollout & Grad-CAM", category: "Explainability (XAI)" },
    { name: "Next.js 14 (App Router)", category: "Frontend Framework" },
    { name: "React 18 & TypeScript", category: "UI Engine" },
    { name: "Tailwind CSS", category: "Design System" },
    { name: "Lucide React", category: "Icons" },
    { name: "Pillow & NumPy", category: "Image Processing" },
  ];

  return (
    <section id="about" className="pt-10 border-t border-slate-800/80 space-y-8">
      {/* Section Header */}
      <div className="space-y-2">
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-sky-500/10 text-sky-400 border border-sky-500/20">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Academic Capstone & AI Research Initiative</span>
        </span>
        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          About DermaScan AI
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
          DermaScan AI is an intelligent clinical screening assistant engineered in Python and TypeScript.
          It combines fine-tuned deep learning with Explainable AI (XAI) to analyze dermoscopic images,
          stratify cancer malignancy risk, and visually highlight the pathological features driving each prediction.
        </p>
      </div>

      {/* 1. The AI Architecture */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
        <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-200">
          <Cpu className="w-4 h-4 text-sky-400" />
          <span>The Artificial Intelligence Architecture</span>
        </div>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Skin cancer is among the most prevalent cancers worldwide, yet melanoma has a 5-year survival rate
          exceeding 98% when identified early. DermaScan AI is built on two foundational AI principles:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400">
              1. HAM10000 Fine-Tuned ViT
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              The model backbone leverages a <strong>Vision Transformer (ViT-B/16)</strong> fine-tuned on the landmark
              <strong> HAM10000 / ISIC</strong> benchmark (10,015 dermatoscopic images), achieving over
              <strong> 96.95% diagnostic accuracy</strong> across 7 international lesion categories.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400">
              2. Explainable AI (XAI) Saliency
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Medical AI must never be a black box. Our system executes <strong>Multi-Layer Attention Rollout</strong> across all 12 transformer layers, projecting continuous heatmaps directly over the lesion to show clinicians exactly which borders and pigmentation patterns drove the diagnosis.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Technology Stack */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
        <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-200">
          <Code2 className="w-4 h-4 text-sky-400" />
          <span>Technology & Engineering Stack</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {technologies.map((t) => (
            <div
              key={t.name}
              className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-center space-x-2"
            >
              <span className="font-semibold text-white">{t.name}</span>
              <span className="text-[10px] text-slate-500 font-mono">({t.category})</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Academic Team & Mentorship */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-200">
          <Users className="w-4 h-4 text-sky-400" />
          <span>Project Team & Academic Mentorship</span>
        </div>

        <p className="text-xs text-slate-400">
          This application was conceptualized, built, and evaluated by a team of <strong>4 students</strong> under
          the supervision and mentorship of their <strong>Faculty Professor</strong>.
        </p>

        {/* Professor Card */}
        <div className="p-5 rounded-xl bg-slate-900/90 border-l-4 border-sky-400 border-t border-r border-b border-slate-800 space-y-1.5 shadow-lg">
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {team.map((m) => (
            <div
              key={m.role}
              className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-colors space-y-1 shadow-md"
            >
              <p className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                {m.role}
              </p>
              <h4 className="text-sm font-bold text-white">{m.title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

