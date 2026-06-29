export interface Player {
  id: string;
  name: string;
  role: 'Membro' | 'Capitão' | 'Admin' | 'Admin Master';
  memberSince: string;
  avatar: string;
  mmr?: number;
  level: number;
  isBanned?: boolean;
  promotedBy?: string;
  promotionDate?: string;
  password?: string;
  gameId?: string;
  discord?: string;
  
  // Overall statistics
  matches: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number; // percentage, e.g. 36.2
  
  // Matchmaking Stats
  goals: number;
  assists: number;
  empates: number; // draws in matchmaking
  
  // Tournament statistics
  tournamentStats: {
    goals: number;
    assists: number;
    matches: number;
    wins: number;
    draws: number;
    losses: number;
    titles: number;
    mvps: number;
  };
  
  teamId: string | null; // linked real team, null if "Sem time"
  entryDate?: string; // Date of joining the team
}

export interface Team {
  id: string;
  name: string;
  logo: string;
  captainId: string | null;
  memberIds: string[];
  createdDate: string;
  titles?: number;
  
  // Team statistics
  jogos: number;
  vitorias: number;
  empates: number;
  derrotas: number;
  gf: number; // Gols Feitos
  gc: number; // Gols Contra
  sg: number; // Saldo de Gols (gf - gc)
  rating: number; // Calculated score
}

export interface MatchStats {
  posseHome: number; // e.g. 50
  posseAway: number; // e.g. 50
  lateraisHome: number;
  lateraisAway: number;
  escanteiosHome: number;
  escanteiosAway: number;
  tirosMetaHome: number;
  tirosMetaAway: number;
  faltasHome: number;
  faltasAway: number;
  penalidadesHome: number;
  penalidadesAway: number;
  impedimentosHome: number;
  impedimentosAway: number;
  passesHome: number;
  passesAway: number;
  interceptacoesHome: number;
  interceptacoesAway: number;
  defesasHome: number;
  defesasAway: number;
}

export interface MatchGoal {
  id?: string;
  scorerId: string;
  assistantId?: string;
  minute: number;
}

export interface MatchCard {
  id?: string;
  playerId: string;
  type: 'yellow' | 'red';
  minute: number;
}

export interface MatchSubstitution {
  id?: string;
  playerOutId: string;
  playerInId: string;
  minute: number;
}

export interface MatchPlayerStat {
  playerId: string;
  name: string;
  goals: number;
  assists: number;
  position: string; // posição em campo (e.g. "GK", "DEF", "MID", "FWD")
  teamSide: 'home' | 'away';
}

export interface Match {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  date?: string | null; // YYYY-MM-DD
  time?: string | null; // HH:MM
  undefinedDate?: boolean;
  undefinedTime?: boolean;
  status: 'scheduled' | 'live' | 'finished' | 'pendente' | 'em_andamento' | 'finalizado' | 'cancelado' | 'deletado';
  liveUrl?: string; // Optional URL for streaming
  championshipId?: string; // ID of the championship
  phase?: string; // e.g., "Fase de grupos", "Oitavas", "Quartas", "Semifinal", "Final"
  round?: number; // e.g., Rodada 1, 2, etc.
  referee?: string;
  stadium?: string; // Local
  isWO?: boolean;
  woWinnerTeamId?: string;
  
  // If finished
  scoreHome?: number;
  scoreAway?: number;
  mvpPlayerId?: string;
  
  // Detailed match registries
  goalsList?: MatchGoal[];
  cardsList?: MatchCard[];
  subsList?: MatchSubstitution[];
  
  // Penalties if draw in knockout
  penaltiesHome?: number;
  penaltiesAway?: number;
  hasExtraTime?: boolean;

  // Statistics
  stats?: MatchStats;
  
  // Player contributions in this match (legacy format, but we'll sync with detailed listings)
  scorers?: { playerId: string; goals: number }[];
  assists?: { playerId: string; assists: number }[];
  playerStats?: MatchPlayerStat[];
  
  // Stat image uploaded
  statsImageUrl?: string;
}

export interface Championship {
  id: string;
  name: string;
  logo: string;
  season: string;
  type: 'points' | 'groups' | 'playoffs' | 'mixed'; // Pontos corridos, Grupos, Mata-mata, Misto
  status: 'scheduled' | 'active' | 'finished';
  statusMode?: 'auto' | 'manual'; // Auto recalculates based on matches, manual is locked
  rules?: string;
  phases?: string[];
  table?: any[];
  groups?: { [groupName: string]: string[] }; // group name -> array of team IDs
  groupSettings?: {
    [groupName: string]: {
      qualifiedCount: number;
      relegatedCount: number;
    };
  };
  playoffSettings?: {
    hasSecondLeg: boolean; // Ida e volta
    awayGoalsActive: boolean; // Gol fora opcional
    penaltiesActive: boolean;
  };
}

export interface News {
  id: string;
  title: string;
  image: string;
  content: string;
  authorName: string;
  championshipId?: string;
  date: string;
}

export interface AdminLog {
  id: string;
  adminName: string;
  adminId: string;
  action: string;
  details: string;
  date: string; // YYYY-MM-DD HH:MM
}

export interface Award {
  id: string;
  title: string; // e.g., "Ballon d'Or", "Luva de Ouro", "Jogador Revelação", "Chuteira de Ouro", "Puskas", etc.
  winnerName: string;
  winnerId?: string; // linked player id
  winnerTeam?: string;
  year: string;
  description: string;
  image: string; // emoji or visual
  championshipId?: string;
  season?: string;
}

export function formatMatchDate(dateStr: string | null | undefined, undefinedDate?: boolean): string {
  if (undefinedDate || !dateStr) {
    return 'Não definido';
  }
  // Convert YYYY-MM-DD to DD/MM/YYYY
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  }
  return dateStr;
}

export function formatMatchTime(timeStr: string | null | undefined, undefinedTime?: boolean): string {
  if (undefinedTime || !timeStr) {
    return 'Não definido';
  }
  return timeStr;
}

export function sortMatches(matchesList: Match[]): Match[] {
  const activeMatches = (matchesList || []).filter(
    m => m.status !== 'deletado' && m.status !== 'cancelado'
  );
  return [...activeMatches].sort((a, b) => {
    // 1. Prioritize live matches at the absolute top of lists
    const isLiveA = a.status === 'live' || a.status === 'em_andamento';
    const isLiveB = b.status === 'live' || b.status === 'em_andamento';
    if (isLiveA && !isLiveB) return -1;
    if (isLiveB && !isLiveA) return 1;

    // 2. Defined date first, undefined last
    const hasA = !a.undefinedDate && a.date;
    const hasB = !b.undefinedDate && b.date;
    if (hasA && !hasB) return -1;
    if (!hasA && hasB) return 1;

    if (hasA && hasB) {
      // Both defined - sort chronologically descending (newest / future first)
      const dateA = new Date(`${a.date}T${a.time || '00:00'}`).getTime();
      const dateB = new Date(`${b.date}T${b.time || '00:00'}`).getTime();
      return dateB - dateA;
    }

    // Both undefined - sort by ID or keep order
    return b.id.localeCompare(a.id);
  });
}
