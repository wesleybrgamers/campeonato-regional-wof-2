import React, { useState } from 'react';
import { Search, Trophy, Medal, Star, Shield, ArrowUpRight } from 'lucide-react';
import { Player, Team } from '../types';
import { TeamLogo } from './TeamLogo';

interface PlayersViewProps {
  players: Player[];
  teams: Team[];
  onSelectPlayer: (player: Player) => void;
}

export default function PlayersView({ players, teams, onSelectPlayer }: PlayersViewProps) {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [teamFilter, setTeamFilter] = useState<string>('all');

  // Filter players
  const filteredPlayers = players.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (p.gameId && p.gameId.includes(searchTerm));
    const matchesRole = roleFilter === 'all' || p.role === roleFilter;
    
    let matchesTeam = true;
    if (teamFilter === 'all') matchesTeam = true;
    else if (teamFilter === 'sem-time') matchesTeam = p.teamId === null;
    else matchesTeam = p.teamId === teamFilter;

    return matchesSearch && matchesRole && matchesTeam;
  });

  // Sort players by total goals in league
  const sortedPlayers = [...filteredPlayers].sort((a, b) => b.tournamentStats.goals - a.tournamentStats.goals);

  return (
    <div className="space-y-6 animate-fadeIn" id="players-tab">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-white">Elenco de Atletas</h2>
          <p className="text-xs text-zinc-500 font-mono">Pesquise e consulte todos os jogadores inscritos na liga, suas estatísticas e cargos</p>
        </div>

        {/* Quick metrics */}
        <div className="flex gap-4 bg-[#12141c] p-3 rounded-xl border border-zinc-800/80 font-mono text-[10px]">
          <div>
            <span className="text-zinc-500 block uppercase">Jogadores Ativos</span>
            <span className="text-base font-bold text-emerald-400">{players.length}</span>
          </div>
          <div className="border-l border-zinc-800 pl-4">
            <span className="text-zinc-500 block uppercase">Total de Gols</span>
            <span className="text-base font-bold text-white">
              {players.reduce((acc, p) => acc + (p.tournamentStats.goals || 0), 0)}
            </span>
          </div>
        </div>
      </div>

      {/* Filters bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#12141c]/60 p-4 rounded-xl border border-zinc-800/80">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar por nome ou ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-[#181b24] border border-zinc-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-500 w-full focus:outline-none focus:border-zinc-700"
          />
        </div>

        <div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-[#181b24] border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-300 w-full focus:outline-none focus:border-zinc-700 font-mono"
          >
            <option value="all">Todos os Cargos</option>
            <option value="Admin Master">Admin Master</option>
            <option value="Admin">Admin</option>
            <option value="Capitão">Capitão</option>
            <option value="Membro">Membro</option>
          </select>
        </div>

        <div>
          <select
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            className="bg-[#181b24] border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-300 w-full focus:outline-none focus:border-zinc-700 font-mono"
          >
            <option value="all">Todos os Times</option>
            <option value="sem-time">Sem Time (Avulsos)</option>
            {teams.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Roster Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedPlayers.length === 0 ? (
          <div className="col-span-full bg-[#12141c] border border-zinc-800 rounded-xl p-8 text-center text-zinc-500 italic text-xs font-mono">
            Nenhum jogador encontrado com os filtros atuais.
          </div>
        ) : (
          sortedPlayers.map((player, idx) => {
            const playerTeam = teams.find(t => t.id === player.teamId);
            return (
              <div
                key={player.id}
                onClick={() => onSelectPlayer(player)}
                className="bg-[#12141c] border border-zinc-800 rounded-xl p-4 flex flex-col justify-between hover:border-zinc-700 transition-all cursor-pointer relative overflow-hidden group shadow-md"
              >
                {/* Ranking rank badge */}
                <div className="absolute top-0 right-0 bg-zinc-800/40 text-zinc-500 font-mono text-[9px] px-2.5 py-1 rounded-bl-lg border-l border-b border-zinc-800 group-hover:bg-emerald-500/10 group-hover:text-emerald-400 group-hover:border-emerald-500/20 transition-all">
                  RANK #{idx + 1}
                </div>

                <div className="flex items-center gap-3">
                  <div className="relative">
                    {player.avatar ? (
                      <img 
                        src={player.avatar} 
                        alt={player.name}
                        className="w-12 h-12 rounded-xl object-cover border border-zinc-800 group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-zinc-850 flex items-center justify-center border border-zinc-800 text-zinc-400 font-bold text-base group-hover:scale-105 transition-transform uppercase font-mono">
                        {player.name ? player.name[0] : 'P'}
                      </div>
                    )}
                    {player.role.includes('Admin') && (
                      <span className="absolute -top-1.5 -left-1.5 bg-amber-500 p-0.5 rounded text-black" title="Administrador">
                        <Star className="w-2.5 h-2.5 fill-black" />
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-bold text-white text-xs group-hover:text-emerald-400 transition-colors flex items-center gap-1">
                      {player.name}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[9px] font-mono uppercase text-zinc-500">
                      <span>{player.role}</span>
                      <span>•</span>
                      <span className="text-zinc-400 flex items-center gap-0.5">
                        {playerTeam ? (
                          <div className="flex items-center gap-1 min-w-0 overflow-hidden">
                            <TeamLogo logo={playerTeam.logo} name={playerTeam.name} size="sm" className="w-4 h-4" />
                            <span className="truncate">{playerTeam.name}</span>
                          </div>
                        ) : (
                          '🏃 Sem Time'
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Performance stats mini row */}
                <div className="grid grid-cols-4 gap-2 bg-[#181b24]/40 border border-zinc-800/50 rounded-lg p-2 mt-4 text-center text-[10px] font-mono">
                  <div>
                    <span className="text-zinc-500 block uppercase text-[8px]">VITS</span>
                    <span className="font-bold text-emerald-400">{player.tournamentStats.wins}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block uppercase text-[8px]">GOLS</span>
                    <span className="font-bold text-white">{player.tournamentStats.goals}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block uppercase text-[8px]">ASSIST</span>
                    <span className="font-bold text-sky-400">{player.tournamentStats.assists}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block uppercase text-[8px]">JOGOS</span>
                    <span className="font-bold text-zinc-300">{player.tournamentStats.matches}</span>
                  </div>
                </div>

                {/* Footer details */}
                <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 mt-3 pt-2.5 border-t border-zinc-800/50">
                  <span>ID: {player.gameId || player.id}</span>
                  <span className="text-zinc-400 flex items-center gap-0.5 group-hover:text-white transition-colors">
                    Ficha do Atleta <ArrowUpRight className="w-2.5 h-2.5" />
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
