import React from 'react';
import { X, Trophy, Star, Shield, Activity, Share2 } from 'lucide-react';
import { Match, Team, Player, formatMatchDate, formatMatchTime } from '../types';

interface MatchDetailModalProps {
  match: Match;
  teams: Team[];
  players: Player[];
  onClose: () => void;
}

export default function MatchDetailModal({ match, teams, players, onClose }: MatchDetailModalProps) {
  const homeTeam = teams.find(t => t.id === match.homeTeamId);
  const awayTeam = teams.find(t => t.id === match.awayTeamId);

  // Filter players for lineups
  const homeLineup = players.filter(p => p.teamId === match.homeTeamId);
  const awayLineup = players.filter(p => p.teamId === match.awayTeamId);

  // Find MVP details
  const mvpPlayer = players.find(p => p.id === match.mvpPlayerId);

  // Default statistics if not populated
  const stats = match.stats || {
    posseHome: 50,
    posseAway: 50,
    lateraisHome: 0,
    lateraisAway: 0,
    escanteiosHome: 0,
    escanteiosAway: 0,
    tirosMetaHome: 0,
    tirosMetaAway: 0,
    faltasHome: 0,
    faltasAway: 0,
    penalidadesHome: 0,
    penalidadesAway: 0,
    impedimentosHome: 0,
    impedimentosAway: 0,
    passesHome: 0,
    passesAway: 0,
    interceptacoesHome: 0,
    interceptacoesAway: 0,
    defesasHome: 0,
    defesasAway: 0
  };

  const getPercentage = (valHome: number, valAway: number) => {
    const total = valHome + valAway;
    if (total === 0) return 50;
    return Math.round((valHome / total) * 100);
  };

  const renderStatRow = (label: string, homeValue: number, awayValue: number, isPercentage = false) => {
    const homePct = isPercentage ? homeValue : getPercentage(homeValue, awayValue);
    const awayPct = 100 - homePct;

    return (
      <div className="mb-4" id={`stat-row-${label.toLowerCase().replace(/\s/g, '-')}`}>
        <div className="flex justify-between text-xs font-mono mb-1 px-1">
          <span className="text-amber-500 font-bold">{homeValue}{isPercentage ? '%' : ''}</span>
          <span className="text-zinc-400 font-medium uppercase tracking-wider">{label}</span>
          <span className="text-emerald-400 font-bold">{awayValue}{isPercentage ? '%' : ''}</span>
        </div>
        <div className="h-2 w-full bg-zinc-800 rounded-full flex overflow-hidden">
          <div 
            className="bg-amber-500 h-full transition-all duration-500" 
            style={{ width: `${homePct}%` }}
          />
          <div 
            className="bg-emerald-500 h-full transition-all duration-500" 
            style={{ width: `${awayPct}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto" id="match-detail-modal">
      <div className="bg-[#12141c] border border-zinc-800 rounded-xl w-full max-w-3xl overflow-hidden shadow-2xl relative my-8">
        
        {/* Header bar */}
        <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-[#0d0e12]">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-red-500 animate-pulse" />
            <span className="text-xs font-mono text-zinc-400">
              {match.status === 'finished' ? 'Sumário da Partida • Finalizada' : match.status === 'live' ? 'Partida em Tempo Real • AO VIVO' : 'Informações da Partida • Agendada'}
            </span>
          </div>
          <button 
            onClick={onClose}
            className="text-zinc-400 hover:text-white p-1 hover:bg-zinc-800 rounded-lg transition-colors"
            id="close-modal-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Large Live Transmissão Highlight Banner */}
        {match.status === 'live' && match.liveUrl && (
          <div className="bg-red-600 border-b border-red-700 p-6 text-center text-white relative overflow-hidden flex flex-col items-center justify-center gap-3 shadow-[inset_0_0_20px_rgba(0,0,0,0.6)] animate-pulse">
            <div className="absolute inset-0 bg-red-600 opacity-20 pointer-events-none" />
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded-full bg-white animate-ping" />
              <h2 className="text-xl font-black font-display tracking-wider uppercase flex items-center gap-1.5 drop-shadow">
                🔴 AO VIVO AGORA
              </h2>
            </div>
            <p className="text-sm font-semibold max-w-md opacity-90">
              Acompanhe a transmissão em tempo real desta grande partida!
            </p>
            <a
              href={match.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-black hover:bg-zinc-900 text-red-500 font-black font-mono text-xs px-6 py-2.5 rounded-lg uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-all hover:scale-105 active:scale-95 border border-red-500/20"
            >
              📺 Assistir Transmissão
            </a>
          </div>
        )}

        {/* Score Board */}
        <div className="bg-[#181b24] p-6 text-center border-b border-zinc-800">
          <div className="grid grid-cols-3 items-center max-w-xl mx-auto">
            {/* Home Team */}
            <div className="text-right">
              <span className="text-xl font-bold font-display text-amber-500 block">{homeTeam?.name || 'HOME'}</span>
              <span className="text-xs text-zinc-400 block font-mono">Mandante</span>
            </div>

            {/* Score */}
            <div className="flex items-center justify-center gap-4">
              <div className="bg-zinc-950 px-6 py-2 rounded-lg text-3xl font-extrabold font-mono tracking-tight shadow-md border border-zinc-800/80">
                {match.status === 'finished' || match.status === 'live' ? (
                  `${match.scoreHome ?? 0} - ${match.scoreAway ?? 0}`
                ) : (
                  "vs"
                )}
              </div>
            </div>

            {/* Away Team */}
            <div className="text-left">
              <span className="text-xl font-bold font-display text-emerald-400 block">{awayTeam?.name || 'IND'}</span>
              <span className="text-xs text-zinc-400 block font-mono">Visitante</span>
            </div>
          </div>
          
          <div className="mt-4 text-xs text-zinc-500 font-mono">
            {match.undefinedDate || !match.date ? 'Data: Não definido' : formatMatchDate(match.date, false)}
            {match.undefinedTime || !match.time ? ' | Horário: Não definido' : ` às ${match.time}`}
          </div>
        </div>

        {/* Lineups and Highlights */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-zinc-800 bg-[#12141c]">
          
          {/* HOME side lineup & stats */}
          <div className="bg-[#181b24]/50 p-4 rounded-lg border border-zinc-800/60">
            <h3 className="text-xs font-bold font-display text-amber-500 mb-3 uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-4 h-4" /> Jogadores {homeTeam?.name}
            </h3>
            <div className="space-y-2">
              {homeLineup.length === 0 ? (
                <p className="text-xs text-zinc-500 italic">Sem jogadores vinculados</p>
              ) : (
                homeLineup.map((player, index) => {
                  const goals = match.scorers?.find(s => s.playerId === player.id)?.goals || 0;
                  const assists = match.assists?.find(a => a.playerId === player.id)?.assists || 0;
                  const playerStat = match.playerStats?.find(s => s.playerId === player.id);
                  const position = playerStat?.position || '';
                  return (
                    <div key={player.id} className="flex justify-between items-center text-xs border-b border-zinc-800/40 pb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-500 font-mono">#{index + 1}</span>
                        <span className="font-semibold text-zinc-300">{player.name}</span>
                        {position && (
                          <span className="text-[9px] bg-zinc-800/80 text-zinc-400 font-mono font-bold px-1 py-0.5 rounded uppercase tracking-wide">
                            {position}
                          </span>
                        )}
                        {player.role === 'Capitão' && (
                          <span className="text-[10px] bg-amber-500/10 text-amber-500 px-1 rounded font-mono">C</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex gap-1.5">
                          {goals > 0 && (
                            <span className="bg-amber-500/10 text-amber-400 px-1 rounded font-mono text-[10px]" title="Gols">
                              ⚽ {goals}G
                            </span>
                          )}
                          {assists > 0 && (
                            <span className="bg-zinc-800 text-zinc-300 px-1 rounded font-mono text-[10px]" title="Assistências">
                              👟 {assists}A
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* AWAY side lineup & stats */}
          <div className="bg-[#181b24]/50 p-4 rounded-lg border border-zinc-800/60">
            <h3 className="text-xs font-bold font-display text-emerald-400 mb-3 uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-emerald-400" /> Jogadores {awayTeam?.name}
            </h3>
            <div className="space-y-2">
              {awayLineup.length === 0 ? (
                <p className="text-xs text-zinc-500 italic">Sem jogadores vinculados</p>
              ) : (
                awayLineup.map((player, index) => {
                  const goals = match.scorers?.find(s => s.playerId === player.id)?.goals || 0;
                  const assists = match.assists?.find(a => a.playerId === player.id)?.assists || 0;
                  const playerStat = match.playerStats?.find(s => s.playerId === player.id);
                  const position = playerStat?.position || '';
                  return (
                    <div key={player.id} className="flex justify-between items-center text-xs border-b border-zinc-800/40 pb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-500 font-mono">#{index + 1}</span>
                        <span className="font-semibold text-zinc-300">{player.name}</span>
                        {position && (
                          <span className="text-[9px] bg-zinc-800/80 text-zinc-400 font-mono font-bold px-1 py-0.5 rounded uppercase tracking-wide">
                            {position}
                          </span>
                        )}
                        {player.role === 'Capitão' && (
                          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1 rounded font-mono">C</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex gap-1.5">
                          {goals > 0 && (
                            <span className="bg-emerald-500/10 text-emerald-400 px-1 rounded font-mono text-[10px]" title="Gols">
                              ⚽ {goals}G
                            </span>
                          )}
                          {assists > 0 && (
                            <span className="bg-zinc-800 text-zinc-300 px-1 rounded font-mono text-[10px]" title="Assistências">
                              👟 {assists}A
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>

        {/* MVP and Details summary */}
        {mvpPlayer && (
          <div className="mx-6 mt-4 p-3 bg-amber-500/5 border border-amber-500/10 rounded-lg flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Star className="w-5 h-5 text-amber-500 fill-amber-500/30 animate-pulse" />
              <div>
                <span className="text-xs text-zinc-400 block font-mono">Craque do Jogo (MVP)</span>
                <span className="text-sm font-bold text-zinc-100">{mvpPlayer.name} ({players.find(p => p.id === mvpPlayer.id)?.teamId?.toUpperCase() || 'SEM TIME'})</span>
              </div>
            </div>
            <Trophy className="w-6 h-6 text-amber-500" />
          </div>
        )}

        {/* Dynamic Event Timeline from Match Events */}
        {(() => {
          const goalsList = match.goalsList || [];
          const cardsList = match.cardsList || [];
          const subsList = match.subsList || [];
          const hasEvents = goalsList.length > 0 || cardsList.length > 0 || subsList.length > 0;
          if (!hasEvents) return null;

          return (
            <div className="mx-6 mt-4 p-4 bg-[#181b24]/40 border border-zinc-800 rounded-xl space-y-3">
              <h4 className="text-xs font-bold font-mono tracking-widest text-zinc-400 uppercase border-b border-zinc-800/80 pb-2 flex items-center gap-1.5">
                ⏱️ Linha do Tempo de Súmula Oficial
              </h4>
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {[
                  ...goalsList.map(g => ({ ...g, eventType: 'goal' as const })),
                  ...cardsList.map(c => ({ ...c, eventType: 'card' as const })),
                  ...subsList.map(s => ({ ...s, eventType: 'sub' as const }))
                ]
                  .sort((a, b) => a.minute - b.minute)
                  .map((event, idx) => {
                    if (event.eventType === 'goal') {
                      const scorer = players.find(p => p.id === event.scorerId);
                      const assistant = players.find(p => p.id === event.assistantId);
                      return (
                        <div key={idx} className="flex items-center gap-3 text-xs font-mono py-1.5 border-b border-zinc-900/30 last:border-0">
                          <span className="text-amber-500 font-bold w-8 shrink-0">{event.minute}'</span>
                          <span className="text-sm shrink-0">⚽</span>
                          <div className="flex-1">
                            <strong className="text-white uppercase text-[11px]">{scorer?.name || 'Artilheiro'}</strong>
                            {assistant && <span className="text-zinc-500 text-[10px] ml-2">(Assistência: {assistant.name})</span>}
                          </div>
                        </div>
                      );
                    } else if (event.eventType === 'card') {
                      const playerObj = players.find(p => p.id === event.playerId);
                      const isRed = (event as any).type === 'red';
                      return (
                        <div key={idx} className="flex items-center gap-3 text-xs font-mono py-1.5 border-b border-zinc-900/30 last:border-0">
                          <span className="text-amber-500 font-bold w-8 shrink-0">{event.minute}'</span>
                          <span className="text-sm shrink-0">{isRed ? '🟥' : '🟨'}</span>
                          <div className="flex-1">
                            <strong className="text-zinc-200 uppercase text-[11px]">{playerObj?.name || 'Atleta'}</strong>
                            <span className="text-zinc-500 text-[10px] ml-2">{isRed ? 'Cartão Vermelho' : 'Cartão Amarelo'}</span>
                          </div>
                        </div>
                      );
                    } else if (event.eventType === 'sub') {
                      const pOut = players.find(p => p.id === event.playerOutId);
                      const pIn = players.find(p => p.id === event.playerInId);
                      return (
                        <div key={idx} className="flex items-center gap-3 text-xs font-mono py-1.5 border-b border-zinc-900/30 last:border-0">
                          <span className="text-amber-500 font-bold w-8 shrink-0">{event.minute}'</span>
                          <span className="text-sm shrink-0">🔄</span>
                          <div className="flex-1 text-[11px]">
                            <span className="text-zinc-400">Sai </span>
                            <strong className="text-white">{pOut?.name}</strong>
                            <span className="text-zinc-500 mx-1.5">➔</span>
                            <span className="text-zinc-400">Entra </span>
                            <strong className="text-emerald-400">{pIn?.name}</strong>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })}
              </div>
            </div>
          );
        })()}

        {/* Statistics Content Section */}
        <div className="p-6">
          <h4 className="text-xs font-bold font-mono tracking-widest text-zinc-500 uppercase mb-4 text-center">
            Estatísticas Gerais do Jogo
          </h4>
          
          <div className="space-y-4 max-w-2xl mx-auto">
            {renderStatRow("Posse de Bola", stats.posseHome, stats.posseAway, true)}
            {renderStatRow("Laterais", stats.lateraisHome, stats.lateraisAway)}
            {renderStatRow("Escanteios", stats.escanteiosHome, stats.escanteiosAway)}
            {renderStatRow("Tiros de Meta", stats.tirosMetaHome, stats.tirosMetaAway)}
            {renderStatRow("Faltas", stats.faltasHome, stats.faltasAway)}
            {renderStatRow("Penalidades", stats.penalidadesHome, stats.penalidadesAway)}
            {renderStatRow("Impedimentos", stats.impedimentosHome, stats.impedimentosAway)}
            {renderStatRow("Passes", stats.passesHome, stats.passesAway)}
            {renderStatRow("Interceptações", stats.interceptacoesHome, stats.interceptacoesAway)}
            {renderStatRow("Defesas", stats.defesasHome, stats.defesasAway)}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800 bg-[#0d0e12] flex justify-between items-center text-xs text-zinc-500">
          <span className="font-mono">ID: {match.id}</span>
          <button className="flex items-center gap-1.5 hover:text-zinc-300">
            <Share2 className="w-4 h-4" /> Compartilhar Súmula
          </button>
        </div>

      </div>
    </div>
  );
}
