import { useState, useEffect, useRef } from 'react';
import { INDUSTRIES_DATA } from '../data';
import { IndustryScenario } from '../types';
import IndustryModal from './IndustryModal';
import ProfilePage from './ProfilePage';
import VoiceAssistant from './VoiceAssistant';
import ScenePage from './ScenePage';
import LedgerPage from './LedgerPage';

import { useUser } from '../context/UserContext';

const INDUSTRY_STYLE: Record<string, { bg: string; color: string; icon: string }> = {
  logistics:    { bg: 'bg-blue-50',   color: '#2563eb', icon: '📦' },
  catering:     { bg: 'bg-orange-50', color: '#ea580c', icon: '🍽️' },
  manufacturing:{ bg: 'bg-gray-100',  color: '#374151', icon: '⚙️' },
  property:     { bg: 'bg-green-50',  color: '#16a34a', icon: '🏢' },
  outfield:     { bg: 'bg-lime-50',   color: '#65a30d', icon: '🌿' },
  autorepair:   { bg: 'bg-slate-100', color: '#475569', icon: '🔧' },
  medical:      { bg: 'bg-red-50',    color: '#dc2626', icon: '🏥' },
  farming:      { bg: 'bg-yellow-50', color: '#ca8a04', icon: '🌾' },
  security:     { bg: 'bg-indigo-50', color: '#4f46e5', icon: '🛡️' },
  grid:         { bg: 'bg-amber-50',  color: '#d97706', icon: '⚡' },
  construction: { bg: 'bg-orange-50', color: '#c2410c', icon: '🏗️' },
  sales:        { bg: 'bg-purple-50', color: '#7c3aed', icon: '📊' },
  housekeeping: { bg: 'bg-teal-50',   color: '#0d9488', icon: '🧹' },
  campus:       { bg: 'bg-cyan-50',   color: '#0891b2', icon: '🎓' },
};

