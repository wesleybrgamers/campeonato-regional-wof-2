import React, { useState } from 'react';
import { Swords, Trophy, Star, Gamepad, Zap, TrendingUp, HelpCircle } from 'lucide-react';
import { Player, Team } from '../types';
import { TeamLogo } from './TeamLogo';

interface DuelosViewProps {
  players: Player[];
  teams: Team[];
}

export default function DuelosView({ players, teams }: DuelosViewProps) {
  const [compareType, setCompareType] = useState<'players' | 'teams'>('players');
  
  // Players comparison state
  const [playerAId, setPlayerAId] = useState<string>(players[0]?.id || '');
  const [playerBId, setPlayerBId] = useState<string>(players[1]?.id || players[0]?.id || '');

  // Teams comparison state
  const [teamAId, setTeamAId] = useState<string>(teams[0]?.id || '');
  const [teamBId, setTeamBId] = useState<string>(teams[1]?.id || teams[0]?.id || '');

  const playerA = players.find(p => p.id === playerAId);
  const playerB = players.find(p => p.id === playerBId);

  const teamA = teams.find(t => t.id === teamAId);
  const teamB = teams.find(t => t.id === teamBId);

  const renderComparisonBar = (label: string, valA: number, valB: number, suffix: string = '') => {
    const total = valA + valB;
    const pctA = total > 0 ? (valA / total) * 100 : 50;
    const pctB = total > 0 ? (valB / total) * 100 : 50;

    return (
      <div className="space-y-1.5 font-mono text-xs">
        <div className="flex justify-between text-[11px] text-zinc-400">
          <span className={`font-bold ${valA > valB ? 'text-emerald-400' : 'text-zinc-300'}`}>
            {valA.toFixed(suffix === '%' ? 1 : 0)}{suffix}
          </span>
          <span className="uppercase tracking-wider text-zinc-500 font-semibold">{label}</span>
          <span className={`font-bold ${valB > valA ? 'text-emerald-400' : 'text-zinc-300'}`}>
            {valB.toFixed(suffix === '%' ? 1 : 0)}{suffix}
          </span>
        </div>
        <div className="h-2 bg-zinc-950 rounded-full overflow-hidden flex border border-zinc-900">
          <div 
            style={{ width: `${pctA}%` }} 
            className={`h-full transition-all duration-500 ${
              valA > valB ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]' : 'bg-zinc-700'
            }`} 
          />
          <div 
            style={{ width: `${pctB}%` }} 
            className={`h-full transition-all duration-500 ${
              valB > valA ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]' : 'bg-zinc-700'
            }`} 
          />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fadeIn" id="duelos-tab">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-white">Duelos Head-to-Head</h2>
          <p className="text-xs text-zinc-500 font-mono">Compare estatísticas e métricas de desempenho de dois jogadores ou times lado a lado</p>
        </div>

        {/* Toggle Mode button */}
        <div className="bg-[#12141c] border border-zinc-800 p-1 rounded-lg flex font-mono text-[10px]">
          <button
            onClick={() => setCompareType('players')}
            className={`px-3 py-1.5 rounded font-bold uppercase transition-all ${
              compareType === 'players' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            🏃 Comparar Atletas
          </button>
          <button
            onClick={() => setCompareType('teams')}
            className={`px-3 py-1.5 rounded font-bold uppercase transition-all ${
              compareType === 'teams' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            🛡️ Comparar Times
          </button>
        </div>
      </div>

      {compareType === 'players' && playerA && playerB ? (
        <div className="space-y-6" id="player-duel-panel">
          {/* Pickers bar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#12141c]/60 p-4 rounded-xl border border-zinc-800/80">
            <div className="space-y-1.5">
              <label className="text-[10px] text-zinc-500 font-mono uppercase block">Selecione o Atleta A</label>
              <select
                value={playerAId}
                onChange={(e) => setPlayerAId(e.target.value)}
                className="bg-[#181b24] border border-zinc-800 rounded-lg p-2 text-xs text-zinc-300 w-full focus:outline-none focus:border-zinc-700 font-sans"
              >
                {players.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-zinc-500 font-mono uppercase block">Selecione o Atleta B</label>
              <select
                value={playerBId}
                onChange={(e) => setPlayerBId(e.target.value)}
                className="bg-[#181b24] border border-zinc-800 rounded-lg p-2 text-xs text-zinc-300 w-full focus:outline-none focus:border-zinc-700 font-sans"
              >
                {players.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>
                  {/* Cards & Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            
            {/* Player A card */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 text-center space-y-4 shadow-lg flex flex-col justify-between h-full min-h-[280px]">
              <div className="space-y-4">
                {playerA.avatar ? (
                  <img src={playerA.avatar} alt={playerA.name} className="w-20 h-20 rounded-full mx-auto object-cover border-2 border-emerald-500" />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-zinc-850 flex items-center justify-center border-2 border-emerald-500 mx-auto text-zinc-400 font-bold text-2xl uppercase font-mono">
                    {playerA.name ? playerA.name[0] : 'P'}
                  </div>
                )}
                <div>
                  <h3 className="font-bold text-white text-base leading-tight">{playerA.name}</h3>
                  <span className="text-[10px] font-mono uppercase text-zinc-500 mt-1 block">
                    {playerA.role} • {teams.find(t => t.id === playerA.teamId)?.name || 'Sem Time'}
                  </span>
                </div>
              </div>
              <div className="bg-[#181b24]/40 rounded-lg p-3 border border-zinc-800/60 font-mono text-[10px] text-zinc-400 space-y-1.5 text-left mt-auto">
                <div className="flex justify-between"><span>Vitórias:</span> <strong className="text-emerald-400">{playerA.tournamentStats.wins}</strong></div>
                <div className="flex justify-between"><span>Empates:</span> <strong className="text-zinc-300">{playerA.tournamentStats.draws}</strong></div>
                <div className="flex justify-between"><span>Derrotas:</span> <strong className="text-rose-400">{playerA.tournamentStats.losses}</strong></div>
              </div>
            </div>

            {/* Duel stats middle comparative container */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-6 space-y-6 lg:col-span-1 shadow-lg flex flex-col justify-between">
              <div className="text-center pb-2 border-b border-zinc-800/80 flex items-center justify-center gap-2">
                <Swords className="w-5 h-5 text-emerald-400 animate-pulse" />
                <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">Métricas Comparativas</span>
              </div>

              <div className="space-y-4">
                {renderComparisonBar('Nível de Atleta', playerA.level, playerB.level)}
                {renderComparisonBar('Gols Oficiais', playerA.tournamentStats.goals, playerB.tournamentStats.goals)}
                {renderComparisonBar('Assistências', playerA.tournamentStats.assists, playerB.tournamentStats.assists)}
                {renderComparisonBar('Partidas de Liga', playerA.tournamentStats.matches, playerB.tournamentStats.matches)}
                {renderComparisonBar('Títulos de Liga', playerA.tournamentStats.titles, playerB.tournamentStats.titles)}
                {renderComparisonBar('Aproveitamento %', 
                  playerA.tournamentStats.matches > 0 ? (playerA.tournamentStats.wins / playerA.tournamentStats.matches) * 100 : 0, 
                  playerB.tournamentStats.matches > 0 ? (playerB.tournamentStats.wins / playerB.tournamentStats.matches) * 100 : 0, 
                  '%'
                )}
              </div>

              <div className="pt-4 border-t border-zinc-800/80 text-center text-[10px] text-zinc-500 font-mono">
                🏆 Comparação baseada em súmulas oficiais
              </div>
            </div>

            {/* Player B card */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 text-center space-y-4 shadow-lg flex flex-col justify-between h-full min-h-[280px]">
              <div className="space-y-4">
                {playerB.avatar ? (
                  <img src={playerB.avatar} alt={playerB.name} className="w-20 h-20 rounded-full mx-auto object-cover border-2 border-emerald-500" />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-zinc-850 flex items-center justify-center border-2 border-emerald-500 mx-auto text-zinc-400 font-bold text-2xl uppercase font-mono">
                    {playerB.name ? playerB.name[0] : 'P'}
                  </div>
                )}
                <div>
                  <h3 className="font-bold text-white text-base leading-tight">{playerB.name}</h3>
                  <span className="text-[10px] font-mono uppercase text-zinc-500 mt-1 block">
                    {playerB.role} • {teams.find(t => t.id === playerB.teamId)?.name || 'Sem Time'}
                  </span>
                </div>
              </div>
              <div className="bg-[#181b24]/40 rounded-lg p-3 border border-zinc-800/60 font-mono text-[10px] text-zinc-400 space-y-1.5 text-left mt-auto">
                <div className="flex justify-between"><span>Vitórias:</span> <strong className="text-emerald-400">{playerB.tournamentStats.wins}</strong></div>
                <div className="flex justify-between"><span>Empates:</span> <strong className="text-zinc-300">{playerB.tournamentStats.draws}</strong></div>
                <div className="flex justify-between"><span>Derrotas:</span> <strong className="text-rose-400">{playerB.tournamentStats.losses}</strong></div>
              </div>
            </div>

          </div>
        </div>
      ) : compareType === 'teams' && teamA && teamB ? (
        <div className="space-y-6" id="team-duel-panel">
          {/* Pickers bar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#12141c]/60 p-4 rounded-xl border border-zinc-800/80">
            <div className="space-y-1.5">
              <label className="text-[10px] text-zinc-500 font-mono uppercase block">Selecione o Time A</label>
              <select
                value={teamAId}
                onChange={(e) => setTeamAId(e.target.value)}
                className="bg-[#181b24] border border-zinc-800 rounded-lg p-2 text-xs text-zinc-300 w-full focus:outline-none focus:border-zinc-700 font-sans"
              >
                {teams.map(t => (
                  <option key={t.id} value={t.id}>{t.name} (Rating: {t.rating} pts)</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-zinc-500 font-mono uppercase block">Selecione o Time B</label>
              <select
                value={teamBId}
                onChange={(e) => setTeamBId(e.target.value)}
                className="bg-[#181b24] border border-zinc-800 rounded-lg p-2 text-xs text-zinc-300 w-full focus:outline-none focus:border-zinc-700 font-sans"
              >
                {teams.map(t => (
                  <option key={t.id} value={t.id}>{t.name} (Rating: {t.rating} pts)</option>
                ))}
              </select>
            </div>
          </div>

          {/* Cards & Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            
            {/* Team A card */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 text-center space-y-4 shadow-lg flex flex-col items-center">
              <TeamLogo logo={teamA.logo} name={teamA.name} size="lg" />
              <div className="w-full overflow-hidden min-w-0">
                <h3 className="font-bold font-display text-white text-xl md:text-2xl truncate" title={teamA.name}>{teamA.name}</h3>
                <span className="text-[10px] font-mono uppercase text-zinc-500 mt-1 block">
                  Fundado em: {teamA.createdDate}
                </span>
              </div>
              <div className="bg-[#181b24]/40 rounded-lg p-3 border border-zinc-800/60 font-mono text-[10px] text-zinc-400 space-y-1.5 text-left w-full">
                <div className="flex justify-between"><span>Vitórias:</span> <strong className="text-emerald-400">{teamA.vitorias}</strong></div>
                <div className="flex justify-between"><span>Empates:</span> <strong className="text-zinc-300">{teamA.empates}</strong></div>
                <div className="flex justify-between"><span>Derrotas:</span> <strong className="text-rose-400">{teamA.derrotas}</strong></div>
              </div>
            </div>

            {/* Comparison Bar Grid */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-6 space-y-6 lg:col-span-1 shadow-lg flex flex-col justify-between">
              <div className="text-center pb-2 border-b border-zinc-800/80 flex items-center justify-center gap-2">
                <Swords className="w-5 h-5 text-emerald-400" />
                <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">Métricas de Equipes</span>
              </div>

              <div className="space-y-4">
                {renderComparisonBar('Rating Geral', teamA.rating, teamB.rating)}
                {renderComparisonBar('Gols Pró (GP)', teamA.gf, teamB.gf)}
                {renderComparisonBar('Gols Contra (GC)', teamA.gc, teamB.gc)}
                {renderComparisonBar('Saldo de Gols', teamA.sg, teamB.sg)}
                {renderComparisonBar('Vitórias Oficiais', teamA.vitorias, teamB.vitorias)}
                {renderComparisonBar('Total Partidas', teamA.jogos, teamB.jogos)}
              </div>

              <div className="pt-4 border-t border-zinc-800/80 text-center text-[10px] text-zinc-500 font-mono">
                🏆 Classificações de clubes da liga
              </div>
            </div>

            {/* Team B card */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 text-center space-y-4 shadow-lg flex flex-col items-center">
              <TeamLogo logo={teamB.logo} name={teamB.name} size="lg" />
              <div className="w-full overflow-hidden min-w-0">
                <h3 className="font-bold font-display text-white text-xl md:text-2xl truncate" title={teamB.name}>{teamB.name}</h3>
                <span className="text-[10px] font-mono uppercase text-zinc-500 mt-1 block">
                  Fundado em: {teamB.createdDate}
                </span>
              </div>
              <div className="bg-[#181b24]/40 rounded-lg p-3 border border-zinc-800/60 font-mono text-[10px] text-zinc-400 space-y-1.5 text-left w-full">
                <div className="flex justify-between"><span>Vitórias:</span> <strong className="text-emerald-400">{teamB.vitorias}</strong></div>
                <div className="flex justify-between"><span>Empates:</span> <strong className="text-zinc-300">{teamB.empates}</strong></div>
                <div className="flex justify-between"><span>Derrotas:</span> <strong className="text-rose-400">{teamB.derrotas}</strong></div>
              </div>
            </div>

          </div>
        </div>
      ) : (
        <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-8 text-center text-zinc-500 italic text-xs font-mono">
          Nenhum dado disponível para comparação.
        </div>
      )}
    </div>
  );
}
