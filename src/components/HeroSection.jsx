import { useEffect, useRef } from 'react';
import { ArrowDown, Shield, Zap, Star } from 'lucide-react';

const Particle = ({ style }) => (
  <div className="particle" style={style} />
);

const HeroSection = () => {
  const particlesRef = useRef(null);

  useEffect(() => {
    const container = particlesRef.current;
    if (!container) return;

    const particles = [];
    const count = 15;

    for (let i = 0; i < count; i++) {
      const el = document.createElement('div');
      const size = Math.random() * 4 + 2;
      el.className = 'particle';
      el.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${Math.random() * 100}%;
        animation-duration: ${Math.random() * 15 + 10}s;
        animation-delay: ${Math.random() * 10}s;
        opacity: ${Math.random() * 0.5 + 0.1};
      `;
      container.appendChild(el);
      particles.push(el);
    }

    return () => particles.forEach(p => p.remove());
  }, []);

  return (
    <section id="hero" className="relative min-h-screen flex flex-col items-center justify-center pt-16 overflow-hidden bg-animated-gradient">
      {/* Particles */}
      <div ref={particlesRef} className="particles-bg" />

      {/* Radial glow overlays */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-purple-600/8 blur-[100px] pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-8 animate-fade-in-up">
          <Zap className="w-3.5 h-3.5" />
          AI-Powered Bank Statement Parser
        </div>

        {/* Heading */}
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white leading-tight mb-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          Bank Statement
          <br />
          <span className="gradient-text">Parser</span>
        </h1>

        {/* Subtitle */}
        <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          Convert bank statement PDFs into beautifully structured interactive Excel sheets.
          Dynamically extracts <span className="text-indigo-400 font-semibold">ALL columns</span> exactly as they appear in the PDF.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <a
            href="#upload"
            className="btn-primary relative z-10 flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold text-white shadow-xl shadow-indigo-500/20"
          >
            <span className="relative z-10">Upload Statement Now</span>
            <ArrowDown className="w-4 h-4 relative z-10" />
          </a>
          <a
            href="#how-it-works"
            className="flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold text-slate-300 border border-white/10 hover:border-indigo-500/40 hover:text-white hover:bg-white/5 transition-all duration-300"
          >
            See How It Works
          </a>
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-slate-500 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-green-500" />
            <span>100% Secure — No Data Stored</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-yellow-500" />
            <span>Instant Processing</span>
          </div>
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-indigo-400" />
            <span>Digital &amp; Scanned PDFs</span>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-slate-600 animate-bounce">
        <span className="text-xs font-medium tracking-widest uppercase">Scroll</span>
        <ArrowDown className="w-4 h-4" />
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#050b18] to-transparent pointer-events-none" />
    </section>
  );
};

export default HeroSection;
