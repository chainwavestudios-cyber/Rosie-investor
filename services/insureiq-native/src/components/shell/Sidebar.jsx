import { NavLink } from 'react-router-dom';
import { Gauge, Archive, Users, ShieldCheck, Sparkles, BookOpen, History, UserCog, Settings2, Mail, KeyRound } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useWorkspace } from '@/lib/workspace';
import { usePlatformOperator } from '@/lib/usePlatformOperator';

const NAV = [
  { to: '/', label: 'Cockpit', icon: Gauge, end: true },
  { to: '/vault', label: 'Lead Vault', icon: Archive },
  { to: '/prospects', label: 'Prospects', icon: Users },
  { to: '/clients', label: 'Clients', icon: ShieldCheck },
  { to: '/email-center', label: 'Emails & Campaigns', icon: Mail },
  { to: '/bob', label: 'Bob', icon: Sparkles },
  { to: '/knowledge', label: 'The Brain', icon: BookOpen },
  { to: '/audit', label: 'Provenance', icon: History },
  { to: '/team', label: 'Team', icon: UserCog },
  { to: '/settings', label: 'Settings', icon: Settings2 },
  { to: '/providers', label: 'Master Providers', icon: KeyRound, operatorOnly: true },
];

export default function Sidebar({ onNavigate }) {
  const { agency, seatRole, seatType } = useWorkspace();
  const {isPlatformOperator:isOperator}=usePlatformOperator();
  const items = NAV.filter((item) => !item.operatorOnly || isOperator);

  return (
    <div className="flex h-full w-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-baseline gap-2 px-6 pb-6 pt-7">
        <span className="display text-[26px] leading-none">InsureIQ</span>
        <span className="h-1.5 w-1.5 rounded-full bg-sidebar-primary" />
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-sidebar-foreground/50">
          Insurance Intelligence
        </span>
      </div>

      <div className="mx-6 h-px bg-sidebar-border" />

      <nav className="mt-4 flex flex-1 flex-col gap-0.5 overflow-y-auto px-3">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'group flex items-center gap-3 rounded-sm px-3 py-2.5 text-[13px] transition-colors',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-primary'
                  : 'text-sidebar-foreground/65 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground'
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  className={cn('h-[15px] w-[15px]', isActive ? 'text-sidebar-primary' : 'text-sidebar-foreground/45')}
                  strokeWidth={1.6}
                />
                <span className="tracking-tight">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mx-6 h-px bg-sidebar-border" />
      <div className="px-6 py-5">
        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-sidebar-foreground/40">
          {agency?.name || 'No agency yet'}
        </p>
        <p className="mt-1.5 text-[12px] text-sidebar-foreground/70">
          {seatType === 'assistant' ? 'Assistant seat' : 'User seat'} · {seatRole}
        </p>
        {agency?.join_code ? (
          <p className="mt-2 font-mono text-[10px] tracking-[0.16em] text-sidebar-foreground/35">
            JOIN {agency.join_code}
          </p>
        ) : null}
      </div>
    </div>
  );
}