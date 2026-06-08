import { useState, useEffect, useRef } from 'react';
import {
  Columns, Scan, Zap, Table2, Download, ShieldCheck,
  BarChart3, Layers, Settings2
} from 'lucide-react';

const features = [
  {
    icon: Columns,
    title: 'Dynamic Column Detection',
    desc: 'Automatically detects and extracts ALL columns exactly as they appear in your PDF — no matter the bank format.',
    color: 'indigo',
  },
  {
    icon: Scan,
    title: 'Scanned PDF Support',
    desc: 'Advanced OCR technology handles scanned documents just as effectively as digital PDFs.',
    color: 'purple',
  },
  {
    icon: Zap,
    title: 'Instant Processing',
    desc: 'Get your formatted Excel file in seconds. No waiting, no queue — just fast, reliable conversion.',
    color: 'blue',
  },
  {
    icon: Table2,
    title: 'Structured Excel Output',
    desc: 'Every row and column is perfectly aligned in a clean, interactive Excel spreadsheet ready for analysis.',
    color: 'cyan',
  },
  {
    icon: BarChart3,
    title: 'Transaction Categorization',
    desc: 'Automatically groups transactions by category — income, expenses, transfers, and more.',
    color: 'emerald',
  },
  {
    icon: Download,
    title: 'Multiple Export Formats',
    desc: 'Export to Excel (.xlsx), CSV, or JSON. Compatible with all major financial tools and software.',
    color: 'orange',
  },
  {
    icon: ShieldCheck,
    title: '100% Secure & Private',
    desc: 'Your data is never stored. All processing is done locally — we take your privacy seriously.',
    color: 'green',
  },
  {
    icon: Layers,
    title: 'Multi-Page Statements',
    desc: 'Handles statements spanning dozens of pages without losing a single transaction or row.',
    color: 'pink',
  },
  {
    icon: Settings2,
    title: 'Custom Column Mapping',
    desc: 'Map any detected column to your preferred label. Full control over your output format.',
    color: 'violet',
  },
];

const colorMap = {
  indigo: { bg: 'bg-indigo-500/10', border: 'border-indigo-500/20', icon: 'text-indigo-400', glow: 'group-hover:shadow-indigo-500/20' },
  purple: { bg: 'bg-purple-500/10', border: 'border-purple-500/20', icon: 'text-purple-400', glow: 'group-hover:shadow-purple-500/20' },
  blue: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', icon: 'text-blue-400', glow: 'group-hover:shadow-blue-500/20' },
  cyan: { bg: 'bg-cyan-500/10', border: 'border-cyan-500/20', icon: 'text-cyan-400', glow: 'group-hover:shadow-cyan-500/20' },
  emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', icon: 'text-emerald-400', glow: 'group-hover:shadow-emerald-500/20' },
  orange: { bg: 'bg-orange-500/10', border: 'border-orange-500/20', icon: 'text-orange-400', glow: 'group-hover:shadow-orange-500/20' },
  green: { bg: 'bg-green-500/10', border: 'border-green-500/20', icon: 'text-green-400', glow: 'group-hover:shadow-green-500/20' },
  pink: { bg: 'bg-pink-500/10', border: 'border-pink-500/20', icon: 'text-pink-400', glow: 'group-hover:shadow-pink-500/20' },
  violet: { bg: 'bg-violet-500/10', border: 'border-violet-500/20', icon: 'text-violet-400', glow: 'group-hover:shadow-violet-500/20' },
};

const FeatureCard = ({ feature, index }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const colors = colorMap[feature.color];
  const Icon = feature.icon;

  return (
    <div
      ref={ref}
      className={`glass-card group rounded-2xl p-6 flex flex-col gap-4 hover:shadow-xl transition-all duration-500 ${colors.glow} ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}
      style={{ transitionDelay: `${index * 60}ms` }}
    >
      <div className={`w-12 h-12 rounded-xl ${colors.bg} border ${colors.border} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
        <Icon className={`w-6 h-6 ${colors.icon}`} />
      </div>
      <div>
        <h3 className="text-white font-semibold text-base mb-2">{feature.title}</h3>
        <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
      </div>
    </div>
  );
};

const FeaturesSection = () => {
  return (
    <section id="features" className="relative py-24 px-4 sm:px-6">
      {/* Background accent */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-950/10 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-6">
            <Layers className="w-3.5 h-3.5" />
            Powerful Features
          </div>
          <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-4">
            Everything You Need to
            <br />
            <span className="gradient-text">Parse Smarter</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Our intelligent parser handles every complexity of bank statements so you don&apos;t have to.
          </p>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {features.map((feature, i) => (
            <FeatureCard key={feature.title} feature={feature} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
