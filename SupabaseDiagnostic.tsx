import React, { useState, useEffect } from 'react';
import { Database, CheckCircle, XCircle, AlertTriangle, RefreshCw, UserCheck, Play, Terminal, ArrowRight, Lock, Server } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SupabaseDiagnosticProps {
  onRefreshData?: () => Promise<void>;
  currentUserId: string;
}

interface TestLog {
  time: string;
  type: 'info' | 'success' | 'error';
  message: string;
}

export default function SupabaseDiagnostic({ onRefreshData, currentUserId }: SupabaseDiagnosticProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [envStatus, setEnvStatus] = useState<'pending' | 'ok' | 'error'>('pending');
  const [readStatus, setReadStatus] = useState<'pending' | 'ok' | 'error'>('pending');
  const [writeStatus, setWriteStatus] = useState<'pending' | 'ok' | 'error'>('pending');
  
  const [urlValue, setUrlValue] = useState('');
  const [keyLength, setKeyLength] = useState(0);
  const [latency, setLatency] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [writeErrorMessage, setWriteErrorMessage] = useState<string | null>(null);
  const [recentPlayersCount, setRecentPlayersCount] = useState<number>(0);
  const [isRunningTests, setIsRunningTests] = useState(false);

  // E2E Test State
  const [testLogs, setTestLogs] = useState<TestLog[]>([]);
  const [testStatus, setTestStatus] = useState<'idle' | 'running' | 'success' | 'failed'>('idle');

  const addLog = (message: string, type: 'info' | 'success' | 'error' = 'info') => {
    const time = new Date().toLocaleTimeString();
    setTestLogs(prev => [...prev, { time, type, message }]);
  };

  const runBasicDiagnostics = async () => {
    const url = import.meta.env.VITE_SUPABASE_URL || import.meta.env.SUPABASE_URL || import.meta.env.SUPABASE_DATABASE_URL || '';
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.SUPABASE_ANON_KEY || '';
    
    setUrlValue(url);
    setKeyLength(key.length);

    if (!url || !key) {
      setEnvStatus('error');
      setReadStatus('error');
      setWriteStatus('error');
      setErrorMessage("Variáveis do Supabase (URL ou Chave Anon) não encontradas em nenhuma variável de ambiente.");
      return;
    }
    setEnvStatus('ok');

    // Test READ
    const startTime = performance.now();
    try {
      const { data, count, error } = await supabase
        .from('players')
        .select('*', { count: 'exact' });

      const endTime = performance.now();
      setLatency(Math.round(endTime - startTime));

      if (error) {
        setReadStatus('error');
        setErrorMessage(error.message);
      } else {
        setReadStatus('ok');
        setRecentPlayersCount(count || data?.length || 0);
      }
    } catch (err: any) {
      setReadStatus('error');
      setErrorMessage(err.message || 'Falha inesperada ao ler dados.');
    }

    // Quick write test on admin_logs
    try {
      const uniqueId = `quick_diag_${Date.now()}`;
      const { error: insertError } = await supabase
        .from('admin_logs')
        .insert({
          id: uniqueId,
          admin_id: 'diagnostico',
          admin_name: 'Diag',
          action: 'TEST_QUICK',
          details: 'Teste rápido de RLS',
          date: new Date().toISOString()
        });

      if (insertError) {
        setWriteStatus('error');
        setWriteErrorMessage(insertError.message);
      } else {
        setWriteStatus('ok');
        // Clean up
        await supabase.from('admin_logs').delete().eq('id', uniqueId);
      }
    } catch (err: any) {
      setWriteStatus('error');
      setWriteErrorMessage(err.message || 'Erro inesperado.');
    }
  };

  const runE2EIntegrationTest = async () => {
    setTestStatus('running');
    setTestLogs([]);
    
    addLog('🚀 Iniciando Teste de Integração de Escrita/Leitura sem Cache (E2E)...');
    
    const url = import.meta.env.VITE_SUPABASE_URL || '';
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
    
    if (!url || !key) {
      addLog('❌ ERRO: Chaves do Supabase não configuradas nas variáveis do cliente!', 'error');
      setTestStatus('failed');
      return;
    }

    addLog(`ℹ️ Conectando ao host: ${url.substring(0, 30)}...`);
    
    // Generate a completely random and unique player ID so cache/state is bypassed
    const randomSuffix = Math.random().toString(36).substring(2, 10).toUpperCase();
    const testPlayerId = `temp_diag_user_${randomSuffix}`;
    const testPlayerName = `Diagnóstico E2E ${randomSuffix}`;
    const testGameId = `GAME-${randomSuffix}`;

    addLog(`ℹ️ Gerando registro aleatório de teste para inserção na tabela 'players':`);
    addLog(`   👉 ID Único: "${testPlayerId}"`);
    addLog(`   👉 Nome: "${testPlayerName}"`);
    
    // STEP 1: INSERT
    addLog('📡 Enviando requisição HTTP POST (INSERT) direta para a API do Supabase...', 'info');
    try {
      const testPlayer = {
        id: testPlayerId,
        name: testPlayerName,
        role: 'Membro',
        member_since: 'junho de 2026',
        avatar: '',
        level: 1,
        matches: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        win_rate: 0,
        goals: 0,
        assists: 0,
        empates: 0,
        tournament_stats: { goals: 0, assists: 0, matches: 0, wins: 0, draws: 0, losses: 0, titles: 0, mvps: 0 },
        team_id: null,
        entry_date: new Date().toISOString(),
        password: 'teste_diagnostico_senha',
        game_id: testGameId,
        discord: '@diagnostico'
      };

      const { error: insertError } = await supabase
        .from('players')
        .insert(testPlayer);

      if (insertError) {
        addLog(`❌ ERRO NO INSERT: ${insertError.message} (${insertError.details || 'Sem detalhes'})`, 'error');
        addLog(`💡 Isso indica que a política RLS (Row Level Security) da tabela 'players' bloqueou a escrita ou o esquema mudou.`, 'error');
        setTestStatus('failed');
        return;
      }

      addLog('✅ SUCESSO: Registro inserido com sucesso na tabela real do Supabase!', 'success');
      addLog('👉 Provado: RLS permite escrita pública ou o usuário atual possui permissões de escrita diretas.');

    } catch (err: any) {
      addLog(`❌ Falha na comunicação física com o banco: ${err.message || err}`, 'error');
      setTestStatus('failed');
      return;
    }

    // STEP 2: SELECT (Bypassing local arrays/state entirely)
    addLog('📡 Solicitando SELECT direto do Supabase filtrando pelo ID recém-criado para burlar qualquer cache...', 'info');
    try {
      const { data, error: selectError } = await supabase
        .from('players')
        .select('*')
        .eq('id', testPlayerId);

      if (selectError) {
        addLog(`❌ ERRO NO SELECT: ${selectError.message}`, 'error');
        setTestStatus('failed');
        return;
      }

      if (!data || data.length === 0) {
        addLog('❌ ERRO: O SELECT retornou zero registros! O dado inserido desapareceu ou o banco de dados não consolidou a transação.', 'error');
        setTestStatus('failed');
        return;
      }

      const retrievedPlayer = data[0];
      addLog(`✅ SUCESSO: Registro retornado da nuvem em tempo real!`, 'success');
      addLog(`   👉 Nome retornado: "${retrievedPlayer.name}"`);
      addLog(`   👉 GameID retornado: "${retrievedPlayer.game_id}"`);
      addLog(`👉 Provado: O banco físico salvou o dado de forma persistente e a leitura é 100% real (não é cache local nem mock).`);

    } catch (err: any) {
      addLog(`❌ Falha inesperada ao tentar ler do Supabase: ${err.message || err}`, 'error');
      setTestStatus('failed');
      return;
    }

    // STEP 3: DELETE (Clean up)
    addLog('📡 Enviando DELETE para limpar o registro temporário do Supabase...', 'info');
    try {
      const { error: deleteError } = await supabase
        .from('players')
        .delete()
        .eq('id', testPlayerId);

      if (deleteError) {
        addLog(`⚠️ Alerta na limpeza: Não foi possível remover o registro de teste: ${deleteError.message}`, 'error');
      } else {
        addLog('✅ SUCESSO: Registro temporário deletado com sucesso. Banco higienizado!', 'success');
      }
    } catch (err: any) {
      addLog(`⚠️ Alerta de exceção na limpeza: ${err.message || err}`, 'error');
    }

    addLog('🎉 TESTE CONCLUÍDO COM 100% DE SUCESSO! INTEGRAÇÃO CONFIRMADA!', 'success');
    setTestStatus('success');
    
    // Refresh basic stats
    runBasicDiagnostics();
    if (onRefreshData) {
      onRefreshData();
    }
  };

  useEffect(() => {
    runBasicDiagnostics();
  }, []);

  const handleForceSync = async () => {
    if (onRefreshData) {
      try {
        await onRefreshData();
        runBasicDiagnostics();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const isEverythingOk = envStatus === 'ok' && readStatus === 'ok' && writeStatus === 'ok';

  return (
    <>
      {/* Floating Trigger Button */}
      <div className="fixed bottom-4 right-4 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          id="supabase-diagnostic-toggle-btn"
          className={`flex items-center gap-2 px-3 py-2 rounded-full font-mono text-xs font-semibold shadow-lg transition-all duration-300 hover:scale-105 active:scale-95 ${
            isEverythingOk
              ? 'bg-[#1f2833] border border-emerald-500/30 text-emerald-400 hover:bg-emerald-950/20'
              : 'bg-[#1f2833] border border-amber-500/30 text-amber-400 hover:bg-amber-950/20'
          }`}
        >
          <Database className={`w-4 h-4 ${testStatus === 'running' ? 'animate-spin' : 'animate-pulse'}`} />
          <span>Supabase Sync:</span>
          {isEverythingOk ? (
            <span className="flex items-center gap-1 text-emerald-400 font-bold">
              <CheckCircle className="w-3.5 h-3.5" /> ONLINE
            </span>
          ) : (
            <span className="flex items-center gap-1 text-amber-400 font-bold">
              <AlertTriangle className="w-3.5 h-3.5" /> VERIFICAR
            </span>
          )}
        </button>
      </div>

      {/* Expanded Diagnostic Overlay Console */}
      {isOpen && (
        <div className="fixed bottom-16 right-4 z-50 w-[420px] max-w-[calc(100vw-2rem)] bg-[#0b0c10] border border-zinc-800 rounded-xl p-5 shadow-2xl font-sans text-sm animate-in fade-in slide-in-from-bottom-5 duration-200 overflow-y-auto max-h-[85vh] custom-scrollbar">
          
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-cyan-400" />
              <div>
                <h3 className="font-mono font-bold text-zinc-100">Painel de Auditoria Supabase</h3>
                <span className="text-[10px] text-zinc-500 block font-mono">INTEGRAÇÃO DE DADOS SEM PLACEHOLDERS</span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-zinc-500 hover:text-zinc-300 transition-colors p-1 rounded-md hover:bg-zinc-800/50"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            
            {/* Quick Status Bar */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-zinc-900/60 p-2 rounded-lg border border-zinc-800/80">
                <span className="text-[10px] text-zinc-500 block">VARIÁVEIS</span>
                {envStatus === 'ok' ? (
                  <span className="text-emerald-400 text-xs font-bold font-mono">OK</span>
                ) : (
                  <span className="text-rose-400 text-xs font-bold font-mono">ERRO</span>
                )}
              </div>
              <div className="bg-zinc-900/60 p-2 rounded-lg border border-zinc-800/80">
                <span className="text-[10px] text-zinc-500 block">LEITURA (SELECT)</span>
                {readStatus === 'ok' ? (
                  <span className="text-emerald-400 text-xs font-bold font-mono">OK</span>
                ) : (
                  <span className="text-rose-400 text-xs font-bold font-mono">ERRO</span>
                )}
              </div>
              <div className="bg-zinc-900/60 p-2 rounded-lg border border-zinc-800/80">
                <span className="text-[10px] text-zinc-500 block">ESCRITA (RLS)</span>
                {writeStatus === 'ok' ? (
                  <span className="text-emerald-400 text-xs font-bold font-mono">ATIVO</span>
                ) : (
                  <span className="text-rose-400 text-xs font-bold font-mono">TRAVADO</span>
                )}
              </div>
            </div>

            {/* E2E REAL TIME TEST TERMINAL */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 font-mono text-[11px] text-zinc-300">
              <div className="flex items-center justify-between border-b border-zinc-900 pb-2 mb-2">
                <span className="flex items-center gap-1.5 text-zinc-400 font-semibold">
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  Terminal de Teste E2E (Físico)
                </span>
                <button
                  onClick={runE2EIntegrationTest}
                  disabled={testStatus === 'running'}
                  className="flex items-center gap-1 px-2 py-1 bg-cyan-950 border border-cyan-800 hover:bg-cyan-900 disabled:opacity-50 text-cyan-400 rounded text-[10px] font-bold font-mono transition-colors"
                >
                  <Play className="w-2.5 h-2.5 fill-cyan-400" />
                  RODAR TESTE REAL
                </button>
              </div>

              {testLogs.length === 0 ? (
                <div className="text-zinc-600 text-center py-4 italic">
                  Clique em "RODAR TESTE REAL" para testar o banco sem mock ou cache local.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar select-text">
                  {testLogs.map((log, i) => (
                    <div key={i} className="leading-relaxed">
                      <span className="text-zinc-500 mr-1.5 font-sans">[{log.time}]</span>
                      <span className={
                        log.type === 'success' ? 'text-emerald-400' :
                        log.type === 'error' ? 'text-rose-400 font-semibold' :
                        'text-zinc-300'
                      }>
                        {log.message}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {testStatus === 'success' && (
                <div className="mt-3 bg-emerald-950/20 border border-emerald-500/30 p-2 rounded text-emerald-400 text-[10px] leading-relaxed">
                  🚀 <strong>Escrita e leitura confirmadas em tempo real!</strong> Ao cadastrar um jogador ou atualizar uma partida, as requisições vão de fato para as tabelas no Supabase. O cache foi totalmente ignorado neste teste dinâmico.
                </div>
              )}
            </div>

            {/* DETAILED ENVIRONMENT VARIABLES AUDIT */}
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-zinc-200 font-mono text-xs font-semibold">
                <Terminal className="w-4 h-4 text-amber-400" />
                <span>Auditoria de Variáveis Físicas</span>
              </div>
              <div className="space-y-1.5 font-mono text-[10px] text-zinc-400">
                <div className="flex justify-between border-b border-zinc-900 pb-1">
                  <span>VITE_SUPABASE_URL encontrada?</span>
                  <span className={!!import.meta.env.VITE_SUPABASE_URL ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                    {!!import.meta.env.VITE_SUPABASE_URL ? "SIM" : "NÃO"}
                  </span>
                </div>
                <div className="flex justify-between border-b border-zinc-900 pb-1">
                  <span>VITE_SUPABASE_ANON_KEY encontrada?</span>
                  <span className={!!import.meta.env.VITE_SUPABASE_ANON_KEY ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                    {!!import.meta.env.VITE_SUPABASE_ANON_KEY ? "SIM" : "NÃO"}
                  </span>
                </div>
                <div className="flex justify-between border-b border-zinc-900 pb-1">
                  <span>SUPABASE_URL (Alternativo) encontrada?</span>
                  <span className={!!(import.meta.env.SUPABASE_URL || import.meta.env.SUPABASE_DATABASE_URL) ? "text-amber-400" : "text-zinc-600"}>
                    {!!(import.meta.env.SUPABASE_URL || import.meta.env.SUPABASE_DATABASE_URL) ? "SIM" : "NÃO"}
                  </span>
                </div>
                <div className="flex justify-between border-b border-zinc-900 pb-1">
                  <span>SUPABASE_ANON_KEY (Alt.) encontrada?</span>
                  <span className={!!import.meta.env.SUPABASE_ANON_KEY ? "text-amber-400" : "text-zinc-600"}>
                    {!!import.meta.env.SUPABASE_ANON_KEY ? "SIM" : "NÃO"}
                  </span>
                </div>
                <div className="flex justify-between border-b border-zinc-900 pb-1">
                  <span>URL prefix:</span>
                  <span className="text-cyan-400">
                    {(import.meta.env.VITE_SUPABASE_URL || import.meta.env.SUPABASE_URL || import.meta.env.SUPABASE_DATABASE_URL || '').substring(0, 20) || 'ausente'}...
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Key prefix:</span>
                  <span className="text-cyan-400">
                    {(import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.SUPABASE_ANON_KEY || '').substring(0, 12) || 'ausente'}...
                  </span>
                </div>
              </div>
            </div>

            {/* NETLIFY ENVIRONMENT CONFIGURATION GUIDE */}
            <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-zinc-200 font-mono text-xs font-semibold">
                <Server className="w-4 h-4 text-cyan-400" />
                <span>Configuração de Produção (Netlify)</span>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Para rodar na produção do Netlify usando a mesma base, configure no painel do Netlify (Site Settings → Environment Variables):
              </p>
              <div className="bg-zinc-950/80 p-2 rounded font-mono text-[10px] text-zinc-400 space-y-1 border border-zinc-900">
                <div>VITE_SUPABASE_URL = <span className="text-cyan-400">URL_DO_SUPABASE</span></div>
                <div>VITE_SUPABASE_ANON_KEY = <span className="text-cyan-400">CHAVE_ANON_KEY</span></div>
              </div>
            </div>

            {/* F5 PERSISTENCE & HOW IT WORKS */}
            <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-lg p-3 space-y-2 text-xs">
              <div className="flex items-center gap-1.5 text-zinc-200 font-mono text-xs font-semibold">
                <UserCheck className="w-4 h-4 text-emerald-400" />
                <span>F5 & Persistência (Como é provado?)</span>
              </div>
              <p className="text-zinc-400 text-[11px] leading-relaxed">
                Ao pressionar F5, o gancho inicial <code>fetchDBData()</code> no seu <code>App.tsx</code> faz uma consulta direta de <code>SELECT</code> nas tabelas do Supabase. Como salvamos no banco antes de expor na tela, os dados permanecem intactos.
              </p>
              <div className="flex justify-between text-[10px] font-mono text-zinc-500 pt-1 border-t border-zinc-800/40">
                <span>Total Registros (players):</span>
                <span className="text-cyan-400 font-bold">{recentPlayersCount}</span>
              </div>
            </div>

            {/* QUICK ACTIONS */}
            <div className="flex gap-2 pt-1">
              <button
                onClick={runBasicDiagnostics}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white rounded-lg font-mono text-xs font-semibold transition-colors border border-zinc-800"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Atualizar Status
              </button>
              
              <button
                onClick={handleForceSync}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-lg font-mono text-xs font-semibold transition-colors shadow-md shadow-emerald-950/20"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Forçar Sincronia (F5)
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
