import { Player, Team, Match, Award, Championship, News, AdminLog } from './types';

export const INITIAL_PLAYERS: Player[] = [];

export const INITIAL_TEAMS: Team[] = [
  {
    id: 'sc',
    name: 'SANTA CATARINA (SC)',
    logo: '',
    captainId: null,
    memberIds: [],
    createdDate: '2026-06-26',
    jogos: 0,
    vitorias: 0,
    empates: 0,
    derrotas: 0,
    gf: 0,
    gc: 0,
    sg: 0,
    rating: 1500
  },
  {
    id: 'rs',
    name: 'RIO GRANDE DO SUL (RS)',
    logo: '',
    captainId: null,
    memberIds: [],
    createdDate: '2026-06-26',
    jogos: 0,
    vitorias: 0,
    empates: 0,
    derrotas: 0,
    gf: 0,
    gc: 0,
    sg: 0,
    rating: 1500
  },
  {
    id: 'pi',
    name: 'PIAUI (PI)',
    logo: '',
    captainId: null,
    memberIds: [],
    createdDate: '2026-06-26',
    jogos: 0,
    vitorias: 0,
    empates: 0,
    derrotas: 0,
    gf: 0,
    gc: 0,
    sg: 0,
    rating: 1500
  },
  {
    id: 'rj',
    name: 'RIO DE JANEIRO (RJ)',
    logo: '',
    captainId: null,
    memberIds: [],
    createdDate: '2026-06-26',
    jogos: 0,
    vitorias: 0,
    empates: 0,
    derrotas: 0,
    gf: 0,
    gc: 0,
    sg: 0,
    rating: 1500
  },
  {
    id: 'go',
    name: 'GOIAS (GO)',
    logo: '',
    captainId: null,
    memberIds: [],
    createdDate: '2026-06-26',
    jogos: 0,
    vitorias: 0,
    empates: 0,
    derrotas: 0,
    gf: 0,
    gc: 0,
    sg: 0,
    rating: 1500
  },
  {
    id: 'mg',
    name: 'MINAS GERAIS (MG)',
    logo: '',
    captainId: null,
    memberIds: [],
    createdDate: '2026-06-26',
    jogos: 0,
    vitorias: 0,
    empates: 0,
    derrotas: 0,
    gf: 0,
    gc: 0,
    sg: 0,
    rating: 1500
  },
  {
    id: 'pr',
    name: 'PARANA (PR)',
    logo: '',
    captainId: null,
    memberIds: [],
    createdDate: '2026-06-26',
    jogos: 0,
    vitorias: 0,
    empates: 0,
    derrotas: 0,
    gf: 0,
    gc: 0,
    sg: 0,
    rating: 1500
  },
  {
    id: 'sp_pimentas',
    name: 'SAO PAULO (SP PIMENTAS)',
    logo: '',
    captainId: null,
    memberIds: [],
    createdDate: '2026-06-26',
    jogos: 0,
    vitorias: 0,
    empates: 0,
    derrotas: 0,
    gf: 0,
    gc: 0,
    sg: 0,
    rating: 1500
  },
  {
    id: 'sp_baixadao',
    name: 'SAO PAULO (SP BAIXADÃO)',
    logo: '',
    captainId: null,
    memberIds: [],
    createdDate: '2026-06-26',
    jogos: 0,
    vitorias: 0,
    empates: 0,
    derrotas: 0,
    gf: 0,
    gc: 0,
    sg: 0,
    rating: 1500
  },
  {
    id: 'sp_ibirapuera',
    name: 'SAO PAULO (SP IBIRAPUERA)',
    logo: '',
    captainId: null,
    memberIds: [],
    createdDate: '2026-06-26',
    jogos: 0,
    vitorias: 0,
    empates: 0,
    derrotas: 0,
    gf: 0,
    gc: 0,
    sg: 0,
    rating: 1500
  }
];

export const INITIAL_AWARDS: Award[] = [];

export const INITIAL_MATCHES: Match[] = [];

