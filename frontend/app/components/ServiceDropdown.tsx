import { menuItems } from "../utils/menuData";
import Icon from "./Icon";

type ServiceDropdownProps = {
  activeMenu: string | null;
  mobile?: boolean;
  onSelect: (id: string) => void;
  visible: boolean;
};

export default function ServiceDropdown({
  activeMenu,
  mobile = false,
  onSelect,
  visible,
}: ServiceDropdownProps) {
  const containerId = mobile ? "mobile-service-dropdown-container" : "service-dropdown-container";
  const selectId = mobile ? "mobile-service-dropdown" : "service-dropdown";

  if (mobile) {
    return (
      <div className={`relative mr-2 ${visible ? "" : "hidden"}`} id={containerId}>
        <select
          className="appearance-none bg-slate-100/50 border border-slate-200/50 rounded-lg pl-3 pr-8 py-1.5 text-xs font-h1 font-bold tracking-tight text-slate-700 focus:ring-2 focus:ring-primary/20 outline-none cursor-pointer"
          id={selectId}
          value={activeMenu || ""}
          onChange={(event) => onSelect(event.target.value)}
        >
          <option disabled value="">
            Switch Service
          </option>
          {menuItems.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
        <Icon className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-sm" name="chevron-down" />
      </div>
    );
  }

  return (
    <div className={`relative ${visible ? "" : "hidden"} group`} id={containerId}>
      <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-surface-variant/20 rounded-full blur opacity-0 group-hover:opacity-100 transition duration-500" />
      <div className="relative flex items-center">
        <select
          className="appearance-none bg-white/70 backdrop-blur-2xl border border-white/50 rounded-full pl-6 pr-12 py-2.5 text-sm font-h1 font-bold tracking-tight text-slate-700 hover:text-primary focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all cursor-pointer shadow-[0_8px_30px_rgb(0,0,0,0.04)] outline-none min-w-[160px] lg:min-w-[200px]"
          id={selectId}
          value={activeMenu || ""}
          onChange={(event) => onSelect(event.target.value)}
        >
          <option className="bg-white text-slate-400" disabled value="">
            Switch Service
          </option>
          {menuItems.map((item) => (
            <option className="bg-white text-slate-700" key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
