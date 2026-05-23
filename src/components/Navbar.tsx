/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Headphones, Menu, X, Layers, Settings, ExternalLink } from 'lucide-react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { name: '首页', href: '#home' },
    { name: '行业场景库', href: '#scenarios' },
    { name: '在线演示体验', href: '#demo' },
    { name: '核心优势', href: '#advantages' },
    { name: '后台台账预览', href: '#ledger' },
    { name: '企业定制', href: '#customize' },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-150 shadow-xs" id="navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-primary text-white">
              <Headphones className="w-5 h-5 animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-gray-900 tracking-tight text-[15px] sm:text-lg flex items-center gap-1.5">
                黄鹂智声 <span className="text-primary font-medium text-xs sm:text-sm border-l border-gray-300 pl-1.5">语音结构化台账系统</span>
              </span>
              <span className="text-[10px] text-gray-500 font-mono tracking-widest hidden sm:block">
                ORIOLE VOICE STRUCTURING SYSTEM
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1 sm:space-x-6 lg:space-x-8">
            {navItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="text-gray-600 hover:text-primary px-3 py-2 text-sm font-medium transition-colors"
                id={`nav-${item.name}`}
              >
                {item.name}
              </a>
            ))}
            <a
              href="#customize"
              className="px-4 py-2 text-xs font-semibold bg-primary text-white rounded-md hover:bg-primary-dark transition-all shadow-xs flex items-center gap-1.5"
              id="nav-action-btn"
            >
              <span>预约申请演示</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-500 hover:text-primary p-2 focus:outline-hidden"
              id="mobile-menu-toggle"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-gray-200" id="mobile-menu-container">
          <div className="px-2 pt-2 pb-4 space-y-1 sm:px-3">
            {navItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className="block text-gray-600 hover:text-primary hover:bg-gray-50 px-3 py-2.5 rounded-md text-base font-medium transition-colors"
                id={`mobile-nav-${item.name}`}
              >
                {item.name}
              </a>
            ))}
            <div className="pt-2 px-3">
              <a
                href="#customize"
                onClick={() => setIsOpen(false)}
                className="w-full text-center block px-4 py-3 text-sm font-semibold bg-primary text-white rounded-md hover:bg-primary-dark transition-all"
                id="mobile-nav-cta"
              >
                预约申请演示
              </a>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