export const INITIAL_CHAMPIONSHIPS: Championship[] = [
  {
    id: 'champ_1',
    name: 'Copa dos Campeões 2026',
    logo: '🏆',
    season: 'Temporada 1',
    type: 'points',
    status: 'active',
    rules: 'Pontos corridos simples. Três pontos por vitória, um por empate, zero por derrota.'
  }
];

export const INITIAL_NEWS: News[] = [
  {
    id: 'news_1',
    title: 'Liga de Futebol Virtual é Lançada!',
    image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=600&q=80',
    content: 'Sejam bem-vindos à nossa liga oficial de futebol! Acompanhem os campeonatos, estatísticas, duelos de atletas e notícias em tempo real.',
    authorName: 'Arena Admin',
    date: '2026-06-26 10:00'
  }
];

export const INITIAL_LOGS: AdminLog[] = [
  {
    id: 'log_1',
    adminName: 'SISTEMA',
    adminId: 'sistema',
    action: 'Inicialização da Liga',
    details: 'Liga de futebol virtual iniciada oficialmente com 10 clubes confederados.',
    date: '2026-06-26 09:15'
  }
];

// LocalStorage helpers - only for transient session properties. Primary data is server-side only.
export const loadData = () => {
  const currentUserId = localStorage.getItem('league_current_user') || '';
  const adminMode = localStorage.getItem('league_admin_mode') === 'true';

  return {
    players: INITIAL_PLAYERS,
    teams: INITIAL_TEAMS,
    matches: INITIAL_MATCHES,
    awards: INITIAL_AWARDS,
    championships: INITIAL_CHAMPIONSHIPS,
    news: INITIAL_NEWS,
    adminLogs: INITIAL_LOGS,
    currentUserId,
    adminMode
  };
};

export const saveData = (data: {
  players: Player[];
  teams: Team[];
  matches: Match[];
  awards: Award[];
  championships: Championship[];
  news: News[];
  adminLogs: AdminLog[];
  currentUserId: string;
  adminMode: boolean;
}) => {
  // We strictly do NOT save primary tournament data arrays in localStorage.
  // We only persist the session-specific credentials to keep the user logged in.
  localStorage.setItem('league_current_user', data.currentUserId);
  localStorage.setItem('league_admin_mode', String(data.adminMode));
};

// Auto-updates team statistics based on match history
export const updateTeamStats = (teams: Team[], matches: Match[]): Team[] => {
  // Reset all team stats first
  const updatedTeams = teams.map(team => ({
    ...team,
    jogos: 0,
    vitorias: 0,
    empates: 0,
    derrotas: 0,
    gf: 0,
    gc: 0,
    sg: 0,
    rating: 1000 // Base Rating
  }));

  const finishedMatches = matches.filter(m => m.status === 'finished');

  finishedMatches.forEach(match => {
    const homeTeam = updatedTeams.find(t => t.id === match.homeTeamId);
    const awayTeam = updatedTeams.find(t => t.id === match.awayTeamId);

    if (homeTeam && awayTeam && match.scoreHome !== undefined && match.scoreAway !== undefined) {
      homeTeam.jogos += 1;
      awayTeam.jogos += 1;
      
      homeTeam.gf += match.scoreHome;
      homeTeam.gc += match.scoreAway;
      
      awayTeam.gf += match.scoreAway;
      awayTeam.gc += match.scoreHome;

      if (match.scoreHome > match.scoreAway) {
        homeTeam.vitorias += 1;
        awayTeam.derrotas += 1;
      } else if (match.scoreHome < match.scoreAway) {
        awayTeam.vitorias += 1;
        homeTeam.derrotas += 1;
      } else {
        homeTeam.empates += 1;
        awayTeam.empates += 1;
      }
    }
  });

  // Re-calculate Rating and Saldo de Gols
  return updatedTeams.map(team => {
    const sg = team.gf - team.gc;
    // Calculate Rating: wins give 15, draws give 5, losses subtract 10. Base 1000. Minimum 0.
    const rating = Math.max(0, 1000 + (team.vitorias * 25) + (team.empates * 10) - (team.derrotas * 15));
    return {
      ...team,
      sg,
      rating
    };
  });
};
