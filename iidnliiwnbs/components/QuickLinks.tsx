import React from 'react';
import { ExternalLink } from 'lucide-react';
import { QUICK_LINKS_DATA } from '../constants';

export const QuickLinks: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto px-6 lg:px-8 py-12 w-full pt-32 pointer-events-auto">
      <div className="mb-16 text-center md:text-left">
          <h2 className="font-serif text-5xl font-bold text-brand-darkBlue dark:text-white mb-4">
            Hyperlink <span className="text-brand-blue relative inline-block">
                Shinkansen
                <span className="absolute bottom-0 left-0 w-full h-1 bg-brand-blue/20 rounded-full"></span>
            </span>
          </h2>
          <p className="text-brand-blue/60 dark:text-slate-400 text-lg max-w-2xl">
              Your curated list of destinations for productivity and learning.
          </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {QUICK_LINKS_DATA.map((link, idx) => (
          <a
            key={idx}
            href={link.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex items-center gap-8 p-8 rounded-3xl bg-white/60 dark:bg-slate-800/50 border border-white dark:border-slate-700 hover:border-brand-blue/30 dark:hover:border-slate-600 hover:shadow-2xl hover:shadow-brand-blue/5 dark:hover:shadow-slate-900/50 transition-all duration-300 hover:-translate-y-1.5 backdrop-blur-sm"
          >
            <div className="w-20 h-20 rounded-2xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-center p-4 group-hover:scale-105 transition-transform duration-300 overflow-hidden shrink-0">
              <img src={link.icon} alt={link.title} className="w-full h-full object-contain" />
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="font-serif text-2xl font-bold text-brand-darkBlue dark:text-slate-200 group-hover:text-brand-blue dark:group-hover:text-brand-white transition-colors truncate">
                {link.title}
              </h3>
              <p className="text-sm text-brand-blue/60 dark:text-slate-500 mt-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity translate-y-1 group-hover:translate-y-0 duration-300">
                Open Link <ExternalLink size={14} />
              </p>
            </div>
            
            <div className="absolute top-8 right-8 opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
               <ExternalLink className="text-brand-brown dark:text-slate-400" size={24} />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};
