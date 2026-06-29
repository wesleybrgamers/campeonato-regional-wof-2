import React, { useState } from 'react';
import { Database, AlertTriangle, ArrowRight, Shield, Copy, Check, Terminal, ExternalLink } from 'lucide-react';

interface SupabaseConfigErrorProps {
  onBypass: () => void;
}

export default function SupabaseConfigError({ onBypass }: SupabaseConfigErrorProps) {
  const [copiedVar, setCopiedVar] = useState<string | null>(null);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedVar(label);
    setTimeout(() => setCopiedVar(null), 2000);
  };

  // Inspect environment variables on client side
  const envViteUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const envUrl = import.meta.env.SUPABASE_URL || '';
  const envDbUrl = import.meta.env.SUPABASE_DATABASE_URL || '';
  const envViteKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
  const envKey = import.meta.env.SUPABASE_ANON_KEY || '';

  const hasUrl = !!(envViteUrl || envUrl || envDbUrl);
  const hasKey = !!(envViteKey || envKey);

  const getMaskedValue = (val: string) => {
    if (!val) return 'Não definida';
    if (val.length <= 12) return 'Definida (valor curto)';
    return `${val.substring(0, 8)}...${val.substring(val.length - 4)}`;
  };

  return (
    <div className="min-h-screen bg-[#0b0c10] text-zinc-100 flex items-center justify-center p-6 font-sans antialiased">
      <div className="max-w-2xl w-full bg-[#12141c] border border-zinc-800/80 rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
        
        {/* Subtle glowing header background */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-32 bg-amber-500/10 blur-[100px] pointer-events-none rounded-full" />
        
        {/* Title & Icon */}
        <div className="flex flex-col items-center text-center mb-8 relative z-10">
          <div className="w-14 h-14 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center mb-4 text-amber-400 animate-pulse">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight font-sans text-zinc-100 mb-2">
            Supabase não configurado no Netlify
          </h1>
          <p className="text-zinc-400 text-sm md:text-base max-w-lg">
            O frontend do site foi carregado com sucesso, mas não pôde se conectar ao banco de dados do Supabase devido a variáveis de ambiente ausentes.
          </p>
        </div>

        {/* Diagnostic Variable Inspection */}
        <div className="bg-zinc-950/80 border border-zinc-900 rounded-xl p-5 mb-6 relative z-10">
          <h2 className="text-xs font-mono font-bold text-zinc-400 tracking-wider uppercase mb-4 flex items-center gap-1.5">
            <Terminal className="w-4 h-4 text-amber-500" />
            Auditoria das Variáveis de Ambiente (Client-Side)
          </h2>
          
          <div className="space-y-3 font-mono text-xs">
            {/* Supabase URL status */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-zinc-900 gap-2">
              <span className="text-zinc-500">URL do Banco de Dados:</span>
              <div className="flex items-center gap-2">
                {hasUrl ? (
                  <span className="text-emerald-400 font-semibold bg-emerald-950/30 border border-emerald-500/20 px-2 py-0.5 rounded">
                    ENCONTRADA
                  </span>
                ) : (
                  <span className="text-rose-400 font-semibold bg-rose-950/30 border border-rose-500/20 px-2 py-0.5 rounded">
                    AUSENTE
                  </span>
                )}
                <span className="text-zinc-300 bg-zinc-900 px-2 py-0.5 rounded">
                  {getMaskedValue(envViteUrl || envUrl || envDbUrl)}
                </span>
              </div>
            </div>

            {/* Supabase Anon Key status */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-zinc-900 gap-2">
              <span className="text-zinc-500">Chave Anon (Anon/Public Key):</span>
              <div className="flex items-center gap-2">
                {hasKey ? (
                  <span className="text-emerald-400 font-semibold bg-emerald-950/30 border border-emerald-500/20 px-2 py-0.5 rounded">
                    ENCONTRADA
                  </span>
                ) : (
                  <span className="text-rose-400 font-semibold bg-rose-950/30 border border-rose-500/20 px-2 py-0.5 rounded">
                    AUSENTE
                  </span>
                )}
                <span className="text-zinc-300 bg-zinc-900 px-2 py-0.5 rounded">
                  {getMaskedValue(envViteKey || envKey)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 text-[11px] text-zinc-500 leading-relaxed font-sans">
            <strong>Dica Técnica:</strong> O Vite expõe apenas variáveis que começam com o prefixo <code>VITE_</code> para o navegador de forma padrão. Nós implementamos detecção inteligente, mas configure preferencialmente os nomes oficiais do Vite no painel do Netlify.
          </div>
        </div>

        {/* Step-by-Step Resolution Guide */}
        <div className="space-y-4 mb-8 relative z-10">
          <h2 className="text-sm font-semibold text-zinc-200 flex items-center gap-2">
            <Shield className="w-4 h-4 text-cyan-400" />
            Como resolver isso no Netlify (Passo a Passo)
          </h2>
          
          <ol className="space-y-3.5 text-xs text-zinc-400 pl-4 list-decimal leading-relaxed">
            <li>
              Acesse o painel do seu site no <strong className="text-zinc-200">Netlify</strong>.
            </li>
            <li>
              Vá em <strong className="text-zinc-200">Site Configuration &gt; Environment variables</strong>.
            </li>
            <li>
              Adicione as seguintes variáveis de ambiente exatamente como listado abaixo:
              <div className="mt-2 space-y-2">
                
                {/* Var 1: URL */}
                <div className="flex items-center justify-between bg-zinc-900/60 hover:bg-zinc-900 p-2 rounded border border-zinc-800 font-mono text-[11px]">
                  <span className="text-zinc-300 select-all">VITE_SUPABASE_URL</span>
                  <button 
                    onClick={() => handleCopy('VITE_SUPABASE_URL', 'url')}
                    className="text-zinc-500 hover:text-cyan-400 transition-colors p-1"
                    title="Copiar nome da variável"
                  >
                    {copiedVar === 'url' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {/* Var 2: KEY */}
                <div className="flex items-center justify-between bg-zinc-900/60 hover:bg-zinc-900 p-2 rounded border border-zinc-800 font-mono text-[11px]">
                  <span className="text-zinc-300 select-all">VITE_SUPABASE_ANON_KEY</span>
                  <button 
                    onClick={() => handleCopy('VITE_SUPABASE_ANON_KEY', 'key')}
                    className="text-zinc-500 hover:text-cyan-400 transition-colors p-1"
                    title="Copiar nome da variável"
                  >
                    {copiedVar === 'key' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

              </div>
            </li>
            <li>
              Depois de salvar as variáveis no Netlify, faça um <strong className="text-zinc-200">Trigger Deploy</strong> (Deploy manual de produção) ou envie um commit de atualização para reconstruir o projeto aplicando as variáveis durante o empacotamento do Vite.
            </li>
          </ol>
        </div>

        {/* Actions Footer */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-4 border-t border-zinc-800/60 relative z-10">
          
          <button
            onClick={onBypass}
            className="w-full sm:flex-1 py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-[0.98] transition-all text-white font-semibold rounded-xl text-xs sm:text-sm shadow-lg shadow-emerald-950/30 flex items-center justify-center gap-2"
          >
            <span>Usar Modo Local (Modo Demonstrativo)</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => window.location.reload()}
            className="w-full sm:w-auto py-3 px-5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors rounded-xl text-xs sm:text-sm font-semibold border border-zinc-700"
          >
            Atualizar Página
          </button>
        </div>

      </div>
    </div>
  );
}
