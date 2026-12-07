import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Activity,
  ClipboardList,
  LayoutDashboard,
  Plus,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AcademicBanner } from '@/components/layout/AcademicBanner';
import { cn } from '@/lib/utils';

interface AppShellProps {
  children: ReactNode;
  onOpenRegister: () => void;
}

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/treinos', label: 'Treinos', icon: ClipboardList, end: false },
  { to: '/jogadores', label: 'Elenco', icon: Users, end: false },
  { to: '/configuracao', label: 'Limite', icon: SlidersHorizontal, end: false },
] as const;

export function AppShell({ children, onOpenRegister }: AppShellProps) {
  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <a
        href="#conteudo-principal"
        className="visually-hidden fixed left-3 top-3 z-50 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-lg"
      >
        Pular para o conteúdo principal
      </a>

      {/* Sidebar Desktop (>= 768px) */}
      <aside className="hidden md:fixed md:inset-y-0 md:left-0 md:z-30 md:flex md:w-64 md:flex-col md:border-r md:border-slate-200 md:bg-white">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white">
            <Activity className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-base font-bold leading-tight text-slate-900">
              CargaFC
            </p>
            <p className="text-xs font-medium text-slate-600">Treinos Esportivos</p>
          </div>
        </div>

        <div className="px-4 pt-4">
          <Button
            onClick={onOpenRegister}
            className="w-full justify-center gap-2 font-semibold"
            size="default"
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>Registrar Treino</span>
          </Button>
        </div>

        <nav aria-label="Navegação principal" className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex min-h-11 items-center gap-3 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors',
                  isActive
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-900',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn(
                      'size-5 shrink-0',
                      isActive ? 'text-emerald-700' : 'text-slate-500',
                    )}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                  {isActive && (
                    <span
                      className="ml-auto size-2 rounded-full bg-emerald-700"
                      aria-hidden="true"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto border-t border-slate-200 p-4">
          <AcademicBanner variant="sidebar" />
        </div>
      </aside>

      {/* Cabeçalho compacto Mobile (< 768px) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur-xs md:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-700 text-white">
            <Activity className="size-4" aria-hidden="true" />
          </div>
          <div>
            <p className="font-display text-sm font-bold leading-tight text-slate-900">
              CargaFC
            </p>
            <p className="text-[11px] font-medium text-slate-600">
              Controle de Carga Semanal
            </p>
          </div>
        </div>
        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
          Uso em Campo
        </span>
      </header>

      {/* Área principal */}
      <div className="md:pl-64">
        <main
          id="conteudo-principal"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl px-4 pt-5 pb-28 outline-none sm:px-6 md:py-7 md:pb-10"
        >
          {children}

          <footer className="mt-8 md:hidden">
            <AcademicBanner variant="footer" />
          </footer>
        </main>
      </div>

      {/* Bottom Navigation Mobile (< 768px) */}
      <nav
        aria-label="Navegação inferior"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md safe-pb md:hidden"
      >
        <div className="grid grid-cols-5 items-end gap-1 px-1.5 pt-1.5">
          {NAV_ITEMS.slice(0, 2).map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-[11px] font-semibold transition-colors',
                  isActive
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn('size-5', isActive ? 'text-emerald-700' : 'text-slate-500')}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}

          {/* Botão central destacado + Registrar */}
          <div className="flex flex-col items-center justify-center pb-0.5">
            <button
              type="button"
              onClick={onOpenRegister}
              aria-label="Registrar novo treino"
              className="flex min-h-12 min-w-12 -mt-4 flex-col items-center justify-center rounded-2xl bg-emerald-700 px-3 py-1.5 text-white shadow-md transition-colors hover:bg-emerald-800 active:bg-emerald-900 cursor-pointer"
            >
              <Plus className="size-5" aria-hidden="true" />
              <span className="text-[10px] font-bold leading-tight">Registrar</span>
            </button>
          </div>

          {NAV_ITEMS.slice(2).map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-[11px] font-semibold transition-colors',
                  isActive
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn('size-5', isActive ? 'text-emerald-700' : 'text-slate-500')}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