const BANNER_SLIDES = [
  { img: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80', title: '仓储物流', subtitle: '零下25度冷库，戴手套直接口述', tag: '语音台账系统' },
  { img: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80', title: '餐饮零售', subtitle: '后厨油烟环境，精准语音盘点', tag: '全场景适配' },
  { img: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&q=80', title: '工业制造', subtitle: '95分贝车间噪音，识别率98%+', tag: '硬件级降噪' },
];

interface NewsItem {
  id: number; rank?: number; category: string; title: string;
  time: string; img: string; heat?: string;
  content: string; author?: string; authorRole?: string; likes?: number;
}

const HOT_NEWS: NewsItem[] = [
  { id: 1, rank: 1, category: '行业热搜', title: '2026年全国仓储物流数字化转型白皮书正式发布', time: '2小时前', heat: '98.5万', img: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=200&q=60', content: '国家物流与供应链协会联合多家头部企业，于2026年5月发布《全国仓储物流数字化转型白皮书》。白皮书指出，超过73%的仓储企业已启动或计划启动数字化改造，其中语音录入、AI辅助盘点等技术成为最受关注的落地方向。报告显示，采用语音台账系统的企业，人均盘点效率提升约2.8倍，差错率下降至0.3%以下。' },
  { id: 2, rank: 2, category: '政策动态', title: '工信部发布制造业智能化升级三年行动计划', time: '4小时前', heat: '76.2万', img: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=200&q=60', content: '工业和信息化部正式印发《制造业智能化升级三年行动计划（2026-2028）》，明确提出到2028年，规模以上制造企业数字化普及率达到85%。计划重点支持工业现场语音交互、AR辅助作业、设备预测性维护等技术的规模化应用，并设立专项补贴资金支持中小企业数字化改造。' },
  { id: 3, rank: 3, category: '市场动态', title: '餐饮行业后厨数字化管理需求激增，语音录入成标配', time: '6小时前', heat: '54.1万', img: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=200&q=60', content: '据中国烹饪协会最新调研，2026年连锁餐饮品牌后厨数字化投入同比增长41%。油烟、噪音、双手占用等特殊环境下，传统手持设备录入效率低下，语音台账系统凭借免手持、抗噪音等优势，已在超过2000家连锁门店落地应用，食材损耗率平均降低18%。' },
  { id: 4, rank: 4, category: '技术前沿', title: '蓝牙5.3耳机+端侧AI：语音识别延迟降至80ms以内', time: '昨天', heat: '43.8万', img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&q=60', content: '随着蓝牙5.3协议普及和端侧AI芯片性能提升，新一代工业蓝牙耳机已实现语音识别端到端延迟低于80毫秒，在嘈杂工业环境下识别准确率超过97%。这一突破使得"说完即录"的无感录入体验成为现实，彻底解决了分检员、仓管员等一线人员的效率痛点。' },
  { id: 5, rank: 5, category: '行业热搜', title: '冷链物流企业加速布局语音台账，低温环境操作难题破解', time: '昨天', heat: '38.6万', img: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=200&q=60', content: '冷链物流行业长期面临低温环境下触屏失灵、戴手套无法操作平板等痛点。语音台账系统通过蓝牙耳机实现全程免手持操作，在-25℃冷库环境下稳定运行，已成为顺丰冷运、京东冷链等头部企业的标配工具，单仓日均录入效率提升超过200%。' },
];

const TIPS_ITEMS: NewsItem[] = [
  { id: 101, category: '先锋讲话', title: '从"人找信息"到"信息找人"：语音AI重塑一线作业范式', time: '3天前', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=60', author: '李明远', authorRole: '某头部物流集团CTO', likes: 1284, content: '过去十年，我们一直在讨论"数字化转型"，但真正的转型不是给工人配一台平板，而是让系统主动适应人的工作方式。语音AI的出现，让一线工人第一次可以在不改变任何操作习惯的前提下完成数据录入。这才是真正的"以人为本"的数字化。我们在全国23个仓库推行语音台账后，最大的收获不是效率数字，而是工人们说"终于不用停下来记录了"。' },
  { id: 102, category: '心得分享', title: '冷库盘点实战：我是如何用语音台账把差错率从2.1%降到0.2%的', time: '5天前', img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&q=60', author: '王秀芳', authorRole: '某冷链企业仓储主管', likes: 876, content: '我在冷库工作了8年，最头疼的就是盘点。戴着厚手套，手机屏幕根本点不了，只能先用纸记，回来再录入，一个来回就是两次出错机会。用了语音台账之后，我直接在冷库里说"苹果汁，A3货架，第二层，48箱，生产日期2026年3月15日"，系统自动解析，当场确认。三个月下来，差错率从2.1%降到了0.2%，我们主管说这是他见过最快的改善。' },
  { id: 103, category: '先锋讲话', title: '14个行业的共同痛点：为什么"双手被占用"是数字化最大障碍', time: '1周前', img: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&q=60', author: '陈建国', authorRole: '黄鹂智声创始人', likes: 2341, content: '我们在调研14个行业的一线作业场景时发现，无论是仓储、餐饮、医疗还是农业，最核心的痛点都是一样的：工人的双手被占用，无法同时操作数字设备。这个看似简单的问题，却是阻碍数字化深入一线的最大障碍。语音交互不是未来，它是现在最务实的解决方案。我们的目标是让每一个一线工人，都能用最自然的方式完成数据录入。' },
  { id: 104, category: '心得分享', title: '餐饮后厨实践：语音盘点如何让我们的食材损耗降了18%', time: '1周前', img: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=200&q=60', author: '张厨师长', authorRole: '某连锁餐饮品牌行政总厨', likes: 654, content: '后厨是最不适合用手机的地方：油烟、水汽、高温，加上双手永远在忙。以前我们的食材盘点全靠纸质记录，每天收摊后再录入系统，经常出现"记了忘了录"或者"录错了"的情况。现在用语音台账，厨师在备料的同时就能完成录入，实时数据让我们的采购更精准，三个月下来食材损耗降了18%，这个数字让老板非常满意。' },
];

type BtState = 'idle' | 'checking' | 'connected' | 'disconnected';
type ActiveNav = 'home' | 'scene' | 'record' | 'ledger' | 'mine';

export default function MobileApp() {
  const { user, soundEnabled, setSoundEnabled, industryClickCount, recordIndustryClick } = useUser();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryScenario | null>(null);
  const [loadingIndustry, setLoadingIndustry] = useState<string | null>(null);
  const [btState, setBtState] = useState<BtState>('idle');
  const [pendingScenario, setPendingScenario] = useState<IndustryScenario | null>(null);
  const [newsTab, setNewsTab] = useState<'推荐' | '技巧'>('推荐');
  const [showAllIndustries, setShowAllIndustries] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);

  const [activeNav, setActiveNav] = useState<ActiveNav>('home');
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const slideTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    slideTimer.current = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % BANNER_SLIDES.length);
    }, 3500);
    return () => { if (slideTimer.current) clearInterval(slideTimer.current); };
  }, []);

  const sortedIndustries = [...INDUSTRIES_DATA].sort(
    (a, b) => (industryClickCount[b.id] ?? 0) - (industryClickCount[a.id] ?? 0)
  );
  const visibleIndustries = showAllIndustries ? sortedIndustries : sortedIndustries.slice(0, 4);

  const handleIndustryClick = (scenario: IndustryScenario) => {
    recordIndustryClick(scenario.id);
    setPendingScenario(scenario);
    setBtState('checking');
    setTimeout(() => { setBtState(Math.random() > 0.4 ? 'connected' : 'disconnected'); }, 1500);
  };

  const handleBtConfirm = () => {
    if ((btState === 'connected' || btState === 'disconnected') && pendingScenario) {
      setBtState('idle');
      setLoadingIndustry(pendingScenario.id);
      setTimeout(() => {
        setLoadingIndustry(null);
        setSelectedIndustry(pendingScenario);
        setPendingScenario(null);
      }, 700);
    }
  };

  const handleBtDismiss = () => { setBtState('idle'); setPendingScenario(null); };

  const newsItems = newsTab === '推荐' ? HOT_NEWS : TIPS_ITEMS;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center">
      <div className="w-full max-w-sm bg-white min-h-screen flex flex-col relative overflow-hidden shadow-2xl">

        {/* Header */}
        <header className="bg-white px-4 pt-3 pb-2 flex items-center justify-between border-b border-gray-100 sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-sm">
              <span className="text-white text-lg">🐦</span>
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 leading-tight">黄鹂智声</h1>
              <p className="text-[10px] text-gray-400 leading-tight">语音台账系统</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setSoundEnabled(!soundEnabled)}
              className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center relative">
              {soundEnabled ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" className="w-4 h-4">
                  <path d="M18 8a6 6 0 010 8M15 11a3 3 0 010 2M11 5L6 9H3v6h3l5 4V5z" />
                </svg>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="w-4 h-4">
                    <path d="M11 5L6 9H3v6h3l5 4V5zM23 9l-6 6M17 9l6 6" />
                  </svg>
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-400 rounded-full" />
                </>
              )}
            </button>

            <button onClick={() => setShowProfile(true)}
              className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center overflow-hidden">
              {user.avatar ? (
                <img src={user.avatar} className="w-full h-full object-cover" alt="avatar" />
              ) : (
                <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                  <path d="M12 12c2.2 0 4-1.8 4-4s-1.8-4-4-4-4 1.8-4 4 1.8 4 4 4zm0 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4z"/>
                </svg>
              )}
            </button>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-y-auto pb-16">
          {activeNav === 'home' && (
            <HomeContent
              currentSlide={currentSlide} setCurrentSlide={setCurrentSlide}
              visibleIndustries={visibleIndustries} showAllIndustries={showAllIndustries}
              setShowAllIndustries={setShowAllIndustries} loadingIndustry={loadingIndustry}
              btState={btState} handleIndustryClick={handleIndustryClick}
              newsTab={newsTab} setNewsTab={setNewsTab}
              newsItems={newsItems} onNewsClick={setSelectedNews}
            />
          )}
          {activeNav === 'scene' && <ScenePage />}
          {activeNav === 'ledger' && <LedgerPage />}
          {activeNav === 'mine' && <ProfilePage onClose={() => setActiveNav('home')} inline />}
        </div>

        {/* Bottom Nav */}
        <nav className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex items-center justify-around px-2 py-2 z-20">
          {NAV_ITEMS.map(item => (
            <button key={item.key} onClick={() => {
              if (item.key === 'record') { setShowVoiceAssistant(true); return; }
              setActiveNav(item.key as ActiveNav);
            }} className="flex flex-col items-center gap-0.5 flex-1">
              {item.key === 'record' ? (
                <div className="w-12 h-12 -mt-5 rounded-full bg-blue-600 flex items-center justify-center shadow-lg">
                  <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-6 h-6">
                    <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
                    <path d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8" />
                  </svg>
                </div>
              ) : item.icon(activeNav === item.key)}
              <span className={`text-[10px] ${activeNav === item.key ? 'text-blue-600 font-semibold' : 'text-gray-400'}`}>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {btState !== 'idle' && (
        <BluetoothDialog state={btState} scenarioName={pendingScenario?.name ?? ''} onConfirm={handleBtConfirm} onDismiss={handleBtDismiss} />
      )}
      {selectedIndustry && <IndustryModal scenario={selectedIndustry} onClose={() => setSelectedIndustry(null)} />}
      {showProfile && <ProfilePage onClose={() => setShowProfile(false)} />}
      {showVoiceAssistant && <VoiceAssistant onClose={() => setShowVoiceAssistant(false)} />}

      {selectedNews && <NewsReader news={selectedNews} onClose={() => setSelectedNews(null)} />}
    </div>
  );
}

function HomeContent({ currentSlide, setCurrentSlide, visibleIndustries, showAllIndustries,
  setShowAllIndustries, loadingIndustry, btState, handleIndustryClick,
  newsTab, setNewsTab, newsItems, onNewsClick }: {
  currentSlide: number; setCurrentSlide: (i: number) => void;
  visibleIndustries: IndustryScenario[]; showAllIndustries: boolean;
  setShowAllIndustries: (v: boolean | ((p: boolean) => boolean)) => void;
  loadingIndustry: string | null; btState: BtState;
  handleIndustryClick: (s: IndustryScenario) => void;
  newsTab: '推荐' | '技巧'; setNewsTab: (t: '推荐' | '技巧') => void;
  newsItems: NewsItem[]; onNewsClick: (n: NewsItem) => void;
}) {
  return (
    <>
      <div className="relative mx-3 mt-3 rounded-2xl overflow-hidden h-40 shadow-md">
        {BANNER_SLIDES.map((slide, i) => (
          <div key={i} className={`absolute inset-0 transition-opacity duration-700 ${i === currentSlide ? 'opacity-100' : 'opacity-0'}`}>
            <img src={slide.img} alt={slide.title} className="w-full h-full object-cover" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-center px-5">
              <span className="text-xs text-white/80 bg-white/20 backdrop-blur-sm rounded-full px-2 py-0.5 w-fit mb-1">{slide.tag}</span>
              <h2 className="text-xl font-bold text-white">{slide.title}</h2>
              <p className="text-sm text-white/80 mt-0.5">{slide.subtitle}</p>
            </div>
          </div>
        ))}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
          {BANNER_SLIDES.map((_, i) => (
            <button key={i} onClick={() => setCurrentSlide(i)}
              className={`rounded-full transition-all ${i === currentSlide ? 'w-4 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/50'}`} />
          ))}
        </div>
      </div>

      <div className="mx-3 mt-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-800">常用行业</h3>
          <button onClick={() => setShowAllIndustries(v => !v)}
            className="text-xs text-blue-500 border border-blue-200 rounded-full px-2.5 py-0.5">
            {showAllIndustries ? '收起' : `全部${INDUSTRIES_DATA.length}个 >`}
          </button>
        </div>
        <div className="grid grid-cols-4 gap-3">
          {visibleIndustries.map(scenario => {
            const style = INDUSTRY_STYLE[scenario.id] ?? { bg: 'bg-gray-100', color: '#6b7280', icon: '📋' };
            return (
              <button key={scenario.id} onClick={() => handleIndustryClick(scenario)}
                className="flex flex-col items-center gap-1.5 group"
                disabled={loadingIndustry !== null || btState !== 'idle'}>
                <div className={`w-14 h-14 rounded-2xl ${style.bg} flex items-center justify-center shadow-sm transition-all group-active:scale-95`}>
                  {loadingIndustry === scenario.id ? <LoadingSpinner /> : <span className="text-2xl">{style.icon}</span>}
                </div>
                <span className="text-[11px] text-gray-600 text-center leading-tight">{scenario.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mx-3 mt-5">
        <div className="flex items-center gap-4 border-b border-gray-100 pb-2 mb-3">
          {(['推荐', '技巧'] as const).map(tab => (
            <button key={tab} onClick={() => setNewsTab(tab)}
              className={`text-sm font-medium pb-1 border-b-2 transition-colors ${newsTab === tab ? 'text-blue-600 border-blue-600' : 'text-gray-400 border-transparent'}`}>
              {tab}{newsTab === '推荐' && tab === '推荐' && <span className="ml-1 text-[9px] text-orange-400 bg-orange-50 rounded px-1">热搜</span>}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-3">
          {newsItems.map((item, idx) => (
            <button key={item.id} onClick={() => onNewsClick(item)} className="flex gap-3 text-left group">
              {newsTab === '推荐' && item.rank && (
                <div className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 mt-1 text-xs font-bold ${idx < 3 ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-500'}`}>{item.rank}</div>
              )}
              <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
                <img src={item.img} alt={item.title} className="w-full h-full object-cover" loading="lazy" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] text-blue-500 bg-blue-50 rounded px-1.5 py-0.5">{item.category}</span>
                <p className="text-sm font-medium text-gray-800 leading-snug line-clamp-2 mt-0.5 group-hover:text-blue-600 transition-colors">{item.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  {item.author && <span className="text-xs text-gray-400">{item.author} · {item.authorRole}</span>}
                  {item.heat && <span className="text-xs text-orange-400">🔥 {item.heat}</span>}
                  <span className="text-xs text-gray-400">{item.time}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
      <div className="h-4" />
    </>
  );
}

function NewsReader({ news, onClose }: { news: NewsItem; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
      <div className="w-full max-w-sm bg-white rounded-t-3xl overflow-hidden flex flex-col" style={{ height: '90vh' }}>
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center text-gray-500">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <span className="text-xs text-gray-400">{news.category}</span>
          <div className="w-8" />
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="w-full h-44 rounded-2xl overflow-hidden mb-4 bg-gray-100">
            <img src={news.img} alt={news.title} className="w-full h-full object-cover" />
          </div>
          {news.rank && (
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs bg-red-500 text-white rounded px-2 py-0.5 font-bold">热搜第{news.rank}</span>
              {news.heat && <span className="text-xs text-orange-400">🔥 {news.heat}人在看</span>}
            </div>
          )}
          <h1 className="text-lg font-bold text-gray-900 leading-snug mb-2">{news.title}</h1>
          {news.author && (
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-100">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm font-bold text-blue-600">
                {news.author[0]}
              </div>
              <div>
                <p className="text-xs font-medium text-gray-800">{news.author}</p>
                <p className="text-[10px] text-gray-400">{news.authorRole}</p>
              </div>
              {news.likes && <span className="ml-auto text-xs text-gray-400">👍 {news.likes}</span>}
            </div>
          )}
          {!news.author && <p className="text-xs text-gray-400 mb-4 pb-4 border-b border-gray-100">{news.time}</p>}
          <p className="text-sm text-gray-700 leading-relaxed">{news.content}</p>
        </div>
      </div>
    </div>
  );
}

const NAV_ITEMS: { key: string; label: string; icon: (active: boolean) => React.ReactNode }[] = [
  { key: 'home', label: '首页', icon: (active) => (
    <svg viewBox="0 0 24 24" fill={active ? '#2563eb' : 'none'} stroke={active ? '#2563eb' : '#9ca3af'} strokeWidth="1.8" className="w-6 h-6">
      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  )},
  { key: 'scene', label: '场景', icon: (active) => (
    <svg viewBox="0 0 24 24" fill="none" stroke={active ? '#2563eb' : '#9ca3af'} strokeWidth="1.8" className="w-6 h-6">
      <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  )},
  { key: 'record', label: '录入', icon: () => null },
  { key: 'ledger', label: '台账', icon: (active) => (
    <svg viewBox="0 0 24 24" fill="none" stroke={active ? '#2563eb' : '#9ca3af'} strokeWidth="1.8" className="w-6 h-6">
      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2M9 12h6M9 16h4" />
    </svg>
  )},
  { key: 'mine', label: '我的', icon: (active) => (
    <svg viewBox="0 0 24 24" fill="none" stroke={active ? '#2563eb' : '#9ca3af'} strokeWidth="1.8" className="w-6 h-6">
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" />
    </svg>
  )},
];

function BluetoothDialog({ state, scenarioName, onConfirm, onDismiss }: {
  state: BtState; scenarioName: string; onConfirm: () => void; onDismiss: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-8">
      <div className="bg-white rounded-2xl p-6 w-full max-w-xs shadow-xl text-center">
        {state === 'checking' && (
          <>
            <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-4">
              <svg className="animate-spin w-8 h-8 text-blue-500" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
            </div>
            <p className="text-base font-semibold text-gray-800">正在检测蓝牙耳机</p>
            <p className="text-sm text-gray-400 mt-1">进入「{scenarioName}」前检查设备连接...</p>
          </>
        )}
        {state === 'connected' && (
          <>
            <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
              <svg viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" className="w-8 h-8">
                <path d="M9 12l2 2 4-4" /><circle cx="12" cy="12" r="9" />
              </svg>
            </div>
            <p className="text-base font-semibold text-gray-800">蓝牙耳机已连接</p>
            <p className="text-sm text-gray-400 mt-1">设备就绪，可以进入「{scenarioName}」</p>
            <button onClick={onConfirm} className="mt-4 w-full py-3 bg-blue-600 text-white rounded-2xl text-sm font-semibold">进入场景</button>
            <button onClick={onDismiss} className="mt-2 w-full py-2 text-gray-400 text-sm">取消</button>
          </>
        )}
        {state === 'disconnected' && (
          <>
            <div className="w-16 h-16 rounded-full bg-orange-50 flex items-center justify-center mx-auto mb-4">
              <svg viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2.5" className="w-8 h-8">
                <path d="M12 9v4M12 17h.01" />
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
            </div>
            <p className="text-base font-semibold text-gray-800">未检测到蓝牙耳机</p>
            <p className="text-sm text-gray-400 mt-1">请先连接蓝牙耳机，以获得最佳语音录入效果</p>
            <button onClick={onDismiss} className="mt-4 w-full py-3 bg-blue-600 text-white rounded-2xl text-sm font-semibold">去连接蓝牙</button>
            <button onClick={onConfirm} className="mt-2 w-full py-2 text-gray-400 text-sm">退出</button>
          </>
        )}
      </div>
    </div>
  );
}

function LoadingSpinner() {
  return (
    <svg className="animate-spin w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}
