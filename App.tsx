import AdminPanel from './components/AdminPanel';
import AuthScreen from './components/AuthScreen';
import ChampionshipsView from './components/ChampionshipsView';
import DuelosView from './components/DuelosView';
import MatchDetailModal from './components/MatchDetailModal';
import PartidasView from './components/PartidasView';
import PlayerProfileModal from './components/PlayerProfileModal';
import PlayersView from './components/PlayersView';
import ProfileView from './components/ProfileView';
import StatisticsView from './components/StatisticsView';
import SupabaseConfigError from './components/SupabaseConfigError';
import SupabaseDiagnostic from './components/SupabaseDiagnostic';
import { TeamLogo } from './components/TeamLogo';
import React, { useState, useEffect } from 'react';
import { 
  Trophy, Star, Gamepad, ChevronRight, Users, Shield, TrendingUp, 
  Sparkles, Award, Calendar, Clock, Tv, Plus, Edit, Check, Settings, 
  Trash, Camera, Upload, AlertCircle, RefreshCw, X, Play, LogOut, CheckCircle,
  Crown, Newspaper, ClipboardList, History, ArrowLeftRight, UserCheck, UserX, 
  AlertTriangle, Moon, Sun, Bell, MoreVertical, Search, ShieldAlert, Award as AwardIcon, CheckSquare
} from 'lucide-react';

import { 
  Player, Team, Match, Award as AwardType, MatchStats, 
  Championship, News, AdminLog, MatchGoal, MatchCard, MatchSubstitution,
  formatMatchDate, formatMatchTime, sortMatches
} from './types';

import { loadData, saveData, updateTeamStats } from './data';
import { 
  supabase, 
  fetchDataFromSupabase, 
  saveDataToSupabase, 
  isSupabaseConfigured 
} from './lib/supabase';

// ... resto do código continua igual

const autoUpdateChampionshipStatuses = (champs: Championship[], allMatches: Match[]): Championship[] => {
  return champs.map(c => {
    if (c.statusMode === 'manual') {
      return c;
    }
    const champMatches = allMatches.filter(m => m.championshipId === c.id);
    if (champMatches.length === 0) {
      return { ...c, status: 'scheduled', statusMode: 'auto' };
    }
    const allFinished = champMatches.every(m => m.status === 'finished');
    const anyStarted = champMatches.some(m => m.status === 'finished' || m.status === 'live');
    let status: 'scheduled' | 'active' | 'finished' = 'scheduled';
    if (allFinished) {
      status = 'finished';
    } else if (anyStarted) {
      status = 'active';
    }
    return { ...c, status, statusMode: 'auto' };
  });
};

const recalculatePlayerStats = (
  currentPlayers: Player[],
  allMatches: Match[],
  currentChampionships: Championship[] = [],
  currentTeams: Team[] = [],
  currentAwards: AwardType[] = []
): Player[] => {
  const finishedMatches = allMatches.filter(m => m.status === 'finished');

  // Compute championship winner teams if we want to dynamically calculate titles
  const finishedChamps = currentChampionships.filter(c => c.status === 'finished');
  const teamTitles: { [teamId: string]: number } = {};
  
  const getChampionshipWinnerId = (c: Championship, matchesList: Match[], teamsList: Team[]): string | null => {
    const champMatches = matchesList.filter(m => m.championshipId === c.id);
    
    if (c.type === 'playoffs' || c.type === 'mixed') {
      // Find final match
      const finalMatch = champMatches.find(m => 
        m.status === 'finished' && 
        (m.phase?.toLowerCase().includes('final') || m.phase?.toLowerCase() === 'final')
      );
      if (finalMatch) {
        const scoreHome = finalMatch.scoreHome || 0;
        const scoreAway = finalMatch.scoreAway || 0;
        if (scoreHome > scoreAway) {
          return finalMatch.homeTeamId;
        } else if (scoreAway > scoreHome) {
          return finalMatch.awayTeamId;
        } else {
          // Check penalties
          const penHome = finalMatch.penaltiesHome || 0;
          const penAway = finalMatch.penaltiesAway || 0;
          if (penHome > penAway) return finalMatch.homeTeamId;
          if (penAway > penHome) return finalMatch.awayTeamId;
          return finalMatch.homeTeamId; // fallback
        }
      }
    }

    // Points-based or groups standings
    if (teamsList.length === 0) return null;
    const standings = teamsList.map(team => {
      let pts = 0;
      let sg = 0;
      let gp = 0;
      
      const teamMatches = champMatches.filter(m => 
        m.status === 'finished' && 
        (m.homeTeamId === team.id || m.awayTeamId === team.id)
      );
      
      teamMatches.forEach(m => {
        const isHome = m.homeTeamId === team.id;
        const scoreH = m.scoreHome || 0;
        const scoreA = m.scoreAway || 0;
        
        if (isHome) {
          gp += scoreH;
          sg += (scoreH - scoreA);
          if (scoreH > scoreA) pts += 3;
          else if (scoreH === scoreA) pts += 1;
        } else {
          gp += scoreA;
          sg += (scoreA - scoreH);
          if (scoreA > scoreH) pts += 3;
          else if (scoreA === scoreH) pts += 1;
        }
      });
      
      return { id: team.id, pts, sg, gp, name: team.name };
    });

    standings.sort((a, b) => {
      if (b.pts !== a.pts) return b.pts - a.pts;
      if (b.sg !== a.sg) return b.sg - a.sg;
      if (b.gp !== a.gp) return b.gp - a.gp;
      return a.name.localeCompare(b.name);
    });

    return standings.length > 0 ? standings[0].id : null;
  };

  if (currentChampionships.length > 0 && currentTeams.length > 0) {
    finishedChamps.forEach(c => {
      const winnerTeamId = getChampionshipWinnerId(c, allMatches, currentTeams);
      if (winnerTeamId) {
        teamTitles[winnerTeamId] = (teamTitles[winnerTeamId] || 0) + 1;
      }
    });
  }

  return currentPlayers.map(player => {
    let goals = 0;
    let assists = 0;
    let mvps = 0;
    let matchesCount = 0;
    let winsCount = 0;
    let drawsCount = 0;
    let lossesCount = 0;

    finishedMatches.forEach(m => {
      // 1. Calculate goals & assists
      let matchGoals = 0;
      let matchAssists = 0;
      if (m.goalsList && m.goalsList.length > 0) {
        matchGoals = m.goalsList.filter(g => g.scorerId === player.id).length;
        matchAssists = m.goalsList.filter(g => g.assistantId === player.id).length;
      } else {
        matchGoals = m.scorers?.find(s => s.playerId === player.id)?.goals || 0;
        matchAssists = m.assists?.find(a => a.playerId === player.id)?.assists || 0;
      }
      goals += matchGoals;
      assists += matchAssists;

      // 2. Calculate MVPs
      if (m.mvpPlayerId === player.id) {
        mvps += 1;
      }

      // 3. Determine participation
      const isHome = m.homeTeamId === player.teamId;
      const isAway = m.awayTeamId === player.teamId;
      const tookAction = (
        (m.goalsList?.some(g => g.scorerId === player.id || g.assistantId === player.id)) ||
        (m.scorers?.some(s => s.playerId === player.id)) ||
        (m.assists?.some(a => a.playerId === player.id)) ||
        m.mvpPlayerId === player.id ||
        (m.cardsList?.some(c => c.playerId === player.id))
      );
      const participated = (player.teamId && (isHome || isAway)) || tookAction;

      if (participated) {
        matchesCount += 1;
        
        if (m.isWO) {
          const isWinner = player.teamId === m.woWinnerTeamId;
          if (isWinner) {
            winsCount += 1;
          } else {
            lossesCount += 1;
          }
        } else {
          const scoreHome = m.scoreHome || 0;
          const scoreAway = m.scoreAway || 0;

          if (scoreHome === scoreAway) {
            drawsCount += 1;
          } else {
            const playerTeamIsHome = player.teamId === m.homeTeamId;
            const won = (playerTeamIsHome && scoreHome > scoreAway) || (!playerTeamIsHome && scoreAway > scoreHome);
            if (won) {
              winsCount += 1;
            } else {
              lossesCount += 1;
            }
          }
        }
      }
    });

    const winRate = matchesCount > 0 ? Math.round((winsCount / matchesCount) * 1000) / 10 : 0;

    // 4. Calculate titles
    const playerTeamTitles = player.teamId ? (teamTitles[player.teamId] || 0) : 0;
    const playerAwardsTitles = currentAwards.filter(a => 
      a.winnerId === player.id && 
      (a.title.toLowerCase().includes('campeão') || 
       a.title.toLowerCase().includes('título') || 
       a.title.toLowerCase().includes('champion'))
    ).length;
    const titlesCount = playerTeamTitles + playerAwardsTitles;

    return {
      ...player,
      matches: matchesCount,
      wins: winsCount,
      losses: lossesCount,
      draws: drawsCount,
      empates: drawsCount,
      winRate,
      goals,
      assists,
      tournamentStats: {
        goals,
        assists,
        matches: matchesCount,
        wins: winsCount,
        draws: drawsCount,
        losses: lossesCount,
        titles: titlesCount,
        mvps: mvps
      }
    };
  });
};

export default function App() {
  // App-wide state
  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [awards, setAwards] = useState<AwardType[]>([]);
  const [championships, setChampionships] = useState<Championship[]>([]);
  const [newsList, setNewsList] = useState<News[]>([]);
  const [adminLogs, setAdminLogs] = useState<AdminLog[]>([]);

  // Bypass state for unconfigured Supabase variables on Netlify production
  const [bypassErrorScreen, setBypassErrorScreen] = useState<boolean>(() => {
    return localStorage.getItem('bypass_supabase_error_screen') === 'true';
  });

  // Auth states
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('league_is_logged_in') === 'true';
  });
  const [showUserMenu, setShowUserMenu] = useState<boolean>(false);

  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    return localStorage.getItem('league_current_user') || '';
  });
  const [adminMode, setAdminMode] = useState<boolean>(false);

  // Navigation tabs - aligned to header
  const [activeTab, setActiveTab] = useState<'inicio' | 'campeonatos' | 'partidas' | 'times' | 'jogadores' | 'estatisticas' | 'duelos' | 'noticias' | 'meu-time' | 'meu-perfil' | 'admin'>('inicio');

  // Sub-tabs in Admin Panel (Aba 1-8)
  const [activeAdminSubTab, setActiveAdminSubTab] = useState<'dashboard' | 'admins' | 'users' | 'teams' | 'championships' | 'matches' | 'awards' | 'news' | 'logs'>('dashboard');

  // Selected details
  const [selectedChampionshipId, setSelectedChampionshipId] = useState<string>('champ_1');
  const [selectedTeamIdForDetail, setSelectedTeamIdForDetail] = useState<string | null>(null);

  // Modal / overlay states
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

  // Admin match form states
  const [showAddMatchModal, setShowAddMatchModal] = useState<boolean>(false);
  const [showFinishMatchModal, setShowFinishMatchModal] = useState<boolean>(false);
  const [finishingMatch, setFinishingMatch] = useState<Match | null>(null);
  
  // Create / Edit scheduled match state
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);
  const [matchHomeTeam, setMatchHomeTeam] = useState<string>('');
  const [matchAwayTeam, setMatchAwayTeam] = useState<string>('');
  const [matchDate, setMatchDate] = useState<string>('');
  const [matchTime, setMatchTime] = useState<string>('');
  const [matchLiveUrl, setMatchLiveUrl] = useState<string>('');
  const [matchChampId, setMatchChampId] = useState<string>('champ_1');
  const [matchPhase, setMatchPhase] = useState<string>('Fase de grupos');
  const [matchRound, setMatchRound] = useState<number>(1);
  const [matchReferee, setMatchReferee] = useState<string>('');
  const [matchStadium, setMatchStadium] = useState<string>('');

  // Dynamic fields sub-states for match scheduling/editing
  const [matchGroup, setMatchGroup] = useState<string>('');
  const [playoffPhase, setPlayoffPhase] = useState<string>('Quartas de final');
  const [playoffType, setPlayoffType] = useState<'single' | 'two_legs'>('single');
  const [playoffLeg, setPlayoffLeg] = useState<'Ida' | 'Volta'>('Ida');
  const [matchMixedSubMode, setMatchMixedSubMode] = useState<'groups' | 'playoffs'>('groups');

  // Finish Match manual stats state
  const [scoreHome, setScoreHome] = useState<number>(0);
  const [scoreAway, setScoreAway] = useState<number>(0);
  const [mvpPlayerId, setMvpPlayerId] = useState<string>('');
  const [matchScorers, setMatchScorers] = useState<{ playerId: string; goals: number }[]>([]);
  const [matchAssists, setMatchAssists] = useState<{ playerId: string; assists: number }[]>([]);
  
  // Detailed Match event states (Aba 5)
  const [detailedGoals, setDetailedGoals] = useState<MatchGoal[]>([]);
  const [detailedCards, setDetailedCards] = useState<MatchCard[]>([]);
  const [detailedSubs, setDetailedSubs] = useState<MatchSubstitution[]>([]);
  const [hasExtraTime, setHasExtraTime] = useState<boolean>(false);
  const [penaltiesHome, setPenaltiesHome] = useState<number>(0);
  const [penaltiesAway, setPenaltiesAway] = useState<number>(0);

  // Temp event fields
  const [tempGoalScorer, setTempGoalScorer] = useState<string>('');
  const [tempGoalAssistant, setTempGoalAssistant] = useState<string>('');
  const [tempGoalMinute, setTempGoalMinute] = useState<number>(10);
  const [tempCardPlayer, setTempCardPlayer] = useState<string>('');
  const [tempCardType, setTempCardType] = useState<'yellow' | 'red'>('yellow');
  const [tempCardMinute, setTempCardMinute] = useState<number>(10);
  const [tempSubOut, setTempSubOut] = useState<string>('');
  const [tempSubIn, setTempSubIn] = useState<string>('');
  const [tempSubMinute, setTempSubMinute] = useState<number>(45);

  // Match stats object being filled
  const [gameStats, setGameStats] = useState<MatchStats>({
    posseHome: 50, posseAway: 50,
    lateraisHome: 10, lateraisAway: 10,
    escanteiosHome: 5, escanteiosAway: 5,
    tirosMetaHome: 8, tirosMetaAway: 8,
    faltasHome: 6, faltasAway: 6,
    penalidadesHome: 0, penalidadesAway: 0,
    impedimentosHome: 2, impedimentosAway: 2,
    passesHome: 150, passesAway: 150,
    interceptacoesHome: 12, interceptacoesAway: 12,
    defesasHome: 4, defesasAway: 4
  });

  const [isParsingImage, setIsParsingImage] = useState<boolean>(false);
  const [parsingMessage, setParsingMessage] = useState<string>('');

  // Profile management
  const [newAvatarUrl, setNewAvatarUrl] = useState<string>('');
  const [invitePlayerId, setInvitePlayerId] = useState<string>('');
  const [inviteTeamId, setInviteTeamId] = useState<string>('');

  // Championship form states
  const [newChampName, setNewChampName] = useState<string>('');
  const [newChampLogo, setNewChampLogo] = useState<string>('🏆');
  const [newChampSeason, setNewChampSeason] = useState<string>('Temporada 1');
  const [newChampType, setNewChampType] = useState<'points' | 'groups' | 'playoffs' | 'mixed'>('points');
  const [newChampRules, setNewChampRules] = useState<string>('');
  const [editingChampionship, setEditingChampionship] = useState<Championship | null>(null);

  // News form states
  const [newNewsTitle, setNewNewsTitle] = useState<string>('');
  const [newNewsImage, setNewNewsImage] = useState<string>('');
  const [newNewsContent, setNewNewsContent] = useState<string>('');
  const [newNewsChampId, setNewNewsChampId] = useState<string>('');
  const [editingNews, setEditingNews] = useState<News | null>(null);

  // Awards allocation states
  const [selectedAwardTitle, setSelectedAwardTitle] = useState<string>("Ballon d'Or");
  const [awardWinnerName, setAwardWinnerName] = useState<string>('');
  const [awardWinnerTeam, setAwardWinnerTeam] = useState<string>('');
  const [awardYear, setAwardYear] = useState<string>('2026');
  const [awardDescription, setAwardDescription] = useState<string>('');
  const [awardChampionshipId, setAwardChampionshipId] = useState<string>('');
  const [awardSeason, setAwardSeason] = useState<string>('Temporada 1');

  // Edit Roster/Player and Team states
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);
  const [editingPlayerName, setEditingPlayerName] = useState<string>('');
  const [editingPlayerRole, setEditingPlayerRole] = useState<'Membro' | 'Capitão' | 'Admin' | 'Admin Master'>('Membro');
  const [editingPlayerTeamId, setEditingPlayerTeamId] = useState<string | null>(null);

  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [editingTeamName, setEditingTeamName] = useState<string>('');
  const [editingTeamLogo, setEditingTeamLogo] = useState<string>('🛡️');
  const [editingTeamCaptain, setEditingTeamCaptain] = useState<string | null>(null);

  // Detailed manual match register modal trigger
  const [registerResultMatchId, setRegisterResultMatchId] = useState<string | null>(null);
  const [manualMatchHomeScore, setManualMatchHomeScore] = useState<number>(0);
  const [manualMatchAwayScore, setManualMatchAwayScore] = useState<number>(0);
  const [manualMatchMvp, setManualMatchMvp] = useState<string>('');

  // Test connection Supabase to validate deploy as requested
  useEffect(() => {
    if (isSupabaseConfigured) {
      const testConn = async () => {
        try {
          const { data, error } = await supabase.from('championships').select('*');
          console.log('Teste de conexão Supabase (championships):', data, error);
        } catch (err) {
          console.error('Erro ao executar o teste de conexão do Supabase:', err);
        }
      };
      testConn();
    }
  }, []);

 const fetchDBData = async () => {
  try {
    if (isSupabaseConfigured && supabase) {
      console.log("🔄 Carregando dados do Supabase...");
      const remoteData = await fetchDataFromSupabase();
      
      const cleanPlayers = recalculatePlayerStats(
        remoteData.players || [],
        remoteData.matches || [],
        remoteData.championships || [],
        remoteData.teams || [],
        remoteData.awards || []
      );
      const cleanTeams = updateTeamStats(remoteData.teams || [], remoteData.matches || []);

      setPlayers(cleanPlayers);
      setTeams(cleanTeams);
      setMatches(remoteData.matches || []);
      setAwards(remoteData.awards || []);
      setChampionships(remoteData.championships || []);
      setNewsList(remoteData.news || []);
      setAdminLogs(remoteData.adminLogs || []);
      
      const currentUserIdFromLS = localStorage.getItem('league_current_user') || 'wesley';
      setCurrentUserId(currentUserIdFromLS);
      
      const user = cleanPlayers.find(p => p.id === currentUserIdFromLS);
      setAdminMode(user ? (user.role === 'Admin' || user.role === 'Admin Master') : false);
    } else {
      // Fallback local
      console.warn("⚠️ Supabase não configurado. Usando localStorage.");
      const loaded = loadData();
      const cleanPlayers = recalculatePlayerStats(
        loaded.players,
        loaded.matches,
        loaded.championships || [],
        loaded.teams,
        loaded.awards
      );
      const cleanTeams = updateTeamStats(loaded.teams, loaded.matches);

      setPlayers(cleanPlayers);
      setTeams(cleanTeams);
      setMatches(loaded.matches);
      setAwards(loaded.awards);
      setChampionships(loaded.championships || []);
      setNewsList(loaded.news || []);
      setAdminLogs(loaded.adminLogs || []);
      setCurrentUserId(loaded.currentUserId);
      const user = cleanPlayers.find(p => p.id === loaded.currentUserId);
      setAdminMode(user ? (user.role === 'Admin' || user.role === 'Admin Master') : false);
    }
  } catch (err) {
    console.error("Erro ao carregar do Supabase:", err);
    // Fallback local em caso de erro
    const loaded = loadData();
    const cleanPlayers = recalculatePlayerStats(
      loaded.players,
      loaded.matches,
      loaded.championships || [],
      loaded.teams,
      loaded.awards
    );
    const cleanTeams = updateTeamStats(loaded.teams, loaded.matches);

    setPlayers(cleanPlayers);
    setTeams(cleanTeams);
    setMatches(loaded.matches);
    setAwards(loaded.awards);
    setChampionships(loaded.championships || []);
    setNewsList(loaded.news || []);
    setAdminLogs(loaded.adminLogs || []);
    setCurrentUserId(loaded.currentUserId);
    const user = cleanPlayers.find(p => p.id === loaded.currentUserId);
    setAdminMode(user ? (user.role === 'Admin' || user.role === 'Admin Master') : false);
  }
};

  useEffect(() => {
    fetchDBData();
  }, []);

  // Sync to database and local storage backup cache
