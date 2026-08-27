import BrandMark from "./BrandMark";
import Icon from "./Icon";
import ServiceDropdown from "./ServiceDropdown";

type HeaderProps = {
  activeMenu: string | null;
  mobileMenuOpen: boolean;
  onMenuToggle: () => void;
  onReset: () => void;
  onSelectMenu: (id: string) => void;
};

export default function Header({
  activeMenu,
  mobileMenuOpen,
  onMenuToggle,
  onReset,
  onSelectMenu,
}: HeaderProps) {
  return (
    <header className="lg:hidden flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 sticky top-0 z-50">
      <BrandMark compact onClick={onReset} />
      <ServiceDropdown activeMenu={activeMenu} mobile onSelect={onSelectMenu} visible={Boolean(activeMenu)} />
      <button
        aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        className={`text-slate-600 hover:bg-slate-100 rounded-lg ${mobileMenuOpen ? "hidden" : ""}`}
        id="menu-toggle"
        onClick={onMenuToggle}
        type="button"
      >
        <div className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 transition-all duration-200">
          <Icon className="text-[28px] text-slate-700" name="menu" />
        </div>
      </button>
    </header>
  );
}
