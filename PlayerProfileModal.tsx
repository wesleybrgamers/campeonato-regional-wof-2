import React from 'react';
import { X, Trophy, Star, Gamepad, Percent, Award, Shield, Sparkles } from 'lucide-react';
import { Player, Team, Award as AwardType } from '../types';

interface PlayerProfileModalProps {
  player: Player;
  teams: Team[];
  awards: AwardType[];
  onClose: () => void;
}

export default function PlayerProfileModal({ player, teams, awards = [], onClose }: PlayerProfileModalProps) {
  const pTeam = teams.find(t => t.id === player.teamId);

  // Filter awards earned by this player
  const playerAwards = awards.filter(aw => 
    aw.winnerId === player.id || 
    (aw.winnerName && player.name && aw.winnerName.toLowerCase() === player.name.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto" id="player-profile-modal">
      <div className="bg-[#12141c] border border-zinc-800 rounded-xl w-full max-w-2xl overflow-hidden shadow-2xl relative">
        
        {/* Header bar */}
        <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-[#0d0e12]">
          <span className="text-xs font-mono text-zinc-400">Perfil Detalhado do Atleta</span>
          <button 
            onClick={onClose}
            className="text-zinc-400 hover:text-white p-1 hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content body */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          
          {/* Avatar and name header */}
          <div className="flex items-center gap-5 bg-[#181b24]/50 p-4 rounded-xl border border-zinc-800/60">
            {player.avatar ? (
              <img 
                src={player.avatar} 
                alt={player.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-amber-500 shadow-lg shadow-amber-950/20"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center border-2 border-amber-500 shadow-lg text-zinc-400 font-bold text-xl uppercase font-mono">
                {player.name ? player.name[0] : 'P'}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-xl font-bold font-display text-white">{player.name}</h2>
                <span className="text-[9px] bg-amber-500/15 text-amber-400 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  {player.role}
                </span>
              </div>
              <p className="text-xs text-zinc-500 font-mono">Membro desde {player.memberSince}</p>
              {pTeam ? (
                <div className="flex items-center gap-1 text-xs text-amber-500/80 font-mono mt-1">
                  <Shield className="w-3.5 h-3.5" /> Time: {pTeam.name}
                </div>
              ) : (
                <p className="text-xs text-zinc-500 font-mono mt-1">Sem time atualmente</p>
              )}
            </div>
          </div>

          {/* Grid of 4 main Stat cards */}
          <div className="grid grid-cols-2 gap-4">
            
            <div className="bg-[#181b24]/30 border border-zinc-800/80 rounded-xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-zinc-500 font-mono uppercase block mb-1">Win Rate (Liga)</span>
                <span className="text-xl font-bold font-mono text-emerald-400">
                  {player.tournamentStats.matches > 0 
                    ? ((player.tournamentStats.wins / player.tournamentStats.matches) * 100).toFixed(1)
                    : '0.0'}%
                </span>
              </div>
              <Percent className="w-4 h-4 text-emerald-400" />
            </div>

            <div className="bg-[#181b24]/30 border border-zinc-800/80 rounded-xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-zinc-500 font-mono uppercase block mb-1">Partidas</span>
                <span className="text-xl font-bold font-mono text-sky-400">{player.tournamentStats.matches}</span>
              </div>
              <Gamepad className="w-4 h-4 text-sky-400" />
            </div>

            <div className="bg-[#181b24]/30 border border-zinc-800/80 rounded-xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-zinc-500 font-mono uppercase block mb-1">Vitórias</span>
                <span className="text-xl font-bold font-mono text-emerald-400">{player.tournamentStats.wins}</span>
              </div>
              <Trophy className="w-4 h-4 text-emerald-400" />
            </div>

            <div className="bg-[#181b24]/30 border border-zinc-800/80 rounded-xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-zinc-500 font-mono uppercase block mb-1">Derrotas</span>
                <span className="text-xl font-bold font-mono text-rose-400">{player.tournamentStats.losses}</span>
              </div>
              <Star className="w-4 h-4 text-rose-400" />
            </div>

          </div>


          {/* Tournament performance statistics */}
          <div className="bg-[#181b24]/30 border border-zinc-800/60 rounded-xl p-5">
            <h3 className="text-xs font-bold font-display text-white mb-3 uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-400" /> Desempenho em Campeonatos
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              <div className="bg-[#12141c] border border-zinc-800/50 p-2.5 rounded-lg text-center">
                <span className="text-[9px] text-zinc-500 font-mono block">Gols</span>
                <span className="text-sm font-bold font-mono text-zinc-200">{player.tournamentStats.goals}</span>
              </div>
              <div className="bg-[#12141c] border border-zinc-800/50 p-2.5 rounded-lg text-center">
                <span className="text-[9px] text-zinc-500 font-mono block">Assistências</span>
                <span className="text-sm font-bold font-mono text-zinc-200">{player.tournamentStats.assists}</span>
              </div>
              <div className="bg-[#12141c] border border-zinc-800/50 p-2.5 rounded-lg text-center">
                <span className="text-[9px] text-zinc-500 font-mono block">Partidas</span>
                <span className="text-sm font-bold font-mono text-zinc-200">{player.tournamentStats.matches}</span>
              </div>
              <div className="bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-lg text-center">
                <span className="text-[9px] text-amber-400 font-mono block font-semibold">Títulos</span>
                <span className="text-sm font-bold font-mono text-amber-400">{player.tournamentStats.titles}</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[10px] font-mono mb-1">
                <span className="text-zinc-500">Taxa de Vitórias</span>
                <span className="text-zinc-300 font-bold">
                  {player.tournamentStats.matches > 0 
                    ? ((player.tournamentStats.wins / player.tournamentStats.matches) * 100).toFixed(1)
                    : '0.0'}%
                </span>
              </div>
              <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{ 
                    width: `${player.tournamentStats.matches > 0 
                      ? (player.tournamentStats.wins / player.tournamentStats.matches) * 100 
                      : 0}%` 
                  }}
                />
              </div>
            </div>
          </div>

          {/* Received Awards Section */}
          <div className="bg-[#181b24]/30 border border-zinc-800/60 rounded-xl p-5 space-y-3">
            <h3 className="text-xs font-bold font-display text-white mb-1 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" /> Galeria de Prêmios e Conquistas ({playerAwards.length})
            </h3>
            {playerAwards.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                {playerAwards.map(aw => (
                  <div key={aw.id} className="bg-[#12141c]/90 border border-zinc-800/80 p-3 rounded-xl flex flex-col justify-between hover:border-amber-500/30 transition-all">
                    <div>
                      <span className="text-[9px] font-mono text-zinc-500 uppercase block">
                        {aw.year} {aw.season && `• ${aw.season}`}
                      </span>
                      <strong className="text-xs text-amber-400 font-display block mt-1">
                        🏆 {aw.title}
                      </strong>
                      <p className="text-[11px] text-zinc-400 mt-1 italic font-sans">
                        "{aw.description}"
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-zinc-500 italic">Este jogador ainda não recebeu nenhuma premiação individual nesta liga.</p>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
