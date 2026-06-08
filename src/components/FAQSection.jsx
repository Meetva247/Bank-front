import { useState, useRef, useEffect } from 'react';
import { HelpCircle, ChevronDown } from 'lucide-react';

const faqs = [
  {
    q: 'Which banks are supported?',
    a: 'We support all major Indian banks including SBI, HDFC, ICICI, Axis Bank, Kotak Mahindra, PNB, Bank of Baroda, Canara Bank, Union Bank, Yes Bank, and 90+ more. If your bank is not listed, try uploading — our AI will attempt to parse it.',
  },
  {
    q: 'Is my data safe? Do you store my bank statements?',
    a: 'Absolutely. We take privacy seriously. Your PDF is processed in real-time and never stored on our servers. Once your Excel is generated, the data is immediately discarded. Zero data retention.',
  },
  {
    q: 'What PDF formats are supported?',
    a: 'We support both digital PDFs (text-based) and scanned PDFs (image-based). Our OCR engine handles scanned documents with high accuracy, extracting all visible columns and rows.',
  },
  {
    q: 'How accurate is the column detection?',
    a: 'Our AI achieves 99.9% accuracy on digital PDFs. For scanned documents, accuracy depends on scan quality, but typically exceeds 97%. All columns present in the original PDF are detected and preserved.',
  },
  {
    q: 'What is the maximum file size allowed?',
    a: 'We support PDFs up to 50MB in size. For statements with hundreds of pages, processing may take a few extra seconds. There is no limit on the number of transactions.',
  },
  {
    q: 'Can I export to formats other than Excel?',
    a: 'Yes! You can export your parsed statement as .xlsx (Excel), .csv (for Google Sheets or other tools), or .json (for developers). All formats preserve full column and row data.',
  },
  {
    q: 'Is this service free?',
    a: 'Yes, the basic parsing service is completely free. We offer a Pro plan with advanced features like batch processing, custom column mapping, categorization rules, and priority processing.',
  },
];

const FAQItem = ({ faq, index }) => {
  const [open, setOpen] = useState(false);

  return (
    <div
      className={`glass-card rounded-2xl overflow-hidden transition-all duration-300 ${open ? 'border-indigo-500/30' : ''}`}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-5 text-left gap-4 group"
      >
        <span className={`font-semibold text-sm sm:text-base transition-colors duration-200 ${open ? 'text-indigo-400' : 'text-white group-hover:text-indigo-300'}`}>
          {faq.q}
        </span>
        <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center transition-all duration-300 ${open ? 'bg-indigo-500/20 text-indigo-400 rotate-180' : 'bg-white/5 text-slate-400'}`}>
          <ChevronDown className="w-4 h-4" />
        </div>
      </button>

      <div className={`overflow-hidden transition-all duration-300 ${open ? 'max-h-48' : 'max-h-0'}`}>
        <div className="px-6 pb-5">
          <div className="h-px bg-white/5 mb-5" />
          <p className="text-slate-400 text-sm leading-relaxed">{faq.a}</p>
        </div>
      </div>
    </div>
  );
};

const FAQSection = () => {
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

  return (
    <section id="faq" className="relative py-24 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-sm font-medium mb-6">
            <HelpCircle className="w-3.5 h-3.5" />
            FAQ
          </div>
          <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-4">
            Frequently Asked <span className="gradient-text">Questions</span>
          </h2>
          <p className="text-slate-400 text-base">
            Everything you need to know about BankParser.
          </p>
        </div>

        {/* FAQ list */}
        <div
          ref={ref}
          className={`flex flex-col gap-3 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
        >
          {faqs.map((faq, i) => (
            <FAQItem key={i} faq={faq} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
