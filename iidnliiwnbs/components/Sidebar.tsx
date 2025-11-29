import React from 'react';
import { X, Moon, Sun, RefreshCw } from 'lucide-react';
import { SidebarProps, NavItemType } from '../types';
import { NAV_ITEMS } from '../constants';

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, activeItem, onSelect, isNightMode, toggleNightMode, onOpenSync }) => {
  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-brand-blue/20 dark:bg-slate-900/50 backdrop-blur-sm z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Sidebar Panel */}
      <div
        className={`fixed top-0 left-0 h-full w-80 bg-brand-white dark:bg-slate-900 shadow-2xl z-50 transform transition-transform duration-300 ease-out border-r border-brand-blue/10 dark:border-slate-800 flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="p-8 flex items-center justify-between">
          <button 
            onClick={() => {
              onSelect(NavItemType.DASHBOARD);
              onClose();
            }}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            {/* Custom SVG Logo to ensure reliability */}
            <div className="w-12 h-12 relative flex items-center justify-center shrink-0">
                <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm">
                    {/* Background Circle */}
                    <circle cx="50" cy="50" r="50" className="fill-brand-blue dark:fill-brand-darkBlue" />
                    {/* The "I" */}
                    <text x="50" y="72" fontSize="65" fontFamily="serif" fontWeight="bold" fill="#FAF7F2" textAnchor="middle">I</text>
                </svg>
            </div>
            <span className="font-serif text-lg font-bold text-brand-blue dark:text-brand-white tracking-wider">IIDNLIIWNBS</span>
          </button>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-brand-blue/10 dark:hover:bg-slate-800 text-brand-blue dark:text-slate-400 transition-colors"
            aria-label="Close menu"
          >
            <X size={24} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto custom-scrollbar">
          {NAV_ITEMS.map((item) => {
            const isActive = activeItem === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelect(item.id);
                  onClose();
                }}
                className={`w-full flex items-center gap-4 px-6 py-4 rounded-xl transition-all duration-200 group ${
                  isActive
                    ? 'bg-brand-blue text-brand-white shadow-lg shadow-brand-blue/20 dark:shadow-none'
                    : 'hover:bg-brand-blue/5 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-brand-blue dark:hover:text-brand-white'
                }`}
              >
                <item.icon
                  className={`w-5 h-5 transition-transform group-hover:scale-110 ${
                    isActive ? 'text-brand-white' : 'text-brand-brown dark:text-slate-500'
                  }`}
                />
                <span className={`font-medium text-lg ${isActive ? 'font-semibold' : ''}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-8 border-t border-brand-blue/10 dark:border-slate-800 flex flex-col gap-4">
           {/* Sync Button */}
           <button 
             onClick={() => {
                 onOpenSync();
                 onClose();
             }}
             className="flex items-center gap-3 w-full p-3 rounded-xl hover:bg-brand-blue/5 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-brand-darkBlue dark:hover:text-brand-white transition-colors group"
          >
              <RefreshCw size={18} className="group-hover:rotate-180 transition-transform duration-500" />
              <span className="font-medium text-sm">Data Sync</span>
          </button>

          {/* Night Mode Toggle */}
          <button 
             onClick={toggleNightMode}
             className="flex items-center justify-between w-full p-3 rounded-xl bg-brand-blue/5 dark:bg-slate-800 hover:bg-brand-blue/10 dark:hover:bg-slate-700 transition-colors"
          >
              <div className="flex items-center gap-3">
                  {isNightMode ? (
                      <Moon size={18} className="text-brand-blue dark:text-brand-white" />
                  ) : (
                      <Sun size={18} className="text-brand-brown" />
                  )}
                  <span className="font-medium text-sm text-slate-600 dark:text-slate-300">
                      {isNightMode ? 'Night Mode' : 'Day Mode'}
                  </span>
              </div>
              <div className={`w-10 h-5 rounded-full relative transition-colors ${isNightMode ? 'bg-brand-blue' : 'bg-slate-300'}`}>
                  <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all duration-300 ${isNightMode ? 'left-6' : 'left-1'}`}></div>
              </div>
          </button>

          <div className="text-center text-sm text-brand-blue/60 dark:text-slate-500 font-sans mt-2">
            <p>Designed for peace of mind.</p>
            <p className="mt-1">v1.2.0</p>
          </div>
        </div>
      </div>
    </>
  );
};