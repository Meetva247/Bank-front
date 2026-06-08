import { useEffect, useRef, useState } from 'react';
import { Upload, Cpu, Download, CheckCircle } from 'lucide-react';

const steps = [
  {
    step: '01',
    icon: Upload,
    title: 'Upload Your PDF',
    desc: 'Drag and drop your bank statement PDF or click to browse your files. We support all major bank formats.',
    color: 'indigo',
  },
  {
    step: '02',
    icon: Cpu,
    title: 'AI Processes & Extracts',
    desc: 'Our intelligent engine detects table structures, extracts all columns, and applies smart categorization.',
    color: 'purple',
  },
  {
    step: '03',
    icon: Download,
    title: 'Download Excel File',
    desc: 'Instantly download your perfectly formatted Excel spreadsheet with all data intact and organized.',
    color: 'blue',
  },
  {
    step: '04',
    icon: CheckCircle,
    title: 'Analyze & Insights',
    desc: 'Use the structured data for budgeting, expense tracking, tax filing, or financial reporting.',
    color: 'emerald',
  },
];

const colorMap = {
  indigo: { bg: 'bg-indigo-500/10', border: 'border-indigo-500/30', icon: 'text-indigo-400', num: 'text-indigo-500', line: 'from-indigo-500/50' },
  purple: { bg: 'bg-purple-500/10', border: 'border-purple-500/30', icon: 'text-purple-400', num: 'text-purple-500', line: 'from-purple-500/50' },
  blue: { bg: 'bg-blue-500/10', border: 'border-blue-500/30', icon: 'text-blue-400', num: 'text-blue-500', line: 'from-blue-500/50' },
  emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', icon: 'text-emerald-400', num: 'text-emerald-500', line: 'from-emerald-500/50' },
};

const StepCard = ({ step, index, total }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const colors = colorMap[step.color];
  const Icon = step.icon;
  const isLast = index === total - 1;

  return (
    <div
      ref={ref}
      className={`relative flex flex-col items-center text-center transition-all duration-700 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
      }`}
      style={{ transitionDelay: `${index * 120}ms` }}
    >
      {/* Connector line (desktop) */}
      {!isLast && (
        <div className="hidden lg:block absolute top-10 left-[calc(50%+48px)] w-[calc(100%-96px)] h-px">
          <div className={`h-full bg-gradient-to-r ${colors.line} to-transparent`} />
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white/20" />
        </div>
      )}

      {/* Icon circle */}
      <div className={`relative w-20 h-20 rounded-2xl ${colors.bg} border ${colors.border} flex items-center justify-center mb-6 group hover:scale-110 transition-transform duration-300`}>
        <Icon className={`w-8 h-8 ${colors.icon}`} />
        {/* Step number badge */}
        <div className={`absolute -top-2 -right-2 w-7 h-7 rounded-lg bg-[#080f1f] border ${colors.border} flex items-center justify-center`}>
          <span className={`text-xs font-bold ${colors.num}`}>{step.step}</span>
        </div>
      </div>

      {/* Content */}
      <h3 className="text-white font-bold text-lg mb-3">{step.title}</h3>
      <p className="text-slate-500 text-sm leading-relaxed max-w-[200px]">{step.desc}</p>
    </div>
  );
};

const HowItWorksSection = () => {
  return (
    <section id="how-it-works" className="relative py-24 px-4 sm:px-6 overflow-hidden">
      {/* Subtle grid pattern */}
      <div className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: 'linear-gradient(rgba(99,102,241,1) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-sm font-medium mb-6">
            <Cpu className="w-3.5 h-3.5" />
            Simple Process
          </div>
          <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-4">
            How It <span className="gradient-text">Works</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Four simple steps to transform your bank statement into structured data.
          </p>
        </div>

        {/* Steps grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-6">
          {steps.map((step, i) => (
            <StepCard key={step.step} step={step} index={i} total={steps.length} />
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <a
            href="#upload"
            className="btn-primary relative z-10 inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold text-white shadow-xl shadow-indigo-500/20"
          >
            <Upload className="w-4 h-4 relative z-10" />
            <span className="relative z-10">Get Started Now — It&apos;s Free</span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