const handlePersist = async (
  newPlayers: Player[],
  newTeams: Team[],
  newMatches: Match[],
  newAwards: AwardType[],
  newUserId: string = currentUserId,
  newAdmin: boolean = adminMode,
  newChampionships: Championship[] = championships,
  newNewsList: News[] = newsList,
  newAdminLogs: AdminLog[] = adminLogs,
  deletedIds: any = {}
) => {
  try {
    const updatedChamps = autoUpdateChampionshipStatuses(newChampionships, newMatches);
    const cleanPlayers = recalculatePlayerStats(newPlayers, newMatches, updatedChamps, newTeams, newAwards);
    const cleanTeams = updateTeamStats(newTeams, newMatches);

    // Atualiza estado da aplicação
    setPlayers(cleanPlayers);
    setTeams(cleanTeams);
    setMatches(newMatches);
    setAwards(newAwards);
    setChampionships(updatedChamps);
    setNewsList(newNewsList);
    setAdminLogs(newAdminLogs);
    setCurrentUserId(newUserId);
    setAdminMode(newAdmin);

    // Salva credenciais de login
    localStorage.setItem('league_current_user', newUserId);
    localStorage.setItem('league_admin_mode', String(newAdmin));

    // ===================== SUPABASE =====================
    if (isSupabaseConfigured && supabase) {
      await saveDataToSupabase({
        players: cleanPlayers,
        teams: cleanTeams,
        matches: newMatches,
        awards: newAwards,
        championships: updatedChamps,
        news: newNewsList,
        adminLogs: newAdminLogs,
      }, deletedIds);
      console.log("✅ Tudo salvo no Supabase com sucesso");
    }
  } catch (err) {
    console.error("❌ Erro geral no handlePersist:", err);
  }
};

  // Auth logic
  const handleLogin = async (username: string, passwordAttempt: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password: passwordAttempt })
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Credenciais inválidas.' };
      }

      const token = data.token;
      const user = data.user;

      localStorage.setItem('league_is_logged_in', 'true');
      localStorage.setItem('league_current_user', user.id);
      localStorage.setItem('league_admin_mode', String(user.role === 'Admin' || user.role === 'Admin Master'));
      localStorage.setItem('league_session_token', token);

      setCurrentUserId(user.id);
      setAdminMode(user.role === 'Admin' || user.role === 'Admin Master');
      setIsLoggedIn(true);
	  
	  useEffect(() => {
  const savedLogin = localStorage.getItem('league_is_logged_in');
  const savedUserId = localStorage.getItem('league_current_user');
  const savedAdmin = localStorage.getItem('league_admin_mode');

  if (savedLogin === 'true' && savedUserId) {
    setIsLoggedIn(true);
    setCurrentUserId(savedUserId);
    setAdminMode(savedAdmin === 'true');
  }
}, []);
	  

      // Re-load app data to fetch updated/stripped player roles and details
      const dataRes = await fetch('/api/data');
      if (dataRes.ok) {
        const loaded = await dataRes.json();
        const cleanPlayers = recalculatePlayerStats(
          loaded.players || [],
          loaded.matches || [],
          loaded.championships || [],
          loaded.teams || [],
          loaded.awards || []
        );
        setPlayers(cleanPlayers);
      }

      return { success: true };
    } catch (err) {
      console.warn('API login failed, attempting local/Supabase login fallback:', err);
      // Client-side authentication fallback for Netlify static deployments
      const normUsername = username.trim().toLowerCase();
      const matched = players.find(p => p.id === normUsername || p.name.toLowerCase() === normUsername);
      if (!matched) {
        return { success: false, error: 'Usuário não encontrado! Por favor, cadastre-se primeiro.' };
      }

      // Claim existing seeded account if it does not have a password
      if (!matched.password) {
        const hasAdminMaster = players.some(p => p.role === 'Admin Master' && p.password);
        const isFirstAdminMaster = !hasAdminMaster;
        const finalRole = isFirstAdminMaster ? 'Admin Master' : matched.role;

        const updatedPlayers = players.map(p => {
          if (p.id === matched.id) {
            return { 
              ...p, 
              password: passwordAttempt,
              role: finalRole
            };
          }
          return p;
        });

        localStorage.setItem('league_is_logged_in', 'true');
        localStorage.setItem('league_current_user', matched.id);
        localStorage.setItem('league_admin_mode', String(finalRole === 'Admin' || finalRole === 'Admin Master'));
        localStorage.setItem('league_session_token', 'local_session_' + matched.id);

        setCurrentUserId(matched.id);
        setAdminMode(finalRole === 'Admin' || finalRole === 'Admin Master');
        setIsLoggedIn(true);

        // Persist change
        await handlePersist(updatedPlayers, teams, matches, awards, matched.id, finalRole === 'Admin' || finalRole === 'Admin Master');
        return { success: true };
      }

      if (matched.password !== passwordAttempt) {
        return { success: false, error: 'Senha incorreta! Tente novamente.' };
      }

      localStorage.setItem('league_is_logged_in', 'true');
      localStorage.setItem('league_current_user', matched.id);
      localStorage.setItem('league_admin_mode', String(matched.role === 'Admin' || matched.role === 'Admin Master'));
      localStorage.setItem('league_session_token', 'local_session_' + matched.id);

      setCurrentUserId(matched.id);
      setAdminMode(matched.role === 'Admin' || matched.role === 'Admin Master');
      setIsLoggedIn(true);

      return { success: true };
    }
  };

  const handleRegister = async (username: string, passwordAttempt: string, gameId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password: passwordAttempt, gameId })
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Erro ao realizar cadastro.' };
      }

      const token = data.token;
      const user = data.user;

      localStorage.setItem('league_is_logged_in', 'true');
      localStorage.setItem('league_current_user', user.id);
      localStorage.setItem('league_admin_mode', String(user.role === 'Admin' || user.role === 'Admin Master'));
      localStorage.setItem('league_session_token', token);

      setCurrentUserId(user.id);
      setAdminMode(user.role === 'Admin' || user.role === 'Admin Master');
      setIsLoggedIn(true);

      // Re-load app data to fetch updated/stripped player roles and details
      const dataRes = await fetch('/api/data');
      if (dataRes.ok) {
        const loaded = await dataRes.json();
        const cleanPlayers = recalculatePlayerStats(
          loaded.players || [],
          loaded.matches || [],
          loaded.championships || [],
          loaded.teams || [],
          loaded.awards || []
        );
        setPlayers(cleanPlayers);
      }

      return { success: true };
    } catch (err) {
      console.warn('API register failed, attempting local/Supabase register fallback:', err);
      // Client-side registration fallback for Netlify static deployments
      const normUsername = username.trim().toLowerCase();
      const exists = players.some(p => p.id === normUsername || p.name.toLowerCase() === normUsername);
      if (exists) {
        return { success: false, error: 'Nome de usuário ou ID já cadastrado.' };
      }

      const hasAdminMaster = players.some(p => p.role === 'Admin Master' && p.password);
      const isFirstAdminMaster = !hasAdminMaster;
      const finalRole: Player['role'] = isFirstAdminMaster ? 'Admin Master' : 'Membro';

      const newPlayer: Player = {
        id: normUsername,
        name: username.trim(),
        role: finalRole,
        memberSince: 'junho de 2026',
        avatar: '',
        level: 1,
        password: passwordAttempt,
        gameId: gameId.trim(),
        matches: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        winRate: 0,
        goals: 0,
        assists: 0,
        empates: 0,
        tournamentStats: {
          goals: 0,
          assists: 0,
          matches: 0,
          wins: 0,
          draws: 0,
          losses: 0,
          titles: 0,
          mvps: 0
        },
        teamId: null
      };

      const updatedPlayers = [...players, newPlayer];
      
      const isAdmin = (finalRole as string) === 'Admin' || finalRole === 'Admin Master';

      localStorage.setItem('league_is_logged_in', 'true');
      localStorage.setItem('league_current_user', newPlayer.id);
      localStorage.setItem('league_admin_mode', String(isAdmin));
      localStorage.setItem('league_session_token', 'local_session_' + newPlayer.id);

      setCurrentUserId(newPlayer.id);
      setAdminMode(isAdmin);
      setIsLoggedIn(true);

      // Persist state
      await handlePersist(updatedPlayers, teams, matches, awards, newPlayer.id, isAdmin);
      return { success: true };
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('league_is_logged_in');
    localStorage.removeItem('league_current_user');
    localStorage.removeItem('league_admin_mode');
    localStorage.removeItem('league_session_token');
    setCurrentUserId('');
    setAdminMode(false);
    setActiveTab('inicio');
    setShowUserMenu(false);
  };

  // Helper to log administrative actions
  const logAdminAction = (action: string, details: string, currentPlayersList = players, currentLogs = adminLogs) => {
    const admin = currentPlayersList.find(p => p.id === currentUserId) || { name: 'ADMINISTRADOR', id: 'admin' };
    const newLog: AdminLog = {
      id: `log_${Date.now()}`,
      adminName: admin.name,
      adminId: admin.id,
      action,
      details,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    const updatedLogs = [newLog, ...currentLogs];
    setAdminLogs(updatedLogs);
    return updatedLogs;
  };

  // Admin login states
  const [showAdminLoginModal, setShowAdminLoginModal] = useState<boolean>(false);
  const [passwordAttempt, setPasswordAttempt] = useState<string>('');
  const [pendingAdminUserId, setPendingAdminUserId] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string>('');

  const handleUserSelect = (targetId: string) => {
    const targetUser = players.find(p => p.id === targetId);
    if (targetUser && (targetUser.role === 'Admin' || targetUser.role === 'Admin Master')) {
      setPendingAdminUserId(targetId);
      setPasswordAttempt('');
      setLoginError('');
      setShowAdminLoginModal(true);
    } else {
      handlePersist(players, teams, matches, awards, targetId, false, championships, newsList, adminLogs);
      if (activeTab === 'admin') {
        setActiveTab('inicio');
      }
    }
  };

  const handleAdminLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordAttempt === '1234' || passwordAttempt === 'admin') {
      if (pendingAdminUserId) {
        handlePersist(players, teams, matches, awards, pendingAdminUserId, true, championships, newsList, adminLogs);
        setShowAdminLoginModal(false);
        setPendingAdminUserId(null);
        setPasswordAttempt('');
      }
    } else {
      setLoginError('Senha incorreta! Use "admin" ou "1234".');
    }
  };

  const currentUser = players.find(p => p.id === currentUserId) || players[0] || {
    id: 'unknown',
    name: 'Desconhecido',
    role: 'Membro',
    avatar: '',
    level: 1,
    tournamentStats: { goals: 0, assists: 0, matches: 0, wins: 0, draws: 0, losses: 0, titles: 0, mvps: 0 },
    password: '',
    gameId: ''
  } as Player;

  // Change Profile Picture handler
  const handleAvatarChange = (base64OrUrl: string) => {
    const updatedPlayers = players.map(p => {
      if (p.id === currentUserId) {
        return { ...p, avatar: base64OrUrl };
      }
      return p;
    });
    handlePersist(updatedPlayers, teams, matches, awards);
    setNewAvatarUrl('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          handleAvatarChange(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateWofId = async (newWofId: string): Promise<{ success: boolean; error?: string }> => {
    const trimmedId = newWofId.trim();
    if (!trimmedId) {
      return { success: false, error: 'O ID WOF não pode ser vazio.' };
    }
    if (!/^[a-zA-Z0-9]+$/.test(trimmedId)) {
      return { success: false, error: 'O ID WOF deve conter apenas letras e números.' };
    }
    // Check duplicate
    const duplicate = players.find(p => p.id !== currentUserId && p.gameId === trimmedId);
    if (duplicate) {
      return { success: false, error: `Este ID WOF já está em uso pelo atleta ${duplicate.name}.` };
    }

    const updatedPlayers = players.map(p => {
      if (p.id === currentUserId) {
        return { ...p, gameId: trimmedId };
      }
      return p;
    });

    try {
      await handlePersist(updatedPlayers, teams, matches, awards, currentUserId, adminMode, championships, newsList, adminLogs);
      return { success: true };
    } catch (err: any) {
      console.error('Error saving WOF ID:', err);
      return { success: false, error: 'Erro ao salvar alteração no servidor.' };
    }
  };

  const handleAdminUpdateWofId = async (targetUserId: string, newWofId: string): Promise<{ success: boolean; error?: string }> => {
    const trimmedId = newWofId.trim();
    if (!trimmedId) {
      return { success: false, error: 'O ID WOF não pode ser vazio.' };
    }
    if (!/^[a-zA-Z0-9]+$/.test(trimmedId)) {
      return { success: false, error: 'O ID WOF deve conter apenas letras e números.' };
    }
    // Check duplicate
    const duplicate = players.find(p => p.id !== targetUserId && p.gameId === trimmedId);
    if (duplicate) {
      return { success: false, error: `Este ID WOF já está em uso pelo atleta ${duplicate.name}.` };
    }

    const targetUser = players.find(p => p.id === targetUserId);
    if (!targetUser) {
      return { success: false, error: 'Usuário não encontrado.' };
    }

    const oldWof = targetUser.gameId || 'Vazio';

    const updatedPlayers = players.map(p => {
      if (p.id === targetUserId) {
        return { ...p, gameId: trimmedId };
      }
      return p;
    });

    const currentLogs = logAdminAction(
      'Editar ID WOF', 
      `Admin ${players.find(p => p.id === currentUserId)?.name || 'ADMINISTRADOR'} alterou WOF ID de User ${targetUser.name} de ${oldWof} para ${trimmedId}`,
      updatedPlayers,
      adminLogs
    );

    try {
      await handlePersist(updatedPlayers, teams, matches, awards, currentUserId, adminMode, championships, newsList, currentLogs);
      return { success: true };
    } catch (err: any) {
      console.error('Error admin saving WOF ID:', err);
      return { success: false, error: 'Erro ao salvar alteração no servidor.' };
    }
  };

  // Create scheduled match
  const handleSaveMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchHomeTeam || !matchAwayTeam || !matchDate || !matchTime) return;
    if (matchHomeTeam === matchAwayTeam) {
      alert('Os times mandante e visitante devem ser diferentes!');
      return;
    }

    const selectedChamp = championships.find(c => c.id === matchChampId);
    let finalPhase = 'Fase de grupos';
    let finalRound = matchRound;

    if (selectedChamp) {
      if (selectedChamp.type === 'points') {
        finalPhase = 'Pontos corridos';
      } else if (selectedChamp.type === 'groups') {
        finalPhase = matchGroup || 'Fase de grupos';
      } else if (selectedChamp.type === 'playoffs') {
        if (playoffType === 'single') {
          finalPhase = playoffPhase;
        } else {
          finalPhase = `${playoffPhase} - ${playoffLeg}`;
        }
        finalRound = 1;
      } else if (selectedChamp.type === 'mixed') {
        if (matchMixedSubMode === 'groups') {
          finalPhase = matchGroup || 'Fase de grupos';
        } else {
          if (playoffType === 'single') {
            finalPhase = playoffPhase;
          } else {
            finalPhase = `${playoffPhase} - ${playoffLeg}`;
          }
          finalRound = 1;
        }
      }
    }

    let updatedMatches = [...matches];
    if (editingMatch) {
      updatedMatches = matches.map(m => {
        if (m.id === editingMatch.id) {
          return {
            ...m,
            homeTeamId: matchHomeTeam,
            awayTeamId: matchAwayTeam,
            date: matchDate,
            time: matchTime,
            liveUrl: matchLiveUrl || undefined,
            championshipId: matchChampId || undefined,
            phase: finalPhase || undefined,
            round: Number(finalRound) || undefined,
            referee: matchReferee || undefined,
            stadium: matchStadium || undefined
          };
        }
        return m;
      });
      const currentLogs = logAdminAction('Editar partida', `Editou os detalhes da partida agendada entre ${teams.find(t => t.id === matchHomeTeam)?.name} e ${teams.find(t => t.id === matchAwayTeam)?.name}`, players, adminLogs);
      handlePersist(players, teams, updatedMatches, awards, currentUserId, adminMode, championships, newsList, currentLogs);
      setEditingMatch(null);
    } else {
      const newMatch: Match = {
        id: `match_${Date.now()}`,
        homeTeamId: matchHomeTeam,
        awayTeamId: matchAwayTeam,
        date: matchDate,
        time: matchTime,
        status: 'scheduled',
        liveUrl: matchLiveUrl || undefined,
        championshipId: matchChampId || undefined,
        phase: finalPhase || undefined,
        round: Number(finalRound) || undefined,
        referee: matchReferee || undefined,
        stadium: matchStadium || undefined
      };
      const currentLogs = logAdminAction('Criar partida', `Agendou nova partida entre ${teams.find(t => t.id === matchHomeTeam)?.name} e ${teams.find(t => t.id === matchAwayTeam)?.name}`, players, adminLogs);
      handlePersist(players, teams, [...matches, newMatch], awards, currentUserId, adminMode, championships, newsList, currentLogs);
    }

    setMatchHomeTeam('');
    setMatchAwayTeam('');
    setMatchDate('');
    setMatchTime('');
    setMatchLiveUrl('');
    setMatchReferee('');
    setMatchStadium('');
    setShowAddMatchModal(false);
  };

  const handleEditMatchClick = (match: Match) => {
    setEditingMatch(match);
    setMatchHomeTeam(match.homeTeamId);
    setMatchAwayTeam(match.awayTeamId);
    setMatchDate(match.date || '');
    setMatchTime(match.time || '');
    setMatchLiveUrl(match.liveUrl || '');
    setMatchChampId(match.championshipId || 'champ_1');
    setMatchPhase(match.phase || 'Fase de grupos');
    setMatchRound(match.round || 1);
    setMatchReferee(match.referee || '');
    setMatchStadium(match.stadium || '');

    // Parse dynamic sub-states
    const champ = championships.find(ch => ch.id === match.championshipId);
    if (champ) {
      if (champ.type === 'groups') {
        setMatchGroup(match.phase || '');
      } else if (champ.type === 'playoffs') {
        const isTwoLegs = match.phase?.includes(' - ') || false;
        if (isTwoLegs) {
          const parts = (match.phase || '').split(' - ');
          setPlayoffPhase(parts[0]);
          setPlayoffType('two_legs');
          setPlayoffLeg((parts[1] || 'Ida') as 'Ida' | 'Volta');
        } else {
          setPlayoffPhase(match.phase || 'Quartas de final');
          setPlayoffType('single');
        }
      } else if (champ.type === 'mixed') {
        const isGroupPhase = (match.phase || '').toLowerCase().includes('grupo') || (match.phase || '') === 'Fase de grupos';
        if (isGroupPhase) {
          setMatchMixedSubMode('groups');
          setMatchGroup(match.phase || '');
        } else {
          setMatchMixedSubMode('playoffs');
          const isTwoLegs = match.phase?.includes(' - ') || false;
          if (isTwoLegs) {
            const parts = (match.phase || '').split(' - ');
            setPlayoffPhase(parts[0]);
            setPlayoffType('two_legs');
            setPlayoffLeg((parts[1] || 'Ida') as 'Ida' | 'Volta');
          } else {
            setPlayoffPhase(match.phase || 'Quartas de final');
            setPlayoffType('single');
          }
        }
      }
    }

    setShowAddMatchModal(true);
  };

  const handleDeleteMatch = (matchId: string) => {
    const match = matches.find(m => m.id === matchId);
    const updated = matches.filter(m => m.id !== matchId);
    const homeTeam = teams.find(t => t.id === match?.homeTeamId)?.name;
    const awayTeam = teams.find(t => t.id === match?.awayTeamId)?.name;
    const currentLogs = logAdminAction('Excluir partida', `Excluiu partida agendada entre ${homeTeam} e ${awayTeam}`, players, adminLogs);
    handlePersist(players, teams, updated, awards, currentUserId, adminMode, championships, newsList, currentLogs);
  };

  // Image upload and OCR parsing for match statistics
  const handleStatsImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsingImage(true);
    setParsingMessage('Preparando imagem da súmula...');

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      setParsingMessage('Analisando estatísticas com IA do Gemini...');

      try {
        const response = await fetch('/api/parse-stats', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: base64String,
            mimeType: file.type
          })
        });

        const data = await response.json();
        if (data.success && data.stats) {
          setGameStats(data.stats);
          setParsingMessage('');
          alert(data.info || 'Estatísticas extraídas com sucesso! Você pode editá-las manualmente abaixo.');
        } else {
          throw new Error(data.error || 'Erro desconhecido ao processar imagem.');
        }
      } catch (err: any) {
        console.error(err);
        setParsingMessage('');
        alert('Não foi possível processar a imagem. Preencha os campos manualmente.');
      } finally {
        setIsParsingImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Finish match submit
  const handleFinishMatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!finishingMatch) return;

    // Build the finished match object
    const updatedMatch: Match = {
      ...finishingMatch,
      status: 'finished',
      scoreHome,
      scoreAway,
      mvpPlayerId: mvpPlayerId || undefined,
      scorers: matchScorers.filter(s => s.goals > 0),
      assists: matchAssists.filter(a => a.assists > 0),
      stats: gameStats
    };

    // Update matches list
    const newMatches = matches.map(m => m.id === finishingMatch.id ? updatedMatch : m);

    // Update player performance statistics
    const newPlayers = recalculatePlayerStats(players, newMatches, championships, teams, awards);

    // Automatically recalculate all team ratings and standings
    const newTeams = updateTeamStats(teams, newMatches);

    handlePersist(newPlayers, newTeams, newMatches, awards);
    
    // Reset form states
    setFinishingMatch(null);
    setScoreHome(0);
    setScoreAway(0);
    setMvpPlayerId('');
    setMatchScorers([]);
    setMatchAssists([]);
    setGameStats({
      posseHome: 50, posseAway: 50,
      lateraisHome: 10, lateraisAway: 10,
      escanteiosHome: 5, escanteiosAway: 5,
      tirosMetaHome: 8, tirosMetaAway: 8,
      faltasHome: 6, faltasAway: 6,
      penalidadesHome: 0, penalidadesAway: 0,
      impedimentosHome: 2, impedimentosAway: 2,
      passesHome: 150, passesAway: 150,
      interceptacoesHome: 12, interceptacoesAway: 12,
      defesasHome: 4, defesasAway: 4
    });
    setShowFinishMatchModal(false);
  };



  // Team invitations & direct actions by Admin / Captain
  const handleInvitePlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invitePlayerId || !inviteTeamId) return;

    // Check if player is already in another team
    const targetPlayer = players.find(p => p.id === invitePlayerId);
    if (targetPlayer?.teamId) {
      alert(`O jogador ${targetPlayer.name} já pertence ao time ${teams.find(t => t.id === targetPlayer.teamId)?.name}! Remova-o antes.`);
      return;
    }

    // Add player to team list and set player's teamId
    const updatedPlayers = players.map(p => {
      if (p.id === invitePlayerId) {
        return {
          ...p,
          teamId: inviteTeamId,
          role: 'Membro' as const,
          entryDate: new Date().toISOString().split('T')[0]
        };
      }
      return p;
    });

    const updatedTeams = teams.map(t => {
      if (t.id === inviteTeamId) {
        return {
          ...t,
          memberIds: [...t.memberIds, invitePlayerId]
        };
      }
      return t;
    });

    const currentLogs = logAdminAction('Convidar Jogador', `Vinculou jogador ${targetPlayer?.name} ao time ${teams.find(t => t.id === inviteTeamId)?.name}`, updatedPlayers, adminLogs);
    handlePersist(updatedPlayers, updatedTeams, matches, awards, currentUserId, adminMode, championships, newsList, currentLogs);
    setInvitePlayerId('');
    setInviteTeamId('');
  };

  // Remove player from team
  const handleRemovePlayerFromTeam = (playerId: string, teamId: string) => {
    const targetPlayer = players.find(p => p.id === playerId);
    const updatedPlayers = players.map(p => {
      if (p.id === playerId) {
        return {
          ...p,
          teamId: null,
          role: 'Membro' as const,
          entryDate: undefined
        };
      }
      return p;
    });

    const updatedTeams = teams.map(t => {
      if (t.id === teamId) {
        return {
          ...t,
          memberIds: t.memberIds.filter(id => id !== playerId),
          captainId: t.captainId === playerId ? null : t.captainId
        };
      }
      return t;
    });

    const currentLogs = logAdminAction('Remover Jogador de Time', `Removeu o jogador ${targetPlayer?.name} do time ${teams.find(t => t.id === teamId)?.name}`, updatedPlayers, adminLogs);
    handlePersist(updatedPlayers, updatedTeams, matches, awards, currentUserId, adminMode, championships, newsList, currentLogs);
  };

  // Team creation by admin
  const [newTeamName, setNewTeamName] = useState<string>('');
  const [newTeamLogo, setNewTeamLogo] = useState<string>('');

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName) return;

    const newTeam: Team = {
      id: `team_${Date.now()}`,
      name: newTeamName,
      logo: newTeamLogo,
      captainId: null,
      memberIds: [],
      createdDate: new Date().toISOString().split('T')[0],
      jogos: 0,
      vitorias: 0,
      empates: 0,
      derrotas: 0,
      gf: 0,
      gc: 0,
      sg: 0,
      rating: 1000
    };

    const currentLogs = logAdminAction('Criar Time', `Criou o time esportivo ${newTeamName} (${newTeamLogo})`, players, adminLogs);
    handlePersist(players, [...teams, newTeam], matches, awards, currentUserId, adminMode, championships, newsList, currentLogs);
    setNewTeamName('');
    setNewTeamLogo('🛡️');
  };

  // ==========================================
  // SYSTEM ADMIN HANDLERS (Aba 1-8 Actions)
  // ==========================================

  // --- Aba 1: Administradores ---
  const handlePromoteToAdmin = (playerId: string) => {
    const updatedPlayers = players.map(p => {
      if (p.id === playerId) {
        return { 
          ...p, 
          role: 'Admin' as const, 
          promotedBy: currentUser.name, 
          promotionDate: new Date().toISOString().split('T')[0] 
        };
      }
      return p;
    });
    const currentLogs = logAdminAction('Promover a Admin', `Promoveu o jogador ${players.find(p => p.id === playerId)?.name} a Administrador`, updatedPlayers, adminLogs);
    handlePersist(updatedPlayers, teams, matches, awards, currentUserId, adminMode, championships, newsList, currentLogs);
  };

  const handlePromoteToAdminMaster = (playerId: string) => {
    const updatedPlayers = players.map(p => {
      if (p.id === playerId) {
        return { 
          ...p, 
          role: 'Admin Master' as const, 
          promotedBy: currentUser.name, 
          promotionDate: new Date().toISOString().split('T')[0] 
        };
      }
      return p;
    });
    const currentLogs = logAdminAction('Promover a Admin Master', `Promoveu o administrador ${players.find(p => p.id === playerId)?.name} a Admin Master`, updatedPlayers, adminLogs);
    handlePersist(updatedPlayers, teams, matches, awards, currentUserId, adminMode, championships, newsList, currentLogs);
  };

  const handleDemoteAdmin = (playerId: string) => {
    const updatedPlayers = players.map(p => {
      if (p.id === playerId) {
        return { 
          ...p, 
          role: 'Membro' as const, 
          promotedBy: undefined, 
          promotionDate: undefined 
        };
      }
      return p;
    });
    const currentLogs = logAdminAction('Rebaixar Admin', `Rebaixou o administrador ${players.find(p => p.id === playerId)?.name} para Membro`, updatedPlayers, adminLogs);
    handlePersist(updatedPlayers, teams, matches, awards, currentUserId, adminMode, championships, newsList, currentLogs);
  };

  const handleRemoveAdmin = (playerId: string) => {
    const updatedPlayers = players.map(p => {
      if (p.id === playerId) {
        return { 
          ...p, 
          role: 'Membro' as const, 
          promotedBy: undefined, 
          promotionDate: undefined 
        };
      }
      return p;
    });
    const currentLogs = logAdminAction('Remover Admin', `Removeu o cargo administrativo do usuário ${players.find(p => p.id === playerId)?.name}`, updatedPlayers, adminLogs);
    handlePersist(updatedPlayers, teams, matches, awards, currentUserId, adminMode, championships, newsList, currentLogs);
  };

  // --- Aba 2: Gerenciar Usuários ---
  const handleEditPlayer = (playerId: string, updatedName: string, updatedRole: 'Membro' | 'Capitão' | 'Admin' | 'Admin Master', newTeamId: string | null) => {
    const prevPlayer = players.find(p => p.id === playerId);
    let updatedPlayers = players.map(p => {
      if (p.id === playerId) {
        return { 
          ...p, 
          name: updatedName, 
          role: updatedRole, 
          teamId: newTeamId,
          entryDate: newTeamId && newTeamId !== p.teamId ? new Date().toISOString().split('T')[0] : p.entryDate
        };
      }
      return p;
    });

    // Also update team member lists if team was changed
    let updatedTeams = [...teams];
    if (prevPlayer && prevPlayer.teamId !== newTeamId) {
      updatedTeams = teams.map(t => {
        let memberIds = t.memberIds;
        let captainId = t.captainId;
        // Remove from old team
        if (t.id === prevPlayer.teamId) {
          memberIds = memberIds.filter(id => id !== playerId);
          if (captainId === playerId) captainId = null;
        }
        // Add to new team
        if (t.id === newTeamId) {
          if (!memberIds.includes(playerId)) {
            memberIds = [...memberIds, playerId];
          }
          if (updatedRole === 'Capitão') {
            captainId = playerId;
          }
        }
        return { ...t, memberIds, captainId };
      });
    }

    const currentLogs = logAdminAction('Editar Usuário', `Editou dados do jogador ${updatedName} (Cargo: ${updatedRole}, Time: ${newTeamId ? teams.find(t => t.id === newTeamId)?.name : 'Sem Time'})`, updatedPlayers, adminLogs);
    handlePersist(updatedPlayers, updatedTeams, matches, awards, currentUserId, adminMode, championships, newsList, currentLogs);
    setEditingPlayerId(null);
  };

  const handleBanPlayer = (playerId: string) => {
    const updatedPlayers = players.map(p => {
      if (p.id === playerId) return { ...p, isBanned: true };
      return p;
    });
    const currentLogs = logAdminAction('Banir Usuário', `Baniu o usuário ${players.find(p => p.id === playerId)?.name} do sistema`, updatedPlayers, adminLogs);
    handlePersist(updatedPlayers, teams, matches, awards, currentUserId, adminMode, championships, newsList, currentLogs);
  };

  const handleUnbanPlayer = (playerId: string) => {
    const updatedPlayers = players.map(p => {
      if (p.id === playerId) return { ...p, isBanned: false };
      return p;
    });
    const currentLogs = logAdminAction('Desbanir Usuário', `Removeu o banimento do usuário ${players.find(p => p.id === playerId)?.name}`, updatedPlayers, adminLogs);
    handlePersist(updatedPlayers, teams, matches, awards, currentUserId, adminMode, championships, newsList, currentLogs);
  };

  const handleDeleteUser = (playerId: string) => {
    const playerToDelete = players.find(p => p.id === playerId);
    if (!playerToDelete) return;

    if (playerId === currentUserId) {
      alert("Você não pode excluir a sua própria conta.");
      return;
    }

    const currentUserObj = players.find(p => p.id === currentUserId);
    if (currentUserObj?.role === 'Admin' && playerToDelete.role === 'Admin Master') {
      alert("Administradores comuns não podem excluir contas de Administradores Master.");
      return;
    }

    const updatedPlayers = players.filter(p => p.id !== playerId);

    const updatedTeams = teams.map(t => {
      let memberIds = t.memberIds.filter(id => id !== playerId);
      let captainId = t.captainId === playerId ? null : t.captainId;
      return { ...t, memberIds, captainId };
    });

    const currentLogs = logAdminAction(
      'Excluir Conta', 
      `Excluiu permanentemente a conta do usuário ${playerToDelete.name} (#${playerId})`, 
      updatedPlayers, 
      adminLogs
    );

    handlePersist(
      updatedPlayers,
      updatedTeams,
      matches,
      awards,
      currentUserId,
      adminMode,
      championships,
      newsList,
      currentLogs,
      { players: [playerId] }
    );
  };

  const handleResetUserPassword = (playerId: string, newPasswordAttempt: string) => {
    const playerToReset = players.find(p => p.id === playerId);
    if (!playerToReset) return;

    const currentUserObj = players.find(p => p.id === currentUserId);
    if (currentUserObj?.role === 'Admin' && playerToReset.role === 'Admin Master') {
      alert("Administradores comuns não podem redefinir a senha de Administradores Master.");
      return;
    }

    const updatedPlayers = players.map(p => {
      if (p.id === playerId) {
        return { ...p, password: newPasswordAttempt };
      }
      return p;
    });

    const currentLogs = logAdminAction(
      'Reset Senha', 
      `Redefiniu a senha do usuário ${playerToReset.name} (#${playerId})`, 
      updatedPlayers, 
      adminLogs
    );

    handlePersist(updatedPlayers, teams, matches, awards, currentUserId, adminMode, championships, newsList, currentLogs);
  };

  // --- Aba 3: Gerenciar Times ---
  const handleEditTeamDirect = (teamId: string, name: string, logo: string, captainId: string | null) => {
    const updatedTeams = teams.map(t => {
      if (t.id === teamId) {
        return { ...t, name, logo, captainId };
      }
      return t;
    });

    // If captain was assigned, update the player's role to Capitão
    let updatedPlayers = [...players];
    if (captainId) {
      updatedPlayers = players.map(p => {
        if (p.id === captainId) return { ...p, role: 'Capitão' as const };
        if (p.teamId === teamId && p.id !== captainId && p.role === 'Capitão') return { ...p, role: 'Membro' as const };
        return p;
      });
    }

    const currentLogs = logAdminAction('Editar Time', `Editou dados do time ${name} (Logo: ${logo})`, updatedPlayers, adminLogs);
    handlePersist(updatedPlayers, updatedTeams, matches, awards, currentUserId, adminMode, championships, newsList, currentLogs);
    setEditingTeamId(null);
  };

  const handleAddPlayerToTeamDirectly = (playerId: string, teamId: string) => {
    const targetPlayer = players.find(p => p.id === playerId);
    if (!targetPlayer) return;

    let updatedTeams = [...teams];
    let updatedPlayers = [...players];

    // Remove from previous team if any
    if (targetPlayer.teamId) {
      const prevTeamId = targetPlayer.teamId;
      updatedTeams = updatedTeams.map(t => {
        if (t.id === prevTeamId) {
          return {
            ...t,
            memberIds: t.memberIds.filter(id => id !== playerId),
            captainId: t.captainId === playerId ? null : t.captainId
          };
        }
        return t;
      });
    }

    // Add to new team
    updatedTeams = updatedTeams.map(t => {
      if (t.id === teamId) {
        return {
          ...t,
          memberIds: [...t.memberIds.filter(id => id !== playerId), playerId]
        };
      }
      return t;
    });

    updatedPlayers = players.map(p => {
      if (p.id === playerId) {
        return {
          ...p,
          teamId,
          role: 'Membro' as const,
          entryDate: new Date().toISOString().split('T')[0]
        };
      }
      return p;
    });

    const currentLogs = logAdminAction('Adicionar Jogador', `Adicionou o jogador ${targetPlayer.name} diretamente ao time ${teams.find(t => t.id === teamId)?.name}`, updatedPlayers, adminLogs);
    handlePersist(updatedPlayers, updatedTeams, matches, awards, currentUserId, adminMode, championships, newsList, currentLogs);
  };

  // --- Aba 4: Gerenciar Campeonatos ---
  const handleCreateChampionship = (
    e: React.FormEvent,
    groups?: { [groupName: string]: string[] },
    groupSettings?: { [groupName: string]: { qualifiedCount: number; relegatedCount: number } }
  ) => {
    e.preventDefault();
    if (!newChampName) return;

    const newChamp: Championship = {
      id: `champ_${Date.now()}`,
      name: newChampName,
      logo: newChampLogo,
      season: newChampSeason,
      type: newChampType,
      status: 'scheduled',
      rules: newChampRules,
      phases: newChampType === 'playoffs' ? ['Oitavas', 'Quartas', 'Semifinal', 'Final'] : ['Fase Única'],
      table: [],
      groups,
      groupSettings
    };

    const currentLogs = logAdminAction('Criar Campeonato', `Criou o campeonato ${newChampName} (${newChampSeason}, Tipo: ${newChampType})`, players, adminLogs);
    handlePersist(players, teams, matches, awards, currentUserId, adminMode, [...championships, newChamp], newsList, currentLogs);
    
    // Reset form
    setNewChampName('');
    setNewChampLogo('🏆');
    setNewChampSeason('Temporada 1');
    setNewChampType('points');
    setNewChampRules('');
  };

  const handleEditChampionship = (
    champId: string,
    name: string,
    logo: string,
    season: string,
    type: 'points' | 'groups' | 'playoffs' | 'mixed',
    rules: string,
    groups?: { [groupName: string]: string[] },
    groupSettings?: { [groupName: string]: { qualifiedCount: number; relegatedCount: number } },
    status?: 'scheduled' | 'active' | 'finished',
    statusMode?: 'auto' | 'manual'
  ) => {
    const updatedChamps = championships.map(c => {
      if (c.id === champId) {
        return { 
          ...c, 
          name, 
          logo, 
          season, 
          type, 
          rules, 
          groups, 
          groupSettings,
          status: status || c.status,
          statusMode: statusMode || c.statusMode || 'auto'
        };
      }
      return c;
    });
    const currentLogs = logAdminAction('Editar Campeonato', `Editou os dados do campeonato ${name}`, players, adminLogs);
    handlePersist(players, teams, matches, awards, currentUserId, adminMode, updatedChamps, newsList, currentLogs);
    setEditingChampionship(null);
  };

  const handleDeleteChampionship = (champId: string) => {
    const updatedChamps = championships.filter(c => c.id !== champId);
    const updatedMatches = matches.filter(m => m.championshipId !== champId);
    const updatedPlayers = recalculatePlayerStats(players, updatedMatches);
    const updatedTeams = updateTeamStats(teams, updatedMatches);

    const currentLogs = logAdminAction('Excluir Campeonato', `Excluiu o campeonato ID ${champId}`, updatedPlayers, adminLogs);
    handlePersist(
      updatedPlayers, 
      updatedTeams, 
      updatedMatches, 
      awards, 
      currentUserId, 
      adminMode, 
      updatedChamps, 
      newsList, 
      currentLogs,
      { championships: [champId], matches: matches.filter(m => m.championshipId === champId).map(m => m.id) }
    );
    
    if (selectedChampionshipId === champId && updatedChamps.length > 0) {
      setSelectedChampionshipId(updatedChamps[0].id);
    }
  };

  const handleCreateMatchDirect = (matchData: Partial<Match>) => {
    const newMatch: Match = {
      id: `match_${Date.now()}`,
      homeTeamId: matchData.homeTeamId || '',
      awayTeamId: matchData.awayTeamId || '',
      date: matchData.undefinedDate ? null : (matchData.date || ''),
      time: matchData.undefinedTime ? null : (matchData.time || ''),
      undefinedDate: matchData.undefinedDate,
      undefinedTime: matchData.undefinedTime,
      status: matchData.status || 'scheduled',
      championshipId: matchData.championshipId || '',
      phase: matchData.phase || 'Fase de grupos',
      round: matchData.round || 1,
      referee: matchData.referee || undefined,
      stadium: matchData.stadium || undefined,
      liveUrl: matchData.liveUrl || undefined
    };

    const updatedMatches = [...matches, newMatch];
    const currentLogs = logAdminAction('Criar Confronto', `Criou confronto entre ${teams.find(t => t.id === newMatch.homeTeamId)?.name} e ${teams.find(t => t.id === newMatch.awayTeamId)?.name}`, players, adminLogs);
    handlePersist(players, teams, updatedMatches, awards, currentUserId, adminMode, championships, newsList, currentLogs);
  };

  const handleEditMatchDirect = (matchId: string, updatedFields: Partial<Match>) => {
    const updatedMatches = matches.map(m => {
      if (m.id === matchId) {
        return { ...m, ...updatedFields };
      }
      return m;
    });
    
    const updatedPlayers = recalculatePlayerStats(players, updatedMatches);
    const updatedTeams = updateTeamStats(teams, updatedMatches);

    const currentLogs = logAdminAction('Editar Confronto', `Editou os dados do confronto ID ${matchId}`, updatedPlayers, adminLogs);
    handlePersist(updatedPlayers, updatedTeams, updatedMatches, awards, currentUserId, adminMode, championships, newsList, currentLogs);
  };

  const handleDeleteMatchDirect = (matchId: string) => {
    const updatedMatches = matches.filter(m => m.id !== matchId);
    
    const updatedPlayers = recalculatePlayerStats(players, updatedMatches, championships, teams, awards);
    const updatedTeams = updateTeamStats(teams, updatedMatches);

    const currentLogs = logAdminAction('Excluir Confronto', `Excluiu o confronto ID ${matchId}`, updatedPlayers, adminLogs);
    handlePersist(
      updatedPlayers, 
      updatedTeams, 
      updatedMatches, 
      awards, 
      currentUserId, 
      adminMode, 
      championships, 
      newsList, 
      currentLogs,
      { matches: [matchId] }
    );
  };

  // --- Aba 5: Detailed manual match result registration ---
  const handleManualRegisterResult = (e: React.FormEvent, customFields?: Partial<Match>) => {
    if (e) e.preventDefault();
    if (!registerResultMatchId) return;

    const targetMatch = matches.find(m => m.id === registerResultMatchId);
    if (!targetMatch) return;

    const scoreH = customFields?.scoreHome ?? manualMatchHomeScore;
    const scoreA = customFields?.scoreAway ?? manualMatchAwayScore;
    const mvpId = (customFields?.mvpPlayerId ?? manualMatchMvp) || undefined;
    const goalsList = customFields?.goalsList ?? detailedGoals;
    const stats = customFields?.stats ?? {
      posseHome: 50, posseAway: 50,
      lateraisHome: 12, lateraisAway: 11,
      escanteiosHome: 6, escanteiosAway: 4,
      tirosMetaHome: 7, tirosMetaAway: 6,
      faltasHome: 5, faltasAway: 7,
      penalidadesHome: 0, penalidadesAway: 0,
      impedimentosHome: 1, impedimentosAway: 2,
      passesHome: 140, passesAway: 145,
      interceptacoesHome: 10, interceptacoesAway: 11,
      defesasHome: 4, defesasAway: 5
    };

    // Build the finished match object
    const updatedMatch: Match = {
      ...targetMatch,
      status: 'finished',
      scoreHome: scoreH,
      scoreAway: scoreA,
      mvpPlayerId: mvpId,
      goalsList: goalsList,
      liveUrl: customFields?.liveUrl ?? targetMatch.liveUrl,
      statsImageUrl: customFields?.statsImageUrl ?? targetMatch.statsImageUrl,
      stats: stats,
      playerStats: customFields?.playerStats || targetMatch.playerStats || []
    };

    // Sync legacy scorers & assists mapping
    const scorersMap: { [playerId: string]: number } = {};
    const assistsMap: { [playerId: string]: number } = {};
    
    updatedMatch.goalsList?.forEach(g => {
      scorersMap[g.scorerId] = (scorersMap[g.scorerId] || 0) + 1;
      if (g.assistantId) {
        assistsMap[g.assistantId] = (assistsMap[g.assistantId] || 0) + 1;
      }
    });

    updatedMatch.scorers = Object.entries(scorersMap).map(([playerId, goals]) => ({ playerId, goals }));
    updatedMatch.assists = Object.entries(assistsMap).map(([playerId, assists]) => ({ playerId, assists }));

    // Update matches list
    const newMatches = matches.map(m => m.id === registerResultMatchId ? updatedMatch : m);

    // Calculate individual statistics based on actual match history
    const newPlayers = recalculatePlayerStats(players, newMatches, championships, teams, awards);

    const homeTeam = teams.find(t => t.id === targetMatch.homeTeamId);
    const awayTeam = teams.find(t => t.id === targetMatch.awayTeamId);

    // Create automatic news card about the match!
    const newsTitle = `FIM DE JOGO: ${homeTeam?.name} ${scoreH} x ${scoreA} ${awayTeam?.name}`;
    const newsSummary = `Uma partida eletrizante disputada na arena. ${scoreH > scoreA ? homeTeam?.name + ' levou a melhor!' : scoreA > scoreH ? awayTeam?.name + ' saiu vitorioso!' : 'Tudo igual no placar!'}`;
    const newNews: News = {
      id: `news_${Date.now()}`,
      title: newsTitle,
      image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop',
      content: `${newsSummary}\n\nDetalhes do Jogo:\n- Gols registrados: ${goalsList.length}\n- MVP do jogo: ${players.find(p => p.id === mvpId)?.name || 'Nenhum'}`,
      authorName: 'Sistema Arena',
      date: new Date().toISOString().split('T')[0],
      championshipId: targetMatch.championshipId
    };

    const newTeams = updateTeamStats(teams, newMatches);
    const currentLogs = logAdminAction('Registrar Resultado', `Registrou o resultado de ${homeTeam?.name} ${scoreH} x ${scoreA} ${awayTeam?.name} (Partida ID: ${targetMatch.id})`, newPlayers, adminLogs);

    handlePersist(newPlayers, newTeams, newMatches, awards, currentUserId, adminMode, championships, [newNews, ...newsList], currentLogs);

    // Reset detailed form states
    setRegisterResultMatchId(null);
    setManualMatchHomeScore(0);
    setManualMatchAwayScore(0);
    setManualMatchMvp('');
    setDetailedGoals([]);
    setDetailedCards([]);
    setDetailedSubs([]);
    setHasExtraTime(false);
    setPenaltiesHome(0);
    setPenaltiesAway(0);
  };

  // --- Aba 5: registrar W.O. ---
  const handleRegisterWO = (matchId: string, winnerTeamId: string) => {
    const match = matches.find(m => m.id === matchId);
    if (!match) return;

    const winnerIsHome = match.homeTeamId === winnerTeamId;
    const scoreH = winnerIsHome ? 3 : 0;
    const scoreA = winnerIsHome ? 0 : 3;

    const updatedMatch: Match = {
      ...match,
      status: 'finished',
      scoreHome: scoreH,
      scoreAway: scoreA,
      isWO: true,
      woWinnerTeamId: winnerTeamId,
      stats: {
        posseHome: winnerIsHome ? 100 : 0, posseAway: winnerIsHome ? 0 : 100,
        lateraisHome: 0, lateraisAway: 0,
        escanteiosHome: 0, escanteiosAway: 0,
        tirosMetaHome: 0, tirosMetaAway: 0,
        faltasHome: 0, faltasAway: 0,
        penalidadesHome: 0, penalidadesAway: 0,
        impedimentosHome: 0, impedimentosAway: 0,
        passesHome: 0, passesAway: 0,
        interceptacoesHome: 0, interceptacoesAway: 0,
        defesasHome: 0, defesasAway: 0
      }
    };

    const newMatches = matches.map(m => m.id === matchId ? updatedMatch : m);

    // Update player performance statistics based on actual match history
    const newPlayers = recalculatePlayerStats(players, newMatches, championships, teams, awards);

    const homeTeamName = teams.find(t => t.id === match.homeTeamId)?.name || 'Mandante';
    const awayTeamName = teams.find(t => t.id === match.awayTeamId)?.name || 'Visitante';
    const winnerTeamName = teams.find(t => t.id === winnerTeamId)?.name || 'Vencedor';

    // News Card
    const newsTitle = `VITÓRIA POR W.O.: ${winnerTeamName} vence por 3 x 0`;
    const newsContent = `A partida entre ${homeTeamName} e ${awayTeamName} foi decidida por W.O. a favor do time ${winnerTeamName} pelo placar regulamentar de 3 a 0.`;
    const newNews: News = {
      id: `news_${Date.now()}`,
      title: newsTitle,
      image: 'https://images.unsplash.com/photo-1486282424010-a1782ec43455?w=800&auto=format&fit=crop',
      content: newsContent,
      authorName: 'Comissão Organizadora',
      date: new Date().toISOString().split('T')[0],
      championshipId: match.championshipId
    };

    const newTeams = updateTeamStats(teams, newMatches);
    const currentLogs = logAdminAction('Registrar W.O.', `Registrou vitória por W.O. do time ${winnerTeamName} sobre o adversário na Partida ID: ${matchId}`, newPlayers, adminLogs);

    handlePersist(newPlayers, newTeams, newMatches, awards, currentUserId, adminMode, championships, [newNews, ...newsList], currentLogs);
    alert(`W.O. registrado! Vitória de 3x0 concedida ao time ${winnerTeamName}.`);
  };

  // --- Aba 6: Premiações ---
  const handleAssignAwardDirect = (
    title: string,
    winnerId: string,
    winnerName: string,
    winnerTeam: string,
    year: string,
    description: string,
    championshipId?: string,
    season?: string
  ) => {
    const newAward: AwardType = {
      id: `award_${Date.now()}`,
      title,
      winnerId,
      winnerName,
      winnerTeam,
      year,
      description,
      image: title.includes("Goleiro") || title.includes("Luva") ? "🧤" :
             title.includes("Chuteira") || title.includes("Artilheiro") ? "👟" :
             title.includes("Ballon") || title.includes("Melhor") ? "⚽" : "🏆",
      championshipId: championshipId || undefined,
      season: season || undefined
    };

    const updatedAwards = [newAward, ...awards];
    const currentLogs = logAdminAction('Atribuir Premiação', `Atribuiu prêmio ${title} para o jogador ${winnerName}`, players, adminLogs);
    handlePersist(players, teams, matches, updatedAwards, currentUserId, adminMode, championships, newsList, currentLogs);
  };

  // --- Aba 7: Notícias ---
  const handleCreateNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNewsTitle || !newNewsContent) return;

    const newNews: News = {
      id: `news_${Date.now()}`,
      title: newNewsTitle,
      image: newNewsImage || 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop',
      content: newNewsContent,
      authorName: currentUser.name,
      date: new Date().toISOString().split('T')[0],
      championshipId: newNewsChampId || undefined
    };

    const updatedNewsList = [newNews, ...newsList];
    const currentLogs = logAdminAction('Criar Notícia', `Publicou matéria com o título: "${newNewsTitle}"`, players, adminLogs);
    handlePersist(players, teams, matches, awards, currentUserId, adminMode, championships, updatedNewsList, currentLogs);

    // Reset form
    setNewNewsTitle('');
    setNewNewsImage('');
    setNewNewsContent('');
    setNewNewsChampId('');
  };

  const handleEditNews = (newsId: string, title: string, image: string, content: string, championshipId: string) => {
    const updatedNewsList = newsList.map(n => {
      if (n.id === newsId) {
        return { ...n, title, image, content, championshipId: championshipId || undefined };
      }
      return n;
    });
    const currentLogs = logAdminAction('Editar Notícia', `Editou matéria ID: ${newsId} intitulada "${title}"`, players, adminLogs);
    handlePersist(players, teams, matches, awards, currentUserId, adminMode, championships, updatedNewsList, currentLogs);
    setEditingNews(null);
  };

  const handleDeleteNews = (newsId: string) => {
    const targetN = newsList.find(n => n.id === newsId);
    const updatedNewsList = newsList.filter(n => n.id !== newsId);
    const currentLogs = logAdminAction('Excluir Notícia', `Removeu a matéria intitulada "${targetN?.title}"`, players, adminLogs);
    handlePersist(players, teams, matches, awards, currentUserId, adminMode, championships, updatedNewsList, currentLogs, { news: [newsId] });
  };

  const handleDeleteTeam = (teamId: string) => {
    // 1. Check for existing matches in active or finished championships
    const affectedChampIds = championships
      .filter(c => c.status === 'active' || c.status === 'finished')
      .map(c => c.id);

    const hasBlockingMatches = matches.some(m => 
      m.championshipId && 
      affectedChampIds.includes(m.championshipId) && 
      (m.homeTeamId === teamId || m.awayTeamId === teamId)
    );

    if (hasBlockingMatches) {
      throw new Error("Este time possui partidas cadastradas. Remova as partidas primeiro.");
    }

    // 2. Filter matches to remove scheduled ones involving this team
    const matchesToKeep = matches.filter(m => {
      const involvesTeam = m.homeTeamId === teamId || m.awayTeamId === teamId;
      if (involvesTeam) {
        return m.status !== 'scheduled';
      }
      return true;
    });

    // 3. Clear teamId from players
    const updatedPlayers = players.map(p => {
      if (p.teamId === teamId) {
        return { ...p, teamId: null };
      }
      return p;
    });

    // 4. Remove team from teams list
    const updatedTeams = teams.filter(t => t.id !== teamId);

    // 5. Clear teamId from any groups in championships
    const updatedChampionships = championships.map(c => {
      if (c.groups) {
        const updatedGroups: { [groupName: string]: string[] } = {};
        for (const [groupName, teamIds] of Object.entries(c.groups)) {
          if (Array.isArray(teamIds)) {
            updatedGroups[groupName] = (teamIds as string[]).filter(id => id !== teamId);
          }
        }
        return { ...c, groups: updatedGroups };
      }
      return c;
    });

    // 6. Recalculate team stats on the remaining teams and remaining matches
    const finalTeams = updateTeamStats(updatedTeams, matchesToKeep);

    // 7. Log action
    const targetTeam = teams.find(t => t.id === teamId);
    const currentLogs = logAdminAction('Excluir Time', `Excluiu o time "${targetTeam?.name || teamId}"`, players, adminLogs);

    // 8. Persist everything
    handlePersist(
      updatedPlayers,
      finalTeams,
      matchesToKeep,
      awards,
      currentUserId,
      adminMode,
      updatedChampionships,
      newsList,
      currentLogs,
      { teams: [teamId] }
    );
  };

  if (!isSupabaseConfigured && !bypassErrorScreen) {
    return (
      <SupabaseConfigError 
        onBypass={() => { 
          setBypassErrorScreen(true); 
          localStorage.setItem('bypass_supabase_error_screen', 'true'); 
        }} 
      />
    );
  }

  if (!isLoggedIn) {
    return (
      <>
        <AuthScreen players={players} onLogin={handleLogin} onRegister={handleRegister} />
        <SupabaseDiagnostic onRefreshData={fetchDBData} currentUserId={currentUserId} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#090a0f] text-zinc-100 flex flex-col font-sans selection:bg-emerald-500/30">
      
      {/* Top Banner / Status Indicator */}
      <div className="bg-[#0c0d12] border-b border-zinc-800/60 px-4 py-2 flex justify-between items-center text-xs">
        <div className="flex items-center gap-3">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-zinc-400 font-mono">Arena Server: ONLINE</span>
        </div>

        {/* Authenticated User Status */}
        <div className="flex items-center gap-3 text-[11px] font-mono text-zinc-500">
          <span>Atleta Conectado:</span>
          <strong className="text-emerald-400 uppercase">{currentUser.name}</strong>
          <span className="bg-zinc-800 px-2 py-0.5 rounded text-zinc-400 text-[10px] uppercase font-bold">{currentUser.role}</span>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <header className="bg-[#0e1017] border-b border-zinc-800 py-4 px-6 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col xl:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <Trophy className="w-7 h-7 text-amber-500 animate-bounce" />
            <div>
              <h1 className="text-xl font-black font-display tracking-tight text-white flex items-center gap-1.5">
                CAMPEONATO REGIONAL
              </h1>
              <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">Campeonato Oficial de WOF</p>
            </div>
          </div>

          {/* Navigation Links - 11 Main Tabs requested */}
          <nav className="flex flex-wrap gap-1 bg-[#12141c] p-1 rounded-lg border border-zinc-800/80 justify-center">
            <button
              onClick={() => setActiveTab('inicio')}
              className={`px-2.5 py-1.5 rounded text-[10px] font-bold transition-all uppercase tracking-wider font-mono ${
                activeTab === 'inicio' ? 'bg-zinc-800 text-white border border-zinc-700/60' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              ⚽ Início
            </button>
            <button
              onClick={() => setActiveTab('campeonatos')}
              className={`px-2.5 py-1.5 rounded text-[10px] font-bold transition-all uppercase tracking-wider font-mono ${
                activeTab === 'campeonatos' ? 'bg-zinc-800 text-white border border-zinc-700/60' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              🏆 Campeonatos
            </button>
            <button
              onClick={() => setActiveTab('partidas')}
              className={`px-2.5 py-1.5 rounded text-[10px] font-bold transition-all uppercase tracking-wider font-mono ${
                activeTab === 'partidas' ? 'bg-zinc-800 text-white border border-zinc-700/60' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              📅 Partidas
            </button>
            <button
              onClick={() => setActiveTab('times')}
              className={`px-2.5 py-1.5 rounded text-[10px] font-bold transition-all uppercase tracking-wider font-mono ${
                activeTab === 'times' ? 'bg-zinc-800 text-white border border-zinc-700/60' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              🛡️ Times
            </button>
            <button
              onClick={() => setActiveTab('jogadores')}
              className={`px-2.5 py-1.5 rounded text-[10px] font-bold transition-all uppercase tracking-wider font-mono ${
                activeTab === 'jogadores' ? 'bg-zinc-800 text-white border border-zinc-700/60' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              🏃 Jogadores
            </button>
            <button
              onClick={() => setActiveTab('estatisticas')}
              className={`px-2.5 py-1.5 rounded text-[10px] font-bold transition-all uppercase tracking-wider font-mono ${
                activeTab === 'estatisticas' ? 'bg-zinc-800 text-white border border-zinc-700/60' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              📊 Estatísticas
            </button>
            <button
              onClick={() => setActiveTab('duelos')}
              className={`px-2.5 py-1.5 rounded text-[10px] font-bold transition-all uppercase tracking-wider font-mono ${
                activeTab === 'duelos' ? 'bg-zinc-800 text-white border border-zinc-700/60' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              ⚔️ Duelos
            </button>
            <button
              onClick={() => setActiveTab('noticias')}
              className={`px-2.5 py-1.5 rounded text-[10px] font-bold transition-all uppercase tracking-wider font-mono ${
                activeTab === 'noticias' ? 'bg-zinc-800 text-white border border-zinc-700/60' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              📰 Notícias
            </button>
            <button
              onClick={() => setActiveTab('meu-time')}
              className={`px-2.5 py-1.5 rounded text-[10px] font-bold transition-all uppercase tracking-wider font-mono ${
                activeTab === 'meu-time' ? 'bg-zinc-800 text-white border border-zinc-700/60' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              👑 Meu Time
            </button>
            {adminMode && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`px-2.5 py-1.5 rounded text-[10px] font-bold transition-all uppercase tracking-wider font-mono ${
                  activeTab === 'admin'
                    ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                    : 'text-amber-500/70 hover:text-amber-400'
                }`}
              >
                ⚙️ Painel ADM
              </button>
            )}
          </nav>

          {/* User profile actions button */}
          <div className="relative shrink-0">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-white hover:border-zinc-700 transition-all font-mono"
            >
              {currentUser.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-6 h-6 rounded-lg object-cover border border-emerald-500/30"
                />
              ) : (
                <div className="w-6 h-6 rounded-lg bg-zinc-800 flex items-center justify-center border border-emerald-500/30 text-zinc-400 font-bold text-[10px] uppercase font-mono">
                  {currentUser.name ? currentUser.name[0] : 'P'}
                </div>
              )}
              <span className="font-bold hidden sm:inline">{currentUser.name}</span>
              <ChevronRight className={`w-3.5 h-3.5 text-zinc-500 transition-transform ${showUserMenu ? 'rotate-90' : ''}`} />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-[#12141c] border border-zinc-800 rounded-xl shadow-2xl py-2 z-50 animate-fadeIn">
                <div className="px-4 py-2 border-b border-zinc-800/80">
                  <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
                  <p className="text-[10px] text-zinc-500 font-mono uppercase mt-0.5 truncate">{currentUser.role}</p>
                </div>
                
                <button
                  onClick={() => {
                    setActiveTab('meu-perfil');
                    setShowUserMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-zinc-300 hover:bg-zinc-800/50 hover:text-white transition-colors"
                >
                  👤 Ver Meu Perfil
                </button>
                <button
                  onClick={() => {
                    setActiveTab('meu-time');
                    setShowUserMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-zinc-300 hover:bg-zinc-800/50 hover:text-white transition-colors"
                >
                  🛡️ Gerenciar Meu Time
                </button>

                <div className="border-t border-zinc-800/80 my-1" />
                
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-xs text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sair da Conta
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6">
        
        {/* TAB 1: INÍCIO (LANDING PAGE & MATCH SCHEDULES) */}
        {activeTab === 'inicio' && (
          <div className="space-y-8" id="inicio-tab">
            
            {/* Hero welcome banner */}
            <div className="bg-gradient-to-br from-[#12141c] to-[#0e1017] border border-zinc-800/80 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl relative overflow-hidden">
              <div className="space-y-4 max-w-2xl relative z-10">
                <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full text-[10px] text-emerald-400 font-mono font-bold uppercase tracking-wider">
                  🔥 Campeonato Oficial de WOF
                </div>
                <h2 className="text-2xl md:text-4xl font-black font-display text-white leading-tight">
                  A elite do World of Football reunida em um só campeonato.
                </h2>
                <p className="text-zinc-400 text-xs md:text-sm leading-relaxed">
                  Confira o calendário completo de confrontos oficiais, acompanhe a artilharia e as classificações atualizadas em tempo real. Crie e impulsione sua equipe ao topo!
                </p>
                
                <div className="flex gap-3">
                  <button
                    onClick={() => setActiveTab('campeonatos')}
                    className="bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs py-2 px-4 rounded-lg transition-all"
                  >
                    Ver Classificação
                  </button>
                  <button
                    onClick={() => setActiveTab('meu-time')}
                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs py-2 px-4 rounded-lg transition-all border border-zinc-700"
                  >
                    Meu Time
                  </button>
                </div>
              </div>

              {/* Graphical placeholder representing a modern futuristic football field / emblem */}
              <div className="w-40 h-40 shrink-0 bg-[#1b1c25] rounded-full border-4 border-amber-500/10 flex items-center justify-center text-6xl shadow-inner relative z-10 animate-pulse">
                ⚽
              </div>
            </div>

            {/* Active Championships Grid */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold font-mono uppercase text-zinc-300 tracking-wider border-b border-zinc-800 pb-2.5 flex items-center gap-1.5">
                🏆 Campeonatos Ativos em Disputa
              </h3>
              {championships.filter(c => c.status === 'active').length === 0 ? (
                <div className="bg-[#12141c]/40 border border-zinc-800/40 rounded-xl p-6 text-center text-zinc-500 italic text-xs font-mono">
                  Nenhum campeonato ativo no momento.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fadeIn">
                  {championships.filter(c => c.status === 'active').map(champ => (
                    <div
                      key={champ.id}
                      onClick={() => {
                        setSelectedChampionshipId(champ.id);
                        setActiveTab('campeonatos');
                      }}
                      className="bg-[#12141c] border border-zinc-800/80 hover:border-zinc-700 rounded-xl p-4 cursor-pointer transition-all flex items-center gap-3 shadow-md group"
                    >
                      <span className="text-3xl bg-[#181b24] p-2.5 rounded-xl border border-zinc-800 group-hover:scale-105 transition-transform">{champ.logo}</span>
                      <div>
                        <h4 className="font-bold text-white text-xs font-display group-hover:text-emerald-400 transition-colors">{champ.name}</h4>
                        <span className="text-[10px] text-emerald-400 font-mono uppercase font-semibold block mt-0.5">Temporada {champ.season}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Match Grid Schedules and live streamings */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Scheduled matches (Col 1 & 2) */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                  <h3 className="text-sm font-bold font-mono uppercase text-zinc-300 tracking-wider flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-amber-500" /> Próximas Partidas Agendadas
                  </h3>
                  <span className="bg-zinc-800 text-zinc-400 text-[10px] px-2 py-0.5 rounded-full font-mono">
                    {matches.filter(m => m.status === 'scheduled').length}
                  </span>
                </div>

                <div className="space-y-3">
                  {matches.filter(m => m.status === 'scheduled').length === 0 ? (
                    <div className="bg-[#12141c]/40 border border-zinc-800/40 rounded-xl p-8 text-center">
                      <Calendar className="w-8 h-8 text-zinc-700 mx-auto mb-2" />
                      <p className="text-xs text-zinc-500 italic">Nenhuma partida agendada no momento.</p>
                    </div>
                  ) : (
                    sortMatches(matches.filter(m => m.status === 'scheduled')).map(match => {
                      const home = teams.find(t => t.id === match.homeTeamId);
                      const away = teams.find(t => t.id === match.awayTeamId);
                      const champName = championships.find(c => c.id === match.championshipId)?.name || 'Liga';

                      return (
                        <div 
                          key={match.id}
                          className="bg-[#12141c]/80 border border-zinc-800 rounded-xl p-4 hover:border-zinc-700 transition-all shadow-md"
                        >
                          <div className="flex justify-between items-center mb-3">
                            <span className="text-[10px] font-mono text-zinc-500 uppercase">{champName} • {match.phase}</span>
                            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 font-mono">
                              <Clock className="w-3.5 h-3.5" />
                              <span>
                                {match.undefinedDate || !match.date ? 'Data: Não definido' : formatMatchDate(match.date, false)}
                                {match.undefinedTime || !match.time ? ' | Horário: Não definido' : ` às ${match.time}`}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 items-center text-center">
                            <div className="font-bold text-white text-sm flex items-center justify-end gap-2 pr-2 overflow-hidden min-w-0">
                              <span className="truncate">{home?.name}</span> <TeamLogo logo={home?.logo} name={home?.name} size="sm" />
                            </div>
                            <div className="bg-zinc-800/40 py-1 rounded text-[10px] font-bold font-mono tracking-widest text-zinc-500 border border-zinc-800/80">VS</div>
                            <div className="font-bold text-white text-sm flex items-center justify-start gap-2 pl-2 overflow-hidden min-w-0">
                              <TeamLogo logo={away?.logo} name={away?.name} size="sm" /> <span className="truncate">{away?.name}</span>
                            </div>
                          </div>

                          {/* Twitch broadcast link */}
                          {match.liveUrl && (
                            <div className="mt-3 pt-2.5 border-t border-zinc-800/60 flex justify-center">
                              <a 
                                href={match.liveUrl} 
                                target="_blank" 
                                rel="noreferrer"
                                className="bg-red-500/10 text-red-400 hover:bg-red-500/20 text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1 border border-red-500/20"
                              >
                                <Tv className="w-3.5 h-3.5 animate-pulse" /> ASSISTIR AO VIVO TRANSMISSÃO
                              </a>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Finished match summaries (Col 3) */}
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                  <h3 className="text-sm font-bold font-mono uppercase text-zinc-300 tracking-wider flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400" /> Resultados Recentes
                  </h3>
                  <span className="bg-zinc-800 text-zinc-400 text-[10px] px-2 py-0.5 rounded-full font-mono">
                    {matches.filter(m => m.status === 'finished').length}
                  </span>
                </div>

                <div className="space-y-3">
                  {matches.filter(m => m.status === 'finished').length === 0 ? (
                    <div className="bg-[#12141c]/40 border border-zinc-800/40 rounded-xl p-8 text-center">
                      <Trophy className="w-8 h-8 text-zinc-700 mx-auto mb-2" />
                      <p className="text-xs text-zinc-500 italic">Nenhum resultado lançado ainda.</p>
                    </div>
                  ) : (
                    sortMatches(matches.filter(m => m.status === 'finished')).slice(0, 5).map(match => {
                      const home = teams.find(t => t.id === match.homeTeamId);
                      const away = teams.find(t => t.id === match.awayTeamId);

                      return (
                        <div 
                          key={match.id}
                          onClick={() => setSelectedMatch(match)}
                          className="bg-[#12141c]/60 border border-zinc-800 hover:border-zinc-700 p-4 rounded-xl cursor-pointer transition-all shadow-md relative overflow-hidden"
                        >
                          <div className="flex justify-between items-center text-[10px] text-zinc-500 font-mono mb-2">
                            <span>{match.undefinedDate || !match.date ? 'Data: Não definido' : formatMatchDate(match.date, false)}</span>
                            <span className="text-emerald-400 font-bold">Encerrada</span>
                          </div>

                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-white max-w-[80px] truncate">{home?.name}</span>
                            <span className="bg-[#181b24] px-2.5 py-1 rounded font-mono font-black text-white text-xs border border-zinc-800">
                              {match.scoreHome} - {match.scoreAway}
                            </span>
                            <span className="font-bold text-white max-w-[80px] truncate text-right">{away?.name}</span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

            </div>

            {/* Leaderboards Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
              
              {/* Artilheiros */}
              <div className="bg-[#12141c] border border-zinc-800/80 rounded-xl p-4 space-y-3 shadow-md">
                <h4 className="text-xs font-bold font-mono uppercase text-zinc-300 border-b border-zinc-800/60 pb-2 flex items-center gap-1.5">
                  ⚽ Artilharia da Liga (Gols)
                </h4>
                <div className="space-y-2">
                  {[...players].sort((a, b) => b.tournamentStats.goals - a.tournamentStats.goals).slice(0, 5).map((player, idx) => (
                    <div 
                      key={player.id} 
                      onClick={() => setSelectedPlayer(player)}
                      className="flex justify-between items-center text-xs py-1.5 hover:bg-zinc-800/25 px-1.5 rounded cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-zinc-500 font-mono font-bold w-4">#{idx + 1}</span>
                        {player.avatar ? (
                          <img src={player.avatar} className="w-5 h-5 rounded-full object-cover border border-zinc-800" />
                        ) : (
                          <div className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 text-zinc-400 font-bold text-[8px] uppercase font-mono">
                            {player.name ? player.name[0] : 'P'}
                          </div>
                        )}
                        <span className="text-zinc-200 font-medium truncate max-w-[100px]">{player.name}</span>
                      </div>
                      <strong className="text-emerald-400 font-mono">{player.tournamentStats.goals} G</strong>
                    </div>
                  ))}
                </div>
              </div>

              {/* Assistências */}
              <div className="bg-[#12141c] border border-zinc-800/80 rounded-xl p-4 space-y-3 shadow-md">
                <h4 className="text-xs font-bold font-mono uppercase text-zinc-300 border-b border-zinc-800/60 pb-2 flex items-center gap-1.5">
                  👟 Garçons (Assistências)
                </h4>
                <div className="space-y-2">
                  {[...players].sort((a, b) => b.tournamentStats.assists - a.tournamentStats.assists).slice(0, 5).map((player, idx) => (
                    <div 
                      key={player.id} 
                      onClick={() => setSelectedPlayer(player)}
                      className="flex justify-between items-center text-xs py-1.5 hover:bg-zinc-800/25 px-1.5 rounded cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-zinc-500 font-mono font-bold w-4">#{idx + 1}</span>
                        {player.avatar ? (
                          <img src={player.avatar} className="w-5 h-5 rounded-full object-cover border border-zinc-800" />
                        ) : (
                          <div className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 text-zinc-400 font-bold text-[8px] uppercase font-mono">
                            {player.name ? player.name[0] : 'P'}
                          </div>
                        )}
                        <span className="text-zinc-200 font-medium truncate max-w-[100px]">{player.name}</span>
                      </div>
                      <strong className="text-sky-400 font-mono">{player.tournamentStats.assists} A</strong>
                    </div>
                  ))}
                </div>
              </div>

              {/* Atletas Vencedores */}
              <div className="bg-[#12141c] border border-zinc-800/80 rounded-xl p-4 space-y-3 shadow-md">
                <h4 className="text-xs font-bold font-mono uppercase text-zinc-300 border-b border-zinc-800/60 pb-2 flex items-center gap-1.5">
                  ⭐ Atletas Vencedores (Vitórias)
                </h4>
                <div className="space-y-2">
                  {[...players].sort((a, b) => b.tournamentStats.wins - a.tournamentStats.wins).slice(0, 5).map((player, idx) => (
                    <div 
                      key={player.id} 
                      onClick={() => setSelectedPlayer(player)}
                      className="flex justify-between items-center text-xs py-1.5 hover:bg-zinc-800/25 px-1.5 rounded cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-zinc-500 font-mono font-bold w-4">#{idx + 1}</span>
                        {player.avatar ? (
                          <img src={player.avatar} className="w-5 h-5 rounded-full object-cover border border-zinc-800" />
                        ) : (
                          <div className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 text-zinc-400 font-bold text-[8px] uppercase font-mono">
                            {player.name ? player.name[0] : 'P'}
                          </div>
                        )}
                        <span className="text-zinc-200 font-medium truncate max-w-[100px]">{player.name}</span>
                      </div>
                      <strong className="text-amber-400 font-mono">{player.tournamentStats.wins} V</strong>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Quick news carousel preview */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold font-mono uppercase text-zinc-300 tracking-wider border-b border-zinc-800 pb-2">
                📢 Últimas Notícias e Boletins Oficiais
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {newsList.slice(0, 3).map(news => (
                  <div 
                    key={news.id}
                    onClick={() => setActiveTab('noticias')}
                    className="bg-[#12141c] border border-zinc-800 hover:border-zinc-700 rounded-xl overflow-hidden cursor-pointer transition-all shadow-lg flex flex-col"
                  >
                    <img 
                      src={news.image || 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop'} 
                      alt={news.title}
                      className="w-full h-36 object-cover"
                    />
                    <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[9px] font-mono text-zinc-500 uppercase">{news.date} | Por {news.author}</span>
                        <h4 className="font-bold text-white text-xs font-display line-clamp-2 mt-1 leading-snug">{news.title}</h4>
                      </div>
                      <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">{news.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: CAMPEONATOS (Dynamic Standing & visual playoffs trees) */}
        {activeTab === 'campeonatos' && (
          <ChampionshipsView 
            championships={championships}
            selectedChampionshipId={selectedChampionshipId}
            setSelectedChampionshipId={setSelectedChampionshipId}
            teams={teams}
            matches={matches}
          />
        )}

        {/* TAB 3: TIMES (TEAM REGISTRY & DETAILED ROSTERS) */}
        {activeTab === 'times' && (
          <div className="space-y-6" id="times-tab">
            <div>
              <h2 className="text-xl font-bold font-display text-white">Times Registrados na Liga</h2>
              <p className="text-xs text-zinc-500 font-mono">Confira os elencos oficiais, ratings e pontuações de todos os clubes inscritos</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {teams.map(team => {
                const roster = players.filter(p => p.teamId === team.id);
                const captain = players.find(p => p.id === team.captainId);

                return (
                  <div 
                    key={team.id}
                    className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 space-y-4 shadow-lg hover:border-zinc-700 transition-all relative overflow-hidden"
                  >
                    <div className="flex items-center gap-4">
                      <TeamLogo logo={team.logo} name={team.name} size="lg" />
                      <div className="overflow-hidden min-w-0 flex-1">
                        <h3 className="font-bold font-display text-white text-xl md:text-2xl truncate" title={team.name}>{team.name}</h3>
                        <span className="text-[10px] text-zinc-500 font-mono uppercase block mt-0.5">
                          Inscrito em: {team.createdDate} • Rating: {team.rating} pts
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-[#181b24]/40 p-2 rounded-lg border border-zinc-800/60 text-center font-mono text-[10px]">
                      <div>
                        <span className="text-zinc-500 block uppercase">Jogos</span>
                        <span className="font-bold text-zinc-300">{team.jogos}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block uppercase">Vits</span>
                        <span className="font-bold text-emerald-400">{team.vitorias}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block uppercase">Saldo</span>
                        <span className="font-bold text-white">{team.sg}</span>
                      </div>
                    </div>

                    <div className="space-y-1.5 border-t border-zinc-800/50 pt-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-500 font-mono">👑 Capitão Oficial:</span>
                        <span className="text-zinc-200 font-bold">{captain?.name || 'Não atribuído'}</span>
                      </div>

                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-500 font-mono">🏃 Roster / Elenco:</span>
                        <span className="text-zinc-200 font-bold">{roster.length} Atletas</span>
                      </div>
                    </div>

                    {/* Expand roster button overlay triggers modal */}
                    <button 
                      onClick={() => {
                        setSelectedTeamIdForDetail(team.id);
                      }}
                      className="w-full bg-[#181b24] hover:bg-zinc-800 text-zinc-300 font-semibold text-xs py-2 rounded-lg transition-colors border border-zinc-800"
                    >
                      Visualizar Elenco Completo
                    </button>
                  </div>
                );
              })}
            </div>

            {/* TEAM ROSTER DETAIL DRAWER MODAL */}
            {selectedTeamIdForDetail && (
              <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-[#12141c] border border-zinc-800 rounded-xl w-full max-w-lg p-6 relative shadow-2xl">
                  <button 
                    onClick={() => setSelectedTeamIdForDetail(null)}
                    className="absolute top-4 right-4 text-zinc-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  {(() => {
                    const activeT = teams.find(t => t.id === selectedTeamIdForDetail);
                    const listP = players.filter(p => p.teamId === selectedTeamIdForDetail);
                    return (
                      <div className="space-y-5">
                        <div className="flex items-center gap-4 border-b border-zinc-800 pb-3">
                          <TeamLogo logo={activeT?.logo} name={activeT?.name} size="lg" />
                          <div className="overflow-hidden min-w-0 flex-1">
                            <h3 className="font-bold font-display text-white text-xl md:text-2xl truncate">{activeT?.name}</h3>
                            <span className="text-xs text-zinc-500 font-mono">Elenco oficial dos atletas vinculados</span>
                          </div>
                        </div>

                        <div className="space-y-2 max-h-[350px] overflow-y-auto">
                          {listP.length === 0 ? (
                            <p className="text-xs text-zinc-500 italic py-4 text-center">Nenhum jogador associado a este time.</p>
                          ) : (
                            listP.map(p => (
                              <div 
                                key={p.id}
                                onClick={() => {
                                  setSelectedTeamIdForDetail(null);
                                  setSelectedPlayer(p);
                                }}
                                className="flex justify-between items-center p-2.5 bg-[#181b24]/60 border border-zinc-800 rounded-lg hover:border-zinc-700 cursor-pointer"
                              >
                                <div className="flex items-center gap-2.5">
                                  {p.avatar ? (
                                    <img src={p.avatar} className="w-8 h-8 rounded-full object-cover border border-zinc-800" />
                                  ) : (
                                    <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 text-zinc-400 font-bold text-xs uppercase font-mono">
                                      {p.name ? p.name[0] : 'P'}
                                    </div>
                                  )}
                                  <div>
                                    <span className="font-bold text-white text-xs">{p.name}</span>
                                    <span className="text-[10px] font-mono text-zinc-500 block uppercase">{p.role}</span>
                                  </div>
                                </div>
                                <ChevronRight className="w-4 h-4 text-zinc-600" />
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB: PARTIDAS */}
        {activeTab === 'partidas' && (
          <PartidasView 
            matches={matches}
            teams={teams}
            championships={championships}
            onSelectMatch={(m) => setSelectedMatch(m)}
          />
        )}

        {/* TAB: JOGADORES */}
        {activeTab === 'jogadores' && (
          <PlayersView 
            players={players}
            teams={teams}
            onSelectPlayer={(p) => setSelectedPlayer(p)}
          />
        )}

        {/* TAB: DUELOS */}
        {activeTab === 'duelos' && (
          <DuelosView 
            players={players}
            teams={teams}
          />
        )}

        {/* TAB: MEU TIME */}
        {activeTab === 'meu-time' && (
          <ProfileView 
            viewMode="team"
            currentUser={currentUser}
            players={players}
            teams={teams}
            onSelectPlayer={(p) => setSelectedPlayer(p)}
            onAvatarChange={(url) => handleAvatarChange(url)}
            onFileUpload={(e) => handleFileUpload(e)}
            onUpdateWofId={handleUpdateWofId}
          />
        )}

        {/* TAB: MEU PERFIL */}
        {activeTab === 'meu-perfil' && (
          <ProfileView 
            viewMode="profile"
            currentUser={currentUser}
            players={players}
            teams={teams}
            onSelectPlayer={(p) => setSelectedPlayer(p)}
            onAvatarChange={(url) => handleAvatarChange(url)}
            onFileUpload={(e) => handleFileUpload(e)}
            onUpdateWofId={handleUpdateWofId}
          />
        )}

        {/* TAB 5: ESTATÍSTICAS (STATISTICS - DUELS & DRIBBLES) */}
        {activeTab === 'estatisticas' && (
          <StatisticsView 
            players={players}
            teams={teams}
            awards={awards}
            currentUserId={currentUserId}
            onSelectPlayer={(p) => setSelectedPlayer(p)}
          />
        )}

        {/* TAB 6: NOTÍCIAS COMPLETO (NEWS ARTICLES) */}
        {activeTab === 'noticias' && (
          <div className="space-y-6" id="noticias-tab">
            <div>
              <h2 className="text-xl font-bold font-display text-white">Boletim de Notícias da ASL</h2>
              <p className="text-xs text-zinc-500 font-mono">Mantenha-se informado sobre decisões judiciais, súmulas de campeonatos e boletins oficiais</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {newsList.map(news => (
                <div 
                  key={news.id}
                  className="bg-[#12141c] border border-zinc-800 rounded-xl overflow-hidden shadow-lg hover:border-zinc-700 transition-all flex flex-col"
                >
                  <img 
                    src={news.image || 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop'} 
                    alt={news.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500 uppercase">
                        <span>Por {news.authorName}</span>
                        <span>{news.date}</span>
                      </div>
                      <h3 className="font-bold font-display text-white text-base leading-snug">{news.title}</h3>
                      <p className="text-xs text-zinc-400 leading-relaxed font-sans whitespace-pre-wrap">{news.content}</p>
                    </div>

                    {news.championshipId && (
                      <div className="pt-3 border-t border-zinc-800/60">
                        <span className="text-[9px] font-mono text-amber-500 uppercase font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                          🎯 {championships.find(c => c.id === news.championshipId)?.name}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: PAINEL ADMINISTRATIVO MASTER COMPLETO (9 SUB-TABS) */}
        {activeTab === 'admin' && adminMode && (
          <AdminPanel 
            currentUser={currentUser}
            players={players}
            teams={teams}
            matches={matches}
            awards={awards}
            championships={championships}
            newsList={newsList}
            adminLogs={adminLogs}
            activeAdminSubTab={activeAdminSubTab}
            setActiveAdminSubTab={setActiveAdminSubTab}
            onPromoteToAdmin={(id) => handlePromoteToAdmin(id)}
            onPromoteToAdminMaster={(id) => handlePromoteToAdminMaster(id)}
            onDemoteAdmin={(id) => handleDemoteAdmin(id)}
            onRemoveAdmin={(id) => handleRemoveAdmin(id)}
            onEditPlayer={(id, n, r, t) => handleEditPlayer(id, n, r, t)}
            onAdminUpdateWofId={(id, wof) => handleAdminUpdateWofId(id, wof)}
            onBanPlayer={(id) => handleBanPlayer(id)}
            onUnbanPlayer={(id) => handleUnbanPlayer(id)}
            onDeleteUser={(id) => handleDeleteUser(id)}
            onResetUserPassword={(id, pass) => handleResetUserPassword(id, pass)}
            onEditTeamDirect={(id, n, l, c) => handleEditTeamDirect(id, n, l, c)}
            onAddPlayerToTeamDirectly={(pid, tid) => handleAddPlayerToTeamDirectly(pid, tid)}
            onCreateChampionship={(e, groups, groupSettings) => handleCreateChampionship(e, groups, groupSettings)}
            onEditChampionship={(id, n, l, s, t, r, groups, groupSettings, status, statusMode) => handleEditChampionship(id, n, l, s, t, r, groups, groupSettings, status, statusMode)}
            onDeleteChampionship={(id) => handleDeleteChampionship(id)}
            onCreateMatchDirect={(matchData) => handleCreateMatchDirect(matchData)}
            onEditMatchDirect={(id, fields) => handleEditMatchDirect(id, fields)}
            onDeleteMatchDirect={(id) => handleDeleteMatchDirect(id)}
            onAssignAwardDirect={(title, winnerId, winnerName, winnerTeam, year, desc, champId, s) => handleAssignAwardDirect(title, winnerId, winnerName, winnerTeam, year, desc, champId, s)}
            onManualRegisterResult={(e) => handleManualRegisterResult(e)}
            onRegisterWO={(mid, tid) => handleRegisterWO(mid, tid)}
            onCreateNews={(e) => handleCreateNews(e)}
            onEditNews={(id, t, im, c, cid) => handleEditNews(id, t, im, c, cid)}
            onDeleteNews={(id) => handleDeleteNews(id)}
            onDeleteTeam={(id) => handleDeleteTeam(id)}
            onRemovePlayerFromTeam={(pid, tid) => handleRemovePlayerFromTeam(pid, tid)}
            onCreateTeam={(e) => handleCreateTeam(e)}

            // Controllers
            newTeamName={newTeamName} setNewTeamName={setNewTeamName}
            newTeamLogo={newTeamLogo} setNewTeamLogo={setNewTeamLogo}
            invitePlayerId={invitePlayerId} setInvitePlayerId={setInvitePlayerId}
            inviteTeamId={inviteTeamId} setInviteTeamId={setInviteTeamId}

            newChampName={newChampName} setNewChampName={setNewChampName}
            newChampLogo={newChampLogo} setNewChampLogo={setNewChampLogo}
            newChampSeason={newChampSeason} setNewChampSeason={setNewChampSeason}
            newChampType={newChampType} setNewChampType={setNewChampType}
            newChampRules={newChampRules} setNewChampRules={setNewChampRules}

            selectedAwardTitle={selectedAwardTitle} setSelectedAwardTitle={setSelectedAwardTitle}
            awardWinnerName={awardWinnerName} setAwardWinnerName={setAwardWinnerName}
            awardWinnerTeam={awardWinnerTeam} setAwardWinnerTeam={setAwardWinnerTeam}
            awardYear={awardYear} setAwardYear={setAwardYear}
            awardDescription={awardDescription} setAwardDescription={setAwardDescription}
            awardChampionshipId={awardChampionshipId} setAwardChampionshipId={setAwardChampionshipId}
            awardSeason={awardSeason} setAwardSeason={setAwardSeason}

            newNewsTitle={newNewsTitle} setNewNewsTitle={setNewNewsTitle}
            newNewsImage={newNewsImage} setNewNewsImage={setNewNewsImage}
            newNewsContent={newNewsContent} setNewNewsContent={setNewNewsContent}
            newNewsChampId={newNewsChampId} setNewNewsChampId={setNewNewsChampId}

            registerResultMatchId={registerResultMatchId} setRegisterResultMatchId={setRegisterResultMatchId}
            manualMatchHomeScore={manualMatchHomeScore} setManualMatchHomeScore={setManualMatchHomeScore}
            manualMatchAwayScore={manualMatchAwayScore} setManualMatchAwayScore={setManualMatchAwayScore}
            manualMatchMvp={manualMatchMvp} setManualMatchMvp={setManualMatchMvp}
            detailedGoals={detailedGoals} setDetailedGoals={setDetailedGoals}
            detailedCards={detailedCards} setDetailedCards={setDetailedCards}
            detailedSubs={detailedSubs} setDetailedSubs={setDetailedSubs}
            hasExtraTime={hasExtraTime} setHasExtraTime={setHasExtraTime}
            penaltiesHome={penaltiesHome} setPenaltiesHome={setPenaltiesHome}
            penaltiesAway={penaltiesAway} setPenaltiesAway={setPenaltiesAway}
          />
        )}

      </main>

      {/* FOOTER */}
      <footer className="bg-[#0b0c10] border-t border-zinc-800/80 py-6 text-center text-xs text-zinc-500">
        <p className="font-mono">© 2026 Campeonato Regional • Desenvolvido de acordo com Regulamentos Oficiais do WOF</p>
      </footer>

      {/* MODAL 1: FINISHED MATCH STATISTICS OVERLAY */}
      {selectedMatch && (
        <MatchDetailModal 
          match={selectedMatch}
          teams={teams}
          players={players}
          onClose={() => setSelectedMatch(null)}
        />
      )}

      {/* MODAL 2: PLAYER PROFILE OVERLAY */}
      {selectedPlayer && (
        <PlayerProfileModal 
          player={selectedPlayer}
          teams={teams}
          awards={awards}
          onClose={() => setSelectedPlayer(null)}
        />
      )}

      {/* MODAL 3: SCHEDULE MATCH MODAL */}
      {showAddMatchModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#12141c] border border-zinc-800 rounded-xl w-full max-w-md p-6 relative">
            <button 
              onClick={() => {
                setShowAddMatchModal(false);
                setEditingMatch(null);
              }}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold font-display text-white mb-4 uppercase tracking-wider">
              {editingMatch ? 'Editar Partida Agendada' : 'Agendar Nova Partida'}
            </h3>

            <form onSubmit={handleSaveMatch} className="space-y-4">
              <div>
                <label className="text-xs text-zinc-400 font-mono block mb-1">Campeonato do Jogo (Obrigatório):</label>
                <select
                  required
                  value={matchChampId}
                  onChange={(e) => {
                    const champId = e.target.value;
                    setMatchChampId(champId);
                    const champ = championships.find(c => c.id === champId);
                    if (champ && champ.groups && Object.keys(champ.groups).length > 0) {
                      setMatchGroup(Object.keys(champ.groups)[0]);
                    } else {
                      setMatchGroup('');
                    }
                  }}
                  className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                >
                  <option value="">-- Selecione o Campeonato --</option>
                  {championships.map(c => (
                    <option key={c.id} value={c.id}>{c.logo} {c.name}</option>
                  ))}
                </select>
              </div>

              {!matchChampId ? (
                <div className="bg-zinc-900/40 border border-dashed border-zinc-800 rounded-lg p-6 text-center text-zinc-500 italic text-xs">
                  ⚠️ Selecione um campeonato acima para liberar os campos.
                </div>
              ) : (() => {
                const selectedChamp = championships.find(c => c.id === matchChampId);
                const availableGroupNames = selectedChamp && selectedChamp.groups ? Object.keys(selectedChamp.groups) : [];

                let filteredTeamsForModal = teams;
                if (selectedChamp && (selectedChamp.type === 'groups' || (selectedChamp.type === 'mixed' && matchMixedSubMode === 'groups')) && selectedChamp.groups && matchGroup) {
                  const teamIdsInGroup = selectedChamp.groups[matchGroup] || [];
                  filteredTeamsForModal = teams.filter(t => teamIdsInGroup.includes(t.id));
                }

                return (
                  <>
                    {/* Mixed mode selector */}
                    {selectedChamp?.type === 'mixed' && (
                      <div className="bg-[#181b24]/50 p-2 rounded border border-zinc-800 flex items-center justify-between">
                        <span className="text-[10px] text-zinc-400 font-mono">Etapa do Campeonato Misto:</span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setMatchMixedSubMode('groups')}
                            className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all ${
                              matchMixedSubMode === 'groups'
                                ? 'bg-amber-500 text-black shadow'
                                : 'bg-[#12141c] text-zinc-400 hover:text-white border border-zinc-800'
                            }`}
                          >
                            Grupos
                          </button>
                          <button
                            type="button"
                            onClick={() => setMatchMixedSubMode('playoffs')}
                            className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all ${
                              matchMixedSubMode === 'playoffs'
                                ? 'bg-amber-500 text-black shadow'
                                : 'bg-[#12141c] text-zinc-400 hover:text-white border border-zinc-800'
                            }`}
                          >
                            Mata-mata
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Group Selector */}
                    {((selectedChamp?.type === 'groups') || (selectedChamp?.type === 'mixed' && matchMixedSubMode === 'groups')) && (
                      <div>
                        <label className="text-xs text-zinc-400 font-mono block mb-1">Grupo:</label>
                        {availableGroupNames.length > 0 ? (
                          <select
                            value={matchGroup}
                            onChange={(e) => setMatchGroup(e.target.value)}
                            className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                          >
                            {availableGroupNames.map(g => (
                              <option key={g} value={g}>{g}</option>
                            ))}
                          </select>
                        ) : (
                          <div className="text-[10px] text-amber-500 italic bg-amber-500/5 p-1.5 rounded border border-amber-500/10">
                            Nenhum grupo cadastrado neste campeonato.
                          </div>
                        )}
                      </div>
                    )}

                    {/* Playoffs configuration */}
                    {((selectedChamp?.type === 'playoffs') || (selectedChamp?.type === 'mixed' && matchMixedSubMode === 'playoffs')) && (
                      <div className="space-y-3 bg-zinc-900/30 p-2.5 rounded border border-zinc-800/60">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-xs text-zinc-400 font-mono block mb-1">Fase Mata-mata:</label>
                            <select
                              value={playoffPhase}
                              onChange={(e) => setPlayoffPhase(e.target.value)}
                              className="bg-[#181b24] border border-zinc-800 rounded px-2 py-1.5 text-xs text-white w-full focus:outline-none"
                            >
                              <option value="16 avos de final">16 avos de final</option>
                              <option value="Oitavas de final">Oitavas de final</option>
                              <option value="Quartas de final">Quartas de final</option>
                              <option value="Semifinal">Semifinal</option>
                              <option value="Grande Final">Grande Final</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-xs text-zinc-400 font-mono block mb-1">Formato:</label>
                            <select
                              value={playoffType}
                              onChange={(e) => setPlayoffType(e.target.value as 'single' | 'two_legs')}
                              className="bg-[#181b24] border border-zinc-800 rounded px-2 py-1.5 text-xs text-white w-full focus:outline-none"
                            >
                              <option value="single">Jogo Único</option>
                              <option value="two_legs">Ida e Volta</option>
                            </select>
                          </div>
                        </div>

                        {playoffType === 'two_legs' && (
                          <div>
                            <label className="text-xs text-zinc-400 font-mono block mb-1">Qual jogo é?</label>
                            <select
                              value={playoffLeg}
                              onChange={(e) => setPlayoffLeg(e.target.value as 'Ida' | 'Volta')}
                              className="bg-[#181b24] border border-zinc-800 rounded px-2 py-1.5 text-xs text-white w-full focus:outline-none"
                            >
                              <option value="Ida">Jogo de Ida</option>
                              <option value="Volta">Jogo de Volta</option>
                            </select>
                          </div>
                        )}
                      </div>
                    )}

                    <div>
                      <label className="text-xs text-zinc-400 font-mono block mb-1">Time Mandante:</label>
                      <select
                        required
                        value={matchHomeTeam}
                        onChange={(e) => setMatchHomeTeam(e.target.value)}
                        className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                      >
                        <option value="">-- Escolha Mandante --</option>
                        {filteredTeamsForModal.map(t => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs text-zinc-400 font-mono block mb-1">Time Visitante:</label>
                      <select
                        required
                        value={matchAwayTeam}
                        onChange={(e) => setMatchAwayTeam(e.target.value)}
                        className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                      >
                        <option value="">-- Escolha Visitante --</option>
                        {filteredTeamsForModal.map(t => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {((selectedChamp?.type === 'points') || (selectedChamp?.type === 'groups') || (selectedChamp?.type === 'mixed' && matchMixedSubMode === 'groups')) ? (
                        <div>
                          <label className="text-xs text-zinc-400 font-mono block mb-1">Rodada:</label>
                          <input 
                            type="number" required min="1"
                            value={matchRound}
                            onChange={(e) => setMatchRound(parseInt(e.target.value) || 1)}
                            className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-mono"
                          />
                        </div>
                      ) : (
                        <div className="flex items-center text-zinc-500 italic text-[11px] font-mono px-2 pt-5">
                          ℹ️ Fase Eliminatória
                        </div>
                      )}

                      <div>
                        <label className="text-xs text-zinc-400 font-mono block mb-1">Data:</label>
                        <input 
                          type="date" required
                          value={matchDate}
                          onChange={(e) => setMatchDate(e.target.value)}
                          className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-zinc-400 font-mono block mb-1">Horário:</label>
                        <input 
                          type="time" required
                          value={matchTime}
                          onChange={(e) => setMatchTime(e.target.value)}
                          className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-zinc-400 font-mono block mb-1">Estádio / Arena:</label>
                        <input 
                          type="text" placeholder="Ex: Arena Principal"
                          value={matchStadium}
                          onChange={(e) => setMatchStadium(e.target.value)}
                          className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-zinc-400 font-mono block mb-1">Árbitro Escalonado:</label>
                        <input 
                          type="text" placeholder="Ex: Sandro Ricci"
                          value={matchReferee}
                          onChange={(e) => setMatchReferee(e.target.value)}
                          className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-zinc-400 font-mono block mb-1">Link de Transmissão (Twitch/YouTube) - Opcional:</label>
                        <input 
                          type="url"
                          placeholder="https://twitch.tv/campeonato"
                          value={matchLiveUrl}
                          onChange={(e) => setMatchLiveUrl(e.target.value)}
                          className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                        />
                      </div>
                    </div>

                    <button 
                      type="submit"
                      className="bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs py-2 px-4 rounded w-full mt-2 uppercase font-mono cursor-pointer"
                    >
                      {editingMatch ? '💾 Salvar Alterações' : '📅 Agendar Partida'}
                    </button>
                  </>
                );
              })()}
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: GEMINI-POWERED OCR ENCERRA PARTIDA WIZARD */}
      {showFinishMatchModal && finishingMatch && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#12141c] border border-zinc-800 rounded-xl w-full max-w-2xl overflow-hidden shadow-2xl relative my-8">
            
            {/* Header bar */}
            <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-[#0d0e12]">
              <span className="text-xs font-bold font-mono text-amber-500">Fechamento Rápido via OCR Inteligência Artificial</span>
              <button 
                onClick={() => setShowFinishMatchModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFinishMatchSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              
              {/* Match Score section */}
              <div className="bg-[#181b24] p-4 rounded-xl border border-zinc-800 text-center space-y-4">
                <span className="text-xs font-mono text-zinc-500 block uppercase font-bold">Placar Oficial</span>
                <div className="flex items-center justify-center gap-6">
                  
                  {/* Home */}
                  <div className="text-right w-1/3">
                    <span className="text-lg font-black font-display text-amber-500 block">
                      {teams.find(t => t.id === finishingMatch.homeTeamId)?.name}
                    </span>
                  </div>

                  {/* Input Score Home */}
                  <input 
                    type="number" min="0" required
                    value={scoreHome}
                    onChange={(e) => setScoreHome(parseInt(e.target.value) || 0)}
                    className="bg-[#12141c] border border-zinc-800 rounded px-2 py-3 text-xl font-bold font-mono text-white text-center w-16"
                  />

                  <span className="text-zinc-500 font-bold">-</span>

                  {/* Input Score Away */}
                  <input 
                    type="number" min="0" required
                    value={scoreAway}
                    onChange={(e) => setScoreAway(parseInt(e.target.value) || 0)}
                    className="bg-[#12141c] border border-zinc-800 rounded px-2 py-3 text-xl font-bold font-mono text-white text-center w-16"
                  />

                  {/* Away */}
                  <div className="text-left w-1/3">
                    <span className="text-lg font-black font-display text-emerald-400 block">
                      {teams.find(t => t.id === finishingMatch.awayTeamId)?.name}
                    </span>
                  </div>

                </div>
              </div>

              {/* INTEGRATION 1: OCR IMAGE PARSING FIELD */}
              <div className="bg-[#181b24]/50 border border-zinc-800 border-dashed p-5 rounded-xl text-center space-y-3">
                <Upload className="w-8 h-8 text-amber-500 mx-auto animate-bounce" />
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Enviar Print do Fim de Jogo (OCR Inteligente)</h4>
                  <p className="text-[11px] text-zinc-500 font-mono mt-1 max-w-sm mx-auto leading-relaxed">
                    Arraste ou selecione a imagem do fim de jogo. A IA do Gemini irá ler o placar, posse de bola, chutes e faltas instantaneamente!
                  </p>
                </div>
                
                <div className="relative inline-block">
                  <input 
                    type="file" 
                    id="stats-image-file"
                    accept="image/*"
                    onChange={handleStatsImageUpload}
                    className="hidden"
                  />
                  <label 
                    htmlFor="stats-image-file"
                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold text-xs px-4 py-2 rounded border border-zinc-700 cursor-pointer block"
                  >
                    Selecionar Imagem
                  </label>
                </div>

                {isParsingImage && (
                  <div className="flex items-center justify-center gap-2 text-xs text-amber-400 font-mono mt-2 animate-pulse">
                    <RefreshCw className="w-4 h-4 animate-spin" /> {parsingMessage}
                  </div>
                )}
              </div>

              {/* MANUAL STATS ADJUSTMENTS SECTION */}
              <div className="space-y-4">
                <h4 className="text-xs font-black font-mono uppercase text-zinc-400 tracking-wider border-b border-zinc-800 pb-2">
                  Estatísticas de Jogo (Extraídas da Súmula)
                </h4>

                <div className="grid grid-cols-3 gap-4 text-center items-center font-mono text-xs">
                  <span className="text-amber-500 font-bold">MANDANTE</span>
                  <span className="text-zinc-500">MÉTRICA</span>
                  <span className="text-emerald-400 font-bold">VISITANTE</span>

                  {/* Posse de bola */}
                  <input 
                    type="number" min="0" max="100"
                    value={gameStats.posseHome}
                    onChange={(e) => setGameStats({ ...gameStats, posseHome: parseInt(e.target.value) || 0, posseAway: 100 - (parseInt(e.target.value) || 0) })}
                    className="bg-[#181b24] border border-zinc-800 rounded py-1 text-center text-white"
                  />
                  <span className="text-zinc-400">Posse de Bola (%)</span>
                  <input 
                    type="number" min="0" max="100"
                    value={gameStats.posseAway}
                    onChange={(e) => setGameStats({ ...gameStats, posseAway: parseInt(e.target.value) || 0, posseHome: 100 - (parseInt(e.target.value) || 0) })}
                    className="bg-[#181b24] border border-zinc-800 rounded py-1 text-center text-white"
                  />

                  {/* Laterais */}
                  <input 
                    type="number" min="0"
                    value={gameStats.lateraisHome}
                    onChange={(e) => setGameStats({ ...gameStats, lateraisHome: parseInt(e.target.value) || 0 })}
                    className="bg-[#181b24] border border-zinc-800 rounded py-1 text-center text-white"
                  />
                  <span className="text-zinc-400">Laterais</span>
                  <input 
                    type="number" min="0"
                    value={gameStats.lateraisAway}
                    onChange={(e) => setGameStats({ ...gameStats, lateraisAway: parseInt(e.target.value) || 0 })}
                    className="bg-[#181b24] border border-zinc-800 rounded py-1 text-center text-white"
                  />

                  {/* Escanteios */}
                  <input 
                    type="number" min="0"
                    value={gameStats.escanteiosHome}
                    onChange={(e) => setGameStats({ ...gameStats, escanteiosHome: parseInt(e.target.value) || 0 })}
                    className="bg-[#181b24] border border-zinc-800 rounded py-1 text-center text-white"
                  />
                  <span className="text-zinc-400">Escanteios</span>
                  <input 
                    type="number" min="0"
                    value={gameStats.escanteiosAway}
                    onChange={(e) => setGameStats({ ...gameStats, escanteiosAway: parseInt(e.target.value) || 0 })}
                    className="bg-[#181b24] border border-zinc-800 rounded py-1 text-center text-white"
                  />

                  {/* Tiros de meta */}
                  <input 
                    type="number" min="0"
                    value={gameStats.tirosMetaHome}
                    onChange={(e) => setGameStats({ ...gameStats, tirosMetaHome: parseInt(e.target.value) || 0 })}
                    className="bg-[#181b24] border border-zinc-800 rounded py-1 text-center text-white"
                  />
                  <span className="text-zinc-400">Tiros de Meta</span>
                  <input 
                    type="number" min="0"
                    value={gameStats.tirosMetaAway}
                    onChange={(e) => setGameStats({ ...gameStats, tirosMetaAway: parseInt(e.target.value) || 0 })}
                    className="bg-[#181b24] border border-zinc-800 rounded py-1 text-center text-white"
                  />

                  {/* Faltas */}
                  <input 
                    type="number" min="0"
                    value={gameStats.faltasHome}
                    onChange={(e) => setGameStats({ ...gameStats, faltasHome: parseInt(e.target.value) || 0 })}
                    className="bg-[#181b24] border border-zinc-800 rounded py-1 text-center text-white"
                  />
                  <span className="text-zinc-400">Faltas</span>
                  <input 
                    type="number" min="0"
                    value={gameStats.faltasAway}
                    onChange={(e) => setGameStats({ ...gameStats, faltasAway: parseInt(e.target.value) || 0 })}
                    className="bg-[#181b24] border border-zinc-800 rounded py-1 text-center text-white"
                  />

                  {/* Passes */}
                  <input 
                    type="number" min="0"
                    value={gameStats.passesHome}
                    onChange={(e) => setGameStats({ ...gameStats, passesHome: parseInt(e.target.value) || 0 })}
                    className="bg-[#181b24] border border-zinc-800 rounded py-1 text-center text-white"
                  />
                  <span className="text-zinc-400">Passes Completos</span>
                  <input 
                    type="number" min="0"
                    value={gameStats.passesAway}
                    onChange={(e) => setGameStats({ ...gameStats, passesAway: parseInt(e.target.value) || 0 })}
                    className="bg-[#181b24] border border-zinc-800 rounded py-1 text-center text-white"
                  />
                </div>
              </div>

              {/* MVP & PLAYER CONTRIBUTIONS IN FORM (GOALS / ASSISTS) */}
              <div className="space-y-4">
                <h4 className="text-xs font-black font-mono uppercase text-zinc-400 tracking-wider border-b border-zinc-800 pb-2">
                  Destaques e Participações Individuais
                </h4>

                <div className="space-y-3">
                  {/* Select MVP */}
                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Craque do Jogo (MVP):</label>
                    <select
                      value={mvpPlayerId}
                      onChange={(e) => setMvpPlayerId(e.target.value)}
                      className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                    >
                      <option value="">-- Escolha o Jogador MVP --</option>
                      {players.filter(p => p.teamId === finishingMatch.homeTeamId || p.teamId === finishingMatch.awayTeamId).map(p => (
                        <option key={p.id} value={p.id}>{p.name} ({teams.find(t => t.id === p.teamId)?.name})</option>
                      ))}
                    </select>
                  </div>

                  {/* Multi-assign Goal scorers & Assists for players */}
                  <div className="bg-[#181b24]/30 border border-zinc-800/80 p-4 rounded-xl space-y-3">
                    <span className="text-xs font-bold font-mono text-amber-500 block">Distribuir Gols e Assistências Rápidas</span>
                    
                    <div className="space-y-2.5 max-h-[200px] overflow-y-auto pr-1">
                      {players.filter(p => p.teamId === finishingMatch.homeTeamId || p.teamId === finishingMatch.awayTeamId).map(p => {
                        const currentScorer = matchScorers.find(s => s.playerId === p.id);
                        const currentResultAssist = matchAssists.find(a => a.playerId === p.id);

                        return (
                          <div key={p.id} className="flex justify-between items-center text-xs bg-[#12141c]/60 p-2 rounded border border-zinc-800/40">
                            <div>
                              <span className="font-semibold text-zinc-300">{p.name}</span>
                              <span className="text-[9px] text-zinc-500 font-mono block">Equipe: {teams.find(t => t.id === p.teamId)?.name}</span>
                            </div>

                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-zinc-500 font-mono">Gols:</span>
                                <input 
                                  type="number" min="0"
                                  value={currentScorer?.goals || 0}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value) || 0;
                                    const filtered = matchScorers.filter(s => s.playerId !== p.id);
                                    setMatchScorers([...filtered, { playerId: p.id, goals: val }]);
                                  }}
                                  className="bg-[#181b24] border border-zinc-800 rounded w-10 text-center text-white py-0.5 text-xs font-mono"
                                />
                              </div>

                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-zinc-500 font-mono font-semibold text-sky-400">Assists:</span>
                                <input 
                                  type="number" min="0"
                                  value={currentResultAssist?.assists || 0}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value) || 0;
                                    const filtered = matchAssists.filter(a => a.playerId !== p.id);
                                    setMatchAssists([...filtered, { playerId: p.id, assists: val }]);
                                  }}
                                  className="bg-[#181b24] border border-zinc-800 rounded w-10 text-center text-white py-0.5 text-xs font-mono"
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              </div>

              {/* Submit panel */}
              <div className="border-t border-zinc-800/60 pt-4 flex justify-end gap-3 font-mono">
                <button
                  type="button"
                  onClick={() => setShowFinishMatchModal(false)}
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs px-4 py-2 rounded"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs px-5 py-2 rounded shadow uppercase"
                >
                  ✓ Encerrar Partida Oficial
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Admin Login Modal */}
      {showAdminLoginModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4" id="admin-login-modal">
          <div className="bg-[#12141c] border border-zinc-800 rounded-xl w-full max-w-sm overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-zinc-800 bg-[#0d0e12] flex justify-between items-center">
              <span className="text-xs font-mono text-zinc-400">Autenticação de Administrador</span>
              <button 
                onClick={() => {
                  setShowAdminLoginModal(false);
                  setPendingAdminUserId(null);
                }}
                className="text-zinc-400 hover:text-white p-1 hover:bg-zinc-800 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleAdminLoginSubmit} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-zinc-400 uppercase block">Senha do ADM</label>
                <input 
                  type="password"
                  placeholder="Digite a senha (ex: admin ou 1234)"
                  value={passwordAttempt}
                  onChange={(e) => setPasswordAttempt(e.target.value)}
                  autoFocus
                  className="bg-[#181b24] border border-zinc-800 rounded-lg w-full text-white px-3 py-2 text-sm focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              {loginError && (
                <p className="text-xs text-rose-500 font-mono">{loginError}</p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAdminLoginModal(false);
                    setPendingAdminUserId(null);
                  }}
                  className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs py-2 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs py-2 rounded-lg transition-colors shadow-lg shadow-amber-950/20"
                >
                  Entrar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <SupabaseDiagnostic onRefreshData={fetchDBData} currentUserId={currentUserId} />

    </div>
  );
}
