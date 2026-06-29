import React, { useState } from 'react';
import { Trophy, LogIn, UserPlus, Shield, HelpCircle } from 'lucide-react';
import { Player } from '../types';

interface AuthScreenProps {
  players: Player[];
  onLogin: (playerId: string, passwordAttempt: string) => Promise<{ success: boolean; error?: string }> | { success: boolean; error?: string };
  onRegister: (username: string, passwordAttempt: string, gameId: string) => Promise<{ success: boolean; error?: string }> | { success: boolean; error?: string };
}

export default function AuthScreen({ players, onLogin, onRegister }: AuthScreenProps) {
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [gameId, setGameId] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!username.trim() || !password.trim()) {
      setError('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    if (isRegistering) {
      if (!gameId.trim()) {
        setError('O ID do World of Football é obrigatório para cadastro.');
        return;
      }
      const res = await onRegister(username.trim(), password.trim(), gameId.trim());
      if (res.success) {
        setSuccess('Cadastro realizado com sucesso! Faça login.');
        setIsRegistering(false);
        setPassword('');
      } else {
        setError(res.error || 'Erro ao realizar cadastro.');
      }
    } else {
      const res = await onLogin(username.trim(), password.trim());
      if (!res.success) {
        setError(res.error || 'Credenciais inválidas.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#07080c] flex flex-col items-center justify-center p-4 selection:bg-emerald-500/20" id="auth-screen">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.03)_0%,transparent_70%)] pointer-events-none" />

      <div className="w-full max-w-md relative z-10 space-y-6">
        {/* Brand logo header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl shadow-xl shadow-emerald-950/20 mb-2">
            <Trophy className="w-10 h-10 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-black font-display tracking-tight text-white uppercase">
            CAMPEONATO REGIONAL
          </h1>
          <p className="text-[11px] text-zinc-500 font-mono uppercase tracking-widest">
            Campeonato Oficial de WOF
          </p>
        </div>

        {/* Auth form Card */}
        <div className="bg-[#12141c] border border-zinc-800/80 rounded-2xl shadow-2xl overflow-hidden">
          <div className="p-1 bg-zinc-900/40 border-b border-zinc-800/50 flex">
            <button
              onClick={() => {
                setIsRegistering(false);
                setError('');
                setSuccess('');
              }}
              className={`flex-1 py-3 text-xs font-bold font-mono uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                !isRegistering ? 'text-emerald-400 bg-[#12141c]/80 border-b-2 border-emerald-500' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" /> Entrar
            </button>
            <button
              onClick={() => {
                setIsRegistering(true);
                setError('');
                setSuccess('');
              }}
              className={`flex-1 py-3 text-xs font-bold font-mono uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                isRegistering ? 'text-emerald-400 bg-[#12141c]/80 border-b-2 border-emerald-500' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" /> Cadastrar-se
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-xs font-mono text-rose-400">
                ⚠️ {error}
              </div>
            )}

            {success && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-xs font-mono text-emerald-400">
                ✓ {success}
              </div>
            )}

            {/* Username */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block">
                Nome de Usuário (Username)
              </label>
              <input
                type="text"
                required
                placeholder="Ex: bgzera"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-[#181b24] border border-zinc-800 rounded-lg w-full text-white px-3 py-2 text-xs focus:outline-none focus:border-emerald-500 font-sans"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block">
                Senha de Acesso
              </label>
              <input
                type="password"
                required
                placeholder="Sua senha secreta"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-[#181b24] border border-zinc-800 rounded-lg w-full text-white px-3 py-2 text-xs focus:outline-none focus:border-emerald-500 font-sans"
              />
            </div>

            {/* Game ID for register only */}
            {isRegistering && (
              <div className="space-y-1.5 animate-fadeIn">
                <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block">
                  ID do World of Football (Game ID)
                </label>
                <input
                  type="text"
                  required
                  placeholder="Seu ID do jogo (ex: 298453)"
                  value={gameId}
                  onChange={(e) => setGameId(e.target.value)}
                  className="bg-[#181b24] border border-zinc-800 rounded-lg w-full text-white px-3 py-2 text-xs focus:outline-none focus:border-emerald-500 font-sans"
                />
                <span className="text-[9px] text-zinc-500 font-mono uppercase block mt-1">
                  * ID obrigatório para sincronizar suas estatísticas de jogo.
                </span>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs py-2.5 rounded-lg transition-all uppercase font-mono tracking-wider shadow-lg shadow-emerald-950/20 mt-2"
            >
              {isRegistering ? 'Criar Conta Oficial' : 'Acessar Arena'}
            </button>
          </form>
        </div>

        {/* Quick Help / Instructions */}
        <div className="bg-[#12141c]/40 border border-zinc-800/60 rounded-xl p-4 flex gap-3 text-xs text-zinc-400">
          <HelpCircle className="w-5 h-5 text-zinc-500 shrink-0" />
          <div className="space-y-1 font-sans text-[11px] leading-relaxed">
            <span className="font-bold text-zinc-300 block">Dica para contas pré-existentes</span>
            <p>
              Se você já tem dados de atleta registrados (como <strong>bgzera</strong> ou <strong>gui</strong>), utilize o seu nome original como username. No primeiro acesso, a senha que digitar será associada como sua senha definitiva. Se precisar de assistência, contate a comissão administradora.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
