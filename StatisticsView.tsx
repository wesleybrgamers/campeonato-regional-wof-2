import React, { useState } from 'react';
import { Trophy, Star, Gamepad, Percent, ChevronRight, Users, Shield, ArrowUpRight, TrendingUp, Sparkles, Award } from 'lucide-react';
import { Player, Team, Award as AwardType } from '../types';
import { TeamLogo } from './TeamLogo';

interface StatisticsViewProps {
  players: Player[];
  teams: Team[];
  awards: AwardType[];
  currentUserId: string;
  onSelectPlayer: (player: Player) => void;
}

export default function StatisticsView({ players, teams, awards, currentUserId, onSelectPlayer }: StatisticsViewProps) {
  const [statsSubTab, setStatsSubTab] = useState<'minhas' | 'recordes' | 'jogadores' | 'times' | 'duelos'>('minhas');
  const [activePlayerId, setActivePlayerId] = useState<string>(currentUserId);

  // For head-to-head duels
  const [teamAId, setTeamAId] = useState<string>('zeta');
  const [teamBId, setTeamBId] = useState<string>('ind');

  const activePlayer = players.find(p => p.id === activePlayerId) || players[0];
  const activeTeam = teams.find(t => t.id === activePlayer.teamId);

  // Compute records dynamically based entirely on official tournament stats
  const recordes = {
    maisTitulos: [...players].sort((a, b) => b.tournamentStats.titles - a.tournamentStats.titles)[0],
    maisDerrotas: [...players].sort((a, b) => b.tournamentStats.losses - a.tournamentStats.losses)[0],
    maisViceCampeonatos: [...players].sort((a, b) => b.tournamentStats.losses - a.tournamentStats.losses)[0], // Proxy: tournament losses
    maisPartidas: [...players].sort((a, b) => b.tournamentStats.matches - a.tournamentStats.matches)[0],
    maiorAproveitamento: [...players].filter(p => p.tournamentStats.matches > 0).sort((a, b) => 
      (b.tournamentStats.wins / b.tournamentStats.matches) - (a.tournamentStats.wins / a.tournamentStats.matches)
    )[0] || players[0],
    piorAproveitamento: [...players].filter(p => p.tournamentStats.matches > 0).sort((a, b) => 
      (a.tournamentStats.wins / a.tournamentStats.matches) - (b.tournamentStats.wins / b.tournamentStats.matches)
    )[0] || players[0]
  };

  return (
    <div className="space-y-6" id="statistics-view-wrapper">
      
      {/* Sub-tabs for statistics */}
      <div className="flex flex-wrap gap-2 bg-[#12141c] p-1.5 rounded-lg border border-zinc-800/80 mb-6" id="stats-sub-tabs">
        <button
          onClick={() => setStatsSubTab('minhas')}
          className={`px-4 py-2 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
            statsSubTab === 'minhas'
              ? 'bg-[#181b24] text-white shadow border border-zinc-800/60'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
          id="tab-minhas-estatisticas"
        >
          <Gamepad className="w-4 h-4 text-emerald-400" /> Minhas Estatísticas
        </button>
        <button
          onClick={() => setStatsSubTab('recordes')}
          className={`px-4 py-2 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
            statsSubTab === 'recordes'
              ? 'bg-[#181b24] text-white shadow border border-zinc-800/60'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
          id="tab-recordes"
        >
          <Trophy className="w-4 h-4 text-amber-500" /> Recordes
        </button>
        <button
          onClick={() => setStatsSubTab('jogadores')}
          className={`px-4 py-2 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
            statsSubTab === 'jogadores'
              ? 'bg-[#181b24] text-white shadow border border-zinc-800/60'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
          id="tab-jogadores"
        >
          <Users className="w-4 h-4 text-sky-400" /> Jogadores
        </button>
        <button
          onClick={() => setStatsSubTab('times')}
          className={`px-4 py-2 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
            statsSubTab === 'times'
              ? 'bg-[#181b24] text-white shadow border border-zinc-800/60'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
          id="tab-times"
        >
          <Shield className="w-4 h-4 text-rose-400" /> Times
        </button>
        <button
          onClick={() => setStatsSubTab('duelos')}
          className={`px-4 py-2 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
            statsSubTab === 'duelos'
              ? 'bg-[#181b24] text-white shadow border border-zinc-800/60'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
          id="tab-duelos"
        >
          <TrendingUp className="w-4 h-4 text-purple-400" /> Duelos
        </button>
      </div>

      {/* 1. MINHAS ESTATÍSTICAS (MY STATS) */}
      {statsSubTab === 'minhas' && (
        <div className="space-y-6" id="my-stats-container">
          
          {/* Active player switcher for demo testing */}
          <div className="flex items-center gap-3 bg-[#12141c] p-3 rounded-lg border border-zinc-800/50">
            <span className="text-xs text-zinc-400 font-mono">Visualizar Estatísticas como:</span>
            <select
              value={activePlayerId}
              onChange={(e) => setActivePlayerId(e.target.value)}
              className="bg-[#181b24] border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-200 focus:outline-none focus:border-zinc-700"
            >
              {players.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({teams.find(t => t.id === p.teamId)?.name || 'Sem time'})</option>
              ))}
            </select>
          </div>

          {/* Profile Header Block exactly matching the second screenshot */}
          <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-6 flex flex-col md:flex-row justify-between items-center gap-6" id="profile-header-card">
            
            {/* Left side details */}
            <div className="flex items-center gap-5 w-full md:w-auto">
              <div className="relative">
                {activePlayer.avatar ? (
                  <img 
                    src={activePlayer.avatar} 
                    alt={activePlayer.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-emerald-500 shadow-lg shadow-emerald-950/20"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center border-2 border-emerald-500 shadow-lg text-zinc-400 font-bold text-xl uppercase font-mono">
                    {activePlayer.name ? activePlayer.name[0] : 'P'}
                  </div>
                )}
                <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-[#12141c] rounded-full animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-2xl font-black font-display tracking-tight text-white">{activePlayer.name}</h2>
                  <span className="text-[10px] bg-emerald-500/15 text-emerald-400 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                    {activePlayer.role}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 font-mono">Membro desde {activePlayer.memberSince}</p>
                {activeTeam ? (
                  <p className="text-xs text-emerald-400/80 font-mono mt-0.5">Time Atual: {activeTeam.name}</p>
                ) : (
                  <p className="text-xs text-zinc-500 font-mono mt-0.5">Sem time atualmente</p>
                )}
              </div>
            </div>

            {/* Right side stats metrics badges */}
            <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-zinc-800/60 pt-4 md:pt-0">
              <div className="text-center md:text-right">
                <span className="text-[10px] text-zinc-500 font-mono uppercase block mb-0.5">Títulos</span>
                <span className="text-lg font-black font-mono text-amber-400">{activePlayer.tournamentStats.titles} 🏆</span>
              </div>
              <div className="text-center md:text-right">
                <span className="text-[10px] text-zinc-500 font-mono uppercase block mb-0.5">APROVEITAMENTO</span>
                <span className="text-lg font-black font-mono text-emerald-400">
                  {activePlayer.tournamentStats.matches > 0 
                    ? ((activePlayer.tournamentStats.wins / activePlayer.tournamentStats.matches) * 100).toFixed(1)
                    : '0.0'}%
                </span>
              </div>
              <div className="text-center md:text-right">
                <span className="text-[10px] text-zinc-500 font-mono uppercase block mb-0.5">JOGOS OFICIAIS</span>
                <span className="text-lg font-black font-mono text-sky-400">{activePlayer.tournamentStats.matches}</span>
              </div>
              <button 
                onClick={() => onSelectPlayer(activePlayer)}
                className="bg-[#181b24] hover:bg-zinc-800 text-zinc-300 font-semibold px-4 py-2 rounded-lg text-xs border border-zinc-800 transition-all flex items-center gap-1.5"
              >
                Ver Perfil Completo <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>

          {/* Grid of 4 main Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="main-stat-cards-grid">
            
            {/* Gols na Liga */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 relative overflow-hidden flex items-center justify-between">
              <div>
                <span className="text-[11px] text-zinc-500 font-mono uppercase tracking-wider block mb-1">Gols na Liga</span>
                <span className="text-2xl font-black font-mono text-amber-400">{activePlayer.tournamentStats.goals}</span>
              </div>
              <div className="bg-amber-500/10 p-2.5 rounded-lg">
                <Trophy className="w-5 h-5 text-amber-400" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-amber-500" />
            </div>

            {/* Assistências na Liga */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 relative overflow-hidden flex items-center justify-between">
              <div>
                <span className="text-[11px] text-zinc-500 font-mono uppercase tracking-wider block mb-1">Assistências na Liga</span>
                <span className="text-2xl font-black font-mono text-sky-400">{activePlayer.tournamentStats.assists}</span>
              </div>
              <div className="bg-sky-500/10 p-2.5 rounded-lg">
                <Gamepad className="w-5 h-5 text-sky-400" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-sky-500" />
            </div>

            {/* Vitórias na Liga */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 relative overflow-hidden flex items-center justify-between">
              <div>
                <span className="text-[11px] text-zinc-500 font-mono uppercase tracking-wider block mb-1">Vitórias na Liga</span>
                <span className="text-2xl font-black font-mono text-emerald-400">{activePlayer.tournamentStats.wins}</span>
              </div>
              <div className="bg-emerald-500/10 p-2.5 rounded-lg">
                <Trophy className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-emerald-500" />
            </div>

            {/* Títulos Oficiais */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 relative overflow-hidden flex items-center justify-between">
              <div>
                <span className="text-[11px] text-zinc-500 font-mono uppercase tracking-wider block mb-1">Títulos Oficiais</span>
                <span className="text-2xl font-black font-mono text-amber-400">{activePlayer.tournamentStats.titles}</span>
              </div>
              <div className="bg-amber-500/10 p-2.5 rounded-lg">
                <Star className="w-5 h-5 text-amber-400" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-amber-500" />
            </div>

          </div>


          {/* Seu Desempenho — Campeonatos Section */}
          <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-6" id="tournament-stats-section">
            <h3 className="text-sm font-bold font-display text-white mb-4 tracking-wider flex items-center gap-2 uppercase">
              <Award className="w-4 h-4 text-amber-400" /> Seu Desempenho — Campeonatos
            </h3>

            <div className="grid grid-cols-3 md:grid-cols-7 gap-4 mb-6">
              
              <div className="bg-[#181b24]/50 border border-zinc-800/80 rounded-lg p-3 text-center">
                <span className="text-[10px] text-zinc-500 font-mono block mb-1">Gols</span>
                <span className="text-lg font-black font-mono text-zinc-200">{activePlayer.tournamentStats.goals}</span>
              </div>

              <div className="bg-[#181b24]/50 border border-zinc-800/80 rounded-lg p-3 text-center">
                <span className="text-[10px] text-zinc-500 font-mono block mb-1">Assistências</span>
                <span className="text-lg font-black font-mono text-zinc-200">{activePlayer.tournamentStats.assists}</span>
              </div>

              <div className="bg-[#181b24]/50 border border-zinc-800/80 rounded-lg p-3 text-center">
                <span className="text-[10px] text-zinc-500 font-mono block mb-1">Partidas</span>
                <span className="text-lg font-black font-mono text-zinc-200">{activePlayer.tournamentStats.matches}</span>
              </div>

              <div className="bg-[#181b24]/50 border border-zinc-800/80 rounded-lg p-3 text-center">
                <span className="text-[10px] text-zinc-500 font-mono block mb-1">Vitórias</span>
                <span className="text-lg font-black font-mono text-emerald-400">{activePlayer.tournamentStats.wins}</span>
              </div>

              <div className="bg-[#181b24]/50 border border-zinc-800/80 rounded-lg p-3 text-center">
                <span className="text-[10px] text-zinc-500 font-mono block mb-1">Empates</span>
                <span className="text-lg font-black font-mono text-zinc-400">{activePlayer.tournamentStats.draws}</span>
              </div>

              <div className="bg-[#181b24]/50 border border-[#181b24] rounded-lg p-3 text-center">
                <span className="text-[10px] text-zinc-500 font-mono block mb-1">Derrotas</span>
                <span className="text-lg font-black font-mono text-rose-400">{activePlayer.tournamentStats.losses}</span>
              </div>

              <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 text-center">
                <span className="text-[10px] text-amber-500 font-mono block mb-1 font-semibold">Títulos</span>
                <span className="text-lg font-black font-mono text-amber-400">{activePlayer.tournamentStats.titles}</span>
              </div>

            </div>

            {/* Progress Bar for tournament win rate */}
            <div>
              <div className="flex justify-between text-xs font-mono mb-2">
                <span className="text-zinc-400">Taxa de Vitórias</span>
                <span className="text-white font-bold">
                  {activePlayer.tournamentStats.matches > 0 
                    ? ((activePlayer.tournamentStats.wins / activePlayer.tournamentStats.matches) * 100).toFixed(1)
                    : '0.0'}%
                </span>
              </div>
              <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{ 
                    width: `${activePlayer.tournamentStats.matches > 0 
                      ? (activePlayer.tournamentStats.wins / activePlayer.tournamentStats.matches) * 100 
                      : 0}%` 
                  }}
                />
              </div>
            </div>

          </div>

        </div>
      )}

      {/* 2. RECORDES (RECORDS) */}
      {statsSubTab === 'recordes' && (
        <div className="space-y-6" id="records-container">
          
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-6 h-6 text-amber-400" />
            <h2 className="text-lg font-bold font-display uppercase tracking-wider text-white">Recordes Globais da Liga</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="records-grid-cards">
            
            {/* Mais Títulos */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest block mb-1">Mais Títulos</span>
                <span className="text-base font-bold text-white block mb-0.5">{recordes.maisTitulos.name}</span>
                <span className="text-xs text-amber-400 font-mono">{recordes.maisTitulos.tournamentStats.titles} Títulos</span>
              </div>
              <div className="bg-amber-500/10 p-3 rounded-lg">
                <Trophy className="w-5 h-5 text-amber-400" />
              </div>
            </div>

            {/* Mais Derrotas */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest block mb-1">Mais Derrotas</span>
                <span className="text-base font-bold text-white block mb-0.5">{recordes.maisDerrotas.name}</span>
                <span className="text-xs text-rose-400 font-mono">{recordes.maisDerrotas.tournamentStats.losses} Derrotas</span>
              </div>
              <div className="bg-rose-500/10 p-3 rounded-lg">
                <Star className="w-5 h-5 text-rose-400" />
              </div>
            </div>

            {/* Mais Vice-Campeonatos */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest block mb-1">Mais Vice-Campeonatos</span>
                <span className="text-base font-bold text-white block mb-0.5">{recordes.maisViceCampeonatos.name}</span>
                <span className="text-xs text-zinc-400 font-mono">{recordes.maisViceCampeonatos.tournamentStats.losses} Finais Perdidas</span>
              </div>
              <div className="bg-zinc-800 p-3 rounded-lg">
                <Award className="w-5 h-5 text-zinc-400" />
              </div>
            </div>

            {/* Mais Partidas */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest block mb-1">Mais Partidas Jogadas</span>
                <span className="text-base font-bold text-white block mb-0.5">{recordes.maisPartidas.name}</span>
                <span className="text-xs text-sky-400 font-mono">{recordes.maisPartidas.tournamentStats.matches} Partidas</span>
              </div>
              <div className="bg-sky-500/10 p-3 rounded-lg">
                <Gamepad className="w-5 h-5 text-sky-400" />
              </div>
            </div>

            {/* Maior Aproveitamento */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest block mb-1">Maior Aproveitamento (Win Rate)</span>
                <span className="text-base font-bold text-white block mb-0.5">{recordes.maiorAproveitamento.name}</span>
                <span className="text-xs text-emerald-400 font-mono">
                  {recordes.maiorAproveitamento.tournamentStats.matches > 0 
                    ? ((recordes.maiorAproveitamento.tournamentStats.wins / recordes.maiorAproveitamento.tournamentStats.matches) * 100).toFixed(1)
                    : '0.0'}%
                </span>
              </div>
              <div className="bg-emerald-500/10 p-3 rounded-lg">
                <Percent className="w-5 h-5 text-emerald-400" />
              </div>
            </div>

            {/* Pior Aproveitamento */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest block mb-1">Pior Aproveitamento (Win Rate)</span>
                <span className="text-base font-bold text-white block mb-0.5">{recordes.piorAproveitamento.name}</span>
                <span className="text-xs text-rose-400 font-mono">
                  {recordes.piorAproveitamento.tournamentStats.matches > 0 
                    ? ((recordes.piorAproveitamento.tournamentStats.wins / recordes.piorAproveitamento.tournamentStats.matches) * 100).toFixed(1)
                    : '0.0'}%
                </span>
              </div>
              <div className="bg-rose-500/10 p-3 rounded-lg">
                <TrendingUp className="w-5 h-5 text-rose-400 rotate-180" />
              </div>
            </div>

          </div>

          {/* PRÊMIOS INDIVIDUAIS SECTION */}
          <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-6 mt-8" id="individual-awards-section">
            <h3 className="text-sm font-bold font-display text-amber-500 mb-6 tracking-wider flex items-center gap-2 uppercase">
              <Award className="w-5 h-5" /> Prêmios Individuais
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {awards.map(award => (
                <div key={award.id} className="bg-[#181b24]/60 border border-zinc-800 hover:border-zinc-700 rounded-xl p-5 flex flex-col justify-between transition-all">
                  <div>
                    <div className="text-4xl mb-3">{award.image}</div>
                    <h4 className="text-base font-bold text-white font-display mb-1">{award.title}</h4>
                    <p className="text-[10px] font-mono text-zinc-500 mb-2">Temporada {award.year}</p>
                    <p className="text-xs text-zinc-400 leading-relaxed mb-4">{award.description}</p>
                  </div>
                  <div className="border-t border-zinc-800/80 pt-3 mt-auto">
                    <span className="text-[10px] text-zinc-500 font-mono block">Vencedor</span>
                    <span className="text-sm font-bold text-amber-400 block">{award.winnerName}</span>
                    {award.winnerTeam && (
                      <span className="text-[10px] font-mono text-zinc-400 block mt-0.5">Time: {award.winnerTeam}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* 3. JOGADORES (PLAYERS LIST) */}
      {statsSubTab === 'jogadores' && (
        <div className="space-y-4" id="players-tab-container">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-sm font-bold font-display uppercase tracking-wider text-zinc-300">Todos os Jogadores da Liga</h2>
            <span className="text-xs font-mono text-zinc-500">{players.length} inscritos</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {players.map(player => {
              const pTeam = teams.find(t => t.id === player.teamId);
              return (
                <div 
                  key={player.id}
                  onClick={() => onSelectPlayer(player)}
                  className="bg-[#12141c] border border-zinc-800 hover:border-zinc-700 rounded-xl p-4 flex items-center justify-between cursor-pointer group transition-all"
                >
                  <div className="flex items-center gap-3">
                    {player.avatar ? (
                      <img 
                        src={player.avatar} 
                        alt={player.name}
                        className="w-11 h-11 rounded-full object-cover border border-zinc-800 group-hover:border-emerald-500 transition-all"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-800 group-hover:border-emerald-500 text-zinc-400 font-bold text-sm uppercase font-mono">
                        {player.name ? player.name[0] : 'P'}
                      </div>
                    )}
                    <div>
                      <h3 className="font-bold text-white group-hover:text-emerald-400 transition-colors text-sm flex items-center gap-1.5">
                        {player.name}
                        {player.role === 'Capitão' && (
                          <span className="text-[9px] bg-amber-500/10 text-amber-400 px-1 rounded font-mono uppercase">C</span>
                        )}
                      </h3>
                      <span className="text-xs text-zinc-400 block font-mono">
                        {pTeam ? pTeam.name : 'Sem time'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-right">
                    <div className="font-mono">
                      <span className="text-[10px] text-zinc-500 block">GOLS</span>
                      <span className="text-sm font-bold text-amber-500">{player.tournamentStats.goals}</span>
                    </div>
                    <div className="font-mono border-l border-zinc-800/80 pl-4">
                      <span className="text-[10px] text-zinc-500 block">ASSIST.</span>
                      <span className="text-sm font-bold text-emerald-400">{player.tournamentStats.assists}</span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-white transition-colors" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. TIMES (TEAMS LIST) */}
      {statsSubTab === 'times' && (
        <div className="bg-[#12141c] border border-zinc-800 rounded-xl overflow-hidden" id="teams-tab-container">
          <div className="p-4 border-b border-zinc-800/60 flex justify-between items-center">
            <h2 className="text-sm font-bold font-display uppercase tracking-wider text-zinc-300">Tabela de Classificação e Estatísticas dos Times</h2>
            <span className="text-xs font-mono text-zinc-500">Ordenado por Rating</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 bg-[#0d0e12] text-[10px] font-mono uppercase text-zinc-500 tracking-wider">
                  <th className="py-3 px-4">Time</th>
                  <th className="py-3 px-3 text-center">J</th>
                  <th className="py-3 px-3 text-center">V</th>
                  <th className="py-3 px-3 text-center">E</th>
                  <th className="py-3 px-3 text-center">D</th>
                  <th className="py-3 px-3 text-center">GF</th>
                  <th className="py-3 px-3 text-center">GC</th>
                  <th className="py-3 px-3 text-center">SG</th>
                  <th className="py-3 px-4 text-right">Rating</th>
                </tr>
              </thead>
              <tbody>
                {[...teams].sort((a, b) => b.rating - a.rating).map((team) => (
                  <tr key={team.id} className="border-b border-zinc-800/50 hover:bg-[#181b24]/30 text-xs text-zinc-300">
                    <td className="py-3 px-4 font-bold flex items-center gap-3">
                      <TeamLogo logo={team.logo} name={team.name} size="md" />
                      <div>
                        <span className="text-white block hover:text-emerald-400 transition-colors">{team.name}</span>
                        <span className="text-[10px] text-zinc-500 font-mono block">Capitão: {players.find(p => p.id === team.captainId)?.name || 'Nenhum'}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center font-mono">{team.jogos}</td>
                    <td className="py-3 px-3 text-center font-mono text-emerald-400 font-semibold">{team.vitorias}</td>
                    <td className="py-3 px-3 text-center font-mono text-zinc-400">{team.empates}</td>
                    <td className="py-3 px-3 text-center font-mono text-rose-400">{team.derrotas}</td>
                    <td className="py-3 px-3 text-center font-mono">{team.gf}</td>
                    <td className="py-3 px-3 text-center font-mono text-zinc-500">{team.gc}</td>
                    <td className={`py-3 px-3 text-center font-mono font-bold ${team.sg >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {team.sg > 0 ? `+${team.sg}` : team.sg}
                    </td>
                    <td className="py-3 px-4 text-right font-black font-mono text-amber-400 text-sm">
                      {team.rating} pts
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. DUELOS (HEAD TO HEAD MATCHUPS) */}
      {statsSubTab === 'duelos' && (
        <div className="space-y-6" id="duels-tab-container">
          <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-6">
            <h3 className="text-sm font-bold font-display text-white mb-6 uppercase tracking-wider text-center">
              Comparador de Força - Duelo de Gigantes
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-6 max-w-2xl mx-auto">
              
              {/* Select Team A */}
              <div className="text-center bg-[#181b24] p-4 rounded-xl border border-zinc-800">
                <span className="text-[10px] text-zinc-500 font-mono block mb-2 uppercase">Time A</span>
                <select
                  value={teamAId}
                  onChange={(e) => setTeamAId(e.target.value)}
                  className="bg-[#12141c] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white font-bold w-full text-center"
                >
                  {teams.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>

                {/* Team A quick summary */}
                {(() => {
                  const tA = teams.find(t => t.id === teamAId);
                  return tA ? (
                    <div className="mt-4 space-y-1 flex flex-col items-center">
                      <TeamLogo logo={tA.logo} name={tA.name} size="lg" />
                      <span className="text-xs text-zinc-400 block font-mono">Rating: {tA.rating}</span>
                      <span className="text-xs text-zinc-500 block font-mono">GF: {tA.gf} | GC: {tA.gc}</span>
                    </div>
                  ) : null;
                })()}
              </div>

              {/* VERSUS middle stat comparison */}
              <div className="text-center">
                <span className="text-2xl font-black font-display text-red-600 block mb-2">VS</span>
                <span className="text-xs text-zinc-500 block font-mono mb-4">Probabilidade de Vitória</span>
                
                {/* Dynamically calculate win probability based on rating */}
                {(() => {
                  const tA = teams.find(t => t.id === teamAId);
                  const tB = teams.find(t => t.id === teamBId);
                  if (tA && tB) {
                    const total = tA.rating + tB.rating;
                    const pctA = Math.round((tA.rating / total) * 100);
                    const pctB = 100 - pctA;
                    return (
                      <div className="space-y-3">
                        <div className="flex justify-between text-xs font-mono font-bold">
                          <span className="text-amber-500">{pctA}%</span>
                          <span className="text-emerald-400">{pctB}%</span>
                        </div>
                        <div className="h-2 w-full bg-zinc-800 rounded-full flex overflow-hidden">
                          <div className="bg-amber-500 h-full" style={{ width: `${pctA}%` }} />
                          <div className="bg-emerald-500 h-full" style={{ width: `${pctB}%` }} />
                        </div>
                      </div>
                    );
                  }
                  return null;
                })()}
              </div>

              {/* Select Team B */}
              <div className="text-center bg-[#181b24] p-4 rounded-xl border border-zinc-800">
                <span className="text-[10px] text-zinc-500 font-mono block mb-2 uppercase">Time B</span>
                <select
                  value={teamBId}
                  onChange={(e) => setTeamBId(e.target.value)}
                  className="bg-[#12141c] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white font-bold w-full text-center"
                >
                  {teams.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>

                {/* Team B quick summary */}
                {(() => {
                  const tB = teams.find(t => t.id === teamBId);
                  return tB ? (
                    <div className="mt-4 space-y-1 flex flex-col items-center">
                      <TeamLogo logo={tB.logo} name={tB.name} size="lg" />
                      <span className="text-xs text-zinc-400 block font-mono">Rating: {tB.rating}</span>
                      <span className="text-xs text-zinc-500 block font-mono">GF: {tB.gf} | GC: {tB.gc}</span>
                    </div>
                  ) : null;
                })()}
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
