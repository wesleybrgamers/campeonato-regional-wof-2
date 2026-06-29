import React from 'react';
import { 
  Trophy, Award, Calendar, CheckCircle, ChevronRight, Play 
} from 'lucide-react';
import { Player, Team, Match, Championship } from '../types';
import { TeamLogo } from './TeamLogo';

interface ChampionshipsViewProps {
  championships: Championship[];
  selectedChampionshipId: string;
  setSelectedChampionshipId: (id: string) => void;
  teams: Team[];
  matches: Match[];
}

export default function ChampionshipsView({
  championships,
  selectedChampionshipId,
  setSelectedChampionshipId,
  teams,
  matches
}: ChampionshipsViewProps) {
  
  const currentChampionship = championships.find(c => c.id === selectedChampionshipId) || championships[0];

  if (!currentChampionship) {
    return (
      <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-8 text-center">
        <Trophy className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
        <p className="text-sm text-zinc-400 italic">Nenhum campeonato cadastrado ainda.</p>
      </div>
    );
  }

  // Get matches of current championship
  const champMatches = matches.filter(m => m.championshipId === selectedChampionshipId);

  // Group standing calculations (Points table or mixed points table)
  // Let's compute dynamic standings based on matches inside this championship
  const getDynamicStandings = () => {
    // Start with all teams
    let standings = teams.map(team => {
      let J = 0;
      let V = 0;
      let E = 0;
      let D = 0;
      let GP = 0;
      let GC = 0;

      // Filter finished matches for this championship where this team played
      const teamChampMatches = champMatches.filter(m => 
        m.status === 'finished' && 
        (m.homeTeamId === team.id || m.awayTeamId === team.id)
      );

      teamChampMatches.forEach(m => {
        J += 1;
        const isHome = m.homeTeamId === team.id;
        const hScore = m.scoreHome;
        const aScore = m.scoreAway;

        if (isHome) {
          GP += hScore;
          GC += aScore;
          if (hScore > aScore) V += 1;
          else if (hScore < aScore) D += 1;
          else E += 1;
        } else {
          GP += aScore;
          GC += hScore;
          if (aScore > hScore) V += 1;
          else if (aScore < hScore) D += 1;
          else E += 1;
        }
      });

      const SG = GP - GC;
      const Pts = V * 3 + E * 1;

      return {
        ...team,
        J, V, E, D, GP, GC, SG, Pts
      };
    });

    // Sort by Pts (descending), then SG (descending), then GP (descending), then Name (ascending)
    return standings.sort((a, b) => {
      if (b.Pts !== a.Pts) return b.Pts - a.Pts;
      if (b.SG !== a.SG) return b.SG - a.SG;
      if (b.GP !== a.GP) return b.GP - a.GP;
      return a.name.localeCompare(b.name);
    });
  };

  const standings = getDynamicStandings();

  // Helper to calculate standings for a specific group (with groupTeamIds)
  const getGroupStandings = (groupTeamIds: string[]) => {
    const groupTeams = teams.filter(t => groupTeamIds.includes(t.id));

    let groupStandings = groupTeams.map(team => {
      let J = 0;
      let V = 0;
      let E = 0;
      let D = 0;
      let GP = 0;
      let GC = 0;

      const teamChampMatches = champMatches.filter(m => 
        m.status === 'finished' && 
        (m.homeTeamId === team.id || m.awayTeamId === team.id)
      );

      teamChampMatches.forEach(m => {
        J += 1;
        const isHome = m.homeTeamId === team.id;
        const hScore = m.scoreHome;
        const aScore = m.scoreAway;

        if (isHome) {
          GP += hScore;
          GC += aScore;
          if (hScore > aScore) V += 1;
          else if (hScore < aScore) D += 1;
          else E += 1;
        } else {
          GP += aScore;
          GC += hScore;
          if (aScore > hScore) V += 1;
          else if (aScore < hScore) D += 1;
          else E += 1;
        }
      });

      const SG = GP - GC;
      const Pts = V * 3 + E * 1;

      return {
        ...team,
        J, V, E, D, GP, GC, SG, Pts
      };
    });

    return groupStandings.sort((a, b) => {
      if (b.Pts !== a.Pts) return b.Pts - a.Pts;
      if (b.SG !== a.SG) return b.SG - a.SG;
      if (b.GP !== a.GP) return b.GP - a.GP;
      return a.name.localeCompare(b.name);
    });
  };

  // Helper to extract matches for playoffs phases
  const getPlayoffMatchesByPhase = (phase: string) => {
    return champMatches.filter(m => m.phase.toLowerCase().includes(phase.toLowerCase()));
  };

  const quartasMatches = getPlayoffMatchesByPhase('Quartas');
  const semiMatches = getPlayoffMatchesByPhase('Semifinal');
  const finalMatches = getPlayoffMatchesByPhase('Final');

  return (
    <div className="space-y-8" id="championships-tab">
      
      {/* Header Selector */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#12141c]/50 p-4 rounded-xl border border-zinc-800">
        <div>
          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Selecione o Campeonato</span>
          <div className="flex items-center gap-3 mt-1">
            <Trophy className="w-6 h-6 text-amber-500 shrink-0" />
            <select
              value={selectedChampionshipId}
              onChange={(e) => setSelectedChampionshipId(e.target.value)}
              className="bg-[#181b24] border border-zinc-800 rounded-lg px-3 py-1.5 text-sm font-bold text-white focus:outline-none cursor-pointer hover:border-zinc-700 transition-all font-display"
            >
              {championships.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.season})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-4 font-mono text-xs text-zinc-400">
          <div>
            <span>Tipo:</span>
            <strong className="text-zinc-200 block uppercase font-sans mt-0.5">
              {currentChampionship.type === 'points' ? 'Pontos Corridos' :
               currentChampionship.type === 'playoffs' ? 'Mata-Mata / Eliminatórias' :
               currentChampionship.type === 'groups' ? 'Fase de Grupos' : 'Misto'}
            </strong>
          </div>
          <div className="border-l border-zinc-800 pl-4">
            <span>Status:</span>
            <strong className="text-emerald-400 block uppercase font-sans mt-0.5">
              {currentChampionship.status === 'active' ? '🏟️ Em andamento' :
               currentChampionship.status === 'finished' ? '🏁 Concluído' : '📅 Brevemente'}
            </strong>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left section: Standings or Playoffs (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          
          {currentChampionship.type === 'points' || (currentChampionship.type === 'mixed' && (!currentChampionship.groups || Object.keys(currentChampionship.groups).length === 0)) ? (
            <div className="bg-[#12141c]/90 border border-zinc-800/80 rounded-xl p-6 shadow-xl backdrop-blur-md space-y-4">
              <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
                <h3 className="font-bold text-base font-display text-white">Tabela de Classificação</h3>
                <span className="text-[10px] font-mono text-zinc-500 uppercase">Atualizada automaticamente</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-500 uppercase text-[10px] tracking-wider pb-2">
                      <th className="py-2.5 pl-2">Pos</th>
                      <th className="py-2.5 font-sans font-semibold">Time</th>
                      <th className="py-2.5 text-center">J</th>
                      <th className="py-2.5 text-center">V</th>
                      <th className="py-2.5 text-center">E</th>
                      <th className="py-2.5 text-center">D</th>
                      <th className="py-2.5 text-center hidden md:table-cell">GP</th>
                      <th className="py-2.5 text-center hidden md:table-cell">GC</th>
                      <th className="py-2.5 text-center">SG</th>
                      <th className="py-2.5 text-center text-amber-400 pr-2 font-bold">Pts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/50">
                    {standings.map((team, index) => {
                      const isPromoted = index < 4;
                      return (
                        <tr 
                          key={team.id}
                          className={`hover:bg-zinc-800/20 transition-all ${
                            isPromoted ? 'bg-emerald-950/5' : ''
                          }`}
                        >
                          <td className="py-3 pl-2 font-bold text-zinc-400 text-center w-8">
                            <span className={`inline-flex h-5 w-5 items-center justify-center rounded text-[11px] ${
                              index === 0 ? 'bg-amber-500 text-black font-black' :
                              index === 1 ? 'bg-zinc-300 text-black font-black' :
                              index === 2 ? 'bg-amber-700 text-white font-bold' :
                              isPromoted ? 'bg-emerald-500/10 text-emerald-400' : 'text-zinc-500'
                            }`}>
                              {index + 1}
                            </span>
                          </td>
                          <td className="py-3 font-sans font-bold text-zinc-200">
                            <div className="flex items-center gap-2">
                              <TeamLogo logo={team.logo} name={team.name} size="sm" />
                              <span>{team.name}</span>
                            </div>
                          </td>
                          <td className="py-3 text-center text-zinc-300">{team.J}</td>
                          <td className="py-3 text-center text-emerald-400">{team.V}</td>
                          <td className="py-3 text-center text-zinc-500">{team.E}</td>
                          <td className="py-3 text-center text-rose-500">{team.D}</td>
                          <td className="py-3 text-center text-zinc-500 hidden md:table-cell">{team.GP}</td>
                          <td className="py-3 text-center text-zinc-500 hidden md:table-cell">{team.GC}</td>
                          <td className={`py-3 text-center font-bold ${
                            team.SG > 0 ? 'text-emerald-400' : team.SG < 0 ? 'text-rose-400' : 'text-zinc-500'
                          }`}>
                            {team.SG > 0 ? `+${team.SG}` : team.SG}
                          </td>
                          <td className="py-3 text-center text-amber-400 font-black text-sm pr-2">{team.Pts}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {/* GRUPO STAGE STANDINGS MULTIPLE TABLES WITH DECORATIVE COLOR-ZONES */}
          {(currentChampionship.type === 'groups' || (currentChampionship.type === 'mixed' && currentChampionship.groups && Object.keys(currentChampionship.groups).length > 0)) && (
            <div className="space-y-8">
              {Object.entries(currentChampionship.groups || {}).map(([groupName, teamIds]) => {
                const groupStandings = getGroupStandings(teamIds);
                const settings = currentChampionship.groupSettings?.[groupName] || { qualifiedCount: 2, relegatedCount: 0 };
                
                return (
                  <div key={groupName} className="bg-[#12141c]/90 border border-zinc-800/80 rounded-xl p-6 shadow-xl backdrop-blur-md space-y-4">
                    <div className="flex flex-col md:flex-row justify-between md:items-center border-b border-zinc-800 pb-3 gap-2">
                      <div>
                        <h3 className="font-bold text-base font-display text-white flex items-center gap-2">
                          🛡️ {groupName}
                        </h3>
                        <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
                          Fase de Grupos • Classificação Oficial
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 text-[10px] font-mono font-bold">
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">
                          🟢 {settings.qualifiedCount} Classificam
                        </span>
                        {settings.relegatedCount > 0 && (
                          <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded">
                            🟡 {settings.relegatedCount} Repescagem
                          </span>
                        )}
                        <span className="bg-zinc-850 text-zinc-400 border border-zinc-800 px-2 py-0.5 rounded">
                          🔴 {Math.max(0, teamIds.length - settings.qualifiedCount - settings.relegatedCount)} Eliminados
                        </span>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs font-mono">
                        <thead>
                          <tr className="border-b border-zinc-800 text-zinc-500 uppercase text-[10px] tracking-wider pb-2">
                            <th className="py-2.5 pl-2 text-center w-12">Pos</th>
                            <th className="py-2.5 font-sans font-semibold">Time</th>
                            <th className="py-2.5 text-center w-10">J</th>
                            <th className="py-2.5 text-center w-10">V</th>
                            <th className="py-2.5 text-center w-10">E</th>
                            <th className="py-2.5 text-center w-10">D</th>
                            <th className="py-2.5 text-center w-12 hidden md:table-cell">GP</th>
                            <th className="py-2.5 text-center w-12 hidden md:table-cell">GC</th>
                            <th className="py-2.5 text-center w-12">SG</th>
                            <th className="py-2.5 text-center text-amber-400 pr-2 font-bold w-12">Pts</th>
                            <th className="py-2.5 text-right pr-2 hidden md:table-cell">Situação</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/50">
                          {groupStandings.map((team, index) => {
                            const isQualified = index < settings.qualifiedCount;
                            const isRelegated = !isQualified && index < (settings.qualifiedCount + settings.relegatedCount);
                            const isEliminated = index >= (settings.qualifiedCount + settings.relegatedCount);

                            let rowClass = "hover:bg-zinc-800/20 transition-all ";
                            let posBadgeClass = "text-zinc-500";
                            let statusBadge = null;

                            if (isQualified) {
                              rowClass += "bg-emerald-500/[0.02] border-l-4 border-l-emerald-500 pl-1";
                              posBadgeClass = "bg-emerald-500/15 text-emerald-400 font-bold";
                              statusBadge = (
                                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-bold font-mono">
                                  🟢 Classificado
                                </span>
                              );
                            } else if (isRelegated) {
                              rowClass += "bg-amber-500/[0.02] border-l-4 border-l-amber-500 pl-1";
                              posBadgeClass = "bg-amber-500/15 text-amber-400 font-bold";
                              statusBadge = (
                                <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded font-bold font-mono">
                                  🟡 Repescagem
                                </span>
                              );
                            } else if (isEliminated) {
                              rowClass += "opacity-60 border-l-4 border-l-zinc-800 pl-1";
                              posBadgeClass = "bg-zinc-800 text-zinc-500";
                              statusBadge = (
                                <span className="text-[10px] bg-zinc-800 text-zinc-500 px-2 py-0.5 rounded font-mono">
                                  ❌ Eliminado
                                </span>
                              );
                            }

                            return (
                              <tr key={team.id} className={rowClass}>
                                <td className="py-3 pl-2 text-center">
                                  <span className={`inline-flex h-5 w-5 items-center justify-center rounded text-[11px] ${posBadgeClass}`}>
                                    {index + 1}
                                  </span>
                                </td>
                                <td className="py-3 font-sans font-bold text-zinc-200">
                                  <div className="flex items-center gap-2">
                                    <TeamLogo logo={team.logo} name={team.name} size="sm" />
                                    <span className="truncate max-w-[120px] md:max-w-none">{team.name}</span>
                                  </div>
                                </td>
                                <td className="py-3 text-center text-zinc-300">{team.J}</td>
                                <td className="py-3 text-center text-emerald-400">{team.V}</td>
                                <td className="py-3 text-center text-zinc-500">{team.E}</td>
                                <td className="py-3 text-center text-rose-500">{team.D}</td>
                                <td className="py-3 text-center text-zinc-500 hidden md:table-cell">{team.GP}</td>
                                <td className="py-3 text-center text-zinc-500 hidden md:table-cell">{team.GC}</td>
                                <td className={`py-3 text-center font-bold ${
                                  team.SG > 0 ? 'text-emerald-400' : team.SG < 0 ? 'text-rose-400' : 'text-zinc-500'
                                }`}>
                                  {team.SG > 0 ? `+${team.SG}` : team.SG}
                                </td>
                                <td className="py-3 text-center text-amber-400 font-black text-sm pr-2">{team.Pts}</td>
                                <td className="py-3 text-right pr-2 hidden md:table-cell">
                                  {statusBadge}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* PLAYOFFS BRACKET VISUAL TREE */}
          {currentChampionship.type === 'playoffs' || currentChampionship.type === 'mixed' ? (
            <div className="bg-[#12141c]/90 border border-zinc-800/80 rounded-xl p-6 shadow-xl backdrop-blur-md space-y-6">
              <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
                <h3 className="font-bold text-base font-display text-white">Chaveamento Mata-Mata</h3>
                <span className="text-[10px] font-mono text-amber-500 uppercase font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">Fase Final</span>
              </div>

              {/* Render visual columns of matches side-by-side */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                
                {/* Column 1: Quartas de Final */}
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black font-mono text-zinc-400 uppercase tracking-widest border-b border-zinc-800 pb-1.5">
                    Quartas de Final ({quartasMatches.length})
                  </h4>
                  {quartasMatches.length === 0 ? (
                    <div className="text-center py-6 border border-zinc-800/60 border-dashed rounded-lg text-zinc-500 italic text-xs">
                      Não iniciadas
                    </div>
                  ) : (
                    quartasMatches.map(m => (
                      <div key={m.id} className="bg-zinc-900/80 border border-zinc-800 rounded-lg p-3 text-xs space-y-2 relative shadow-md">
                        <div className="flex justify-between text-zinc-400 font-mono text-[9px] items-center">
                          <span>Roda {m.round}</span>
                          <span className="flex items-center gap-1">
                            {m.status === 'finished' ? (
                              '✓ Fim'
                            ) : m.status === 'live' ? (
                              <span className="text-red-400 font-bold animate-pulse flex items-center gap-0.5">
                                <span className="h-1 w-1 rounded-full bg-red-500 animate-ping inline-block" />
                                🔴 AO VIVO
                              </span>
                            ) : (
                              '🕒 Agenda'
                            )}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-zinc-300">{teams.find(t => t.id === m.homeTeamId)?.name || 'TBD'}</span>
                            <span className="bg-[#181b24] px-1.5 py-0.5 rounded font-mono font-bold text-white">{m.status === 'finished' || m.status === 'live' ? m.scoreHome : '-'}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-zinc-300">{teams.find(t => t.id === m.awayTeamId)?.name || 'TBD'}</span>
                            <span className="bg-[#181b24] px-1.5 py-0.5 rounded font-mono font-bold text-white">{m.status === 'finished' || m.status === 'live' ? m.scoreAway : '-'}</span>
                          </div>
                        </div>
                        {m.status === 'live' && m.liveUrl && (
                          <div className="pt-1 text-right">
                            <a
                              href={m.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 bg-red-600 hover:bg-red-500 text-white font-extrabold font-mono text-[8px] px-2 py-0.5 rounded uppercase tracking-wider animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.4)]"
                            >
                              📺 ASSISTIR LIVE
                            </a>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* Column 2: Semifinais */}
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black font-mono text-zinc-400 uppercase tracking-widest border-b border-zinc-800 pb-1.5">
                    Semifinais ({semiMatches.length})
                  </h4>
                  {semiMatches.length === 0 ? (
                    <div className="text-center py-6 border border-zinc-800/60 border-dashed rounded-lg text-zinc-500 italic text-xs">
                      Aguardando Quartas
                    </div>
                  ) : (
                    semiMatches.map(m => (
                      <div key={m.id} className="bg-zinc-900/80 border border-[#27272a] rounded-lg p-3 text-xs space-y-2 shadow-lg ring-1 ring-amber-500/10">
                        <div className="flex justify-between text-zinc-400 font-mono text-[9px] items-center">
                          <span>Semi</span>
                          <span className="flex items-center gap-1">
                            {m.status === 'finished' ? (
                              '✓ Fim'
                            ) : m.status === 'live' ? (
                              <span className="text-red-400 font-bold animate-pulse flex items-center gap-0.5">
                                <span className="h-1 w-1 rounded-full bg-red-500 animate-ping inline-block" />
                                🔴 AO VIVO
                              </span>
                            ) : (
                              '🕒 Agenda'
                            )}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-zinc-300">{teams.find(t => t.id === m.homeTeamId)?.name || 'TBD'}</span>
                            <span className="bg-[#181b24] px-1.5 py-0.5 rounded font-mono font-bold text-amber-400">{m.status === 'finished' || m.status === 'live' ? m.scoreHome : '-'}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-zinc-300">{teams.find(t => t.id === m.awayTeamId)?.name || 'TBD'}</span>
                            <span className="bg-[#181b24] px-1.5 py-0.5 rounded font-mono font-bold text-amber-400">{m.status === 'finished' || m.status === 'live' ? m.scoreAway : '-'}</span>
                          </div>
                        </div>
                        {m.status === 'live' && m.liveUrl && (
                          <div className="pt-1 text-right">
                            <a
                              href={m.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 bg-red-600 hover:bg-red-500 text-white font-extrabold font-mono text-[8px] px-2 py-0.5 rounded uppercase tracking-wider animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.4)]"
                            >
                              📺 ASSISTIR LIVE
                            </a>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* Column 3: Grande Final */}
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black font-mono text-zinc-400 uppercase tracking-widest border-b border-zinc-800 pb-1.5">
                    Grande Final 🏆
                  </h4>
                  {finalMatches.length === 0 ? (
                    <div className="text-center py-6 border border-zinc-800/60 border-dashed rounded-lg text-zinc-500 italic text-xs">
                      Aguardando Semis
                    </div>
                  ) : (
                    finalMatches.map(m => {
                      const homeTeamName = teams.find(t => t.id === m.homeTeamId)?.name || 'TBD';
                      const awayTeamName = teams.find(t => t.id === m.awayTeamId)?.name || 'TBD';
                      const champion = m.status === 'finished' 
                        ? (m.scoreHome > m.scoreAway ? homeTeamName : awayTeamName)
                        : null;

                      return (
                        <div key={m.id} className="bg-gradient-to-br from-[#1b1c25] to-[#12141c] border-2 border-amber-500/30 rounded-xl p-4 text-xs space-y-3 shadow-2xl relative">
                          <div className="absolute top-0 right-4 transform -translate-y-1/2 bg-amber-500 text-black font-black text-[9px] px-2 py-0.5 rounded-full uppercase">
                            FINALÍSSIMA
                          </div>
                          <div className="flex justify-between text-zinc-400 font-mono text-[9px] items-center">
                            <span>Final</span>
                            <span className="flex items-center gap-1">
                              {m.status === 'finished' ? (
                                '👑 Campeão'
                              ) : m.status === 'live' ? (
                                <span className="text-red-400 font-bold animate-pulse flex items-center gap-0.5">
                                  <span className="h-1 w-1 rounded-full bg-red-500 animate-ping inline-block" />
                                  🔴 AO VIVO
                                </span>
                              ) : (
                                '🕒 Pendente'
                              )}
                            </span>
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between items-center font-bold text-zinc-200">
                              <span>{homeTeamName}</span>
                              <span className="bg-[#12141c] px-2 py-1 rounded text-white font-mono text-sm border border-zinc-800">{m.status === 'finished' || m.status === 'live' ? m.scoreHome : '-'}</span>
                            </div>
                            <div className="flex justify-between items-center font-bold text-zinc-200">
                              <span>{awayTeamName}</span>
                              <span className="bg-[#12141c] px-2 py-1 rounded text-white font-mono text-sm border border-zinc-800">{m.status === 'finished' || m.status === 'live' ? m.scoreAway : '-'}</span>
                            </div>
                          </div>
                          {m.status === 'live' && m.liveUrl && (
                            <div className="pt-1 text-right">
                              <a
                                href={m.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 bg-red-600 hover:bg-red-500 text-white font-extrabold font-mono text-[8px] px-2 py-0.5 rounded uppercase tracking-wider animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.4)]"
                              >
                                📺 ASSISTIR LIVE
                              </a>
                            </div>
                          )}
                          {champion && (
                            <div className="bg-amber-500/10 border border-amber-500/20 rounded p-2 text-center text-amber-400 font-bold font-display flex items-center justify-center gap-1">
                              👑 {champion} Campeão!
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

              </div>
            </div>
          ) : null}

        </div>

        {/* Right section: Rules and stats cards */}
        <div className="space-y-6">
          
          {/* Rules and guidelines card */}
          <div className="bg-[#12141c]/90 border border-zinc-800/80 rounded-xl p-6 shadow-xl backdrop-blur-md space-y-4">
            <h4 className="font-bold text-sm font-display text-white border-b border-zinc-800 pb-2.5 uppercase tracking-wider">Regulamento do Campeonato</h4>
            <div className="space-y-3 text-xs text-zinc-400 leading-relaxed">
              <p>
                {currentChampionship.rules || 'O regulamento oficial deste campeonato está sendo redigido pela Comissão Organizadora da Liga. Fique atento às partidas oficiais agendadas no cronograma.'}
              </p>
              <ul className="list-disc list-inside space-y-1 text-[11px] text-zinc-500">
                <li>Vitória garante 3 pontos</li>
                <li>Empate garante 1 ponto</li>
                <li>Critério de desempate: SG, GP, Ordem Alfabética</li>
                <li>W.O. aplica vitória por 3x0 regulamentar</li>
              </ul>
            </div>
          </div>

          {/* Championship stats cards */}
          <div className="bg-[#12141c]/90 border border-zinc-800/80 rounded-xl p-6 shadow-xl backdrop-blur-md space-y-4">
            <h4 className="font-bold text-sm font-display text-white border-b border-zinc-800 pb-2.5 uppercase tracking-wider">Estatísticas do Torneio</h4>
            
            <div className="space-y-3.5 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-500">Total de Jogos:</span>
                <span className="text-zinc-300 font-bold">{champMatches.length} partidas</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Jogos Realizados:</span>
                <span className="text-emerald-400 font-bold">{champMatches.filter(m => m.status === 'finished').length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Jogos Agendados:</span>
                <span className="text-amber-500 font-bold">{champMatches.filter(m => m.status === 'scheduled').length}</span>
              </div>
              <div className="flex justify-between border-t border-zinc-800/60 pt-3">
                <span className="text-zinc-500">Média de Gols:</span>
                <span className="text-white font-bold">
                  {(() => {
                    const finished = champMatches.filter(m => m.status === 'finished');
                    if (finished.length === 0) return '0.00';
                    const totalG = finished.reduce((sum, m) => sum + m.scoreHome + m.scoreAway, 0);
                    return (totalG / finished.length).toFixed(2);
                  })()} por jogo
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
