import React, { useState, useEffect } from 'react';
import { 
  Camera, AlertCircle, Shield, ChevronRight, Trophy, Award, Target, BarChart2 
} from 'lucide-react';
import { Player, Team } from '../types';
import { TeamLogo } from './TeamLogo';

interface ProfileViewProps {
  currentUser: Player;
  players: Player[];
  teams: Team[];
  onSelectPlayer: (player: Player) => void;
  onAvatarChange: (url: string) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onUpdateWofId: (newWofId: string) => Promise<{ success: boolean; error?: string }>;
  viewMode?: 'profile' | 'team';
}

export default function ProfileView({
  currentUser,
  players,
  teams,
  onSelectPlayer,
  onAvatarChange,
  onFileUpload,
  onUpdateWofId,
  viewMode = 'profile'
}: ProfileViewProps) {
  const [newAvatarUrl, setNewAvatarUrl] = useState<string>('');
  const [wofInput, setWofInput] = useState<string>(currentUser.gameId || '');
  const [wofFeedback, setWofFeedback] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    setWofInput(currentUser.gameId || '');
  }, [currentUser.gameId]);

  const myTeam = teams.find(t => t.id === currentUser.teamId);
  const teamMembers = players.filter(p => p.teamId === currentUser.teamId);

  if (viewMode === 'profile') {
    return (
      <div className="space-y-6 animate-fadeIn" id="my-profile-tab">
        <div>
          <h2 className="text-xl font-bold font-display text-white">Meu Perfil do Atleta</h2>
          <p className="text-xs text-zinc-500 font-mono">Consulte suas estatísticas gerais, títulos oficiais e gerencie suas credenciais</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Card Profile Pic & Core details */}
          <div className="bg-[#12141c]/90 border border-zinc-800/80 rounded-xl p-6 space-y-6 shadow-xl backdrop-blur-md">
            <div className="text-center">
              <div className="relative inline-block mx-auto mb-4 group">
                <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
                <div className="relative">
                  {currentUser.avatar ? (
                    <img 
                      src={currentUser.avatar} 
                      alt={currentUser.name}
                      className="w-28 h-28 rounded-2xl object-cover border-2 border-emerald-500/80 shadow-2xl relative z-10"
                    />
                  ) : (
                    <div className="w-28 h-28 rounded-2xl bg-zinc-850 flex items-center justify-center border-2 border-emerald-500/80 shadow-2xl relative z-10 text-zinc-400 font-bold text-3xl uppercase font-mono">
                      {currentUser.name ? currentUser.name[0] : 'P'}
                    </div>
                  )}
                  
                  {/* Upload button icon */}
                  <label 
                    htmlFor="avatar-file-input"
                    className="absolute bottom-1 right-1 bg-emerald-500 hover:bg-emerald-600 text-black p-2 rounded-xl cursor-pointer shadow-lg transition-all border-2 border-[#12141c] hover:scale-105 z-20 flex items-center justify-center"
                    title="Upload nova foto"
                  >
                    <Camera className="w-4 h-4" />
                  </label>
                  <input 
                    type="file" 
                    id="avatar-file-input"
                    accept="image/*"
                    onChange={onFileUpload}
                    className="hidden"
                  />
                </div>
              </div>

              <h3 className="text-xl font-bold font-display text-white">{currentUser.name}</h3>
              <div className="flex items-center justify-center gap-2 mt-1">
                <span className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  currentUser.role.includes('Admin') ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20' : 'bg-zinc-800 text-zinc-400'
                }`}>
                  {currentUser.role}
                </span>
                <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">• Nível {currentUser.level || 1}</span>
              </div>
            </div>

            {/* Profile Pic input URL option */}
            <div className="border-t border-zinc-800/80 pt-4">
              <label className="text-xs text-zinc-400 font-mono block mb-2">Alterar Foto por URL:</label>
              <div className="flex gap-2">
                <input 
                  type="text"
                  placeholder="https://exemplo.com/foto.jpg"
                  value={newAvatarUrl}
                  onChange={(e) => setNewAvatarUrl(e.target.value)}
                  className="bg-[#181b24] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-zinc-200 w-full focus:outline-none focus:border-zinc-700 font-mono"
                />
                <button
                  onClick={() => {
                    onAvatarChange(newAvatarUrl);
                    setNewAvatarUrl('');
                  }}
                  disabled={!newAvatarUrl}
                  className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-zinc-800 disabled:text-zinc-500 text-black font-bold px-3 py-1.5 rounded text-xs transition-colors shrink-0"
                >
                  Salvar
                </button>
              </div>
            </div>

            {/* WOF ID Section */}
            <div className="border-t border-zinc-800/80 pt-4 space-y-2">
              <label className="text-xs text-zinc-400 font-mono block">ID WOF (World of Football):</label>
              <div className="flex gap-2">
                <input 
                  type="text"
                  placeholder="Ex: 123456"
                  value={wofInput}
                  onChange={(e) => {
                    setWofInput(e.target.value);
                    setWofFeedback(null);
                  }}
                  className="bg-[#181b24] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-zinc-200 w-full focus:outline-none focus:border-zinc-700 font-mono"
                />
                <button
                  onClick={async () => {
                    setWofFeedback(null);
                    const res = await onUpdateWofId(wofInput);
                    if (res.success) {
                      setWofFeedback({ success: true, message: 'ID WOF alterado com sucesso!' });
                    } else {
                      setWofFeedback({ success: false, message: res.error || 'Erro ao salvar.' });
                    }
                  }}
                  disabled={wofInput.trim() === (currentUser.gameId || '')}
                  className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-zinc-800 disabled:text-zinc-500 text-black font-bold px-3 py-1.5 rounded text-xs transition-colors shrink-0 cursor-pointer"
                >
                  Alterar
                </button>
              </div>
              {wofFeedback && (
                <p className={`text-[10px] font-mono ${wofFeedback.success ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {wofFeedback.message}
                </p>
              )}
            </div>

            {/* User Meta */}
            <div className="border-t border-zinc-800/80 pt-4 space-y-2 text-xs font-mono text-zinc-400">
              <div className="flex justify-between">
                <span>Nome:</span>
                <strong className="text-white">{currentUser.name}</strong>
              </div>
              <div className="flex justify-between">
                <span>ID WOF:</span>
                <strong className="text-white">{currentUser.gameId || 'Não Definido'}</strong>
              </div>
              <div className="flex justify-between">
                <span>Inscrito em:</span>
                <strong className="text-white">{currentUser.memberSince || 'Recente'}</strong>
              </div>
            </div>
          </div>

          {/* Right Column: Detailed Statistics & Performance */}
          <div className="bg-[#12141c]/90 border border-zinc-800/80 rounded-xl p-6 lg:col-span-2 space-y-6 shadow-xl backdrop-blur-md">
            <h3 className="text-sm font-bold font-mono uppercase text-zinc-300 tracking-wider border-b border-zinc-800 pb-2.5 flex items-center gap-1.5">
              <BarChart2 className="w-4.5 h-4.5 text-emerald-400" /> Estatísticas e Histórico de Desempenho
            </h3>

            {/* Stats Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800/60 text-center">
                <span className="text-[9px] text-zinc-500 font-mono uppercase block">Aproveitamento</span>
                <span className="text-xl font-black text-emerald-400 font-mono mt-1 block">{currentUser.winRate}%</span>
              </div>
              <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800/60 text-center">
                <span className="text-[9px] text-zinc-500 font-mono uppercase block">Gols na Liga</span>
                <span className="text-xl font-black text-white font-mono mt-1 block">{currentUser.tournamentStats.goals}</span>
              </div>
              <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800/60 text-center">
                <span className="text-[9px] text-zinc-500 font-mono uppercase block">Assistências</span>
                <span className="text-xl font-black text-sky-400 font-mono mt-1 block">{currentUser.tournamentStats.assists}</span>
              </div>
              <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800/60 text-center">
                <span className="text-[9px] text-zinc-500 font-mono uppercase block">Partidas Oficiais</span>
                <span className="text-xl font-black text-zinc-300 font-mono mt-1 block">{currentUser.tournamentStats.matches}</span>
              </div>
            </div>

            {/* Tournament Detailed Stats */}
            <div className="bg-[#181b24]/40 border border-zinc-800/60 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold font-mono uppercase text-zinc-400 flex items-center gap-1">
                <Trophy className="w-4 h-4 text-amber-500" /> Registro de Campanhas Oficiais
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                <div className="space-y-2">
                  <div className="flex justify-between py-1 border-b border-zinc-800/50">
                    <span className="text-zinc-500">Títulos Conquistados:</span>
                    <strong className="text-amber-400">{currentUser.tournamentStats.titles} 🏆</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-zinc-800/50">
                    <span className="text-zinc-500">Vitórias Oficiais:</span>
                    <strong className="text-emerald-400">{currentUser.tournamentStats.wins}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-zinc-800/50">
                    <span className="text-zinc-500">Empates Oficiais:</span>
                    <strong className="text-zinc-300">{currentUser.tournamentStats.draws}</strong>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between py-1 border-b border-zinc-800/50">
                    <span className="text-zinc-500">Derrotas Oficiais:</span>
                    <strong className="text-rose-400">{currentUser.tournamentStats.losses}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-zinc-800/50">
                    <span className="text-zinc-500">Aproveitamento %:</span>
                    <strong className="text-teal-400">
                      {currentUser.tournamentStats.matches > 0 
                        ? ((currentUser.tournamentStats.wins / currentUser.tournamentStats.matches) * 100).toFixed(1)
                        : '0.0'}%
                    </strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-zinc-800/50">
                    <span className="text-zinc-500">Time Atual:</span>
                    <strong className="text-zinc-200">{myTeam?.name || 'Sem Time'}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Achievements Placeholders */}
            <div className="bg-[#181b24]/40 border border-zinc-800/60 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold font-mono uppercase text-zinc-400 flex items-center gap-1">
                <Award className="w-4 h-4 text-emerald-400" /> Galeria de Títulos e Honrarias
              </h4>
              {currentUser.tournamentStats.titles > 0 ? (
                <div className="flex gap-2">
                  {Array.from({ length: currentUser.tournamentStats.titles }).map((_, i) => (
                    <div key={i} className="bg-amber-500/10 border border-amber-500/20 p-2 rounded-lg text-center" title="Campeão da Copa">
                      <span className="text-xl">🏆</span>
                      <span className="text-[8px] font-mono text-amber-500 uppercase block mt-1">Campeão</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-500 italic">Nenhum título oficial conquistado ainda nesta conta.</p>
              )}
            </div>

          </div>
        </div>
      </div>
    );
  }

  // --- VIEW MODE: TEAM ---
  return (
    <div className="space-y-6 animate-fadeIn" id="my-team-tab">
      <div>
        <h2 className="text-xl font-bold font-display text-white">Meu Clube da Liga</h2>
        <p className="text-xs text-zinc-500 font-mono">Consulte informações do seu elenco, estatísticas e cronogramas do clube</p>
      </div>

      <div className="bg-[#12141c]/90 border border-zinc-800/80 rounded-xl p-6 shadow-xl backdrop-blur-md">
        {!currentUser.teamId ? (
          /* STATE 1: SEM TIME */
          <div className="bg-[#181b24]/50 border border-zinc-800 p-10 rounded-xl text-center space-y-4 max-w-2xl mx-auto" id="profile-no-team-card">
            <div className="bg-zinc-800/50 p-4 rounded-full inline-block border border-zinc-700/30">
              <AlertCircle className="w-10 h-10 text-zinc-500 animate-pulse" />
            </div>
            <div>
              <h4 className="text-lg font-bold font-display text-white">Você está sem time</h4>
              <p className="text-xs text-zinc-400 mt-2 max-w-md mx-auto leading-relaxed">
                Para participar de campeonatos oficiais e disputar partidas, você precisa de um convite ativo do capitão de uma equipe ou ser adicionado diretamente pelo administrador no painel.
              </p>
            </div>
            <div className="inline-block bg-zinc-900 border border-zinc-800 rounded px-4 py-2 text-xs font-mono text-zinc-500 uppercase tracking-widest animate-pulse">
              ⏳ Aguardando Convites Oficiais
            </div>
          </div>
        ) : (
          /* STATE 2: EM UM TIME */
          <div className="space-y-6" id="profile-my-team-card">
            {/* Team details */}
            <div className="flex items-center gap-5 bg-[#181b24]/90 p-5 rounded-xl border border-zinc-800/80 shadow-md">
              <TeamLogo logo={myTeam?.logo} name={myTeam?.name} size="lg" />
              <div className="overflow-hidden min-w-0 flex-1">
                <span className="text-[10px] text-zinc-500 font-mono block uppercase tracking-wider">Time Oficial da Liga</span>
                <h4 className="text-2xl font-black font-display text-white truncate">{myTeam?.name}</h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[11px] text-emerald-400 font-mono">
                    Seu Cargo: {currentUser.role === 'Capitão' ? '👑 Capitão' : '🏃 Jogador'}
                  </span>
                  <span className="text-zinc-600 font-mono text-[10px]">•</span>
                  <span className="text-[11px] text-zinc-400 font-mono">
                    Filiado em: {currentUser.entryDate || 'Início da Liga'}
                  </span>
                </div>
              </div>
            </div>

            {/* Performance Numbers */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-zinc-900/60 p-3 rounded-lg text-center border border-zinc-800/60">
                <span className="text-[10px] text-zinc-500 font-mono block uppercase">Jogos Oficiais</span>
                <span className="text-base font-bold text-white font-mono mt-0.5 block">{myTeam?.jogos || 0}</span>
              </div>
              <div className="bg-zinc-900/60 p-3 rounded-lg text-center border border-zinc-800/60">
                <span className="text-[10px] text-zinc-500 font-mono block uppercase">Vitórias</span>
                <span className="text-base font-bold text-emerald-400 font-mono mt-0.5 block">{myTeam?.vitorias || 0}</span>
              </div>
              <div className="bg-zinc-900/60 p-3 rounded-lg text-center border border-zinc-800/60">
                <span className="text-[10px] text-zinc-500 font-mono block uppercase">Saldo de Gols</span>
                <span className="text-base font-bold text-white font-mono mt-0.5 block">
                  {((myTeam?.gf || 0) - (myTeam?.gc || 0)) > 0 ? `+${(myTeam?.gf || 0) - (myTeam?.gc || 0)}` : ((myTeam?.gf || 0) - (myTeam?.gc || 0))}
                </span>
              </div>
              <div className="bg-zinc-900/60 p-3 rounded-lg text-center border border-zinc-800/60">
                <span className="text-[10px] text-zinc-500 font-mono block uppercase font-semibold">Club Rating</span>
                <span className="text-base font-bold text-amber-400 font-mono mt-0.5 block">{myTeam?.rating || 1000} pts</span>
              </div>
            </div>

            {/* Members lists */}
            <div className="space-y-3">
              <h5 className="text-xs font-bold font-mono uppercase text-zinc-400 tracking-wider">
                Elenco Oficial do Clube ({teamMembers.length} atletas inscritos)
              </h5>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {teamMembers.map(member => (
                  <div 
                    key={member.id}
                    onClick={() => onSelectPlayer(member)}
                    className="bg-[#181b24]/40 border border-zinc-800/60 hover:border-zinc-700 p-3 rounded-lg flex items-center justify-between cursor-pointer group transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      {member.avatar ? (
                        <img 
                          src={member.avatar} 
                          alt={member.name}
                          className="w-8 h-8 rounded-full object-cover border border-zinc-800"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 text-zinc-400 font-bold text-xs uppercase font-mono">
                          {member.name ? member.name[0] : 'P'}
                        </div>
                      )}
                      <div>
                        <span className="text-xs font-bold text-zinc-200 group-hover:text-emerald-400 transition-colors block">
                          {member.name}
                        </span>
                        <span className="text-[10px] text-zinc-500 block font-mono uppercase">
                          {member.id === myTeam?.captainId ? '👑 Capitão Oficial' : '🏃 Atleta'}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400 transition-colors" />
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
