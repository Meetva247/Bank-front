import { useEffect, useRef, useState } from 'react';
import { TrendingUp, FileText, Clock, Building2 } from 'lucide-react';

const stats = [
  { icon: FileText, value: 50000, suffix: '+', label: 'Statements Processed', color: 'indigo' },
  { icon: Building2, value: 100, suffix: '+', label: 'Banks Supported', color: 'purple' },
  { icon: Clock, value: 3, suffix: 's', label: 'Avg Processing Time', color: 'blue' },
  { icon: TrendingUp, value: 99.9, suffix: '%', label: 'Accuracy Rate', color: 'emerald', decimal: true },
];

const colorMap = {
  indigo: { bg: 'bg-indigo-500/10', border: 'border-indigo-500/20', icon: 'text-indigo-400', value: 'text-indigo-300' },
  purple: { bg: 'bg-purple-500/10', border: 'border-purple-500/20', icon: 'text-purple-400', value: 'text-purple-300' },
  blue: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', icon: 'text-blue-400', value: 'text-blue-300' },
  emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', icon: 'text-emerald-400', value: 'text-emerald-300' },
};

const useCountUp = (target, duration = 2000, decimal = false) => {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);

  const start = () => {
    if (started) return;
    setStarted(true);
    const startTime = Date.now();
    const step = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(decimal ? parseFloat((eased * target).toFixed(1)) : Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  return { count, start };
};

const StatCard = ({ stat }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const colors = colorMap[stat.color];
  const Icon = stat.icon;
  const { count, start } = useCountUp(stat.value, 2000, stat.decimal);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          start();
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`glass-card stat-glow rounded-2xl p-6 flex flex-col items-center text-center gap-4 transition-all duration-700 hover:scale-105 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}
    >
      <div className={`w-14 h-14 rounded-xl ${colors.bg} border ${colors.border} flex items-center justify-center`}>
        <Icon className={`w-7 h-7 ${colors.icon}`} />
      </div>
      <div>
        <div className={`text-4xl font-black ${colors.value} mb-1`}>
          {count}{stat.suffix}
        </div>
        <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
      </div>
    </div>
  );
};

const StatsSection = () => (
  <section className="relative py-20 px-4 sm:px-6">
    {/* Background gradient */}
    <div className="absolute inset-0 bg-gradient-to-r from-indigo-950/20 via-purple-950/20 to-blue-950/20 pointer-events-none" />

    <div className="max-w-6xl mx-auto relative z-10">
      <div className="text-center mb-14">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-3">
          Trusted by Thousands
        </h2>
        <p className="text-slate-400 text-base">Numbers that speak for themselves.</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </div>
    </div>
  </section>
);

export default StatsSection;
