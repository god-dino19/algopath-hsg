import { useEffect } from 'react';
import {
  BookMarked,
  Code2,
  FlaskConical,
  FolderArchive,
  LayoutGrid,
  ListChecks,
  Map as MapIcon,
  Menu,
  Moon,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sun,
  Tags,
  X,
  Zap,
} from 'lucide-react';
import { ALL_LESSONS } from '../data/curriculum';
import { CPPRO_TOTAL_PROBLEMS } from '../utils/cppro';
import { WORKSPACE_NAV_META } from '../utils/uiHelpers';

const NAV_ICON_MAP = {
  overview: LayoutGrid,
  roadmap: MapIcon,
  practice: ListChecks,
  exams: FolderArchive,
  tht: Zap,
  archetypes: Tags,
  handbook: Code2,
  mistakes: BookMarked,
  lab: FlaskConical,
  settings: Settings,
};

const WORKSPACE_NAV_ITEMS = WORKSPACE_NAV_META.map((item) => ({
  ...item,
  icon: NAV_ICON_MAP[item.id] || LayoutGrid,
}));

const MOBILE_BOTTOM_TABS = [
  { id: 'overview', label: 'Tổng quan', icon: LayoutGrid },
  { id: 'roadmap', label: 'Lộ trình', icon: MapIcon },
  { id: 'exams', label: 'Kho đề', icon: FolderArchive },
  { id: 'lab', label: 'Lab', icon: FlaskConical },
];

