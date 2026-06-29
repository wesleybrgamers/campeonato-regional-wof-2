import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Eye, Trophy, Filter } from 'lucide-react';
import { Match, Team, Championship, formatMatchDate, formatMatchTime } from '../types';
import { TeamLogo } from './TeamLogo';

interface PartidasViewProps {
  matches: Match[];
  teams: Team[];
  championships: Championship[];
  onSelectMatch: (match: Match) => void;
}

export default function PartidasView({ matches, teams, championships, onSelectMatch }: PartidasViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'scheduled' | 'live' | 'finished'>('all');
  const [championshipFilter, setChampionshipFilter] = useState<string>('all');
  const [showUndefinedDates, setShowUndefinedDates] = useState<boolean>(true);

  // Filter matches
  const filteredMatches = matches.filter(match => {
    if (match.status === 'cancelado' || match.status === 'deletado') {
      return false;
    }
    const matchesStatus = statusFilter === 'all' || match.status === statusFilter;
    const matchesChampionship = championshipFilter === 'all' || match.championshipId === championshipFilter;
    
    // Date defined filter
    const isDateDef = !match.undefinedDate && match.date;
    if (!showUndefinedDates && !isDateDef) {
      return false;
    }
    
    return matchesStatus && matchesChampionship;
  });

  // Sort matches (defined first, undefined last; priority for live; chronological)
  const sortedMatches = [...filteredMatches].sort((a, b) => {
    // 1. Defined date first, undefined last
    const hasA = !a.undefinedDate && a.date;
    const hasB = !b.undefinedDate && b.date;
    if (hasA && !hasB) return -1;
    if (!hasA && hasB) return 1;

    // 2. Priority for live matches within each group
    if (a.status === 'live' && b.status !== 'live') return -1;
    if (b.status === 'live' && a.status !== 'live') return 1;

    if (hasA && hasB) {
      // Both defined - sort descending (newest / future first)
      return new Date(`${b.date}T${b.time || '00:00'}`).getTime() - new Date(`${a.date}T${a.time || '00:00'}`).getTime();
    }

    // Both undefined - sort by ID or keep order
    return b.id.localeCompare(a.id);
  });

  return (
    <div className="space-y-6 animate-fadeIn" id="partidas-tab">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-white">Calendário de Partidas</h2>
          <p className="text-xs text-zinc-500 font-mono">Consulte todos os confrontos oficiais, resultados, transmissões e súmulas detalhadas</p>
        </div>

        {/* Total matches quick badge */}
        <div className="bg-[#12141c] p-3 rounded-xl border border-zinc-800/80 font-mono text-[10px]">
          <span className="text-zinc-500 uppercase block">Partidas Registradas</span>
          <span className="text-base font-bold text-white">{matches.length} confrontos</span>
        </div>
      </div>

      {/* Filter controls */}
      <div className="space-y-3 bg-[#12141c]/60 p-4 rounded-xl border border-zinc-800/80">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] text-zinc-500 font-mono uppercase block flex items-center gap-1">
              <Filter className="w-3 h-3" /> Status do Confronto
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['all', 'live', 'finished', 'scheduled'] as const).map(status => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`py-1.5 rounded-lg text-xs font-mono font-semibold uppercase transition-all border ${
                    statusFilter === status
                      ? 'bg-emerald-500 text-black border-emerald-500 font-bold'
                      : 'bg-[#181b24] text-zinc-400 border-zinc-800/80 hover:text-white'
                  }`}
                >
                  {status === 'all' ? 'Todos' :
                   status === 'live' ? '🏟️ Ao vivo' :
                   status === 'finished' ? '🏁 Concluídos' : '📅 Agendados'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] text-zinc-500 font-mono uppercase block">Filtrar por Campeonato</label>
            <select
              value={championshipFilter}
              onChange={(e) => setChampionshipFilter(e.target.value)}
              className="bg-[#181b24] border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-300 w-full focus:outline-none focus:border-zinc-700 font-mono"
            >
              <option value="all">TODOS OS CAMPEONATOS</option>
              {championships.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.season})</option>
              ))}
            </select>
          </div>
        </div>

        {/* Checkbox filter for matches without a defined date */}
        <div className="pt-2 border-t border-zinc-800/40 flex items-center gap-2">
          <label className="relative flex items-center gap-2.5 cursor-pointer select-none group">
            <input
              type="checkbox"
              checked={showUndefinedDates}
              onChange={(e) => setShowUndefinedDates(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-4.5 h-4.5 bg-zinc-900 border border-zinc-800 rounded flex items-center justify-center peer-checked:bg-emerald-500 peer-checked:border-emerald-500 peer-focus:ring-1 peer-focus:ring-emerald-500/30 transition-all">
              <svg className="w-3 h-3 text-black font-bold hidden peer-checked:block" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span className="text-xs text-zinc-400 group-hover:text-zinc-200 transition-colors font-mono font-medium">
              Mostrar partidas sem data definida
            </span>
          </label>
        </div>
      </div>

      {/* Matches Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {sortedMatches.length === 0 ? (
          <div className="col-span-full bg-[#12141c] border border-zinc-800 rounded-xl p-12 text-center text-zinc-500 italic text-xs font-mono">
            Nenhuma partida encontrada correspondente aos filtros.
          </div>
        ) : (
          sortedMatches.map(match => {
            const home = teams.find(t => t.id === match.homeTeamId);
            const away = teams.find(t => t.id === match.awayTeamId);
            const champ = championships.find(c => c.id === match.championshipId);

            return (
              <div
                key={match.id}
                onClick={() => onSelectMatch(match)}
                className="bg-[#12141c] border border-zinc-800 rounded-xl p-4 hover:border-zinc-700 transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between group shadow-lg"
              >
                {/* Live indicators */}
                {match.status === 'live' && (
                  <div className="absolute top-2 right-2 flex items-center gap-1.5 z-10">
                    <span className="bg-rose-500 text-black font-bold font-mono text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                      AO VIVO
                    </span>
                    {match.liveUrl && (
                      <a
                        href={match.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="bg-red-600 hover:bg-red-500 text-white font-extrabold font-mono text-[9px] px-2.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse flex items-center gap-1.5 shadow-[0_0_12px_rgba(239,68,68,0.5)] border border-red-400/20"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-red-200 animate-ping" />
                        🔴 ASSISTIR LIVE
                      </a>
                    )}
                  </div>
                )}

                {/* Match category tag */}
                <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Trophy className="w-3 h-3 text-amber-500" />
                  <span>{champ?.name || 'Amistoso Oficial'}</span>
                  {match.phase && (
                    <>
                      <span>•</span>
                      <span className="text-emerald-400 font-bold">{match.phase}</span>
                    </>
                  )}
                  {match.round && (
                    <>
                      <span>•</span>
                      <span>Rodada {match.round}</span>
                    </>
                  )}
                </div>

                {/* Teams block / scoreline */}
                <div className="grid grid-cols-3 items-center py-4 text-center">
                  
                  {/* Home team */}
                  <div className="flex flex-col items-center space-y-1 overflow-hidden min-w-0">
                    <TeamLogo logo={home?.logo} name={home?.name} className="w-12 h-12 rounded-full group-hover:scale-105 transition-transform" />
                    <span className="font-bold text-white text-xs leading-snug truncate w-full" title={home?.name}>{home?.name || 'Indefinido'}</span>
                  </div>

                  {/* Score or date indicator */}
                  <div className="flex flex-col items-center justify-center space-y-1.5">
                    {match.status === 'finished' ? (
                      <div className="flex flex-col items-center">
                        <div className="text-2xl font-black font-mono text-white tracking-widest bg-zinc-950 px-3 py-1 rounded-lg border border-zinc-800/80 shadow-md">
                          {match.isWO ? (
                            <span className="text-[10px] text-zinc-500 font-semibold tracking-normal uppercase">W.O.</span>
                          ) : (
                            `${match.scoreHome} - ${match.scoreAway}`
                          )}
                        </div>
                        {match.penaltiesHome !== undefined && match.penaltiesAway !== undefined && !match.isWO && (
                          <span className="text-[9px] text-amber-400 font-mono font-bold mt-1 uppercase">
                            Penâltis: ({match.penaltiesHome} x {match.penaltiesAway})
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="bg-zinc-950 border border-zinc-900 rounded-lg px-2.5 py-1 text-center font-mono">
                        <span className="text-zinc-500 block text-[8px] uppercase tracking-wider">Agendado</span>
                        <span className="text-emerald-400 font-bold text-xs">{formatMatchTime(match.time, match.undefinedTime)}</span>
                      </div>
                    )}
                  </div>

                  {/* Away team */}
                  <div className="flex flex-col items-center space-y-1 overflow-hidden min-w-0">
                    <TeamLogo logo={away?.logo} name={away?.name} className="w-12 h-12 rounded-full group-hover:scale-105 transition-transform" />
                    <span className="font-bold text-white text-xs leading-snug truncate w-full" title={away?.name}>{away?.name || 'Indefinido'}</span>
                  </div>

                </div>

                {/* Footer with date, stadium and button */}
                <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 mt-2 pt-3 border-t border-zinc-800/50">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3 text-zinc-500" /> {formatMatchDate(match.date, match.undefinedDate)}</span>
                    {match.stadium && (
                      <span className="flex items-center gap-1 hidden sm:flex"><MapPin className="w-3 h-3 text-zinc-500" /> {match.stadium}</span>
                    )}
                  </div>
                  <span className="text-zinc-400 flex items-center gap-0.5 group-hover:text-white transition-colors uppercase font-bold text-[8px]">
                    Súmula Completa <Eye className="w-3 h-3 text-emerald-400" />
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
