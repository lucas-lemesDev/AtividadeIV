import { lazy, Suspense, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { Skeleton } from '@/components/ui/skeleton';
import { RegistrarTreinoSheet } from '@/components/treinos/RegistrarTreinoSheet';
import {
  JogadorDetalheSheet,
  type JogadorDetalheAlvo,
} from '@/components/jogadores/JogadorDetalheSheet';

const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const TreinosPage = lazy(() =>
  import('@/pages/TreinosPage').then((m) => ({ default: m.TreinosPage })),
);
const JogadoresPage = lazy(() =>
  import('@/pages/JogadoresPage').then((m) => ({ default: m.JogadoresPage })),
);
const ConfiguracaoPage = lazy(() =>
  import('@/pages/ConfiguracaoPage').then((m) => ({ default: m.ConfiguracaoPage })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

function PageFallback() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Carregando página">
      <Skeleton className="h-12 w-64" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

interface DetalheEstado {
  jogador: JogadorDetalheAlvo;
  inicioSemana?: string;
  fimSemana?: string;
  limite?: number;
}

export default function App() {
  const [registerOpen, setRegisterOpen] = useState(false);
  const [registerDefaults, setRegisterDefaults] = useState<{
    jogadorId?: number;
    dataTreino?: string;
  }>({});
  const [detalheEstado, setDetalheEstado] = useState<DetalheEstado | null>(null);

  const openRegister = (defaults?: { jogadorId?: number; dataTreino?: string }) => {
    setRegisterDefaults(defaults ?? {});
    setRegisterOpen(true);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppShell onOpenRegister={() => openRegister()}>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route
                path="/"
                element={
                  <DashboardPage
                    onOpenRegister={(defaults) => openRegister(defaults)}
                    onSelectJogadorDetalhe={(jogador, contexto) =>
                      setDetalheEstado({
                        jogador,
                        inicioSemana: contexto?.inicioSemana,
                        fimSemana: contexto?.fimSemana,
                        limite: contexto?.limite,
                      })
                    }
                  />
                }
              />
              <Route
                path="/treinos"
                element={
                  <TreinosPage
                    onOpenRegister={() => openRegister()}
                    onSelectJogadorDetalhe={(jogador) => setDetalheEstado({ jogador })}
                  />
                }
              />
              <Route
                path="/jogadores"
                element={
                  <JogadoresPage
                    onSelectJogadorDetalhe={(jogador) =>
                      setDetalheEstado({
                        jogador: {
                          id: jogador.id,
                          nome: jogador.nome,
                          posicao: jogador.posicao,
                          ativo: jogador.ativo,
                        },
                      })
                    }
                  />
                }
              />
              <Route path="/configuracao" element={<ConfiguracaoPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AppShell>

        <RegistrarTreinoSheet
          open={registerOpen}
          onOpenChange={setRegisterOpen}
          defaultJogadorId={registerDefaults.jogadorId}
          defaultDataTreino={registerDefaults.dataTreino}
        />

        <JogadorDetalheSheet
          jogador={detalheEstado?.jogador ?? null}
          inicioSemana={detalheEstado?.inicioSemana}
          fimSemana={detalheEstado?.fimSemana}
          limiteCargaSemanal={detalheEstado?.limite}
          onClose={() => setDetalheEstado(null)}
          onRegisterForJogador={(jogadorId) => openRegister({ jogadorId })}
        />

        <Toaster position="top-center" richColors closeButton />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