function BrandMark({ collapsed = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-w-0 cursor-pointer items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-[#58A6FF]"
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600 font-mono text-[11px] font-bold tracking-tight text-white shadow-xs dark:bg-[#58A6FF] dark:text-[#0D1117]">
        AP
      </span>
      {!collapsed && (
        <span className="min-w-0">
          <span className="block truncate text-sm font-extrabold tracking-tight text-slate-900 dark:text-[#E6EDF3]">
            AlgoPath HSG
          </span>
          <span className="block truncate font-mono text-[10px] font-medium tracking-wide text-slate-500 uppercase dark:text-[#8B949E]">
            C++17 · VOI Hub
          </span>
        </span>
      )}
    </button>
  );
}

function SidebarNavContent({
  activeTab,
  onSelectTab,
  collapsed,
  completedLessons,
  reviewLessonsCount = 0,
  tinSolvedCount = 0,
  cpproSolvedCount,
  cpproReviewCount = 0,
  theme,
  onToggleTheme,
  onToggleCollapse,
  showCollapseControl = false,
}) {
  const lessonDonePct = Math.round((completedLessons / ALL_LESSONS.length) * 100);
  const lessonReviewPct = Math.round((reviewLessonsCount / ALL_LESSONS.length) * 100);
  const tinPct = Math.min(100, Math.round((tinSolvedCount / 349) * 100));
  const cpproDonePct = Math.min(100, Math.round((cpproSolvedCount / CPPRO_TOTAL_PROBLEMS) * 100));
  const cpproReviewPct = Math.min(
    100 - cpproDonePct,
    Math.round((cpproReviewCount / CPPRO_TOTAL_PROBLEMS) * 100)
  );

  const mainItems = WORKSPACE_NAV_ITEMS.filter((i) => i.group === 'main');
  const toolItems = WORKSPACE_NAV_ITEMS.filter((i) => i.group === 'tools' || i.group === 'system');

  const renderItem = (item) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onSelectTab(item.id)}
        aria-current={isActive ? 'page' : undefined}
        title={collapsed ? item.label : undefined}
        className={`group flex min-h-[38px] w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-[#58A6FF] ${
          collapsed ? 'justify-center px-2' : ''
        } ${
          isActive
            ? 'bg-blue-50 font-semibold text-blue-700 ring-1 ring-blue-200/80 dark:bg-[#1F2D42] dark:text-[#58A6FF] dark:ring-blue-500/30'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-[#8B949E] dark:hover:bg-[#21262D] dark:hover:text-[#E6EDF3]'
        }`}
      >
        <Icon
          className={`h-4 w-4 shrink-0 ${
            isActive
              ? 'text-blue-600 dark:text-[#58A6FF]'
              : 'text-slate-400 group-hover:text-slate-700 dark:text-[#8B949E] dark:group-hover:text-[#E6EDF3]'
          }`}
        />
        {!collapsed && <span className="truncate whitespace-nowrap">{item.label}</span>}
      </button>
    );
  };

  return (
    <div className="flex h-full flex-col">
      {/* Primary Navigation */}
      <nav aria-label="Điều hướng không gian làm việc" className="algo-scroll flex-1 space-y-5 overflow-y-auto px-3 py-4">
        <div className="space-y-1">
          {!collapsed && (
            <div className="px-2.5 pb-1 font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase dark:text-[#8B949E]">
              Học tập
            </div>
          )}
          {mainItems.map(renderItem)}
        </div>

        <div className="space-y-1">
          {!collapsed && (
            <div className="px-2.5 pb-1 font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase dark:text-[#8B949E]">
              Công cụ & Hồ sơ
            </div>
          )}
          {toolItems.map(renderItem)}
        </div>
      </nav>

      {/* Pinned Segmented Progress Footer + Theme / Collapse Controls */}
      <div className="space-y-3 border-t border-slate-200 p-3 dark:border-[#30363D]">
        {!collapsed && (
          <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/90 p-3 dark:border-[#30363D] dark:bg-[#0D1117]/80">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-slate-600 dark:text-[#8B949E]">Lộ trình</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-[#E6EDF3]">
                  {completedLessons}/{ALL_LESSONS.length}
                </span>
              </div>
              <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#21262D]">
                {lessonDonePct > 0 && (
                  <div
                    className="h-full bg-emerald-600 transition-[width] duration-300 dark:bg-emerald-500"
                    style={{ width: `${lessonDonePct}%` }}
                  />
                )}
                {lessonReviewPct > 0 && (
                  <div
                    className="h-full bg-amber-400 transition-[width] duration-300 dark:bg-amber-500"
                    style={{ width: `${lessonReviewPct}%` }}
                  />
                )}
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-slate-600 dark:text-[#8B949E]">Bài tập tuần</span>
                <span className="font-mono font-semibold text-blue-700 tabular-nums dark:text-[#58A6FF]">
                  {tinSolvedCount}/349
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#21262D]">
                <div
                  className="h-full rounded-full bg-blue-600 transition-[width] duration-300 dark:bg-[#58A6FF]"
                  style={{ width: `${tinPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-slate-600 dark:text-[#8B949E]">Kho đề CPPro</span>
                <span className="font-mono font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                  {cpproSolvedCount}/{CPPRO_TOTAL_PROBLEMS}
                </span>
              </div>
              <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#21262D]">
                {cpproDonePct > 0 && (
                  <div
                    className="h-full bg-emerald-600 transition-[width] duration-300 dark:bg-emerald-500"
                    style={{ width: `${cpproDonePct}%` }}
                  />
                )}
                {cpproReviewPct > 0 && (
                  <div
                    className="h-full bg-amber-400 transition-[width] duration-300 dark:bg-amber-500"
                    style={{ width: `${cpproReviewPct}%` }}
                  />
                )}
              </div>
            </div>
          </div>
        )}

        <div className={`flex items-center gap-1.5 ${collapsed ? 'flex-col' : 'justify-between'}`}>
          <button
            type="button"
            onClick={onToggleTheme}
            data-testid="theme-toggle-btn"
            aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            title={theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9] dark:hover:bg-[#21262D] dark:hover:text-[#E6EDF3] ${
              collapsed ? 'h-9 w-9 p-0' : 'flex-1'
            }`}
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5 shrink-0 text-amber-400" /> : <Moon className="h-3.5 w-3.5 shrink-0 text-blue-600" />}
            {!collapsed && <span className="whitespace-nowrap">{theme === 'dark' ? 'Chế độ sáng' : 'Chế độ tối'}</span>}
          </button>

          {showCollapseControl && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
              title={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#8B949E] dark:hover:bg-[#21262D] dark:hover:text-[#E6EDF3]"
            >
              {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function WorkspaceSidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onOpenMobile,
  onCloseMobile,
  focusMode,
  completedLessons,
  reviewLessonsCount = 0,
  tinSolvedCount = 0,
  cpproSolvedCount,
  cpproReviewCount = 0,
  theme,
  onToggleTheme,
}) {
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const activeNav = WORKSPACE_NAV_ITEMS.find((i) => i.id === activeTab);

  const handleMobileSelect = (id) => {
    onSelectTab(id);
    onCloseMobile();
  };

  const isMoreTabActive =
    !MOBILE_BOTTOM_TABS.some((t) => t.id === activeTab);

  return (
    <>
      {/* Desktop Fixed Left Sidebar */}
      {!focusMode && (
        <aside
          data-testid="workspace-sidebar"
          aria-label="Thanh điều hướng bên trái"
          className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-slate-200 bg-white transition-[width] duration-200 lg:flex dark:border-[#30363D] dark:bg-[#161B22] ${
            collapsed ? 'w-[68px]' : 'w-[248px]'
          }`}
        >
          <div
            className={`flex h-14 shrink-0 items-center border-b border-slate-200 px-3.5 dark:border-[#30363D] ${
              collapsed ? 'justify-center px-2' : 'justify-between'
            }`}
          >
            <BrandMark collapsed={collapsed} onClick={() => onSelectTab('overview')} />
          </div>

          <SidebarNavContent
            activeTab={activeTab}
            onSelectTab={onSelectTab}
            collapsed={collapsed}
            completedLessons={completedLessons}
            reviewLessonsCount={reviewLessonsCount}
            tinSolvedCount={tinSolvedCount}
            cpproSolvedCount={cpproSolvedCount}
            cpproReviewCount={cpproReviewCount}
            theme={theme}
            onToggleTheme={onToggleTheme}
            onToggleCollapse={onToggleCollapse}
            showCollapseControl
          />
        </aside>
      )}

      {/* Mobile Compact Top Header */}
      <header className="sticky top-0 z-30 flex h-12 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-3 backdrop-blur-md lg:hidden dark:border-[#30363D] dark:bg-[#161B22]/95">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobile}
            aria-label="Mở menu điều hướng"
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
          >
            <Menu className="h-4 w-4" />
          </button>
          <span className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-[#E6EDF3]">
            AlgoPath HSG
          </span>
          {activeNav && (
            <span className="hidden truncate text-xs text-slate-400 sm:inline dark:text-[#8B949E]">
              / {activeNav.label}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
          className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#0D1117] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-blue-600" />}
        </button>
      </header>

      {/* Mobile Compact Bottom Quick-Nav (Tổng quan | Lộ trình | Kho đề | Lab | Thêm) */}
      <nav
        aria-label="Điều hướng nhanh di động"
        data-testid="mobile-bottom-nav"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 px-1 py-1 backdrop-blur-md lg:hidden dark:border-[#30363D] dark:bg-[#161B22]/95"
      >
        {MOBILE_BOTTOM_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-[46px] flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[10px] font-semibold transition-colors ${
                active
                  ? 'text-blue-600 dark:text-[#58A6FF]'
                  : 'text-slate-500 hover:text-slate-900 dark:text-[#8B949E] dark:hover:text-[#E6EDF3]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenMobile}
          aria-expanded={mobileOpen}
          className={`flex min-h-[46px] flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[10px] font-semibold transition-colors ${
            isMoreTabActive || mobileOpen
              ? 'text-blue-600 dark:text-[#58A6FF]'
              : 'text-slate-500 hover:text-slate-900 dark:text-[#8B949E] dark:hover:text-[#E6EDF3]'
          }`}
        >
          <MoreHorizontal className="h-4 w-4 shrink-0" />
          <span>Thêm</span>
        </button>
      </nav>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu điều hướng">
          <button
            type="button"
            aria-label="Đóng menu"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
          />
          <div className="fixed inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-xl dark:border-[#30363D] dark:bg-[#161B22]">
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 px-4 dark:border-[#30363D]">
              <BrandMark collapsed={false} onClick={() => handleMobileSelect('overview')} />
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Đóng menu điều hướng"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-[#8B949E] dark:hover:bg-[#21262D] dark:hover:text-[#E6EDF3]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <SidebarNavContent
              activeTab={activeTab}
              onSelectTab={handleMobileSelect}
              collapsed={false}
              completedLessons={completedLessons}
              reviewLessonsCount={reviewLessonsCount}
              tinSolvedCount={tinSolvedCount}
              cpproSolvedCount={cpproSolvedCount}
              cpproReviewCount={cpproReviewCount}
              theme={theme}
              onToggleTheme={onToggleTheme}
            />
          </div>
        </div>
      )}
    </>
  );
}
