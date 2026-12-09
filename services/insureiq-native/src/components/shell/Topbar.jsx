import { Menu, Sparkles, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { useWorkspace } from '@/lib/workspace';
import { initialsOf } from '@/lib/display';

export default function Topbar({ onMenu }) {
  const { logout } = useAuth();
  const { agency, user, seatRole } = useWorkspace();

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md md:px-10">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onMenu}
          className="flex h-8 w-8 items-center justify-center rounded-sm border border-border text-foreground md:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-4 w-4" strokeWidth={1.6} />
        </button>
        <p className="truncate text-[13px] text-muted-foreground">
          <span className="text-foreground">{agency?.name || 'Workspace'}</span>
          <span className="mx-2 text-border">/</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em]">{seatRole}</span>
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Link
          to="/bob"
          className="hidden items-center gap-1.5 rounded-sm border border-border px-3 py-1.5 text-[12px] text-foreground transition-colors hover:bg-secondary sm:flex"
        >
          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.6} />
          Ask Bob
        </Link>
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-foreground font-mono text-[10px] text-background">
          {initialsOf(user?.full_name || user?.email)}
        </div>
        <button
          onClick={() => logout()}
          className="flex h-7 w-7 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground"
          aria-label="Sign out"
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
        </button>
      </div>
    </header>
  );
}