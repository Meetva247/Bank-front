import { FileText, Code2, Globe, Send, Mail, Heart } from 'lucide-react';

const Footer = () => {
  const links = {
    Product: ['Features', 'How It Works', 'Pricing', 'Changelog'],
    Support: ['Documentation', 'FAQ', 'Contact Us', 'Status'],
    Legal: ['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'GDPR'],
  };

  const socials = [
    { Icon: Code2, label: 'GitHub' },
    { Icon: Globe, label: 'Website' },
    { Icon: Send, label: 'Telegram' },
    { Icon: Mail, label: 'Email' },
  ];

  return (
    <footer className="relative border-t border-white/5 pt-16 pb-8 px-4 sm:px-6">
      {/* Subtle glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] rounded-full bg-indigo-600/5 blur-[80px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 mb-14">
          {/* Brand column */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center logo-glow">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <span className="text-white font-bold text-lg">
                Bank<span className="gradient-text">Parser</span>
              </span>
            </div>
            <p className="text-slate-500 text-sm leading-relaxed max-w-xs mb-6">
              Transform your bank statement PDFs into beautifully structured Excel files. Fast, accurate, and completely secure.
            </p>
            {/* Social links */}
            <div className="flex items-center gap-3">
              {socials.map(({ Icon, label }) => (
                <button
                  key={label}
                  aria-label={label}
                  className="w-9 h-9 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-slate-500 hover:text-white hover:border-indigo-500/30 hover:bg-indigo-500/10 transition-all duration-200"
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(links).map(([category, items]) => (
            <div key={category}>
              <h4 className="text-white font-semibold text-sm mb-4">{category}</h4>
              <ul className="flex flex-col gap-3">
                {items.map(item => (
                  <li key={item}>
                    <a
                      href="#"
                      className="text-slate-500 text-sm hover:text-indigo-400 transition-colors duration-200"
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="h-px bg-white/5 mb-8" />

        {/* Bottom row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-600 text-sm">
          <p>© 2025 BankParser. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Made with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> for financial clarity
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
