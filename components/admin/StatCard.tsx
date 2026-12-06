import Link from "next/link";
import type { LucideIcon } from "lucide-react";

const TONES: Record<string, { border: string; iconBg: string; icon: string }> = {
  accent:  { border: "border-[#c17817]",  iconBg: "bg-[#f5e6d3]",  icon: "text-[#c17817]" },
  amber:   { border: "border-amber-500",  iconBg: "bg-amber-100",  icon: "text-amber-600" },
  emerald: { border: "border-emerald-600", iconBg: "bg-emerald-100", icon: "text-emerald-600" },
  blue:    { border: "border-blue-600",   iconBg: "bg-blue-100",   icon: "text-blue-600" },
  purple:  { border: "border-purple-600", iconBg: "bg-purple-100", icon: "text-purple-600" },
};

export default function StatCard({ label, value, icon: Icon, tone = "accent", href, loading }: {
  label: string; value: string | number; icon: LucideIcon; tone?: keyof typeof TONES; href?: string; loading?: boolean;
}) {
  const t = TONES[tone];
  const body = (
    <div className={`bg-white rounded-xl shadow-sm border-l-4 ${t.border} p-5 flex items-center justify-between hover:shadow-md transition`}>
      <div>
        <p className="text-stone-500 text-sm">{label}</p>
        {loading ? <div className="skeleton h-8 w-20 mt-1" /> : <p className="text-2xl font-bold text-stone-800">{value}</p>}
      </div>
      <span className={`w-12 h-12 rounded-full flex items-center justify-center ${t.iconBg}`}><Icon className={`w-6 h-6 ${t.icon}`} /></span>
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}