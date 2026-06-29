import React, { useState } from 'react';
import { 
  Trophy, Users, Shield, Award, Calendar, Plus, Edit, Trash, Settings, 
  Check, Play, ArrowLeftRight, UserCheck, UserX, AlertTriangle, Search, 
  ShieldAlert, Newspaper, FileText, ClipboardList, RefreshCw, X, LogIn, Crown,
  Camera, FileJson
} from 'lucide-react';
import { Player, Team, Match, Award as AwardType, Championship, News, AdminLog, MatchGoal, MatchCard, MatchSubstitution, MatchStats, MatchPlayerStat, formatMatchDate, formatMatchTime, sortMatches } from '../types';
import { TeamLogo } from './TeamLogo';

interface AdminPanelProps {
  currentUser: Player;
  players: Player[];
  teams: Team[];
  matches: Match[];
  awards: AwardType[];
  championships: Championship[];
  newsList: News[];
  adminLogs: AdminLog[];
  activeAdminSubTab: 'dashboard' | 'admins' | 'users' | 'teams' | 'championships' | 'matches' | 'awards' | 'news' | 'logs';
  setActiveAdminSubTab: (tab: 'dashboard' | 'admins' | 'users' | 'teams' | 'championships' | 'matches' | 'awards' | 'news' | 'logs') => void;
  onPromoteToAdmin: (id: string) => void;
  onPromoteToAdminMaster: (id: string) => void;
  onDemoteAdmin: (id: string) => void;
  onRemoveAdmin: (id: string) => void;
  onEditPlayer: (id: string, name: string, role: 'Membro' | 'Capitão' | 'Admin' | 'Admin Master', teamId: string | null) => void;
  onAdminUpdateWofId: (targetUserId: string, newWofId: string) => Promise<{ success: boolean; error?: string }>;
  onBanPlayer: (id: string) => void;
  onUnbanPlayer: (id: string) => void;
  onDeleteUser?: (id: string) => void;
  onResetUserPassword?: (id: string, newPass: string) => void;
  onEditTeamDirect: (id: string, name: string, logo: string, captainId: string | null) => void;
  onAddPlayerToTeamDirectly: (playerId: string, teamId: string) => void;
  onCreateChampionship: (
    e: React.FormEvent,
    groups?: { [groupName: string]: string[] },
    groupSettings?: { [groupName: string]: { qualifiedCount: number; relegatedCount: number } }
  ) => void;
  onEditChampionship: (
    id: string,
    name: string,
    logo: string,
    season: string,
    type: 'points' | 'groups' | 'playoffs' | 'mixed',
    rules: string,
    groups?: { [groupName: string]: string[] },
    groupSettings?: { [groupName: string]: { qualifiedCount: number; relegatedCount: number } },
    status?: 'scheduled' | 'active' | 'finished',
    statusMode?: 'auto' | 'manual'
  ) => void;
  onDeleteChampionship: (id: string) => void;
  onCreateMatchDirect: (matchData: Partial<Match>) => void;
  onEditMatchDirect: (id: string, fields: Partial<Match>) => void;
  onDeleteMatchDirect: (id: string) => void;
  onAssignAwardDirect: (
    title: string,
    winnerId: string,
    winnerName: string,
    winnerTeam: string,
    year: string,
    desc: string,
    champId?: string,
    season?: string
  ) => void;
  onManualRegisterResult: (e: React.FormEvent, customFields?: Partial<Match>) => void;
  onRegisterWO: (matchId: string, winnerTeamId: string) => void;
  onCreateNews: (e: React.FormEvent) => void;
  onEditNews: (id: string, title: string, image: string, content: string, championshipId: string) => void;
  onDeleteNews: (id: string) => void;
  onDeleteTeam: (id: string) => void;
  onRemovePlayerFromTeam: (playerId: string, teamId: string) => void;
  onCreateTeam: (e: React.FormEvent) => void;

  // State controls for forms that live in the props context
  newTeamName: string;
  setNewTeamName: (val: string) => void;
  newTeamLogo: string;
  setNewTeamLogo: (val: string) => void;
  invitePlayerId: string;
  setInvitePlayerId: (val: string) => void;
  inviteTeamId: string;
  setInviteTeamId: (val: string) => void;

  newChampName: string;
  setNewChampName: (val: string) => void;
  newChampLogo: string;
  setNewChampLogo: (val: string) => void;
  newChampSeason: string;
  setNewChampSeason: (val: string) => void;
  newChampType: 'points' | 'groups' | 'playoffs' | 'mixed';
  setNewChampType: (val: 'points' | 'groups' | 'playoffs' | 'mixed') => void;
  newChampRules: string;
  setNewChampRules: (val: string) => void;

  selectedAwardTitle: string;
  setSelectedAwardTitle: (val: string) => void;
  awardWinnerName: string;
  setAwardWinnerName: (val: string) => void;
  awardWinnerTeam: string;
  setAwardWinnerTeam: (val: string) => void;
  awardYear: string;
  setAwardYear: (val: string) => void;
  awardDescription: string;
  setAwardDescription: (val: string) => void;
  awardChampionshipId: string;
  setAwardChampionshipId: (val: string) => void;
  awardSeason: string;
  setAwardSeason: (val: string) => void;

  newNewsTitle: string;
  setNewNewsTitle: (val: string) => void;
  newNewsImage: string;
  setNewNewsImage: (val: string) => void;
  newNewsContent: string;
  setNewNewsContent: (val: string) => void;
  newNewsChampId: string;
  setNewNewsChampId: (val: string) => void;

  // Manual event details states for results
  registerResultMatchId: string | null;
  setRegisterResultMatchId: (val: string | null) => void;
  manualMatchHomeScore: number;
  setManualMatchHomeScore: (val: number) => void;
  manualMatchAwayScore: number;
  setManualMatchAwayScore: (val: number) => void;
  manualMatchMvp: string;
  setManualMatchMvp: (val: string) => void;
  detailedGoals: MatchGoal[];
  setDetailedGoals: (val: MatchGoal[]) => void;
  detailedCards: MatchCard[];
  setDetailedCards: (val: MatchCard[]) => void;
  detailedSubs: MatchSubstitution[];
  setDetailedSubs: (val: MatchSubstitution[]) => void;
  hasExtraTime: boolean;
  setHasExtraTime: (val: boolean) => void;
  penaltiesHome: number;
  setPenaltiesHome: (val: number) => void;
  penaltiesAway: number;
  setPenaltiesAway: (val: number) => void;
}

export default function AdminPanel({
  currentUser,
  players,
  teams,
  matches,
  awards,
  championships,
  newsList,
  adminLogs,
  activeAdminSubTab,
  setActiveAdminSubTab,
  onPromoteToAdmin,
  onPromoteToAdminMaster,
  onDemoteAdmin,
  onRemoveAdmin,
  onEditPlayer,
  onAdminUpdateWofId,
  onBanPlayer,
  onUnbanPlayer,
  onDeleteUser,
  onResetUserPassword,
  onEditTeamDirect,
  onAddPlayerToTeamDirectly,
  onCreateChampionship,
  onEditChampionship,
  onDeleteChampionship,
  onCreateMatchDirect,
  onEditMatchDirect,
  onDeleteMatchDirect,
  onAssignAwardDirect,
  onManualRegisterResult,
  onRegisterWO,
  onCreateNews,
  onEditNews,
  onDeleteNews,
  onDeleteTeam,
  onRemovePlayerFromTeam,
  onCreateTeam,

  newTeamName, setNewTeamName,
  newTeamLogo, setNewTeamLogo,
  invitePlayerId, setInvitePlayerId,
  inviteTeamId, setInviteTeamId,

  newChampName, setNewChampName,
  newChampLogo, setNewChampLogo,
  newChampSeason, setNewChampSeason,
  newChampType, setNewChampType,
  newChampRules, setNewChampRules,

  selectedAwardTitle, setSelectedAwardTitle,
  awardWinnerName, setAwardWinnerName,
  awardWinnerTeam, setAwardWinnerTeam,
  awardYear, setAwardYear,
  awardDescription, setAwardDescription,
  awardChampionshipId, setAwardChampionshipId,
  awardSeason, setAwardSeason,

  newNewsTitle, setNewNewsTitle,
  newNewsImage, setNewNewsImage,
  newNewsContent, setNewNewsContent,
  newNewsChampId, setNewNewsChampId,

  registerResultMatchId, setRegisterResultMatchId,
  manualMatchHomeScore, setManualMatchHomeScore,
  manualMatchAwayScore, setManualMatchAwayScore,
  manualMatchMvp, setManualMatchMvp,
  detailedGoals, setDetailedGoals,
  detailedCards, setDetailedCards,
  detailedSubs, setDetailedSubs,
  hasExtraTime, setHasExtraTime,
  penaltiesHome, setPenaltiesHome,
  penaltiesAway, setPenaltiesAway
}: AdminPanelProps) {

  // Search filter inside User sub-tab
  const [userSearch, setUserSearch] = useState<string>('');
  
  // Local states for edit modes
  const [localEditingPlayerId, setLocalEditingPlayerId] = useState<string | null>(null);
  const [editPlayerName, setEditPlayerName] = useState<string>('');
  const [editPlayerRole, setEditPlayerRole] = useState<'Membro' | 'Capitão' | 'Admin' | 'Admin Master'>('Membro');
  const [editPlayerTeam, setEditPlayerTeam] = useState<string | null>(null);
  const [resetPasswordVal, setResetPasswordVal] = useState<string>('');

  const [adminEditingWofPlayerId, setAdminEditingWofPlayerId] = useState<string | null>(null);
  const [adminWofInput, setAdminWofInput] = useState<string>('');
  const [adminWofFeedback, setAdminWofFeedback] = useState<{ success: boolean; message: string } | null>(null);

  const [localEditingTeamId, setLocalEditingTeamId] = useState<string | null>(null);
  const [editTeamName, setEditTeamName] = useState<string>('');
  const [editTeamLogo, setEditTeamLogo] = useState<string>('');
  const [editTeamCaptain, setEditTeamCaptain] = useState<string | null>(null);
  const [logoValidationError, setLogoValidationError] = useState<string | null>(null);

  const [importedPlayerStats, setImportedPlayerStats] = useState<MatchPlayerStat[]>([]);
  const [isInverted, setIsInverted] = useState<boolean>(false);

  const validateAndReadFile = (file: File, callback: (result: string) => void) => {
    setLogoValidationError(null);
    const validTypes = ['image/png', 'image/jpg', 'image/jpeg', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      setLogoValidationError('Formato inválido! Envie apenas PNG, JPG, JPEG, WEBP ou SVG.');
      return;
    }
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      setLogoValidationError('Tamanho limite excedido! O arquivo deve ter no máximo 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        callback(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const [localEditingChampId, setLocalEditingChampId] = useState<string | null>(null);
  const [editChampName, setEditChampName] = useState<string>('');
  const [editChampLogo, setEditChampLogo] = useState<string>('');
  const [editChampSeason, setEditChampSeason] = useState<string>('');
  const [editChampType, setEditChampType] = useState<'points' | 'groups' | 'playoffs' | 'mixed'>('points');
  const [editChampRules, setEditChampRules] = useState<string>('');
  
  const [editChampGroups, setEditChampGroups] = useState<{ [groupName: string]: string[] }>({});
  const [editChampGroupSettings, setEditChampGroupSettings] = useState<{
    [groupName: string]: { qualifiedCount: number; relegatedCount: number };
  }>({});

  const [newChampGroups, setNewChampGroups] = useState<{ [groupName: string]: string[] }>({
    'Grupo A': [],
    'Grupo B': []
  });
  const [newChampGroupSettings, setNewChampGroupSettings] = useState<{
    [groupName: string]: { qualifiedCount: number; relegatedCount: number };
  }>({
    'Grupo A': { qualifiedCount: 2, relegatedCount: 0 },
    'Grupo B': { qualifiedCount: 2, relegatedCount: 0 }
  });

  const [localEditingNewsId, setLocalEditingNewsId] = useState<string | null>(null);
  const [editNewsTitle, setEditNewsTitle] = useState<string>('');
  const [editNewsImage, setEditNewsImage] = useState<string>('');
  const [editNewsContent, setEditNewsContent] = useState<string>('');
  const [editNewsChampId, setEditNewsChampId] = useState<string>('');

  // Local helper states for creating a match event (goals, cards, substitutions) during manual score editing
  const [goalMinute, setGoalMinute] = useState<number>(10);
  const [goalScorer, setGoalScorer] = useState<string>('');
  const [goalAssist, setGoalAssist] = useState<string>('');

  const [cardMinute, setCardMinute] = useState<number>(15);
  const [cardPlayer, setCardPlayer] = useState<string>('');
  const [cardType, setCardType] = useState<'yellow' | 'red'>('yellow');

  const [subMinute, setSubMinute] = useState<number>(45);
  const [subPlayerOut, setSubPlayerOut] = useState<string>('');
  const [subPlayerIn, setSubPlayerIn] = useState<string>('');

  // New customized form fields for match summary
  const [manualMatchLiveUrl, setManualMatchLiveUrl] = useState<string>('');
  const [manualMatchStatsImageUrl, setManualMatchStatsImageUrl] = useState<string>('');
  const [manualMatchStats, setManualMatchStats] = useState<MatchStats>({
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
  });

  // JSON + AI parsing states
  const [jsonInput, setJsonInput] = useState<string>('');
  const [isProcessingJson, setIsProcessingJson] = useState<boolean>(false);
  const [importMode, setImportMode] = useState<'print' | 'json'>('print');
  const [isParsingImage, setIsParsingImage] = useState<boolean>(false);
  const [parsingImageMessage, setParsingImageMessage] = useState<string>('');
  
  // Custom non-blocking modals for iframe safety
  const [showWoConfirm, setShowWoConfirm] = useState<boolean>(false);
  const [woWinnerSide, setWoWinnerSide] = useState<'home' | 'away' | ''>('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [showFuzzySelector, setShowFuzzySelector] = useState<boolean>(false);
  const [unmatchedParsedPlayers, setUnmatchedParsedPlayers] = useState<Array<{ name: string; goals: number; assists: number; teamSide: 'home' | 'away' }>>([]);
  const [fuzzyMappings, setFuzzyMappings] = useState<{ [jsonName: string]: string }>({}); // json name -> player ID

  // Load existing match values on open
  React.useEffect(() => {
    if (registerResultMatchId) {
      const match = matches.find(m => m.id === registerResultMatchId);
      if (match) {
        setManualMatchLiveUrl(match.liveUrl || '');
        setManualMatchStatsImageUrl(match.statsImageUrl || '');
        setJsonInput('');
        if (match.stats) {
          setManualMatchStats(match.stats);
        } else {
          setManualMatchStats({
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
          });
        }
      }
    }
  }, [registerResultMatchId, matches]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setManualMatchStatsImageUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Helper to re-generate the detailedGoals list based on the goals and assists counts in a list of player stats
  const syncDetailedGoalsFromPlayerStats = (statsList: MatchPlayerStat[]) => {
    const newDetailedGoals: MatchGoal[] = [];

    const homeStats = statsList.filter(s => s.teamSide === 'home');
    const awayStats = statsList.filter(s => s.teamSide === 'away');

    // Generate for home
    const homeScorers: { playerId: string; count: number }[] = [];
    const homeAssistants: string[] = [];
    homeStats.forEach(s => {
      if (s.goals > 0) homeScorers.push({ playerId: s.playerId, count: s.goals });
      for (let i = 0; i < s.assists; i++) {
        homeAssistants.push(s.playerId);
      }
    });

    let homeGoalCount = 0;
    homeScorers.forEach(sc => {
      for (let i = 0; i < sc.count; i++) {
        const assistantId = homeAssistants.find(asId => asId !== sc.playerId);
        if (assistantId) {
          const asIdx = homeAssistants.indexOf(assistantId);
          homeAssistants.splice(asIdx, 1);
        }
        newDetailedGoals.push({
          id: `goal_home_${homeGoalCount++}_${Date.now()}`,
          scorerId: sc.playerId,
          assistantId: assistantId || undefined,
          minute: 10 + homeGoalCount * 12
        });
      }
    });

    // Generate for away
    const awayScorers: { playerId: string; count: number }[] = [];
    const awayAssistants: string[] = [];
    awayStats.forEach(s => {
      if (s.goals > 0) awayScorers.push({ playerId: s.playerId, count: s.goals });
      for (let i = 0; i < s.assists; i++) {
        awayAssistants.push(s.playerId);
      }
    });

    let awayGoalCount = 0;
    awayScorers.forEach(sc => {
      for (let i = 0; i < sc.count; i++) {
        const assistantId = awayAssistants.find(asId => asId !== sc.playerId);
        if (assistantId) {
          const asIdx = awayAssistants.indexOf(assistantId);
          awayAssistants.splice(asIdx, 1);
        }
        newDetailedGoals.push({
          id: `goal_away_${awayGoalCount++}_${Date.now()}`,
          scorerId: sc.playerId,
          assistantId: assistantId || undefined,
          minute: 15 + awayGoalCount * 12
        });
      }
    });

    setDetailedGoals(newDetailedGoals);
  };

  // Bidirectional sync: Whenever detailedGoals are changed manually (under the goal launcher), keep importedPlayerStats in sync
  React.useEffect(() => {
    if (importedPlayerStats.length > 0) {
      let changed = false;
      const updated = importedPlayerStats.map(pStat => {
        const pGoals = detailedGoals.filter(g => g.scorerId === pStat.playerId).length;
        const pAssists = detailedGoals.filter(g => g.assistantId === pStat.playerId).length;
        if (pStat.goals !== pGoals || pStat.assists !== pAssists) {
          changed = true;
          return { ...pStat, goals: pGoals, assists: pAssists };
        }
        return pStat;
      });
      if (changed) {
        setImportedPlayerStats(updated);
      }
    }
  }, [detailedGoals]);

  const handleInvertTeams = () => {
    // 1. Swap scores
    const tempScore = manualMatchHomeScore;
    setManualMatchHomeScore(manualMatchAwayScore);
    setManualMatchAwayScore(tempScore);

    // 2. Swap stats
    setManualMatchStats(prev => ({
      posseHome: prev.posseAway,
      posseAway: prev.posseHome,
      lateraisHome: prev.lateraisAway,
      lateraisAway: prev.lateraisHome,
      escanteiosHome: prev.escanteiosAway,
      escanteiosAway: prev.escanteiosHome,
      tirosMetaHome: prev.tirosMetaAway,
      tirosMetaAway: prev.tirosMetaHome,
      faltasHome: prev.faltasAway,
      faltasAway: prev.faltasHome,
      penalidadesHome: prev.penalidadesAway,
      penalidadesAway: prev.penalidadesHome,
      impedimentosHome: prev.impedimentosAway,
      impedimentosAway: prev.impedimentosHome,
      passesHome: prev.passesAway,
      passesAway: prev.passesHome,
      interceptacoesHome: prev.interceptacoesAway,
      interceptacoesAway: prev.interceptacoesHome,
      defesasHome: prev.defesasAway,
      defesasAway: prev.defesasHome
    }));

    // 3. Swap importedPlayerStats team sides
    const swappedPlayerStats = importedPlayerStats.map(p => ({
      ...p,
      teamSide: (p.teamSide === 'home' ? 'away' : 'home') as 'home' | 'away'
    }));
    setImportedPlayerStats(swappedPlayerStats);

    // 4. Sync detailed goals based on swapped sides
    syncDetailedGoalsFromPlayerStats(swappedPlayerStats);

    // 5. Swap unmatched players list team sides as well
    if (unmatchedParsedPlayers.length > 0) {
      setUnmatchedParsedPlayers(prev => prev.map(p => ({
        ...p,
        teamSide: p.teamSide === 'home' ? 'away' as const : 'home' as const
      })));
    }

    setIsInverted(!isInverted);
    alert("🔄 Times e estatísticas invertidos com sucesso!");
  };

  const applyParsedData = (obj: any, inverted: boolean) => {
    if (!obj) return;

    // Normalização: se o objeto for plano (do Gemini), converter para o formato estruturado home/away
    let normalized = { ...obj };
    if (!normalized.home && !normalized.away && (normalized.scoreHome !== undefined || normalized.stats)) {
      const stats = normalized.stats || {};
      normalized = {
        home: {
          score: normalized.scoreHome ?? 0,
          stats: {
            possession: stats.posseHome ?? stats.possessionHome ?? 50,
            throwins: stats.lateraisHome ?? 12,
            corners: stats.escanteiosHome ?? 6,
            goalkicks: stats.tirosMetaHome ?? 7,
            fouls: stats.faltasHome ?? 5,
            penalties: stats.penalidadesHome ?? 0,
            offsides: stats.impedimentosHome ?? 1,
            passes: stats.passesHome ?? 140,
            interceptions: stats.interceptacoesHome ?? 10,
            saves: stats.defesasHome ?? 4,
          },
          players: (normalized.playersList || [])
            .filter((p: any) => p.teamSide === 'home')
            .map((p: any) => ({
              name: p.name,
              goals: p.goals,
              assists: p.assists,
              position: p.position || 'MID'
            }))
        },
        away: {
          score: normalized.scoreAway ?? 0,
          stats: {
            possession: stats.posseAway ?? stats.possessionAway ?? 50,
            throwins: stats.lateraisAway ?? 11,
            corners: stats.escanteiosAway ?? 4,
            goalkicks: stats.tirosMetaAway ?? 6,
            fouls: stats.faltasAway ?? 7,
            penalties: stats.penalidadesAway ?? 0,
            offsides: stats.impedimentosAway ?? 2,
            passes: stats.passesAway ?? 145,
            interceptions: stats.interceptacoesAway ?? 11,
            saves: stats.defesasAway ?? 5,
          },
          players: (normalized.playersList || [])
            .filter((p: any) => p.teamSide === 'away')
            .map((p: any) => ({
              name: p.name,
              goals: p.goals,
              assists: p.assists,
              position: p.position || 'MID'
            }))
        },
        mvpName: normalized.mvpName || ''
      };
    }

    const rawHomeData = inverted ? normalized?.away : normalized?.home;
    const rawAwayData = inverted ? normalized?.home : normalized?.away;

    // Placar
    const scoreHome = rawHomeData?.stats?.score ?? rawHomeData?.score ?? 0;
    const scoreAway = rawAwayData?.stats?.score ?? rawAwayData?.score ?? 0;

    setManualMatchHomeScore(scoreHome);
    setManualMatchAwayScore(scoreAway);

    // Helper to extract team statistics with specific key mappings and fallbacks
    const extractTeamStats = (data: any, sideName: string, defaultPosse: number) => {
      const recognizedKeys = new Set<string>();
      
      const lookup = (possibleKeys: string[], defaultValue: number): number => {
        // Mark all possible variants as expected/recognized
        possibleKeys.forEach(k => recognizedKeys.add(k));
        
        if (!data) return defaultValue;
        
        // Try data.stats first
        if (data.stats && typeof data.stats === 'object') {
          for (const key of possibleKeys) {
            if (data.stats[key] !== undefined && data.stats[key] !== null) {
              const parsed = parseInt(data.stats[key]);
              if (!isNaN(parsed)) return parsed;
            }
          }
        }
        
        // Try direct data
        for (const key of possibleKeys) {
          if (data[key] !== undefined && data[key] !== null) {
            const parsed = parseInt(data[key]);
            if (!isNaN(parsed)) return parsed;
          }
        }
        
        return defaultValue;
      };

      const parsedStats = {
        posse: lookup(['ball_possession', 'possession', 'posse'], defaultPosse),
        laterais: lookup(['throw_ins', 'throwins', 'laterais'], 12),
        escanteios: lookup(['corner_kicks', 'corners', 'escanteios'], 6),
        tirosMeta: lookup(['goal_kicks', 'goalkicks', 'tiros_meta', 'tiro_meta'], 7),
        faltas: lookup(['free_kicks', 'freekicks', 'fouls', 'faltas'], 5),
        penalidades: lookup(['penalties', 'penalidades', 'penalidade'], 0),
        impedimentos: lookup(['offsides', 'impedimentos', 'impedimento'], 1),
        passes: lookup(['passes'], 140),
        interceptacoes: lookup(['interceptions', 'interceptacoes'], 10),
        defesas: lookup(['saves', 'defesas', 'defesa'], 4)
      };

      // Debug fallback logs for unrecognized keys
      const findUnrecognized = (obj: any, prefix: string) => {
        if (!obj || typeof obj !== 'object') return;
        Object.keys(obj).forEach(key => {
          const structural = ['players', 'stats', 'score', 'name', 'id', 'mvp', 'mvpName', 'logo', 'role', 'teamSide', 'championshipId'];
          if (structural.includes(key)) return;
          if (!recognizedKeys.has(key)) {
            console.log(`[JSON Stats Debug] Unrecognized key found in ${sideName} (${prefix}): "${key}" =`, obj[key]);
          }
        });
      };

      if (data) {
        findUnrecognized(data, 'root');
        if (data.stats && typeof data.stats === 'object') {
          findUnrecognized(data.stats, 'stats');
        }
      }

      return parsedStats;
    };

    const homeParsed = extractTeamStats(rawHomeData, 'MANDANTE', 50);
    const awayParsed = extractTeamStats(rawAwayData, 'VISITANTE', 50);

    const statsObj = {
      posseHome: homeParsed.posse,
      posseAway: awayParsed.posse,
      lateraisHome: homeParsed.laterais,
      lateraisAway: awayParsed.laterais,
      escanteiosHome: homeParsed.escanteios,
      escanteiosAway: awayParsed.escanteios,
      tirosMetaHome: homeParsed.tirosMeta,
      tirosMetaAway: awayParsed.tirosMeta,
      faltasHome: homeParsed.faltas,
      faltasAway: awayParsed.faltas,
      penalidadesHome: homeParsed.penalidades,
      penalidadesAway: awayParsed.penalidades,
      impedimentosHome: homeParsed.impedimentos,
      impedimentosAway: awayParsed.impedimentos,
      passesHome: homeParsed.passes,
      passesAway: awayParsed.passes,
      interceptacoesHome: homeParsed.interceptacoes,
      interceptacoesAway: awayParsed.interceptacoes,
      defesasHome: homeParsed.defesas,
      defesasAway: awayParsed.defesas,
    };

    setManualMatchStats(statsObj);

    // Matches lookup
    const match = matches.find(m => m.id === registerResultMatchId);
    if (!match) return;

    // Get active database rosters
    const dbHomePlayers = players.filter(p => p.teamId === match.homeTeamId);
    const dbAwayPlayers = players.filter(p => p.teamId === match.awayTeamId);

    const mappedList: MatchPlayerStat[] = [];
    const unmatchedList: any[] = [];

    const norm = (s: string) => s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    const findDbPlayer = (jsonP: any, dbList: Player[]) => {
      // 1. Match by player.id === jsonPlayer.id or player.gameId === jsonPlayer.id
      const jsonIdStr = jsonP.id ? String(jsonP.id).trim() : '';
      let found = dbList.find(p => p.id === jsonIdStr || (p.gameId && p.gameId.trim() === jsonIdStr));

      // 2. Fallback to name matching
      if (!found && jsonP.name) {
        const pNorm = norm(jsonP.name);
        found = dbList.find(p => norm(p.name) === pNorm);
        if (!found) {
          found = dbList.find(p => norm(p.name).includes(pNorm) || pNorm.includes(norm(p.name)));
        }
      }
      return found;
    };

    // Home players
    const rawHomePlayers = Array.isArray(rawHomeData?.players) ? rawHomeData.players : [];
    rawHomePlayers.forEach((p: any) => {
      const found = findDbPlayer(p, dbHomePlayers);
      const goals = p.goals ?? p.gols ?? 0;
      const assists = p.assists ?? p.assistencias ?? 0;
      const position = p.position ?? p.posicao ?? p.posição ?? 'MID';

      if (found) {
        mappedList.push({
          playerId: found.id,
          name: found.name,
          goals,
          assists,
          position,
          teamSide: 'home'
        });
      } else {
        unmatchedList.push({
          name: p.name || 'Jogador',
          goals,
          assists,
          position,
          teamSide: 'home'
        });
      }
    });

    // Away players
    const rawAwayPlayers = Array.isArray(rawAwayData?.players) ? rawAwayData.players : [];
    rawAwayPlayers.forEach((p: any) => {
      const found = findDbPlayer(p, dbAwayPlayers);
      const goals = p.goals ?? p.gols ?? 0;
      const assists = p.assists ?? p.assistencias ?? 0;
      const position = p.position ?? p.posicao ?? p.posição ?? 'MID';

      if (found) {
        mappedList.push({
          playerId: found.id,
          name: found.name,
          goals,
          assists,
          position,
          teamSide: 'away'
        });
      } else {
        unmatchedList.push({
          name: p.name || 'Jogador',
          goals,
          assists,
          position,
          teamSide: 'away'
        });
      }
    });

    setImportedPlayerStats(mappedList);

    // Sync detailed goals
    syncDetailedGoalsFromPlayerStats(mappedList);

    // MVP selection
    let foundMvpId = '';
    const rawMvpName = rawHomeData?.mvpName ?? rawAwayData?.mvpName ?? obj?.mvpName ?? '';
    if (rawMvpName) {
      const mvpNorm = norm(rawMvpName);
      const allRoster = [...dbHomePlayers, ...dbAwayPlayers];
      let foundMvp = allRoster.find(p => norm(p.name) === mvpNorm);
      if (!foundMvp) {
        foundMvp = allRoster.find(p => norm(p.name).includes(mvpNorm) || mvpNorm.includes(norm(p.name)));
      }
      if (foundMvp) {
        foundMvpId = foundMvp.id;
      }
    } else {
      // Find MVP flag in players
      const mvpInHome = rawHomePlayers.find((p: any) => p.mvp === true || p.destaque === true);
      const mvpInAway = rawAwayPlayers.find((p: any) => p.mvp === true || p.destaque === true);
      if (mvpInHome) {
        const found = findDbPlayer(mvpInHome, dbHomePlayers);
        if (found) foundMvpId = found.id;
      } else if (mvpInAway) {
        const found = findDbPlayer(mvpInAway, dbAwayPlayers);
        if (found) foundMvpId = found.id;
      }
    }
    setManualMatchMvp(foundMvpId);

    if (unmatchedList.length > 0) {
      setUnmatchedParsedPlayers(unmatchedList);
      setShowFuzzySelector(true);
    } else {
      alert("✓ JSON processado com sucesso! Todos os dados, posições e jogadores foram detectados e preenchidos.");
    }
  };

  const processMatchJson = async () => {
    if (!jsonInput.trim()) {
      alert("Por favor, cole o JSON das estatísticas primeiro.");
      return;
    }

    setIsProcessingJson(true);
    try {
      let obj: any = null;
      try {
        obj = JSON.parse(jsonInput.trim());
      } catch (err) {
        // Fallback to Server-side AI parse
        console.log("Local parse failed. Trying server-side AI parse...");
        const response = await fetch('/api/parse-match-json', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jsonText: jsonInput })
        });
        const resJson = await response.json();
        if (resJson.success && resJson.parsedData) {
          obj = resJson.parsedData;
        } else {
          throw new Error(resJson.error || "Falha na decodificação do JSON.");
        }
      }

      if (!obj) {
        alert("O JSON colado está vazio ou inválido.");
        setIsProcessingJson(false);
        return;
      }

      setIsInverted(false);
      applyParsedData(obj, false);

    } catch (err: any) {
      console.error(err);
      alert("Erro ao processar JSON: " + err.message);
    } finally {
      setIsProcessingJson(false);
    }
  };

  const handleStatsImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsingImage(true);
    setParsingImageMessage('Carregando imagem...');

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      setManualMatchStatsImageUrl(base64String);
      setParsingImageMessage('Analisando print da partida com a IA do Gemini...');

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
          setManualMatchStats({
            posseHome: data.stats.posseHome ?? 50,
            posseAway: data.stats.posseAway ?? 50,
            lateraisHome: data.stats.lateraisHome ?? 12,
            lateraisAway: data.stats.lateraisAway ?? 11,
            escanteiosHome: data.stats.escanteiosHome ?? 6,
            escanteiosAway: data.stats.escanteiosAway ?? 4,
            tirosMetaHome: data.stats.tirosMetaHome ?? 7,
            tirosMetaAway: data.stats.tirosMetaAway ?? 6,
            faltasHome: data.stats.faltasHome ?? 5,
            faltasAway: data.stats.faltasAway ?? 7,
            penalidadesHome: data.stats.penalidadesHome ?? 0,
            penalidadesAway: data.stats.penalidadesAway ?? 0,
            impedimentosHome: data.stats.impedimentosHome ?? 1,
            impedimentosAway: data.stats.impedimentosAway ?? 2,
            passesHome: data.stats.passesHome ?? 140,
            passesAway: data.stats.passesAway ?? 145,
            interceptacoesHome: data.stats.interceptacoesHome ?? 10,
            interceptacoesAway: data.stats.interceptacoesAway ?? 11,
            defesasHome: data.stats.defesasHome ?? 4,
            defesasAway: data.stats.defesasAway ?? 5
          });
          setParsingImageMessage('');
          alert(data.info || '✓ Estatísticas do print extraídas com sucesso! Confira e edite nos campos abaixo se necessário.');
        } else {
          throw new Error(data.error || 'Erro desconhecido ao processar imagem.');
        }
      } catch (err: any) {
        console.error(err);
        setParsingImageMessage('');
        alert('Não foi possível processar o print da partida. Por favor, tente novamente ou preencha os campos manualmente.');
      } finally {
        setIsParsingImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onManualRegisterResult(e, {
      scoreHome: manualMatchHomeScore,
      scoreAway: manualMatchAwayScore,
      mvpPlayerId: manualMatchMvp || undefined,
      goalsList: detailedGoals,
      liveUrl: manualMatchLiveUrl || undefined,
      stats: manualMatchStats,
      playerStats: importedPlayerStats
    });
  };

  const renderWoConfirmModal = () => {
    if (!showWoConfirm) return null;
    const match = matches.find(m => m.id === registerResultMatchId);
    if (!match) return null;
    const homeTeam = teams.find(t => t.id === match.homeTeamId);
    const awayTeam = teams.find(t => t.id === match.awayTeamId);

    const handleConfirmWo = () => {
      if (!woWinnerSide) {
        alert("Por favor, selecione o time vencedor por W.O.");
        return;
      }
      const winnerId = woWinnerSide === 'home' ? match.homeTeamId : match.awayTeamId;
      onRegisterWO(match.id, winnerId);
      setShowWoConfirm(false);
      setRegisterResultMatchId(null);
    };

    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
        <div className="bg-[#12141c] border border-zinc-800 rounded-xl w-[95vw] max-w-md max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
          <div className="flex items-center gap-3 text-purple-500">
            <AlertTriangle className="w-6 h-6" />
            <h3 className="text-base font-bold font-display uppercase tracking-wider text-white">Registrar W.O.</h3>
          </div>
          <p className="text-xs text-zinc-400 font-mono leading-relaxed">
            Ao aplicar W.O., o time vencedor ganhará uma vitória por 3-0. Nenhuma estatística individual de gols/assistências será acumulada pelos jogadores.
          </p>
          <div className="space-y-2 font-mono">
            <label className="text-[10px] text-zinc-500 uppercase font-bold block">Selecione o Time Vencedor:</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setWoWinnerSide('home')}
                className={`p-3 rounded-lg border text-xs font-bold font-mono transition-all text-center ${
                  woWinnerSide === 'home'
                    ? 'border-purple-500 bg-purple-500/10 text-white'
                    : 'border-zinc-800 bg-[#181b24] text-zinc-400 hover:text-white'
                }`}
              >
                🏠 {homeTeam?.name || 'Mandante'}
              </button>
              <button
                type="button"
                onClick={() => setWoWinnerSide('away')}
                className={`p-3 rounded-lg border text-xs font-bold font-mono transition-all text-center ${
                  woWinnerSide === 'away'
                    ? 'border-purple-500 bg-purple-500/10 text-white'
                    : 'border-zinc-800 bg-[#181b24] text-zinc-400 hover:text-white'
                }`}
              >
                ✈️ {awayTeam?.name || 'Visitante'}
              </button>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 pt-2 font-mono">
            <button
              type="button"
              onClick={() => setShowWoConfirm(false)}
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs px-4 py-2 rounded"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirmWo}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs px-4 py-2 rounded shadow uppercase"
            >
              Confirmar W.O.
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderDeleteConfirmModal = () => {
    if (!showDeleteConfirm) return null;
    const match = matches.find(m => m.id === registerResultMatchId);
    if (!match) return null;
    const homeTeam = teams.find(t => t.id === match.homeTeamId);
    const awayTeam = teams.find(t => t.id === match.awayTeamId);

    const handleConfirmDelete = () => {
      onDeleteMatchDirect(match.id);
      setShowDeleteConfirm(false);
      setRegisterResultMatchId(null);
    };

    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
        <div className="bg-[#12141c] border border-zinc-800 rounded-xl w-[95vw] max-w-md max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
          <div className="flex items-center gap-3 text-rose-500">
            <ShieldAlert className="w-6 h-6" />
            <h3 className="text-base font-bold font-display uppercase tracking-wider text-white">Excluir Confronto</h3>
          </div>
          <p className="text-xs text-zinc-400 font-mono leading-relaxed">
            ATENÇÃO: Essa ação é irreversível. O confronto entre <strong className="text-zinc-200">{homeTeam?.name}</strong> e <strong className="text-zinc-200">{awayTeam?.name}</strong> será permanentemente apagado.
          </p>
          <p className="text-xs text-amber-500 font-mono leading-relaxed bg-amber-500/5 p-2 rounded border border-amber-500/10">
            ⚠ Todas as tabelas de classificação e as estatísticas dos jogadores envolvidos serão recalculadas automaticamente após a exclusão.
          </p>
          <div className="flex items-center justify-end gap-2 pt-2 font-mono">
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(false)}
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs px-4 py-2 rounded"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-4 py-2 rounded shadow uppercase"
            >
              Sim, Excluir Confronto
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderFuzzySelector = () => {
    if (!showFuzzySelector) return null;
    const match = matches.find(m => m.id === registerResultMatchId);
    if (!match) return null;

    const handleApplyFuzzy = () => {
      const updatedPlayerStats = [...importedPlayerStats];

      unmatchedParsedPlayers.forEach(unmatched => {
        const mappedId = fuzzyMappings[unmatched.name];
        if (mappedId) {
          const matchedDbPlayer = players.find(p => p.id === mappedId);
          if (matchedDbPlayer) {
            const alreadyExists = updatedPlayerStats.some(s => s.playerId === mappedId);
            if (!alreadyExists) {
              updatedPlayerStats.push({
                playerId: mappedId,
                name: matchedDbPlayer.name,
                goals: unmatched.goals,
                assists: unmatched.assists,
                position: unmatched.position || 'MID',
                teamSide: unmatched.teamSide
              });
            }
          }
        }
      });

      setImportedPlayerStats(updatedPlayerStats);
      syncDetailedGoalsFromPlayerStats(updatedPlayerStats);
      setShowFuzzySelector(false);
    };

    return (
      <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
        <div className="bg-[#12141c] border border-zinc-800 rounded-xl w-[95vw] max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
          <div className="flex items-center gap-3 text-amber-500">
            <RefreshCw className="w-6 h-6 animate-spin-slow" />
            <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-white">CORREÇÃO MANUAL DE ATLETAS</h3>
          </div>
          <p className="text-xs text-zinc-400 font-mono leading-relaxed">
            Alguns jogadores do JSON não foram encontrados no banco de dados. Mapeie cada atleta para seu perfil real correspondente para importar os dados corretamente.
          </p>

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {unmatchedParsedPlayers.map((unmatched, idx) => {
              const teamId = unmatched.teamSide === 'home' ? match.homeTeamId : match.awayTeamId;
              const teamName = teams.find(t => t.id === teamId)?.name || '';
              const teamPlayers = players.filter(p => p.teamId === teamId);

              return (
                <div key={idx} className="bg-[#181b24] p-3 rounded-lg border border-zinc-800/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white font-mono">{unmatched.name}</span>
                    <span className="text-[10px] text-zinc-500 font-mono font-bold uppercase">{teamName}</span>
                  </div>
                  <div className="flex gap-2 text-[10px] text-zinc-400 font-mono">
                    <span>Gols: {unmatched.goals}</span>
                    <span>Assists: {unmatched.assists}</span>
                  </div>
                  <select
                    value={fuzzyMappings[unmatched.name] || ''}
                    onChange={(e) => setFuzzyMappings({ ...fuzzyMappings, [unmatched.name]: e.target.value })}
                    className="bg-[#12141c] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white w-full focus:outline-none focus:border-amber-500/40"
                  >
                    <option value="">-- Mapear para Atleta do Elenco --</option>
                    {teamPlayers.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 font-mono">
            <button
              type="button"
              onClick={() => setShowFuzzySelector(false)}
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs px-4 py-2 rounded"
            >
              Ignorar e Fechar
            </button>
            <button
              type="button"
              onClick={handleApplyFuzzy}
              className="bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs px-4 py-2 rounded shadow uppercase font-mono"
            >
              ✓ Aplicar Mapeamento
            </button>
          </div>
        </div>
      </div>
    );
  };

  const isAdminMaster = currentUser.role === 'Admin Master';

  // Save & Feedback states
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveFeedback, setSaveFeedback] = useState<{ success: boolean; message: string } | null>(null);

  const handleSaveWrapper = async (onSaveCall: () => void, onCloseCall?: () => void) => {
    try {
      setIsSaving(true);
      setSaveFeedback(null);
      onSaveCall();
      await new Promise(resolve => setTimeout(resolve, 800));
      setSaveFeedback({ success: true, message: "Alterações salvas com sucesso!" });
      setIsSaving(false);
      await new Promise(resolve => setTimeout(resolve, 1200));
      setSaveFeedback(null);
      if (onCloseCall) onCloseCall();
    } catch (err) {
      setSaveFeedback({ success: false, message: "Erro ao salvar alterações." });
      setIsSaving(false);
    }
  };

  // Championship extra edit states
  const [editChampStatus, setEditChampStatus] = useState<'scheduled' | 'active' | 'finished'>('scheduled');
  const [editChampStatusMode, setEditChampStatusMode] = useState<'auto' | 'manual'>('auto');

  // Match scheduling form states
  const [matchChampId, setMatchChampId] = useState<string>('');
  const [matchPhase, setMatchPhase] = useState<string>('Fase de grupos');
  const [matchRound, setMatchRound] = useState<number>(1);
  const [matchHomeTeamId, setMatchHomeTeamId] = useState<string>('');
  const [matchAwayTeamId, setMatchAwayTeamId] = useState<string>('');
  const [matchDate, setMatchDate] = useState<string>('');
  const [matchTime, setMatchTime] = useState<string>('');
  const [matchDateUndefined, setMatchDateUndefined] = useState<boolean>(false);
  const [matchTimeUndefined, setMatchTimeUndefined] = useState<boolean>(false);
  const [matchStadium, setMatchStadium] = useState<string>('');
  const [matchReferee, setMatchReferee] = useState<string>('');

  // Dynamic fields sub-states for match scheduling
  const [matchGroup, setMatchGroup] = useState<string>('');
  const [playoffPhase, setPlayoffPhase] = useState<string>('Quartas de final');
  const [playoffType, setPlayoffType] = useState<'single' | 'two_legs'>('single');
  const [playoffLeg, setPlayoffLeg] = useState<'Ida' | 'Volta'>('Ida');
  const [matchMixedSubMode, setMatchMixedSubMode] = useState<'groups' | 'playoffs'>('groups');

  // Match edit states
  const [localEditingMatchId, setLocalEditingMatchId] = useState<string | null>(null);
  const [editMatchChampId, setEditMatchChampId] = useState<string>('');
  const [editMatchPhase, setEditMatchPhase] = useState<string>('');
  const [editMatchRound, setEditMatchRound] = useState<number>(1);
  const [editMatchHomeTeamId, setEditMatchHomeTeamId] = useState<string>('');
  const [editMatchAwayTeamId, setEditMatchAwayTeamId] = useState<string>('');
  const [editMatchDate, setEditMatchDate] = useState<string>('');
  const [editMatchTime, setEditMatchTime] = useState<string>('');
  const [editMatchDateUndefined, setEditMatchDateUndefined] = useState<boolean>(false);
  const [editMatchTimeUndefined, setEditMatchTimeUndefined] = useState<boolean>(false);
  const [editMatchStadium, setEditMatchStadium] = useState<string>('');
  const [editMatchReferee, setEditMatchReferee] = useState<string>('');
  const [editMatchStatus, setEditMatchStatus] = useState<'scheduled' | 'live' | 'finished'>('scheduled');

  // Dynamic fields sub-states for match editing
  const [editMatchGroup, setEditMatchGroup] = useState<string>('');
  const [editPlayoffPhase, setEditPlayoffPhase] = useState<string>('Quartas de final');
  const [editPlayoffType, setEditPlayoffType] = useState<'single' | 'two_legs'>('single');
  const [editPlayoffLeg, setEditPlayoffLeg] = useState<'Ida' | 'Volta'>('Ida');
  const [editMatchMixedSubMode, setEditMatchMixedSubMode] = useState<'groups' | 'playoffs'>('groups');
  const [editMatchLiveUrl, setEditMatchLiveUrl] = useState<string>('');

  // News and Team deletion modal states
  const [deletingTeamId, setDeletingTeamId] = useState<string | null>(null);
  const [deleteTeamError, setDeleteTeamError] = useState<string | null>(null);
  const [deleteTeamSuccess, setDeleteTeamSuccess] = useState<string | null>(null);

  const [deletingNewsId, setDeletingNewsId] = useState<string | null>(null);
  const [deleteNewsError, setDeleteNewsError] = useState<string | null>(null);
  const [deleteNewsSuccess, setDeleteNewsSuccess] = useState<string | null>(null);

  // Award direct assignment states (searchable dropdown)
  const [awardTitle, setAwardTitle] = useState<string>('Melhor Jogador (Bola de Ouro)');
  const [awardWinnerId, setAwardWinnerId] = useState<string>('');
  const [awardWinnerSearch, setAwardWinnerSearch] = useState<string>('');
  const [awardYearDirect, setAwardYearDirect] = useState<string>(new Date().getFullYear().toString());
  const [awardDescDirect, setAwardDescDirect] = useState<string>('');
  const [awardChampionshipIdDirect, setAwardChampionshipIdDirect] = useState<string>('');
  const [awardSeasonDirect, setAwardSeasonDirect] = useState<string>('');

  const addGoalEvent = () => {
    if (!goalScorer) return;
    const g: MatchGoal = {
      id: `goal_${Date.now()}`,
      scorerId: goalScorer,
      assistantId: goalAssist || undefined,
      minute: goalMinute
    };
    setDetailedGoals([...detailedGoals, g]);
    setGoalScorer('');
    setGoalAssist('');
  };

  const addCardEvent = () => {
    if (!cardPlayer) return;
    const c: MatchCard = {
      id: `card_${Date.now()}`,
      playerId: cardPlayer,
      type: cardType,
      minute: cardMinute
    };
    setDetailedCards([...detailedCards, c]);
    setCardPlayer('');
  };

  const addSubEvent = () => {
    if (!subPlayerOut || !subPlayerIn) return;
    const s: MatchSubstitution = {
      id: `sub_${Date.now()}`,
      playerOutId: subPlayerOut,
      playerInId: subPlayerIn,
      minute: subMinute
    };
    setDetailedSubs([...detailedSubs, s]);
    setSubPlayerOut('');
    setSubPlayerIn('');
  };

  return (
    <div className="space-y-6" id="admin-panel-tab">
      
      {/* Admin Panel Heading */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#0d0e12]/90 p-5 rounded-xl border border-zinc-800/80 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-amber-500" />
            <h2 className="text-xl font-black font-display text-white uppercase tracking-tight">Painel Administrativo da Liga</h2>
          </div>
          <p className="text-xs text-zinc-500 font-mono mt-1">
            Logado como: <span className="text-amber-400 font-bold">{currentUser.name} ({currentUser.role})</span>
          </p>
        </div>

        {/* Demo instructions */}
        <div className="text-right text-[10px] text-zinc-500 font-mono uppercase bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg">
          ⚙️ Controle Central da Liga
        </div>
      </div>

      {/* ADMIN PANEL INNER HORIZONTAL NAVIGATION TABS - 9 Tabs */}
      <div className="overflow-x-auto pb-1.5">
        <nav className="flex gap-1.5 p-1 bg-[#12141c] rounded-lg border border-zinc-800/80 min-w-[900px]">
          {[
            { id: 'dashboard', label: '📊 Dashboard' },
            ...(isAdminMaster ? [{ id: 'admins', label: '🛡️ Administradores' }] : []),
            { id: 'users', label: '👥 Gerenciar Usuários' },
            { id: 'teams', label: '🛡️ Gerenciar Times' },
            { id: 'championships', label: '🏆 Campeonatos' },
            { id: 'matches', label: '📅 Partidas & Súmulas' },
            { id: 'awards', label: '🏅 Premiações' },
            { id: 'news', label: '📰 Notícias' },
            { id: 'logs', label: '📜 Logs de Ações' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveAdminSubTab(tab.id as any)}
              className={`px-3 py-2 rounded-md text-xs font-semibold transition-all shrink-0 uppercase tracking-wider font-mono ${
                activeAdminSubTab === tab.id
                  ? 'bg-amber-500 text-black shadow font-bold'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* =======================================================
          SUB-TAB 1: DASHBOARD DE MÉTRICAS INICIAL
          ======================================================= */}
      {activeAdminSubTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Card Metrics Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
              <span className="text-[10px] font-mono text-zinc-500 uppercase block">Total Usuários</span>
              <span className="text-3xl font-black text-white block mt-1 font-mono">{players.length}</span>
              <Users className="absolute bottom-2 right-2 w-10 h-10 text-zinc-800/40" />
            </div>
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
              <span className="text-[10px] font-mono text-zinc-500 uppercase block">Total Administradores</span>
              <span className="text-3xl font-black text-amber-400 block mt-1 font-mono">
                {players.filter(p => p.role.includes('Admin')).length}
              </span>
              <Shield className="absolute bottom-2 right-2 w-10 h-10 text-zinc-800/40" />
            </div>
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
              <span className="text-[10px] font-mono text-zinc-500 uppercase block">Times Oficiais</span>
              <span className="text-3xl font-black text-white block mt-1 font-mono">{teams.length}</span>
              <Trophy className="absolute bottom-2 right-2 w-10 h-10 text-zinc-800/40" />
            </div>
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
              <span className="text-[10px] font-mono text-zinc-500 uppercase block">Campeonatos</span>
              <span className="text-3xl font-black text-emerald-400 block mt-1 font-mono">{championships.length}</span>
              <Award className="absolute bottom-2 right-2 w-10 h-10 text-zinc-800/40" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Recent admin logs preview */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 space-y-4 shadow-lg">
              <div className="flex justify-between items-center border-b border-zinc-800 pb-2.5">
                <h3 className="text-xs font-bold font-mono uppercase text-zinc-400 tracking-wider">Ações Administrativas Recentes</h3>
                <button onClick={() => setActiveAdminSubTab('logs')} className="text-[10px] text-amber-500 font-mono hover:underline uppercase">Ver tudo</button>
              </div>

              <div className="space-y-3">
                {adminLogs.slice(0, 5).map(log => (
                  <div key={log.id} className="text-xs bg-[#181b24]/60 p-2.5 rounded border border-zinc-800/60 flex flex-col gap-1">
                    <div className="flex justify-between items-center text-[10px] font-mono">
                      <span className="text-amber-400 font-bold">{log.adminName}</span>
                      <span className="text-zinc-500">{log.date}</span>
                    </div>
                    <span className="text-zinc-200 font-semibold text-[11px]">{log.action}</span>
                    <span className="text-zinc-400 italic text-[10px] leading-relaxed">{log.details}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick stats totals */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-5 space-y-4 shadow-lg">
              <h3 className="text-xs font-bold font-mono uppercase text-zinc-400 tracking-wider border-b border-zinc-800 pb-2.5">Métricas Estatísticas Gerais</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#181b24]/70 p-3 rounded-lg text-center border border-zinc-800/60">
                  <span className="text-[9px] text-zinc-500 font-mono block">Partidas Registradas</span>
                  <span className="text-xl font-bold text-white font-mono">{matches.length}</span>
                </div>
                <div className="bg-[#181b24]/70 p-3 rounded-lg text-center border border-zinc-800/60">
                  <span className="text-[9px] text-zinc-500 font-mono block">Gols Totais</span>
                  <span className="text-xl font-bold text-emerald-400 font-mono">
                    {players.reduce((sum, p) => sum + p.goals, 0)}
                  </span>
                </div>
                <div className="bg-[#181b24]/70 p-3 rounded-lg text-center border border-zinc-800/60">
                  <span className="text-[9px] text-zinc-500 font-mono block">Assistências Totais</span>
                  <span className="text-xl font-bold text-sky-400 font-mono">
                    {players.reduce((sum, p) => sum + p.assists, 0)}
                  </span>
                </div>
                <div className="bg-[#181b24]/70 p-3 rounded-lg text-center border border-zinc-800/60">
                  <span className="text-[9px] text-zinc-500 font-mono block">Prêmios Concedidos</span>
                  <span className="text-xl font-bold text-amber-400 font-mono">{awards.length}</span>
                </div>
              </div>

              {/* System summary */}
              <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800/80 text-[11px] text-zinc-500 font-mono leading-relaxed space-y-1">
                <p>✓ Banco de dados persistido via LocalStorage</p>
                <p>✓ Suporte para IA na análise de súmulas</p>
                <p>✓ Atualização em tempo real de classificações</p>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* =======================================================
          SUB-TAB 2: GERENCIAR ADMINISTRADORES
          ======================================================= */}
      {activeAdminSubTab === 'admins' && (
        <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-6 space-y-6 shadow-lg">
          <div className="border-b border-zinc-800 pb-3">
            <h3 className="font-bold text-base font-display text-white">Hierarquia Administrativa da Liga</h3>
            <p className="text-xs text-zinc-500 font-mono mt-1">
              Apenas Admin Masters podem promover/rebaixar administradores do sistema.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500 uppercase text-[10px] tracking-wider pb-2">
                  <th className="py-2">ID</th>
                  <th className="py-2 font-sans font-semibold">Nome</th>
                  <th className="py-2">Cargo</th>
                  <th className="py-2">Promovido Por</th>
                  <th className="py-2">Data Promoção</th>
                  <th className="py-2 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                {players.filter(p => p.role.includes('Admin')).map(admin => (
                  <tr key={admin.id} className="hover:bg-zinc-800/20">
                    <td className="py-3 text-zinc-400">#{admin.id}</td>
                    <td className="py-3 font-sans font-bold text-white flex items-center gap-2">
                      {admin.avatar ? (
                        <img src={admin.avatar} className="w-6 h-6 rounded-full object-cover border border-zinc-800" />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 text-zinc-400 font-bold text-[10px] uppercase font-mono">
                          {admin.name ? admin.name[0] : 'P'}
                        </div>
                      )}
                      {admin.name}
                    </td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        admin.role === 'Admin Master' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {admin.role}
                      </span>
                    </td>
                    <td className="py-3 text-zinc-400">{admin.promotedBy || 'Sistema'}</td>
                    <td className="py-3 text-zinc-500">{admin.promotionDate || 'Início da Liga'}</td>
                    <td className="py-3 text-right">
                      {isAdminMaster && admin.id !== currentUser.id ? (
                        <div className="flex justify-end gap-1.5">
                          {admin.role === 'Admin' && (
                            <button
                              disabled={isSaving}
                              onClick={() => {
                                handleSaveWrapper(
                                  () => onPromoteToAdminMaster(admin.id),
                                  () => {}
                                );
                              }}
                              className="bg-red-500/15 text-red-400 border border-red-500/20 hover:bg-red-500/30 text-[10px] font-bold px-2 py-1 rounded cursor-pointer disabled:opacity-55"
                              title="Elevar para Master"
                            >
                              Fazer Master
                            </button>
                          )}
                          <button
                            disabled={isSaving}
                            onClick={() => {
                              handleSaveWrapper(
                                () => onDemoteAdmin(admin.id),
                                () => {}
                              );
                            }}
                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-400 text-[10px] px-2 py-1 rounded cursor-pointer disabled:opacity-55"
                          >
                            Rebaixar para Membro
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-zinc-600 italic">Sem permissão</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Promotion Quick Form */}
          {isAdminMaster && (
            <div className="border-t border-zinc-800/80 pt-6 space-y-4">
              <h4 className="text-xs font-bold font-mono uppercase text-zinc-400 tracking-wider">Promover Jogador Comum a Administrador</h4>
              <div className="flex flex-col sm:flex-row gap-3">
                <select
                  id="promote-player-select"
                  className="bg-[#181b24] border border-zinc-800 rounded px-3 py-2 text-xs text-white focus:outline-none w-full sm:max-w-xs"
                >
                  <option value="">-- Escolha um Jogador --</option>
                  {players.filter(p => !p.role.includes('Admin')).map(p => (
                    <option key={p.id} value={p.id}>{p.name} (#{p.id})</option>
                  ))}
                </select>
                <button
                  disabled={isSaving}
                  onClick={() => {
                    const el = document.getElementById('promote-player-select') as HTMLSelectElement;
                    if (el && el.value) {
                      handleSaveWrapper(
                        () => onPromoteToAdmin(el.value),
                        () => {
                          el.value = '';
                        }
                      );
                    } else {
                      alert("Por favor, selecione um jogador!");
                    }
                  }}
                  className="bg-amber-500 hover:bg-amber-600 disabled:bg-zinc-700 disabled:text-zinc-500 text-black font-bold text-xs py-2 px-4 rounded transition-colors uppercase font-mono cursor-pointer"
                >
                  {isSaving ? 'Promovendo...' : 'Confirmar Promoção'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =======================================================
          SUB-TAB 3: GERENCIAR USUÁRIOS
          ======================================================= */}
      {activeAdminSubTab === 'users' && (
        <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-6 space-y-6 shadow-lg">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-zinc-800 pb-3">
            <div>
              <h3 className="font-bold text-base font-display text-white">Relação Geral de Usuários</h3>
              <p className="text-xs text-zinc-500 font-mono mt-1">Edite cargos, transfira jogadores de times ou aplique punições de banimento.</p>
            </div>
            
            {/* Search filter */}
            <div className="relative w-full md:max-w-xs">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                placeholder="Buscar usuário..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="bg-[#181b24] border border-zinc-800 rounded-lg pl-9 pr-4 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 w-full font-mono"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500 uppercase text-[10px] tracking-wider pb-2">
                  <th className="py-2">Nome</th>
                  <th className="py-2">ID</th>
                  <th className="py-2">Time Atual</th>
                  <th className="py-2">Cargo</th>
                  <th className="py-2">ID WOF</th>
                  <th className="py-2 text-center">Status</th>
                  <th className="py-2 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                {players
                  .filter(p => p.name.toLowerCase().includes(userSearch.toLowerCase()) || p.id.toLowerCase().includes(userSearch.toLowerCase()))
                  .map(p => (
                    <tr key={p.id} className="hover:bg-zinc-800/20">
                      <td className="py-3 font-sans font-bold text-white flex items-center gap-2">
                        {p.avatar ? (
                          <img src={p.avatar} className="w-6 h-6 rounded-full object-cover border border-zinc-800" />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 text-zinc-400 font-bold text-[10px] uppercase font-mono">
                            {p.name ? p.name[0] : 'P'}
                          </div>
                        )}
                        <span>{p.name}</span>
                      </td>
                      <td className="py-3 text-zinc-400">#{p.id}</td>
                      <td className="py-3">
                        {p.teamId ? (
                          <span className="font-semibold text-emerald-400">
                            {teams.find(t => t.id === p.teamId)?.name}
                          </span>
                        ) : (
                          <span className="text-zinc-500 italic">Sem Time</span>
                        )}
                      </td>
                      <td className="py-3 font-semibold text-zinc-300">{p.role}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-zinc-300 font-mono">
                            {p.gameId || <span className="text-zinc-600 italic">Não Definido</span>}
                          </span>
                          <button
                            onClick={() => {
                              setAdminEditingWofPlayerId(p.id);
                              setAdminWofInput(p.gameId || '');
                              setAdminWofFeedback(null);
                            }}
                            className="bg-[#181b24] hover:bg-zinc-800 text-amber-500 border border-zinc-800 hover:border-zinc-700 text-[9px] font-bold px-1.5 py-0.5 rounded transition-all cursor-pointer"
                            title="Editar ID WOF"
                          >
                            [Editar]
                          </button>
                        </div>
                      </td>
                      <td className="py-3 text-center">
                        {p.isBanned ? (
                          <span className="bg-red-500/20 text-red-400 border border-red-500/30 px-1.5 py-0.5 rounded text-[10px] font-bold">BANIDO</span>
                        ) : (
                          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[10px] font-bold">ATIVO</span>
                        )}
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setLocalEditingPlayerId(p.id);
                              setEditPlayerName(p.name);
                              setEditPlayerRole(p.role);
                              setEditPlayerTeam(p.teamId);
                              setResetPasswordVal('');
                            }}
                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] px-2 py-1 rounded border border-zinc-700"
                          >
                            Editar
                          </button>
                          {p.id !== currentUser.id && (
                            p.isBanned ? (
                              <button
                                onClick={() => onUnbanPlayer(p.id)}
                                className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/30 text-[10px] px-2 py-1 rounded"
                              >
                                Desbanir
                              </button>
                            ) : (
                              <button
                                onClick={() => onBanPlayer(p.id)}
                                className="bg-rose-500/15 text-rose-400 border border-rose-500/20 hover:bg-rose-500/30 text-[10px] px-2 py-1 rounded"
                              >
                                Banir
                              </button>
                            )
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {/* EDIT PLAYER OVERLAY PANEL */}
          {localEditingPlayerId && (
            <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-[#12141c] border border-zinc-800 rounded-xl w-[95vw] max-w-md max-h-[90vh] overflow-y-auto p-6 relative">
                <button onClick={() => setLocalEditingPlayerId(null)} className="absolute top-4 right-4 text-zinc-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
                
                <h3 className="text-base font-bold font-display text-white mb-4 uppercase tracking-wider">
                  Editar Cadastro do Usuário
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Nome:</label>
                    <input 
                      type="text"
                      value={editPlayerName}
                      onChange={(e) => setEditPlayerName(e.target.value)}
                      className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Cargo no Sistema:</label>
                    <select
                      value={editPlayerRole}
                      onChange={(e) => setEditPlayerRole(e.target.value as any)}
                      className="bg-[#181b24] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white w-full focus:outline-none"
                    >
                      <option value="Membro">🏃 Membro / Jogador</option>
                      <option value="Capitão">👑 Capitão de Time</option>
                      <option value="Admin">🛠️ Administrador</option>
                      {isAdminMaster && <option value="Admin Master">👑 Admin Master</option>}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Transferir para o Time:</label>
                    <select
                      value={editPlayerTeam || ''}
                      onChange={(e) => setEditPlayerTeam(e.target.value || null)}
                      className="bg-[#181b24] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white w-full focus:outline-none"
                    >
                      <option value="">-- Sem Time (Agente Livre) --</option>
                      {teams.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>

                  {saveFeedback && (
                    <div className={`p-2.5 rounded text-xs font-bold flex items-center gap-1.5 font-mono mb-3 ${
                      saveFeedback.success 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      <Check className="w-4 h-4 shrink-0" />
                      <span>{saveFeedback.message}</span>
                    </div>
                  )}

                  <button
                    disabled={isSaving}
                    onClick={() => {
                      if (!editPlayerName.trim()) {
                        setSaveFeedback({ success: false, message: 'Por favor, preencha o nome!' });
                        return;
                      }
                      handleSaveWrapper(
                        () => onEditPlayer(localEditingPlayerId, editPlayerName, editPlayerRole, editPlayerTeam),
                        () => setLocalEditingPlayerId(null)
                      );
                    }}
                    className="bg-amber-500 hover:bg-amber-600 disabled:bg-zinc-700 disabled:text-zinc-500 text-black font-bold text-xs py-2 px-4 rounded w-full mt-2 transition-all cursor-pointer"
                  >
                    {isSaving ? 'Salvando...' : 'Salvar Alterações'}
                  </button>

                  {/* Redefinir Senha */}
                  <div className="border-t border-zinc-800/80 pt-4 mt-4">
                    <h4 className="text-xs font-bold text-zinc-300 font-mono mb-1 uppercase tracking-wide">Redefinir Senha</h4>
                    <p className="text-[10px] text-zinc-500 font-mono mb-3">Defina uma nova senha ou clique em gerar para criar uma senha temporária.</p>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        placeholder="Nova senha"
                        value={resetPasswordVal}
                        onChange={(e) => setResetPasswordVal(e.target.value)}
                        className="bg-[#181b24] border border-zinc-800 rounded px-2.5 py-1 text-xs text-white flex-1 focus:outline-none font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const tempPass = 'ARENA_' + Math.random().toString(36).slice(2, 8).toUpperCase();
                          setResetPasswordVal(tempPass);
                        }}
                        className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs px-2.5 py-1 rounded border border-zinc-700 font-mono cursor-pointer"
                        title="Gerar senha aleatória"
                      >
                        Gerar
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={isSaving || !resetPasswordVal.trim()}
                      onClick={() => {
                        if (onResetUserPassword && localEditingPlayerId) {
                          const targetP = players.find(p => p.id === localEditingPlayerId);
                          if (currentUser.role === 'Admin' && targetP?.role === 'Admin Master') {
                            alert("Administradores comuns não podem redefinir a senha de Administradores Master.");
                            return;
                          }
                          handleSaveWrapper(
                            () => onResetUserPassword(localEditingPlayerId, resetPasswordVal),
                            () => {
                              alert(`Senha redefinida com sucesso para: ${resetPasswordVal}`);
                              setResetPasswordVal('');
                            }
                          );
                        }
                      }}
                      className="bg-sky-600/20 hover:bg-sky-600/35 border border-sky-500/30 text-sky-400 text-xs font-bold py-1.5 px-3 rounded w-full transition-all cursor-pointer"
                    >
                      Aplicar Nova Senha
                    </button>
                  </div>

                  {/* Danger Zone: Excluir Conta */}
                  {localEditingPlayerId !== currentUser.id && (
                    <div className="border-t border-rose-950/40 bg-rose-950/5 p-3 rounded-lg mt-4 space-y-2">
                      <h4 className="text-xs font-bold text-rose-400 font-mono uppercase tracking-wide">Área de Perigo</h4>
                      <p className="text-[10px] text-zinc-500 font-mono">Excluir permanentemente o usuário. Isso removerá o jogador de times, cargos e banirá logins futuros.</p>
                      <button
                        type="button"
                        onClick={() => {
                          const targetP = players.find(p => p.id === localEditingPlayerId);
                          if (!targetP) return;
                          if (currentUser.role === 'Admin' && targetP.role === 'Admin Master') {
                            alert("Administradores comuns não podem excluir contas de Administradores Master.");
                            return;
                          }
                          if (confirm(`AVISO CRÍTICO: Tem certeza absoluta que deseja excluir permanentemente a conta de "${targetP.name}"? Esta ação removerá o jogador de todos os times e não pode ser desfeita.`)) {
                            handleSaveWrapper(
                              () => {
                                if (onDeleteUser) onDeleteUser(localEditingPlayerId);
                              },
                              () => setLocalEditingPlayerId(null)
                            );
                          }
                        }}
                        className="bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs py-1.5 px-3 rounded w-full transition-all cursor-pointer"
                      >
                        Excluir Conta Permanentemente
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* EDIT WOF ID OVERLAY PANEL */}
          {adminEditingWofPlayerId && (
            <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-[#12141c] border border-zinc-800 rounded-xl w-[95vw] max-w-sm overflow-y-auto p-6 relative">
                <button 
                  onClick={() => {
                    setAdminEditingWofPlayerId(null);
                    setAdminWofFeedback(null);
                  }} 
                  className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
                
                <h3 className="text-base font-bold font-display text-white mb-4 uppercase tracking-wider">
                  Editar ID WOF do Usuário
                </h3>

                <p className="text-xs text-zinc-400 font-mono mb-4">
                  Alterar o ID do World of Football de <strong className="text-white">{players.find(p => p.id === adminEditingWofPlayerId)?.name}</strong>:
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Novo ID WOF:</label>
                    <input 
                      type="text"
                      placeholder="Ex: 123456 (Apenas números)"
                      value={adminWofInput}
                      onChange={(e) => {
                        setAdminWofInput(e.target.value);
                        setAdminWofFeedback(null);
                      }}
                      className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-mono"
                    />
                  </div>

                  {adminWofFeedback && (
                    <div className={`p-2.5 rounded text-xs font-bold flex items-center gap-1.5 font-mono mb-3 ${
                      adminWofFeedback.success 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      <span>{adminWofFeedback.message}</span>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAdminEditingWofPlayerId(null);
                        setAdminWofFeedback(null);
                      }}
                      className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs py-2 px-4 rounded w-1/2 transition-all cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!adminWofInput.trim()) {
                          setAdminWofFeedback({ success: false, message: 'O ID WOF não pode ser vazio.' });
                          return;
                        }
                        const res = await onAdminUpdateWofId(adminEditingWofPlayerId, adminWofInput);
                        if (res.success) {
                          setAdminWofFeedback({ success: true, message: 'ID WOF alterado com sucesso!' });
                          setTimeout(() => {
                            setAdminEditingWofPlayerId(null);
                            setAdminWofFeedback(null);
                          }, 1000);
                        } else {
                          setAdminWofFeedback({ success: false, message: res.error || 'Erro ao salvar.' });
                        }
                      }}
                      className="bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs py-2 px-4 rounded w-1/2 transition-all cursor-pointer"
                    >
                      Salvar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      {/* =======================================================
          SUB-TAB 4: GERENCIAR TIMES
          ======================================================= */}
      {activeAdminSubTab === 'teams' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Col: Create new team */}
            <div className="space-y-6">
              <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-6">
                <h3 className="text-sm font-bold font-display text-white mb-4 uppercase tracking-wider flex items-center gap-1.5">
                  <Shield className="w-4.5 h-4.5 text-amber-500" /> Criar Novo Time Oficial
                </h3>
                
                <form onSubmit={onCreateTeam} className="space-y-4">
                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Nome do Time:</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Ex: REAL SOCCER"
                      value={newTeamName}
                      onChange={(e) => setNewTeamName(e.target.value)}
                      className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none focus:border-zinc-700"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Logo / Escudo do Time (URL ou Base64):</label>
                    <input 
                      type="text" 
                      placeholder="Cole a URL ou Base64 da imagem..."
                      value={newTeamLogo}
                      onChange={(e) => {
                        setLogoValidationError(null);
                        setNewTeamLogo(e.target.value);
                      }}
                      className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none focus:border-zinc-700 font-sans mb-2"
                    />
                    <div className="bg-[#181b24]/50 border border-zinc-800/80 p-2.5 rounded">
                      <label className="text-[10px] text-zinc-500 font-mono block mb-1">Ou envie imagem do Escudo (Até 5MB):</label>
                      <input 
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            validateAndReadFile(file, (base64) => {
                              setNewTeamLogo(base64);
                            });
                          }
                        }}
                        className="text-[10px] text-zinc-400 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-semibold file:bg-zinc-800 file:text-zinc-200 hover:file:bg-zinc-700 cursor-pointer w-full"
                      />
                    </div>
                  </div>

                  {newTeamLogo && (
                    <div className="flex items-center gap-2 bg-zinc-900/50 p-2 rounded border border-zinc-800">
                      <TeamLogo logo={newTeamLogo} name="Preview" size="md" />
                      <span className="text-[10px] text-zinc-400 font-mono truncate">Visualização da Logo</span>
                      <button 
                        type="button" 
                        onClick={() => setNewTeamLogo('')} 
                        className="text-zinc-500 hover:text-white ml-auto text-xs font-bold font-mono uppercase"
                      >
                        Limpar
                      </button>
                    </div>
                  )}

                  {logoValidationError && (
                    <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-2.5 rounded text-[11px] font-mono flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{logoValidationError}</span>
                    </div>
                  )}

                  <button 
                    type="submit"
                    className="bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs py-2 px-4 rounded transition-colors w-full uppercase font-mono"
                  >
                    Criar Time
                  </button>
                </form>
              </div>

              {/* Directly Link player to team */}
              <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-6">
                <h3 className="text-sm font-bold font-display text-white mb-4 uppercase tracking-wider flex items-center gap-1.5">
                  <ArrowLeftRight className="w-4.5 h-4.5 text-amber-500" /> Alocar Jogador Diretamente
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Selecione o Jogador:</label>
                    <select
                      value={invitePlayerId}
                      onChange={(e) => setInvitePlayerId(e.target.value)}
                      className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                    >
                      <option value="">-- Escolha um Jogador --</option>
                      {players.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name} {p.teamId ? `(Já em ${teams.find(t => t.id === p.teamId)?.name})` : '(Sem time)'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Destinar para o Time:</label>
                    <select
                      value={inviteTeamId}
                      onChange={(e) => setInviteTeamId(e.target.value)}
                      className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                    >
                      <option value="">-- Escolha o Time --</option>
                      {teams.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>

                  <button 
                    onClick={() => {
                      if (invitePlayerId && inviteTeamId) {
                        onAddPlayerToTeamDirectly(invitePlayerId, inviteTeamId);
                        setInvitePlayerId('');
                        setInviteTeamId('');
                      } else {
                        alert('Selecione jogador e time para vincular!');
                      }
                    }}
                    className="bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs py-2 px-4 rounded transition-colors w-full uppercase font-mono"
                  >
                    Vincular Atleta
                  </button>
                </div>
              </div>
            </div>

            {/* Right block: Team grid and roster edits (2 cols) */}
            <div className="lg:col-span-2 bg-[#12141c] border border-zinc-800 rounded-xl p-6">
              <h3 className="text-sm font-bold font-display text-white mb-4 uppercase tracking-wider">Times e Roster Ativo</h3>
              
              {deleteTeamSuccess && (
                <div className="p-2.5 rounded text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-3 font-mono">
                  ✓ {deleteTeamSuccess}
                </div>
              )}
              {deleteTeamError && (
                <div className="p-2.5 rounded text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 mb-3 font-mono">
                  ✗ {deleteTeamError}
                </div>
              )}

              <div className="space-y-4 max-h-[580px] overflow-y-auto pr-1">
                {teams.map(team => {
                  const roster = players.filter(p => p.teamId === team.id);
                  const captain = players.find(p => p.id === team.captainId);

                  return (
                    <div key={team.id} className="border border-zinc-800 bg-[#181b24]/40 p-4 rounded-xl space-y-3 relative">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3 overflow-hidden min-w-0">
                          <TeamLogo logo={team.logo} name={team.name} size="md" />
                          <div className="overflow-hidden min-w-0 flex-1">
                            <h4 className="font-bold text-white text-sm truncate" title={team.name}>{team.name}</h4>
                            <span className="text-[10px] text-zinc-500 font-mono block mt-0.5 truncate">
                              Criado em: {team.createdDate || 'Início da Liga'} • Rating: {team.rating} pts
                            </span>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setLocalEditingTeamId(team.id);
                              setEditTeamName(team.name);
                              setEditTeamLogo(team.logo);
                              setEditTeamCaptain(team.captainId);
                            }}
                            className="text-xs text-amber-500 hover:text-amber-400 font-semibold uppercase font-mono cursor-pointer"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => {
                              setDeletingTeamId(team.id);
                              setDeleteTeamError(null);
                              setDeleteTeamSuccess(null);
                            }}
                            className="text-xs text-rose-500 hover:text-rose-400 font-semibold uppercase font-mono cursor-pointer"
                          >
                            Excluir
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[9px] font-black font-mono text-zinc-500 uppercase tracking-widest block">Roster oficial ({roster.length} jogadores):</span>
                        {roster.length === 0 ? (
                          <p className="text-[11px] text-zinc-600 italic">Nenhum atleta vinculado a este elenco.</p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {roster.map(p => (
                              <div key={p.id} className="flex justify-between items-center text-xs bg-[#12141c]/60 p-2 rounded border border-zinc-800/40">
                                <div>
                                  <span className="font-semibold text-zinc-300">{p.name}</span>
                                  <span className="text-[9px] text-zinc-500 font-mono block uppercase">
                                    {p.id === team.captainId ? '👑 Capitão' : '🏃 Jogador'}
                                  </span>
                                </div>
                                <button
                                  onClick={() => onRemovePlayerFromTeam(p.id, team.id)}
                                  className="text-[9px] text-rose-400 hover:text-rose-300 font-mono uppercase bg-rose-950/10 px-1.5 py-0.5 rounded border border-rose-500/10"
                                >
                                  Remover
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* EDIT TEAM MODAL */}
          {localEditingTeamId && (
            <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-[#12141c] border border-zinc-800 rounded-xl w-[95vw] max-w-md max-h-[90vh] overflow-y-auto p-6 relative">
                <button onClick={() => setLocalEditingTeamId(null)} className="absolute top-4 right-4 text-zinc-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
                
                <h3 className="text-base font-bold font-display text-white mb-4 uppercase tracking-wider">
                  Editar Cadastro do Time
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Nome do Time:</label>
                    <input 
                      type="text"
                      value={editTeamName}
                      onChange={(e) => setEditTeamName(e.target.value)}
                      className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-sans"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Logo / Escudo do Time (URL ou Base64):</label>
                    <input 
                      type="text"
                      placeholder="Cole a URL ou Base64 da imagem..."
                      value={editTeamLogo}
                      onChange={(e) => {
                        setLogoValidationError(null);
                        setEditTeamLogo(e.target.value);
                      }}
                      className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-sans mb-2"
                    />
                    <div className="bg-[#181b24]/50 border border-zinc-800/80 p-2.5 rounded">
                      <label className="text-[10px] text-zinc-500 font-mono block mb-1">Ou envie imagem do Escudo (Até 5MB):</label>
                      <input 
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            validateAndReadFile(file, (base64) => {
                              setEditTeamLogo(base64);
                            });
                          }
                        }}
                        className="text-[10px] text-zinc-400 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-semibold file:bg-zinc-800 file:text-zinc-200 hover:file:bg-zinc-700 cursor-pointer w-full"
                      />
                    </div>
                  </div>

                  {editTeamLogo && (
                    <div className="flex items-center gap-2 bg-zinc-900/50 p-2 rounded border border-zinc-800">
                      <TeamLogo logo={editTeamLogo} name="Preview" size="md" />
                      <span className="text-[10px] text-zinc-400 font-mono truncate">Visualização da Logo</span>
                      <button 
                        type="button" 
                        onClick={() => {
                          setLogoValidationError(null);
                          setEditTeamLogo('');
                        }} 
                        className="text-zinc-500 hover:text-white ml-auto text-xs font-bold font-mono uppercase"
                      >
                        Limpar
                      </button>
                    </div>
                  )}

                  {logoValidationError && (
                    <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-2.5 rounded text-[11px] font-mono flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{logoValidationError}</span>
                    </div>
                  )}

                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Definir Capitão:</label>
                    <select
                      value={editTeamCaptain || ''}
                      onChange={(e) => setEditTeamCaptain(e.target.value || null)}
                      className="bg-[#181b24] border border-zinc-800 rounded px-2 py-1.5 text-xs text-white w-full focus:outline-none"
                    >
                      <option value="">-- Sem Capitão --</option>
                      {players.filter(p => p.teamId === localEditingTeamId).map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  {saveFeedback && (
                    <div className={`p-2.5 rounded text-xs font-bold flex items-center gap-1.5 font-mono mb-3 ${
                      saveFeedback.success 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      <Check className="w-4 h-4 shrink-0" />
                      <span>{saveFeedback.message}</span>
                    </div>
                  )}

                  <button
                    disabled={isSaving}
                    onClick={() => {
                      if (!editTeamName.trim()) {
                        setSaveFeedback({ success: false, message: 'O nome do time é obrigatório!' });
                        return;
                      }
                      handleSaveWrapper(
                        () => onEditTeamDirect(localEditingTeamId, editTeamName, editTeamLogo, editTeamCaptain),
                        () => setLocalEditingTeamId(null)
                      );
                    }}
                    className="bg-amber-500 hover:bg-amber-600 disabled:bg-zinc-700 disabled:text-zinc-500 text-black font-bold text-xs py-2 px-4 rounded w-full mt-2 transition-all"
                  >
                    {isSaving ? 'Salvando...' : 'Salvar Alterações'}
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      {/* =======================================================
          SUB-TAB 5: GERENCIAR CAMPEONATOS
          ======================================================= */}
      {activeAdminSubTab === 'championships' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Col: Create new Champ */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-6">
              <h3 className="text-sm font-bold font-display text-white mb-4 uppercase tracking-wider flex items-center gap-1.5">
                <Trophy className="w-4.5 h-4.5 text-amber-500" /> Cadastrar Campeonato
              </h3>
              
              <form 
                onSubmit={(e) => { 
                  e.preventDefault(); 
                  const isValid = Object.entries(newChampGroups).every(([groupName, teamIds]) => {
                    const s = newChampGroupSettings[groupName] || { qualifiedCount: 2, relegatedCount: 0 };
                    return s.qualifiedCount + s.relegatedCount <= (teamIds as string[]).length;
                  });
                  if (!isValid && (newChampType === 'groups' || newChampType === 'mixed')) {
                    alert("A quantidade de classificados + rebaixados excede o total de times em um ou mais grupos.");
                    return;
                  }
                  onCreateChampionship(e, newChampGroups, newChampGroupSettings); 
                }} 
                className="space-y-4"
              >
                <div>
                  <label className="text-xs text-zinc-400 font-mono block mb-1">Nome do Torneio:</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Ex: COPA ARENA SOCCER"
                    value={newChampName}
                    onChange={(e) => setNewChampName(e.target.value)}
                    className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none focus:border-zinc-700"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Temporada:</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Ex: Temporada 1"
                      value={newChampSeason}
                      onChange={(e) => setNewChampSeason(e.target.value)}
                      className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Logo (Emoji):</label>
                    <select
                      value={newChampLogo}
                      onChange={(e) => setNewChampLogo(e.target.value)}
                      className="bg-[#181b24] border border-zinc-800 rounded px-2 py-1.5 text-xs text-white w-full focus:outline-none"
                    >
                      <option value="🏆">🏆 Taça Dourada</option>
                      <option value="🥇">🥇 Medalha</option>
                      <option value="⚽">⚽ Bola de Ouro</option>
                      <option value="⭐">⭐ Copa Estrela</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-zinc-400 font-mono block mb-1">Formato do Campeonato:</label>
                  <select
                    value={newChampType}
                    onChange={(e) => setNewChampType(e.target.value as any)}
                    className="bg-[#181b24] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white w-full focus:outline-none"
                  >
                    <option value="points">Pontos Corridos</option>
                    <option value="playoffs">Mata-Mata (Playoffs)</option>
                    <option value="groups">Fase de Grupos</option>
                    <option value="mixed">Fórmula Mista (Grupos + Playoffs)</option>
                  </select>
                </div>

                {/* CONFIGURAÇÃO DE GRUPOS NA CRIAÇÃO */}
                {(newChampType === 'groups' || newChampType === 'mixed') && (
                  <div className="bg-[#181b24]/50 border border-zinc-800/80 rounded-lg p-3 space-y-3">
                    <div className="flex justify-between items-center border-b border-zinc-800 pb-1.5">
                      <h4 className="text-[11px] font-bold text-white uppercase tracking-wider font-mono">
                        Configuração de Grupos
                      </h4>
                      <button
                        type="button"
                        onClick={() => {
                          const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
                          const nextLetter = letters[Object.keys(newChampGroups).length] || String(Object.keys(newChampGroups).length + 1);
                          const newName = `Grupo ${nextLetter}`;
                          setNewChampGroups(prev => ({ ...prev, [newName]: [] }));
                          setNewChampGroupSettings(prev => ({
                            ...prev,
                            [newName]: { qualifiedCount: 2, relegatedCount: 0 }
                          }));
                        }}
                        className="text-[9px] bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/20 rounded px-1.5 py-0.5 font-mono uppercase font-bold"
                      >
                        + Novo Grupo
                      </button>
                    </div>

                    <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                      {Object.entries(newChampGroups).map(([groupName, rawTeamIds]) => {
                        const teamIds = rawTeamIds as string[];
                        const settings = newChampGroupSettings[groupName] || { qualifiedCount: 2, relegatedCount: 0 };
                        const eliminatedCount = Math.max(0, teamIds.length - settings.qualifiedCount - settings.relegatedCount);
                        const hasValidationError = (settings.qualifiedCount + settings.relegatedCount) > teamIds.length;

                        return (
                          <div key={groupName} className="bg-[#12141c]/80 border border-zinc-800 rounded p-2.5 space-y-2 relative">
                            <button
                              type="button"
                              onClick={() => {
                                const updatedGroups = { ...newChampGroups };
                                delete updatedGroups[groupName];
                                setNewChampGroups(updatedGroups);

                                const updatedSettings = { ...newChampGroupSettings };
                                delete updatedSettings[groupName];
                                setNewChampGroupSettings(updatedSettings);
                              }}
                              className="absolute top-1.5 right-1.5 text-zinc-500 hover:text-rose-400"
                            >
                              <Trash className="w-3.5 h-3.5" />
                            </button>

                            <div className="text-[11px] font-bold text-zinc-300 flex items-center gap-1 font-mono">
                              🛡️ {groupName} <span className="text-[9px] text-zinc-500">({teamIds.length} times)</span>
                            </div>

                            {/* List of teams in group */}
                            <div className="flex flex-wrap gap-1">
                              {teamIds.length === 0 ? (
                                <span className="text-[9px] text-zinc-600 italic">Sem times</span>
                              ) : (
                                teamIds.map(tid => {
                                  const team = teams.find(t => t.id === tid);
                                  return (
                                    <span key={tid} className="inline-flex items-center gap-1 bg-zinc-950 border border-zinc-800 px-1.5 py-0.5 rounded text-[9px] text-zinc-400">
                                      <TeamLogo logo={team?.logo} name={team?.name} size="sm" className="w-3.5 h-3.5" />
                                      <span className="max-w-[50px] truncate">{team?.name}</span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setNewChampGroups(prev => ({
                                            ...prev,
                                            [groupName]: prev[groupName].filter(id => id !== tid)
                                          }));
                                        }}
                                        className="text-zinc-600 hover:text-rose-400 ml-0.5"
                                      >
                                        ×
                                      </button>
                                    </span>
                                  );
                                })
                              )}
                            </div>

                            {/* Dropdown to add team */}
                            <div className="flex gap-1">
                              <select
                                onChange={(e) => {
                                  const val = e.target.value;
                                  if (!val) return;
                                  if (!teamIds.includes(val)) {
                                    setNewChampGroups(prev => ({
                                      ...prev,
                                      [groupName]: [...prev[groupName], val]
                                    }));
                                  }
                                  e.target.value = ''; // Reset select
                                }}
                                className="bg-[#181b24] border border-zinc-800 rounded px-1.5 py-0.5 text-[9px] text-zinc-400 focus:outline-none w-full cursor-pointer"
                              >
                                <option value="">+ Adicionar time...</option>
                                {teams.filter(t => !teamIds.includes(t.id)).map(t => (
                                  <option key={t.id} value={t.id}>
                                    {t.name}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {/* Settings Inputs */}
                            <div className="grid grid-cols-3 gap-1.5">
                              <div>
                                <label className="text-[8px] text-zinc-400 font-bold font-sans block mb-0.5">Classificados:</label>
                                <input
                                  type="number"
                                  min="0"
                                  value={settings.qualifiedCount}
                                  onChange={(e) => {
                                    const val = Math.max(0, Number(e.target.value));
                                    setNewChampGroupSettings(prev => ({
                                      ...prev,
                                      [groupName]: { ...settings, qualifiedCount: val }
                                    }));
                                  }}
                                  className="bg-[#181b24] border border-zinc-800 rounded py-0.5 text-[10px] text-white w-full text-center focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="text-[8px] text-zinc-400 font-bold font-sans block mb-0.5">Repescagem/Rebaixados:</label>
                                <input
                                  type="number"
                                  min="0"
                                  value={settings.relegatedCount}
                                  onChange={(e) => {
                                    const val = Math.max(0, Number(e.target.value));
                                    setNewChampGroupSettings(prev => ({
                                      ...prev,
                                      [groupName]: { ...settings, relegatedCount: val }
                                    }));
                                  }}
                                  className="bg-[#181b24] border border-zinc-800 rounded py-0.5 text-[10px] text-white w-full text-center focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="text-[8px] text-zinc-400 font-bold font-sans block mb-0.5">Eliminados:</label>
                                <div className="bg-[#181b24]/50 border border-zinc-800/50 text-rose-400 rounded py-0.5 text-[10px] text-center font-bold font-mono">
                                  {eliminatedCount}
                                </div>
                              </div>
                            </div>

                            {/* Error visualization */}
                            {hasValidationError && (
                              <div className="text-[9px] text-rose-400 flex items-start gap-1 mt-1 bg-rose-950/20 border border-rose-900/30 p-1.5 rounded font-mono leading-tight">
                                <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
                                <span>Quantidade de classificados + rebaixados excede o total de times do grupo</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-xs text-zinc-400 font-mono block mb-1">Regulamento / Regras:</label>
                  <textarea 
                    rows={4}
                    placeholder="Regras oficiais do torneio..."
                    value={newChampRules}
                    onChange={(e) => setNewChampRules(e.target.value)}
                    className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-sans leading-relaxed"
                  />
                </div>

                <button 
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs py-2 px-4 rounded transition-colors w-full uppercase font-mono"
                >
                  Criar Campeonato
                </button>
              </form>
            </div>

            {/* Right col: List and Edit existing championships (2 cols) */}
            <div className="lg:col-span-2 bg-[#12141c] border border-zinc-800 rounded-xl p-6">
              <h3 className="text-sm font-bold font-display text-white mb-4 uppercase tracking-wider">Campeonatos Ativos e Configurações</h3>

              <div className="space-y-4">
                {championships.map(champ => (
                  <div key={champ.id} className="border border-zinc-800 bg-[#181b24]/40 p-4 rounded-xl space-y-3 relative shadow">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl">{champ.logo}</span>
                        <div>
                          <h4 className="font-bold text-white text-sm">{champ.name}</h4>
                          <div className="flex flex-wrap gap-2 mt-1 items-center">
                            <span className="text-[10px] text-zinc-500 font-mono uppercase">
                              {champ.season} • Formato: {champ.type}
                            </span>
                            <span className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border ${
                              champ.status === 'active' 
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 animate-pulse' 
                                : champ.status === 'finished' 
                                ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' 
                                : 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                            }`}>
                              ● {champ.status === 'active' ? 'Em andamento' : champ.status === 'finished' ? 'Encerrado' : 'Futuro'} 
                              {champ.statusMode === 'manual' ? ' (Manual)' : ' (Auto)'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-3 items-center">
                        <button
                          onClick={() => {
                            setLocalEditingChampId(champ.id);
                            setEditChampName(champ.name);
                            setEditChampLogo(champ.logo);
                            setEditChampSeason(champ.season);
                            setEditChampType(champ.type);
                            setEditChampRules(champ.rules || '');
                            setEditChampGroups(champ.groups || {});
                            setEditChampGroupSettings(champ.groupSettings || {});
                            setEditChampStatus(champ.status || 'scheduled');
                            setEditChampStatusMode(champ.statusMode || 'auto');
                          }}
                          className="text-xs text-amber-500 hover:text-amber-400 font-semibold font-mono uppercase bg-amber-500/5 px-2.5 py-1 rounded border border-amber-500/10"
                        >
                          Configurar
                        </button>
                        <button
                          onClick={() => {
                            const conf = window.confirm(`Excluir campeonato "${champ.name}" permanentemente? Isso removerá TODAS as partidas, tabelas, classificações e estatísticas vinculadas.`);
                            if (conf) {
                              onDeleteChampionship(champ.id);
                            }
                          }}
                          className="text-xs text-rose-400 hover:text-rose-300 font-semibold font-mono uppercase bg-rose-500/5 px-2.5 py-1 rounded border border-rose-500/10"
                        >
                          Excluir
                        </button>
                      </div>
                    </div>

                    <div className="bg-zinc-900/60 p-3 rounded text-[11px] text-zinc-400 leading-relaxed font-sans">
                      <strong>Regulamento:</strong> {champ.rules || 'Nenhum regulamento cadastrado.'}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* EDIT CHAMPIONSHIP MODAL */}
          {localEditingChampId && (
            <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-[#12141c] border border-zinc-800 rounded-xl w-full max-w-md p-6 relative">
                <button onClick={() => setLocalEditingChampId(null)} className="absolute top-4 right-4 text-zinc-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
                
                <h3 className="text-base font-bold font-display text-white mb-4 uppercase tracking-wider">
                  Configurar Campeonato
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Nome:</label>
                    <input 
                      type="text"
                      value={editChampName}
                      onChange={(e) => setEditChampName(e.target.value)}
                      className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-zinc-400 font-mono block mb-1">Temporada:</label>
                      <input 
                        type="text"
                        value={editChampSeason}
                        onChange={(e) => setEditChampSeason(e.target.value)}
                        className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-zinc-400 font-mono block mb-1">Logo / Emoji:</label>
                      <select
                        value={editChampLogo}
                        onChange={(e) => setEditChampLogo(e.target.value)}
                        className="bg-[#181b24] border border-zinc-800 rounded px-2 py-1.5 text-xs text-white w-full focus:outline-none"
                      >
                        <option value="🏆">🏆 Taça Dourada</option>
                        <option value="🥇">🥇 Medalha</option>
                        <option value="⚽">⚽ Bola de Ouro</option>
                        <option value="⭐">⭐ Copa Estrela</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Formato:</label>
                    <select
                      value={editChampType}
                      onChange={(e) => setEditChampType(e.target.value as any)}
                      className="bg-[#181b24] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white w-full focus:outline-none"
                    >
                      <option value="points">Pontos Corridos</option>
                      <option value="playoffs">Mata-Mata (Playoffs)</option>
                      <option value="groups">Fase de Grupos</option>
                      <option value="mixed">Fórmula Mista</option>
                    </select>
                  </div>

                  {/* CONFIGURAÇÃO DE GRUPOS NO EDIT MODAL */}
                  {(editChampType === 'groups' || editChampType === 'mixed') && (
                    <div className="bg-[#181b24]/50 border border-zinc-800/80 rounded-lg p-3 space-y-3">
                      <div className="flex justify-between items-center border-b border-zinc-800 pb-1.5">
                        <h4 className="text-[11px] font-bold text-white uppercase tracking-wider font-mono">
                          Configuração de Grupos
                        </h4>
                        <button
                          type="button"
                          onClick={() => {
                            const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
                            const nextLetter = letters[Object.keys(editChampGroups).length] || String(Object.keys(editChampGroups).length + 1);
                            const newName = `Grupo ${nextLetter}`;
                            setEditChampGroups(prev => ({ ...prev, [newName]: [] }));
                            setEditChampGroupSettings(prev => ({
                              ...prev,
                              [newName]: { qualifiedCount: 2, relegatedCount: 0 }
                            }));
                          }}
                          className="text-[9px] bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/20 rounded px-1.5 py-0.5 font-mono uppercase font-bold"
                        >
                          + Novo Grupo
                        </button>
                      </div>

                      <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                        {Object.entries(editChampGroups).map(([groupName, rawTeamIds]) => {
                          const teamIds = rawTeamIds as string[];
                          const settings = editChampGroupSettings[groupName] || { qualifiedCount: 2, relegatedCount: 0 };
                          const eliminatedCount = Math.max(0, teamIds.length - settings.qualifiedCount - settings.relegatedCount);
                          const hasValidationError = (settings.qualifiedCount + settings.relegatedCount) > teamIds.length;

                          return (
                            <div key={groupName} className="bg-[#12141c]/80 border border-zinc-800 rounded p-2.5 space-y-2 relative">
                              <button
                                type="button"
                                onClick={() => {
                                  const updatedGroups = { ...editChampGroups };
                                  delete updatedGroups[groupName];
                                  setEditChampGroups(updatedGroups);

                                  const updatedSettings = { ...editChampGroupSettings };
                                  delete updatedSettings[groupName];
                                  setEditChampGroupSettings(updatedSettings);
                                }}
                                className="absolute top-1.5 right-1.5 text-zinc-500 hover:text-rose-400"
                              >
                                <Trash className="w-3.5 h-3.5" />
                              </button>

                              <div className="text-[11px] font-bold text-zinc-300 flex items-center gap-1 font-mono">
                                🛡️ {groupName} <span className="text-[9px] text-zinc-500">({teamIds.length} times)</span>
                              </div>

                              {/* List of teams in group */}
                              <div className="flex flex-wrap gap-1">
                                {teamIds.length === 0 ? (
                                  <span className="text-[9px] text-zinc-600 italic">Sem times</span>
                                ) : (
                                  teamIds.map(tid => {
                                    const team = teams.find(t => t.id === tid);
                                    return (
                                      <span key={tid} className="inline-flex items-center gap-1 bg-zinc-950 border border-zinc-800 px-1.5 py-0.5 rounded text-[9px] text-zinc-400">
                                        <TeamLogo logo={team?.logo} name={team?.name} size="sm" className="w-3.5 h-3.5" />
                                        <span className="max-w-[50px] truncate">{team?.name}</span>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setEditChampGroups(prev => ({
                                              ...prev,
                                              [groupName]: prev[groupName].filter(id => id !== tid)
                                            }));
                                          }}
                                          className="text-zinc-600 hover:text-rose-400 ml-0.5"
                                        >
                                          ×
                                        </button>
                                      </span>
                                    );
                                  })
                                )}
                              </div>

                              {/* Dropdown to add team */}
                              <div className="flex gap-1">
                                <select
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    if (!val) return;
                                    if (!teamIds.includes(val)) {
                                      setEditChampGroups(prev => ({
                                        ...prev,
                                        [groupName]: [...prev[groupName], val]
                                      }));
                                    }
                                    e.target.value = ''; // Reset select
                                  }}
                                  className="bg-[#181b24] border border-zinc-800 rounded px-1.5 py-0.5 text-[9px] text-zinc-400 focus:outline-none w-full cursor-pointer"
                                >
                                  <option value="">+ Adicionar time...</option>
                                  {teams.filter(t => !teamIds.includes(t.id)).map(t => (
                                    <option key={t.id} value={t.id}>
                                      {t.name}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              {/* Settings Inputs */}
                              <div className="grid grid-cols-3 gap-1.5">
                                <div>
                                  <label className="text-[8px] text-zinc-400 font-bold font-sans block mb-0.5">Classificados:</label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={settings.qualifiedCount}
                                    onChange={(e) => {
                                      const val = Math.max(0, Number(e.target.value));
                                      setEditChampGroupSettings(prev => ({
                                        ...prev,
                                        [groupName]: { ...settings, qualifiedCount: val }
                                      }));
                                    }}
                                    className="bg-[#181b24] border border-zinc-800 rounded py-0.5 text-[10px] text-white w-full text-center focus:outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="text-[8px] text-zinc-400 font-bold font-sans block mb-0.5">Repescagem/Rebaixados:</label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={settings.relegatedCount}
                                    onChange={(e) => {
                                      const val = Math.max(0, Number(e.target.value));
                                      setEditChampGroupSettings(prev => ({
                                        ...prev,
                                        [groupName]: { ...settings, relegatedCount: val }
                                      }));
                                    }}
                                    className="bg-[#181b24] border border-zinc-800 rounded py-0.5 text-[10px] text-white w-full text-center focus:outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="text-[8px] text-zinc-400 font-bold font-sans block mb-0.5">Eliminados:</label>
                                  <div className="bg-[#181b24]/50 border border-zinc-800/50 text-rose-400 rounded py-0.5 text-[10px] text-center font-bold font-mono">
                                    {eliminatedCount}
                                  </div>
                                </div>
                              </div>

                              {/* Error visualization */}
                              {hasValidationError && (
                                <div className="text-[9px] text-rose-400 flex items-start gap-1 mt-1 bg-rose-950/20 border border-rose-900/30 p-1.5 rounded font-mono leading-tight">
                                  <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
                                  <span>Quantidade de classificados + rebaixados excede o total de times do grupo</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3 bg-zinc-900/40 p-2.5 rounded border border-zinc-800/80">
                    <div>
                      <label className="text-xs text-zinc-400 font-mono block mb-1">Status Mode:</label>
                      <select
                        value={editChampStatusMode}
                        onChange={(e) => setEditChampStatusMode(e.target.value as any)}
                        className="bg-[#181b24] border border-zinc-800 rounded px-2 py-1.5 text-xs text-white w-full focus:outline-none"
                      >
                        <option value="auto">🤖 Automático (Partidas)</option>
                        <option value="manual">⚙️ Manual (Admin)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-zinc-400 font-mono block mb-1">Status Atual:</label>
                      <select
                        disabled={editChampStatusMode === 'auto'}
                        value={editChampStatus}
                        onChange={(e) => setEditChampStatus(e.target.value as any)}
                        className="bg-[#181b24] border border-zinc-800 rounded px-2 py-1.5 text-xs text-white w-full focus:outline-none disabled:text-zinc-500 disabled:opacity-60"
                      >
                        <option value="scheduled">⏱️ Futuro</option>
                        <option value="active">🔥 Em andamento</option>
                        <option value="finished">🏆 Encerrado</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Regras oficiais:</label>
                    <textarea 
                      rows={4}
                      value={editChampRules}
                      onChange={(e) => setEditChampRules(e.target.value)}
                      className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                    />
                  </div>

                  {saveFeedback && (
                    <div className={`p-2.5 rounded text-xs font-bold flex items-center gap-1.5 font-mono mb-3 ${
                      saveFeedback.success 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      <Check className="w-4 h-4 shrink-0" />
                      <span>{saveFeedback.message}</span>
                    </div>
                  )}

                  <button
                    disabled={isSaving}
                    onClick={() => {
                      if (!editChampName.trim()) {
                        setSaveFeedback({ success: false, message: 'O nome do campeonato é obrigatório!' });
                        return;
                      }
                      const isValid = Object.entries(editChampGroups).every(([groupName, teamIds]) => {
                        const s = editChampGroupSettings[groupName] || { qualifiedCount: 2, relegatedCount: 0 };
                        return s.qualifiedCount + s.relegatedCount <= (teamIds as string[]).length;
                      });
                      if (!isValid && (editChampType === 'groups' || editChampType === 'mixed')) {
                        setSaveFeedback({ success: false, message: 'A quantidade de classificados + rebaixados excede o total de times em um ou mais grupos.' });
                        return;
                      }
                      handleSaveWrapper(
                        () => onEditChampionship(localEditingChampId, editChampName, editChampLogo, editChampSeason, editChampType, editChampRules, editChampGroups, editChampGroupSettings, editChampStatus, editChampStatusMode),
                        () => setLocalEditingChampId(null)
                      );
                    }}
                    className="bg-amber-500 hover:bg-amber-600 disabled:bg-zinc-700 disabled:text-zinc-500 text-black font-bold text-xs py-2 px-4 rounded w-full mt-2 transition-all font-mono uppercase"
                  >
                    {isSaving ? 'Salvando...' : 'Salvar Configurações'}
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      {/* =======================================================
          SUB-TAB 6: GERENCIAR PARTIDAS E RESULTADOS (W.O. / DETAILED EVENT EDITORS)
          ======================================================= */}
      {activeAdminSubTab === 'matches' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          {/* Left panel: Schedule new match */}
          <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-6 shadow-lg space-y-4 h-fit">
            <div className="border-b border-zinc-800 pb-3">
              <h3 className="font-bold text-sm font-display text-white uppercase tracking-wider">Agendar Novo Confronto</h3>
              <p className="text-[11px] text-zinc-500 font-mono">Cadastre uma nova partida definindo todas as informações regulamentares.</p>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              if (!matchChampId) {
                alert("Por favor, escolha o campeonato!");
                return;
              }
              if (!matchHomeTeamId || !matchAwayTeamId) {
                alert("Por favor, selecione ambos os times!");
                return;
              }
              if (matchHomeTeamId === matchAwayTeamId) {
                alert("Os times de casa e visitante devem ser diferentes!");
                return;
              }
              if ((!matchDateUndefined && !matchDate) || (!matchTimeUndefined && !matchTime)) {
                alert("Por favor, preencha a data e hora ou marque como não definido!");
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

              onCreateMatchDirect({
                championshipId: matchChampId,
                homeTeamId: matchHomeTeamId,
                awayTeamId: matchAwayTeamId,
                phase: finalPhase,
                round: finalRound,
                date: matchDateUndefined ? null : matchDate,
                time: matchTimeUndefined ? null : matchTime,
                undefinedDate: matchDateUndefined,
                undefinedTime: matchTimeUndefined,
                stadium: matchStadium,
                referee: matchReferee,
                status: 'scheduled'
              });
              // Reset
              setMatchHomeTeamId('');
              setMatchAwayTeamId('');
              setMatchDate('');
              setMatchTime('');
              setMatchDateUndefined(false);
              setMatchTimeUndefined(false);
              setMatchStadium('');
              setMatchReferee('');
              alert("Confronto agendado com sucesso!");
            }} className="space-y-3">
              <div>
                <label className="text-[10px] text-zinc-400 font-mono block mb-1">Campeonato (Obrigatório):</label>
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
                  className="bg-[#181b24] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white w-full focus:outline-none"
                >
                  <option value="">-- Selecione o Campeonato --</option>
                  {championships.map(c => (
                    <option key={c.id} value={c.id}>{c.logo} {c.name}</option>
                  ))}
                </select>
              </div>

              {/* Conditional Rendering of fields ONLY if championship is selected */}
              {!matchChampId ? (
                <div className="bg-zinc-900/40 border border-dashed border-zinc-800 rounded-lg p-6 text-center text-zinc-500 italic text-xs">
                  ⚠️ Selecione um campeonato acima para liberar os campos do formulário.
                </div>
              ) : (() => {
                const selectedChamp = championships.find(c => c.id === matchChampId);
                const availableGroupNames = selectedChamp && selectedChamp.groups ? Object.keys(selectedChamp.groups) : [];

                let filteredTeamsForScheduling = teams;
                if (selectedChamp && (selectedChamp.type === 'groups' || (selectedChamp.type === 'mixed' && matchMixedSubMode === 'groups')) && selectedChamp.groups && matchGroup) {
                  const teamIdsInGroup = selectedChamp.groups[matchGroup] || [];
                  filteredTeamsForScheduling = teams.filter(t => teamIdsInGroup.includes(t.id));
                }

                return (
                  <>
                    {/* If mixed, select sub mode */}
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

                    {/* Group Selector if type is Groups or Mixed is currently on Groups mode */}
                    {((selectedChamp?.type === 'groups') || (selectedChamp?.type === 'mixed' && matchMixedSubMode === 'groups')) && (
                      <div>
                        <label className="text-[10px] text-zinc-400 font-mono block mb-1">Grupo:</label>
                        {availableGroupNames.length > 0 ? (
                          <select
                            value={matchGroup}
                            onChange={(e) => setMatchGroup(e.target.value)}
                            className="bg-[#181b24] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white w-full focus:outline-none"
                          >
                            {availableGroupNames.map(g => (
                              <option key={g} value={g}>{g}</option>
                            ))}
                          </select>
                        ) : (
                          <div className="text-[10px] text-amber-500 italic bg-amber-500/5 p-1.5 rounded border border-amber-500/10">
                            Nenhum grupo cadastrado neste campeonato. Os times serão exibidos sem filtro de grupo.
                          </div>
                        )}
                      </div>
                    )}

                    {/* Playoff phase and format selector if type is Playoff or Mixed is currently on Playoff mode */}
                    {((selectedChamp?.type === 'playoffs') || (selectedChamp?.type === 'mixed' && matchMixedSubMode === 'playoffs')) && (
                      <div className="space-y-3 bg-zinc-900/30 p-2.5 rounded border border-zinc-800/60">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] text-zinc-400 font-mono block mb-1">Fase do Mata-mata:</label>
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
                            <label className="text-[10px] text-zinc-400 font-mono block mb-1">Formato do Confronto:</label>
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
                            <label className="text-[10px] text-zinc-400 font-mono block mb-1">Qual jogo é?</label>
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

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-zinc-400 font-mono block mb-1">Time Mandante:</label>
                        <select
                          required
                          value={matchHomeTeamId}
                          onChange={(e) => setMatchHomeTeamId(e.target.value)}
                          className="bg-[#181b24] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white w-full focus:outline-none"
                        >
                          <option value="">-- Mandante --</option>
                          {filteredTeamsForScheduling.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] text-zinc-400 font-mono block mb-1">Time Visitante:</label>
                        <select
                          required
                          value={matchAwayTeamId}
                          onChange={(e) => setMatchAwayTeamId(e.target.value)}
                          className="bg-[#181b24] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white w-full focus:outline-none"
                        >
                          <option value="">-- Visitante --</option>
                          {filteredTeamsForScheduling.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {/* Only display round if type is Points or Groups or Misto in groups mode */}
                      {((selectedChamp?.type === 'points') || (selectedChamp?.type === 'groups') || (selectedChamp?.type === 'mixed' && matchMixedSubMode === 'groups')) ? (
                        <div>
                          <label className="text-[10px] text-zinc-400 font-mono block mb-1">Rodada:</label>
                          <input
                            type="number"
                            min="1"
                            value={matchRound}
                            onChange={(e) => setMatchRound(Math.max(1, Number(e.target.value)))}
                            className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-mono"
                          />
                        </div>
                      ) : (
                        <div className="flex items-center text-zinc-500 italic text-[10px] font-mono px-2">
                          ℹ️ Fase Eliminatória
                        </div>
                      )}

                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-[10px] text-zinc-400 font-mono block">Data:</label>
                          <label className="flex items-center gap-1 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={matchDateUndefined}
                              onChange={(e) => {
                                setMatchDateUndefined(e.target.checked);
                                if (e.target.checked) setMatchDate('');
                              }}
                              className="rounded bg-zinc-900 border-zinc-800 text-emerald-500 focus:ring-0 w-3 h-3"
                            />
                            <span className="text-[9px] text-zinc-500 font-mono">Não definida</span>
                          </label>
                        </div>
                        <input
                          type="date"
                          disabled={matchDateUndefined}
                          required={!matchDateUndefined}
                          value={matchDate}
                          onChange={(e) => setMatchDate(e.target.value)}
                          className={`bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-mono ${
                            matchDateUndefined ? 'opacity-40 cursor-not-allowed' : ''
                          }`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-[10px] text-zinc-400 font-mono block">Hora:</label>
                          <label className="flex items-center gap-1 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={matchTimeUndefined}
                              onChange={(e) => {
                                setMatchTimeUndefined(e.target.checked);
                                if (e.target.checked) setMatchTime('');
                              }}
                              className="rounded bg-zinc-900 border-zinc-800 text-emerald-500 focus:ring-0 w-3 h-3"
                            />
                            <span className="text-[9px] text-zinc-500 font-mono">Não definido</span>
                          </label>
                        </div>
                        <input
                          type="time"
                          disabled={matchTimeUndefined}
                          required={!matchTimeUndefined}
                          value={matchTime}
                          onChange={(e) => setMatchTime(e.target.value)}
                          className={`bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-mono ${
                            matchTimeUndefined ? 'opacity-40 cursor-not-allowed' : ''
                          }`}
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-zinc-400 font-mono block mb-1">Local / Estádio:</label>
                        <input
                          type="text"
                          placeholder="Ex: Arena Corinthians"
                          value={matchStadium}
                          onChange={(e) => setMatchStadium(e.target.value)}
                          className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-sans"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-400 font-mono block mb-1">Árbitro:</label>
                      <input
                        type="text"
                        placeholder="Ex: Anderson Daronco"
                        value={matchReferee}
                        onChange={(e) => setMatchReferee(e.target.value)}
                        className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-sans"
                      />
                    </div>

                    <button
                      type="submit"
                      className="bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs py-2 px-4 rounded w-full transition-all font-mono uppercase mt-2"
                    >
                      💾 Agendar Confronto
                    </button>
                  </>
                );
              })()}
            </form>
          </div>

          {/* Right 2 cols: Matches list */}
          <div className="lg:col-span-2 bg-[#12141c] border border-zinc-800 rounded-xl p-6 shadow-lg space-y-6">
            <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-sm font-display text-white uppercase tracking-wider">Confrontos Cadastrados</h3>
                <p className="text-[11px] text-zinc-500 font-mono mt-1">Clique para lançar súmula, editar informações ou excluir a partida.</p>
              </div>
              <span className="text-[10px] font-mono font-bold text-zinc-500 bg-zinc-950 px-2 py-1 rounded border border-zinc-800/80">
                {matches.length} partidas
              </span>
            </div>

            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
              {sortMatches(matches).map(m => {
                const home = teams.find(t => t.id === m.homeTeamId);
                const away = teams.find(t => t.id === m.awayTeamId);
                const champName = championships.find(c => c.id === m.championshipId)?.name || 'Liga';

                return (
                  <div key={m.id} className="border border-zinc-800 bg-[#181b24]/35 p-4 rounded-xl flex flex-col justify-between gap-3 relative hover:border-zinc-700/80 transition-all shadow-sm">
                    <div className="flex justify-between items-start w-full">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-mono text-zinc-500 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800 uppercase font-semibold">
                            {champName}
                          </span>
                          <span className="text-[10px] font-mono text-zinc-400 font-bold">
                            {m.phase} • Rd {m.round}
                          </span>
                        </div>
                        <div className="text-[11px] text-zinc-400 font-mono">
                          📅 {formatMatchDate(m.date, m.undefinedDate)} {m.undefinedTime || !m.time ? '• Horário: Não definido' : `às ${m.time}`} | Stadium: {m.stadium || 'Arena Principal'} | Árbitro: {m.referee || 'Não escalado'}
                        </div>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="font-bold text-white text-sm flex items-center gap-1.5">
                            <TeamLogo logo={home?.logo} name={home?.name} size="sm" className="w-5 h-5" />
                            <span>{home?.name}</span>
                          </span>
                          <span className="text-amber-400 font-mono font-bold text-base px-2">
                            {m.status === 'finished' ? `${m.scoreHome} - ${m.scoreAway}` : 'VS'}
                          </span>
                          <span className="font-bold text-white text-sm flex items-center gap-1.5">
                            <TeamLogo logo={away?.logo} name={away?.name} size="sm" className="w-5 h-5" />
                            <span>{away?.name}</span>
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border ${
                          m.status === 'finished' 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                            : m.status === 'live' 
                            ? 'bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse'
                            : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                        }`}>
                          ● {m.status === 'finished' ? 'Encerrado' : m.status === 'live' ? 'Em andamento' : 'Agendado'}
                        </span>
                        
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => {
                              setLocalEditingMatchId(m.id);
                              setEditMatchChampId(m.championshipId);
                              setEditMatchPhase(m.phase);
                              setEditMatchRound(m.round);
                              setEditMatchHomeTeamId(m.homeTeamId);
                              setEditMatchAwayTeamId(m.awayTeamId);
                              setEditMatchDate(m.date || '');
                              setEditMatchTime(m.time || '');
                              setEditMatchDateUndefined(!!m.undefinedDate || !m.date);
                              setEditMatchTimeUndefined(!!m.undefinedTime || !m.time);
                              setEditMatchStadium(m.stadium || '');
                              setEditMatchReferee(m.referee || '');
                              setEditMatchStatus(m.status);
                              setEditMatchLiveUrl(m.liveUrl || '');

                              // Parse sub-states dynamically
                              const champ = championships.find(ch => ch.id === m.championshipId);
                              if (champ) {
                                if (champ.type === 'groups') {
                                  setEditMatchGroup(m.phase || '');
                                } else if (champ.type === 'playoffs') {
                                  const isTwoLegs = m.phase?.includes(' - ') || false;
                                  if (isTwoLegs) {
                                    const parts = (m.phase || '').split(' - ');
                                    setEditPlayoffPhase(parts[0]);
                                    setEditPlayoffType('two_legs');
                                    setEditPlayoffLeg((parts[1] || 'Ida') as 'Ida' | 'Volta');
                                  } else {
                                    setEditPlayoffPhase(m.phase || 'Quartas de final');
                                    setEditPlayoffType('single');
                                  }
                                } else if (champ.type === 'mixed') {
                                  const isGroupPhase = (m.phase || '').toLowerCase().includes('grupo') || (m.phase || '') === 'Fase de grupos';
                                  if (isGroupPhase) {
                                    setEditMatchMixedSubMode('groups');
                                    setEditMatchGroup(m.phase || '');
                                  } else {
                                    setEditMatchMixedSubMode('playoffs');
                                    const isTwoLegs = m.phase?.includes(' - ') || false;
                                    if (isTwoLegs) {
                                      const parts = (m.phase || '').split(' - ');
                                      setEditPlayoffPhase(parts[0]);
                                      setEditPlayoffType('two_legs');
                                      setEditPlayoffLeg((parts[1] || 'Ida') as 'Ida' | 'Volta');
                                    } else {
                                      setEditPlayoffPhase(m.phase || 'Quartas de final');
                                      setEditPlayoffType('single');
                                    }
                                  }
                                }
                              }
                            }}
                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 font-semibold font-mono text-[9px] uppercase px-2 py-1 rounded cursor-pointer"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => {
                              const conf = window.confirm(`Tem certeza que deseja excluir esta partida? Todas as súmulas e estatísticas dela serão recalculadas.`);
                              if (conf) {
                                onDeleteMatchDirect(m.id);
                              }
                            }}
                            className="bg-rose-950/20 text-rose-400 border border-rose-900/30 hover:bg-rose-900/30 font-semibold font-mono text-[9px] uppercase px-2 py-1 rounded cursor-pointer"
                          >
                            Excluir
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 justify-end pt-2 border-t border-zinc-800/60 mt-1">
                      {m.status === 'scheduled' ? (
                        <>
                          <button
                            onClick={() => {
                              setRegisterResultMatchId(m.id);
                              setManualMatchHomeScore(0);
                              setManualMatchAwayScore(0);
                              setManualMatchMvp('');
                              setDetailedGoals([]);
                              setDetailedCards([]);
                              setDetailedSubs([]);
                            }}
                            className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500 hover:text-black font-bold text-[10px] font-mono uppercase px-2.5 py-1 rounded transition-all cursor-pointer"
                          >
                            Lançar Súmula Manual
                          </button>
                          <button
                            onClick={() => {
                              const confirmWO = window.confirm(`Deseja registrar W.O. para esta partida? Escolha o time vencedor.`);
                              if (confirmWO) {
                                const choice = prompt(`Digite 1 para vitória do ${home?.name} ou 2 para vitória do ${away?.name}:`);
                                if (choice === '1' && home) onRegisterWO(m.id, home.id);
                                else if (choice === '2' && away) onRegisterWO(m.id, away.id);
                                else alert('Opção inválida.');
                              }
                            }}
                            className="bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/30 text-[10px] font-mono uppercase px-2.5 py-1 rounded transition-all cursor-pointer"
                          >
                            Marcar W.O.
                          </button>
                        </>
                      ) : (
                        <span className="text-[10px] font-mono font-bold text-emerald-400 border border-emerald-500/10 bg-emerald-500/5 px-2 py-0.5 rounded flex items-center gap-1">
                          ✓ Súmula Registrada {m.isWO ? '(W.O.)' : ''}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

          {/* DETAILED EVENT AND RESULT REGISTER POPUP MODAL */}
          {registerResultMatchId && (
            <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-[#12141c] border border-zinc-800 rounded-xl w-full max-w-4xl overflow-hidden shadow-2xl my-8">
                
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-[#0d0e12]">
                  <span className="text-xs font-bold font-mono text-amber-500 uppercase tracking-wider">Editor de Súmula Oficial do Jogo</span>
                  <button onClick={() => setRegisterResultMatchId(null)} className="text-zinc-400 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6 space-y-6 max-h-[85vh] overflow-y-auto">
                  <div className="bg-amber-500/5 border border-amber-500/20 p-4 rounded-xl space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800/80 pb-3">
                      <div className="flex items-center gap-1.5">
                        <RefreshCw className={`w-4 h-4 text-amber-500 ${(isParsingImage || isProcessingJson) ? 'animate-spin' : ''}`} />
                        <span className="text-xs font-bold font-mono text-amber-500 uppercase tracking-wider">
                          Importação Inteligente de Estatísticas (IA)
                        </span>
                      </div>
                      
                      {/* Tabs */}
                      <div className="flex bg-zinc-950 p-0.5 rounded border border-zinc-800 self-start sm:self-auto">
                        <button
                          type="button"
                          onClick={() => setImportMode('print')}
                          className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold font-mono uppercase rounded transition-all cursor-pointer ${
                            importMode === 'print'
                              ? 'bg-amber-500 text-black shadow'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          <Camera className="w-3.5 h-3.5" />
                          Print da Partida
                        </button>
                        <button
                          type="button"
                          onClick={() => setImportMode('json')}
                          className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold font-mono uppercase rounded transition-all cursor-pointer ${
                            importMode === 'json'
                              ? 'bg-amber-500 text-black shadow'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          <FileJson className="w-3.5 h-3.5" />
                          Texto JSON
                        </button>
                      </div>
                    </div>

                    {importMode === 'print' ? (
                      <div className="space-y-3">
                        <p className="text-[11px] text-zinc-400 font-mono">
                          Faça o upload do print das estatísticas finais da partida. A IA do Gemini lerá a imagem e preencherá automaticamente as 10 estatísticas comparativas de cada time (posse, laterais, escanteios, etc.).
                        </p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Left Column: Upload box */}
                          <div className="space-y-2">
                            <label className="relative flex flex-col items-center justify-center border-2 border-dashed border-zinc-800 hover:border-amber-500/40 bg-zinc-950/40 rounded-xl p-4 cursor-pointer transition-all min-h-[120px] text-center">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleStatsImageUpload}
                                className="hidden"
                                disabled={isParsingImage}
                              />
                              <Camera className="w-6 h-6 text-zinc-500 mb-1.5" />
                              <span className="text-[11px] font-mono font-bold text-zinc-300">Selecionar Print / Screenshot</span>
                              <span className="text-[9px] font-mono text-zinc-500 mt-0.5">Suporta PNG, JPG, JPEG</span>
                            </label>
                            
                            {parsingImageMessage && (
                              <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 text-amber-400 p-2 rounded text-[10px] font-mono">
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                <span>{parsingImageMessage}</span>
                              </div>
                            )}
                          </div>

                          {/* Right Column: Thumbnail Preview & Instructions */}
                          <div className="flex flex-col justify-between border border-zinc-800/80 bg-zinc-950/20 p-3 rounded-lg">
                            {manualMatchStatsImageUrl ? (
                              <div className="space-y-2">
                                <span className="text-[9px] font-mono font-bold text-zinc-500 uppercase block">Print Carregado:</span>
                                <div className="relative w-full h-20 bg-zinc-900 border border-zinc-800 rounded overflow-hidden flex items-center justify-center">
                                  <img
                                    src={manualMatchStatsImageUrl}
                                    alt="Print da partida"
                                    className="max-w-full max-h-full object-contain"
                                    referrerPolicy="no-referrer"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setManualMatchStatsImageUrl('')}
                                    className="absolute top-1 right-1 bg-red-955 text-red-400 border border-red-900/40 px-1 py-0.5 text-[8px] font-mono uppercase font-bold rounded cursor-pointer hover:bg-red-900 hover:text-white transition-colors"
                                  >
                                    Limpar
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="text-[10px] text-zinc-500 font-mono space-y-1.5">
                                <span className="font-bold text-zinc-400 block uppercase">💡 Estatísticas Lidas:</span>
                                <ul className="list-disc pl-4 space-y-0.5 text-[9px] text-zinc-500">
                                  <li>Posse de bola, Laterais, Escanteios, Tiros de meta</li>
                                  <li>Faltas, Penalidades, Impedimentos</li>
                                  <li>Passes, Interceptações e Defesas do Goleiro</li>
                                </ul>
                                <span className="text-[8px] text-zinc-600 block italic">Lado esquerdo mapeado para o Mandante, lado direito para o Visitante.</span>
                              </div>
                            )}

                            {/* Invert button */}
                            <div className="mt-3 pt-2 border-t border-zinc-800/60 flex justify-end">
                              <button
                                type="button"
                                onClick={handleInvertTeams}
                                className="flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-amber-500 border border-zinc-700 font-bold text-[10px] uppercase font-mono px-3 py-1.5 rounded transition-colors"
                              >
                                <ArrowLeftRight className="w-3.5 h-3.5" />
                                🔄 Inverter Lados
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-[11px] text-zinc-400 font-mono">
                          Cole as estatísticas da partida em formato JSON (World of Football ou similar). A IA interpretará placar, MVP, gols e estatísticas dos times automaticamente.
                        </p>
                        <textarea
                          value={jsonInput}
                          onChange={(e) => setJsonInput(e.target.value)}
                          placeholder='Cole o JSON aqui (ex: { "home": { "name": "...", "score": 2, "players": [...] } })'
                          className="bg-[#12141c] border border-zinc-800 rounded p-2 text-[10px] font-mono text-zinc-300 w-full h-24 focus:outline-none focus:border-amber-500/40"
                        />
                        <div className="flex justify-between items-center gap-2">
                          <div>
                            <button
                              type="button"
                              onClick={handleInvertTeams}
                              className="flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-amber-500 border border-zinc-700 font-bold text-[10px] uppercase font-mono px-3 py-2 rounded transition-colors"
                            >
                              <ArrowLeftRight className="w-3.5 h-3.5 animate-pulse" />
                              🔄 Inverter Lados
                            </button>
                          </div>
                          <button
                            type="button"
                            disabled={isProcessingJson}
                            onClick={processMatchJson}
                            className="bg-amber-500 hover:bg-amber-600 disabled:bg-amber-800 text-black font-black text-[10px] uppercase font-mono px-4 py-2 rounded transition-all"
                          >
                            {isProcessingJson ? 'Processando com IA...' : 'Interpretador Automático'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <form onSubmit={handleFormSubmit} className="space-y-6">
                    
                    {/* Scores Section */}
                    <div className="bg-[#181b24] p-4 rounded-xl border border-zinc-800 text-center space-y-4">
                      <span className="text-xs font-mono text-zinc-500 block uppercase font-bold">Placar do Confronto</span>
                      <div className="flex items-center justify-center gap-6">
                        
                        {/* Home Team */}
                        <div className="text-right w-1/3">
                          <span className="text-lg font-black font-display text-amber-500 block">
                            {teams.find(t => t.id === matches.find(m => m.id === registerResultMatchId)?.homeTeamId)?.name}
                          </span>
                        </div>

                        {/* Input Score */}
                        <input 
                          type="number" min="0" required
                          value={manualMatchHomeScore}
                          onChange={(e) => setManualMatchHomeScore(parseInt(e.target.value) || 0)}
                          className="bg-[#12141c] border border-zinc-800 rounded px-2 py-3 text-xl font-bold font-mono text-white text-center w-16"
                        />
                        <span className="text-zinc-500 font-bold">-</span>
                        <input 
                          type="number" min="0" required
                          value={manualMatchAwayScore}
                          onChange={(e) => setManualMatchAwayScore(parseInt(e.target.value) || 0)}
                          className="bg-[#12141c] border border-zinc-800 rounded px-2 py-3 text-xl font-bold font-mono text-white text-center w-16"
                        />

                        {/* Away Team */}
                        <div className="text-left w-1/3">
                          <span className="text-lg font-black font-display text-emerald-400 block">
                            {teams.find(t => t.id === matches.find(m => m.id === registerResultMatchId)?.awayTeamId)?.name}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* MVP Selection */}
                    <div className="bg-[#181b24]/40 p-4 border border-zinc-800 rounded-xl space-y-2">
                      <label className="text-xs text-zinc-400 font-mono block">Eleger Craque da Partida (MVP):</label>
                      <select
                        value={manualMatchMvp} required
                        onChange={(e) => setManualMatchMvp(e.target.value)}
                        className="bg-[#12141c] border border-zinc-800 rounded px-3 py-2 text-xs text-white w-full focus:outline-none focus:border-zinc-700"
                      >
                        <option value="">-- Selecione o Atleta Destaque --</option>
                        {players.filter(p => p.teamId === matches.find(m => m.id === registerResultMatchId)?.homeTeamId || p.teamId === matches.find(m => m.id === registerResultMatchId)?.awayTeamId).map(p => (
                          <option key={p.id} value={p.id}>{p.name} ({teams.find(t => t.id === p.teamId)?.name})</option>
                        ))}
                      </select>
                    </div>

                    {/* JOGADORES E ESTATÍSTICAS IMPORTADAS */}
                    <div className="bg-[#181b24]/40 border border-zinc-800 p-4 rounded-xl space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold font-mono text-amber-500 block uppercase">🏃‍♂️ ATLETAS E POSIÇÕES DO JOGO</span>
                        <span className="text-[10px] text-zinc-500 font-mono font-bold">(Editável manualmente)</span>
                      </div>

                      <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                        {importedPlayerStats.length === 0 ? (
                          <div className="text-[10px] text-zinc-500 font-mono text-center py-4 bg-[#12141c]/50 rounded border border-zinc-800/40">
                            Nenhum atleta importado. Cole e processe o JSON acima para carregar as estatísticas e posições dos jogadores.
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 gap-2">
                            {importedPlayerStats.map((pStat, idx) => {
                              const matchedPlayer = players.find(p => p.id === pStat.playerId);
                              const playerTeamName = teams.find(t => t.id === matchedPlayer?.teamId)?.name || '';
                              return (
                                <div key={idx} className="bg-[#12141c] p-2 rounded border border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                                  <div className="flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full ${pStat.teamSide === 'home' ? 'bg-amber-500' : 'bg-emerald-400'}`} />
                                    <div className="font-mono">
                                      <span className="font-bold text-zinc-200">{pStat.name}</span>
                                      <span className="text-[9px] text-zinc-500 ml-1.5 uppercase">({playerTeamName || (pStat.teamSide === 'home' ? 'Mandante' : 'Visitante')})</span>
                                    </div>
                                  </div>

                                  {/* Inputs for manual overrides */}
                                  <div className="flex flex-wrap items-center gap-2">
                                    <div className="flex items-center gap-1">
                                      <span className="text-[9px] text-zinc-500 font-mono">Pos:</span>
                                      <input
                                        type="text"
                                        value={pStat.position}
                                        onChange={(e) => {
                                          const updated = [...importedPlayerStats];
                                          updated[idx].position = e.target.value;
                                          setImportedPlayerStats(updated);
                                        }}
                                        placeholder="Posição"
                                        className="bg-[#181b24] border border-zinc-800 text-white font-mono rounded px-1 text-center w-12 text-[10px]"
                                      />
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <span className="text-[9px] text-zinc-500 font-mono">⚽ Gols:</span>
                                      <input
                                        type="number"
                                        min="0"
                                        value={pStat.goals}
                                        onChange={(e) => {
                                          const val = parseInt(e.target.value) || 0;
                                          const updated = [...importedPlayerStats];
                                          updated[idx].goals = val;
                                          setImportedPlayerStats(updated);
                                          syncDetailedGoalsFromPlayerStats(updated);
                                        }}
                                        className="bg-[#181b24] border border-zinc-800 text-white font-mono rounded px-1 text-center w-9 text-[10px]"
                                      />
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <span className="text-[9px] text-zinc-500 font-mono">👟 Ass:</span>
                                      <input
                                        type="number"
                                        min="0"
                                        value={pStat.assists}
                                        onChange={(e) => {
                                          const val = parseInt(e.target.value) || 0;
                                          const updated = [...importedPlayerStats];
                                          updated[idx].assists = val;
                                          setImportedPlayerStats(updated);
                                          syncDetailedGoalsFromPlayerStats(updated);
                                        }}
                                        className="bg-[#181b24] border border-zinc-800 text-white font-mono rounded px-1 text-center w-9 text-[10px]"
                                      />
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* REGISTRAR GOLS SECTION */}
                    <div className="bg-[#181b24]/40 border border-zinc-800 p-4 rounded-xl space-y-3">
                      <span className="text-xs font-bold font-mono text-emerald-400 block uppercase">⚽ REGISTRAR GOLS</span>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <select
                          value={goalScorer}
                          onChange={(e) => setGoalScorer(e.target.value)}
                          className="bg-[#12141c] border border-zinc-800 rounded p-2 text-xs text-white focus:outline-none"
                        >
                          <option value="">-- Autor do Gol --</option>
                          {players.filter(p => p.teamId === matches.find(m => m.id === registerResultMatchId)?.homeTeamId || p.teamId === matches.find(m => m.id === registerResultMatchId)?.awayTeamId).map(p => (
                            <option key={p.id} value={p.id}>{p.name} ({teams.find(t => t.id === p.teamId)?.name})</option>
                          ))}
                        </select>
                        <select
                          value={goalAssist}
                          onChange={(e) => setGoalAssist(e.target.value)}
                          className="bg-[#12141c] border border-zinc-800 rounded p-2 text-xs text-white focus:outline-none"
                        >
                          <option value="">-- Assistência (Opcional) --</option>
                          {players.filter(p => p.teamId === matches.find(m => m.id === registerResultMatchId)?.homeTeamId || p.teamId === matches.find(m => m.id === registerResultMatchId)?.awayTeamId).map(p => (
                            <option key={p.id} value={p.id}>{p.name} ({teams.find(t => t.id === p.teamId)?.name})</option>
                          ))}
                        </select>
                        <input 
                          type="number" placeholder="Minuto" value={goalMinute}
                          onChange={(e) => setGoalMinute(parseInt(e.target.value) || 1)}
                          className="bg-[#12141c] border border-zinc-800 rounded p-2 text-xs text-white text-center font-mono"
                        />
                        <button
                          type="button" onClick={addGoalEvent}
                          className="bg-emerald-500 hover:bg-emerald-600 text-black font-black text-xs uppercase font-mono px-3 py-2 rounded"
                        >
                          Adicionar Gol
                        </button>
                      </div>

                      {/* Goals List */}
                      <div className="space-y-1 max-h-[150px] overflow-y-auto pt-2 border-t border-zinc-800/60">
                        {detailedGoals.length === 0 ? (
                          <div className="text-[10px] text-zinc-500 font-mono text-center py-2">Nenhum gol lançado ainda.</div>
                        ) : (
                          detailedGoals.map((g, idx) => (
                            <div key={g.id || idx} className="text-xs font-mono text-zinc-300 flex justify-between items-center bg-[#12141c] px-3 py-1.5 rounded border border-zinc-800/50">
                              <span>⚽ {players.find(p => p.id === g.scorerId)?.name} {g.assistantId ? `(Ass: ${players.find(p => p.id === g.assistantId)?.name})` : ''} - {g.minute}'</span>
                              <button type="button" onClick={() => setDetailedGoals(detailedGoals.filter((_, i) => i !== idx))} className="text-rose-500 hover:text-rose-400 font-bold px-1.5 py-0.5 bg-zinc-900 rounded border border-zinc-800">X</button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* TRANSMISSÃO E MÍDIA */}
                    <div className="bg-[#181b24]/40 border border-zinc-800 p-4 rounded-xl space-y-4">
                      <span className="text-xs font-bold font-mono text-sky-400 block uppercase">📺 TRANSMISSÃO E MÍDIA</span>
                      <div className="space-y-1">
                        <label className="text-[10px] text-zinc-400 font-mono uppercase font-bold block">Link da Transmissão / Live (YouTube, Twitch, Discord etc):</label>
                        <input
                          type="url"
                          value={manualMatchLiveUrl}
                          onChange={(e) => setManualMatchLiveUrl(e.target.value)}
                          placeholder="https://www.youtube.com/watch?v=..."
                          className="bg-[#12141c] border border-zinc-800 rounded p-2 text-xs text-white w-full focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* DETAILED TEAM STATS GRID (MODO HÍBRIDO) */}
                    <div className="bg-[#181b24]/40 border border-zinc-800 p-4 rounded-xl space-y-4">
                      <span className="text-xs font-bold font-mono text-amber-500 block uppercase">📊 ESTATÍSTICAS DOS TIMES (COMPARAÇÃO)</span>
                      
                      <div className="space-y-3">
                        {/* Headers */}
                        <div className="grid grid-cols-3 text-center text-[10px] font-mono font-bold text-zinc-500 uppercase pb-2 border-b border-zinc-800/40">
                          <span>🏠 MANDANTE</span>
                          <span>ESTATÍSTICA</span>
                          <span>✈️ VISITANTE</span>
                        </div>

                        {/* Posse de bola */}
                        <div className="grid grid-cols-3 gap-3 items-center">
                          <input
                            type="number" min="0" max="100"
                            value={manualMatchStats.posseHome}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, posseHome: parseInt(e.target.value) || 0, posseAway: 100 - (parseInt(e.target.value) || 0) })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono font-bold"
                          />
                          <span className="text-[11px] text-zinc-400 font-mono text-center">Posse de Bola (%)</span>
                          <input
                            type="number" min="0" max="100"
                            value={manualMatchStats.posseAway}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, posseAway: parseInt(e.target.value) || 0, posseHome: 100 - (parseInt(e.target.value) || 0) })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono font-bold"
                          />
                        </div>

                        {/* Passes */}
                        <div className="grid grid-cols-3 gap-3 items-center">
                          <input
                            type="number" min="0"
                            value={manualMatchStats.passesHome}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, passesHome: parseInt(e.target.value) || 0 })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono"
                          />
                          <span className="text-[11px] text-zinc-400 font-mono text-center">Passes Completos</span>
                          <input
                            type="number" min="0"
                            value={manualMatchStats.passesAway}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, passesAway: parseInt(e.target.value) || 0 })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono"
                          />
                        </div>

                        {/* Escanteios */}
                        <div className="grid grid-cols-3 gap-3 items-center">
                          <input
                            type="number" min="0"
                            value={manualMatchStats.escanteiosHome}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, escanteiosHome: parseInt(e.target.value) || 0 })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono"
                          />
                          <span className="text-[11px] text-zinc-400 font-mono text-center">Escanteios</span>
                          <input
                            type="number" min="0"
                            value={manualMatchStats.escanteiosAway}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, escanteiosAway: parseInt(e.target.value) || 0 })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono"
                          />
                        </div>

                        {/* Laterais */}
                        <div className="grid grid-cols-3 gap-3 items-center">
                          <input
                            type="number" min="0"
                            value={manualMatchStats.lateraisHome}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, lateraisHome: parseInt(e.target.value) || 0 })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono"
                          />
                          <span className="text-[11px] text-zinc-400 font-mono text-center">Laterais</span>
                          <input
                            type="number" min="0"
                            value={manualMatchStats.lateraisAway}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, lateraisAway: parseInt(e.target.value) || 0 })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono"
                          />
                        </div>

                        {/* Faltas */}
                        <div className="grid grid-cols-3 gap-3 items-center">
                          <input
                            type="number" min="0"
                            value={manualMatchStats.faltasHome}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, faltasHome: parseInt(e.target.value) || 0 })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono"
                          />
                          <span className="text-[11px] text-zinc-400 font-mono text-center">Faltas Cometidas</span>
                          <input
                            type="number" min="0"
                            value={manualMatchStats.faltasAway}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, faltasAway: parseInt(e.target.value) || 0 })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono"
                          />
                        </div>

                        {/* Tiros de meta */}
                        <div className="grid grid-cols-3 gap-3 items-center">
                          <input
                            type="number" min="0"
                            value={manualMatchStats.tirosMetaHome}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, tirosMetaHome: parseInt(e.target.value) || 0 })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono"
                          />
                          <span className="text-[11px] text-zinc-400 font-mono text-center">Tiros de Meta</span>
                          <input
                            type="number" min="0"
                            value={manualMatchStats.tirosMetaAway}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, tirosMetaAway: parseInt(e.target.value) || 0 })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono"
                          />
                        </div>

                        {/* Impedimentos */}
                        <div className="grid grid-cols-3 gap-3 items-center">
                          <input
                            type="number" min="0"
                            value={manualMatchStats.impedimentosHome}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, impedimentosHome: parseInt(e.target.value) || 0 })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono"
                          />
                          <span className="text-[11px] text-zinc-400 font-mono text-center">Impedimentos</span>
                          <input
                            type="number" min="0"
                            value={manualMatchStats.impedimentosAway}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, impedimentosAway: parseInt(e.target.value) || 0 })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono"
                          />
                        </div>

                        {/* Defesas do Goleiro */}
                        <div className="grid grid-cols-3 gap-3 items-center">
                          <input
                            type="number" min="0"
                            value={manualMatchStats.defesasHome}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, defesasHome: parseInt(e.target.value) || 0 })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono"
                          />
                          <span className="text-[11px] text-zinc-400 font-mono text-center">Defesas do Goleiro</span>
                          <input
                            type="number" min="0"
                            value={manualMatchStats.defesasAway}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, defesasAway: parseInt(e.target.value) || 0 })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono"
                          />
                        </div>

                        {/* Interceptações */}
                        <div className="grid grid-cols-3 gap-3 items-center">
                          <input
                            type="number" min="0"
                            value={manualMatchStats.interceptacoesHome}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, interceptacoesHome: parseInt(e.target.value) || 0 })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono"
                          />
                          <span className="text-[11px] text-zinc-400 font-mono text-center">Interceptações</span>
                          <input
                            type="number" min="0"
                            value={manualMatchStats.interceptacoesAway}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, interceptacoesAway: parseInt(e.target.value) || 0 })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono"
                          />
                        </div>

                        {/* Pênaltis */}
                        <div className="grid grid-cols-3 gap-3 items-center col-span-1">
                          <input
                            type="number" min="0"
                            value={manualMatchStats.penalidadesHome}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, penalidadesHome: parseInt(e.target.value) || 0 })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono"
                          />
                          <span className="text-[11px] text-zinc-400 font-mono text-center">Pênaltis</span>
                          <input
                            type="number" min="0"
                            value={manualMatchStats.penalidadesAway}
                            onChange={(e) => setManualMatchStats({ ...manualMatchStats, penalidadesAway: parseInt(e.target.value) || 0 })}
                            className="bg-[#12141c] border border-zinc-800 rounded px-2 py-1 text-xs text-white text-center font-mono"
                          />
                        </div>

                      </div>
                    </div>

                    {/* Submit and Action Panel */}
                    <div className="border-t border-zinc-800/60 pt-4 flex flex-wrap items-center justify-between gap-3 font-mono">
                      
                      {/* Destructive / Left Aligned Actions */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setShowWoConfirm(true)}
                          className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs px-4 py-2 rounded shadow transition-all uppercase flex items-center gap-1.5"
                        >
                          🏳️ Registrar W.O.
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowDeleteConfirm(true)}
                          className="bg-rose-600/10 border border-rose-500/20 hover:bg-rose-600 hover:text-white text-rose-400 font-bold text-xs px-4 py-2 rounded transition-all uppercase flex items-center gap-1.5"
                        >
                          <Trash className="w-3.5 h-3.5" /> Excluir Partida
                        </button>
                      </div>

                      {/* Right Aligned Actions */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button" onClick={() => setRegisterResultMatchId(null)}
                          className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs px-4 py-2 rounded"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="bg-emerald-500 hover:bg-emerald-600 text-black font-black text-xs px-6 py-2 rounded shadow uppercase"
                        >
                          ✓ Gravar e Atualizar Site
                        </button>
                      </div>

                    </div>

                  </form>
                </div>
              </div>

              {/* OVERLAYS CONFIRMATIONS */}
              {renderWoConfirmModal()}
              {renderDeleteConfirmModal()}
              {renderFuzzySelector()}

            </div>
          )}

          {/* EDIT MATCH MODAL */}
          {localEditingMatchId && (
            <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-[#12141c] border border-zinc-800 rounded-xl w-full max-w-md p-6 relative">
                <button onClick={() => setLocalEditingMatchId(null)} className="absolute top-4 right-4 text-zinc-400 hover:text-white font-mono font-bold">
                  X
                </button>
                
                <h3 className="text-base font-bold font-display text-white mb-4 uppercase tracking-wider">
                  Editar Confronto
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Campeonato:</label>
                    <select
                      value={editMatchChampId}
                      onChange={(e) => {
                        const champId = e.target.value;
                        setEditMatchChampId(champId);
                        const champ = championships.find(c => c.id === champId);
                        if (champ && champ.groups && Object.keys(champ.groups).length > 0) {
                          setEditMatchGroup(Object.keys(champ.groups)[0]);
                        } else {
                          setEditMatchGroup('');
                        }
                      }}
                      className="bg-[#181b24] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white w-full focus:outline-none"
                    >
                      {championships.map(c => (
                        <option key={c.id} value={c.id}>{c.logo} {c.name}</option>
                      ))}
                    </select>
                  </div>

                  {(() => {
                    const selectedChamp = championships.find(c => c.id === editMatchChampId);
                    const availableGroupNames = selectedChamp && selectedChamp.groups ? Object.keys(selectedChamp.groups) : [];

                    let filteredTeamsForEditing = teams;
                    if (selectedChamp && (selectedChamp.type === 'groups' || (selectedChamp.type === 'mixed' && editMatchMixedSubMode === 'groups')) && selectedChamp.groups && editMatchGroup) {
                      const teamIdsInGroup = selectedChamp.groups[editMatchGroup] || [];
                      filteredTeamsForEditing = teams.filter(t => teamIdsInGroup.includes(t.id));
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
                                onClick={() => setEditMatchMixedSubMode('groups')}
                                className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all ${
                                  editMatchMixedSubMode === 'groups'
                                    ? 'bg-amber-500 text-black shadow'
                                    : 'bg-[#12141c] text-zinc-400 hover:text-white border border-zinc-800'
                                }`}
                              >
                                Grupos
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditMatchMixedSubMode('playoffs')}
                                className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all ${
                                  editMatchMixedSubMode === 'playoffs'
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
                        {((selectedChamp?.type === 'groups') || (selectedChamp?.type === 'mixed' && editMatchMixedSubMode === 'groups')) && (
                          <div>
                            <label className="text-xs text-zinc-400 font-mono block mb-1">Grupo:</label>
                            {availableGroupNames.length > 0 ? (
                              <select
                                value={editMatchGroup}
                                onChange={(e) => setEditMatchGroup(e.target.value)}
                                className="bg-[#181b24] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white w-full focus:outline-none"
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

                        {/* Playoffs phase format */}
                        {((selectedChamp?.type === 'playoffs') || (selectedChamp?.type === 'mixed' && editMatchMixedSubMode === 'playoffs')) && (
                          <div className="space-y-3 bg-zinc-900/30 p-2.5 rounded border border-zinc-800/60">
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="text-xs text-zinc-400 font-mono block mb-1">Fase do Mata-mata:</label>
                                <select
                                  value={editPlayoffPhase}
                                  onChange={(e) => setEditPlayoffPhase(e.target.value)}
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
                                  value={editPlayoffType}
                                  onChange={(e) => setEditPlayoffType(e.target.value as 'single' | 'two_legs')}
                                  className="bg-[#181b24] border border-zinc-800 rounded px-2 py-1.5 text-xs text-white w-full focus:outline-none"
                                >
                                  <option value="single">Jogo Único</option>
                                  <option value="two_legs">Ida e Volta</option>
                                </select>
                              </div>
                            </div>

                            {editPlayoffType === 'two_legs' && (
                              <div>
                                <label className="text-xs text-zinc-400 font-mono block mb-1">Qual jogo é?</label>
                                <select
                                  value={editPlayoffLeg}
                                  onChange={(e) => setEditPlayoffLeg(e.target.value as 'Ida' | 'Volta')}
                                  className="bg-[#181b24] border border-zinc-800 rounded px-2 py-1.5 text-xs text-white w-full focus:outline-none"
                                >
                                  <option value="Ida">Jogo de Ida</option>
                                  <option value="Volta">Jogo de Volta</option>
                                </select>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs text-zinc-400 font-mono block mb-1">Time Mandante:</label>
                            <select
                              value={editMatchHomeTeamId}
                              onChange={(e) => setEditMatchHomeTeamId(e.target.value)}
                              className="bg-[#181b24] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white w-full focus:outline-none"
                            >
                              {filteredTeamsForEditing.map(t => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="text-xs text-zinc-400 font-mono block mb-1">Time Visitante:</label>
                            <select
                              value={editMatchAwayTeamId}
                              onChange={(e) => setEditMatchAwayTeamId(e.target.value)}
                              className="bg-[#181b24] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white w-full focus:outline-none"
                            >
                              {filteredTeamsForEditing.map(t => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          {((selectedChamp?.type === 'points') || (selectedChamp?.type === 'groups') || (selectedChamp?.type === 'mixed' && editMatchMixedSubMode === 'groups')) ? (
                            <div>
                              <label className="text-xs text-zinc-400 font-mono block mb-1">Rodada:</label>
                              <input
                                type="number"
                                min="1"
                                value={editMatchRound}
                                onChange={(e) => setEditMatchRound(Math.max(1, Number(e.target.value)))}
                                className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-mono"
                              />
                            </div>
                          ) : (
                            <div className="flex items-center text-zinc-500 italic text-[11px] font-mono px-2 pt-5">
                              ℹ️ Fase Eliminatória
                            </div>
                          )}

                          <div>
                            <div className="flex justify-between items-center mb-1">
                              <label className="text-xs text-zinc-400 font-mono block">Data:</label>
                              <label className="flex items-center gap-1 cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={editMatchDateUndefined}
                                  onChange={(e) => {
                                    setEditMatchDateUndefined(e.target.checked);
                                    if (e.target.checked) setEditMatchDate('');
                                  }}
                                  className="rounded bg-zinc-900 border-zinc-800 text-emerald-500 focus:ring-0 w-3 h-3"
                                />
                                <span className="text-[10px] text-zinc-500 font-mono">Não definida</span>
                              </label>
                            </div>
                            <input
                              type="date"
                              disabled={editMatchDateUndefined}
                              required={!editMatchDateUndefined}
                              value={editMatchDate}
                              onChange={(e) => setEditMatchDate(e.target.value)}
                              className={`bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-mono ${
                                editMatchDateUndefined ? 'opacity-40 cursor-not-allowed' : ''
                              }`}
                            />
                          </div>
                        </div>
                      </>
                    );
                  })()}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-xs text-zinc-400 font-mono block">Hora:</label>
                        <label className="flex items-center gap-1 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={editMatchTimeUndefined}
                            onChange={(e) => {
                              setEditMatchTimeUndefined(e.target.checked);
                              if (e.target.checked) setEditMatchTime('');
                            }}
                            className="rounded bg-zinc-900 border-zinc-800 text-emerald-500 focus:ring-0 w-3 h-3"
                          />
                          <span className="text-[10px] text-zinc-500 font-mono">Não definido</span>
                        </label>
                      </div>
                      <input
                        type="time"
                        disabled={editMatchTimeUndefined}
                        required={!editMatchTimeUndefined}
                        value={editMatchTime}
                        onChange={(e) => setEditMatchTime(e.target.value)}
                        className={`bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-mono ${
                          editMatchTimeUndefined ? 'opacity-40 cursor-not-allowed' : ''
                        }`}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-zinc-400 font-mono block mb-1">Estádio:</label>
                      <input
                        type="text"
                        value={editMatchStadium}
                        onChange={(e) => setEditMatchStadium(e.target.value)}
                        className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-sans"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-zinc-400 font-mono block mb-1">Árbitro:</label>
                      <input
                        type="text"
                        value={editMatchReferee}
                        onChange={(e) => setEditMatchReferee(e.target.value)}
                        className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-sans"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-zinc-400 font-mono block mb-1">Status da Partida:</label>
                      <select
                        value={editMatchStatus}
                        onChange={(e) => setEditMatchStatus(e.target.value as any)}
                        className="bg-[#181b24] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white w-full focus:outline-none"
                      >
                        <option value="scheduled">⏱️ Agendada</option>
                        <option value="live">🔥 Em andamento</option>
                        <option value="finished">🏆 Encerrada</option>
                      </select>
                    </div>
                  </div>

                  {editMatchStatus === 'live' && (
                    <div className="bg-red-500/5 border border-red-500/10 rounded-lg p-3 space-y-2 mt-2">
                      <h4 className="text-[10px] font-bold font-display text-red-400 uppercase tracking-wider flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" /> Live da Partida
                      </h4>
                      <div>
                        <label className="text-[9px] text-zinc-400 font-mono block mb-1">Link da Live / Transmissão:</label>
                        <input
                          type="url"
                          placeholder="Ex: https://youtube.com/watch?v=... ou https://twitch.tv/..."
                          value={editMatchLiveUrl}
                          onChange={(e) => setEditMatchLiveUrl(e.target.value)}
                          className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-sans"
                        />
                      </div>
                    </div>
                  )}

                  {saveFeedback && (
                    <div className={`p-2.5 rounded text-xs font-bold flex items-center gap-1.5 font-mono mb-3 ${
                      saveFeedback.success 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      <Check className="w-4 h-4 shrink-0" />
                      <span>{saveFeedback.message}</span>
                    </div>
                  )}

                  <button
                    disabled={isSaving}
                    onClick={() => {
                      if (editMatchHomeTeamId === editMatchAwayTeamId) {
                        setSaveFeedback({ success: false, message: 'Os times de casa e visitante devem ser diferentes!' });
                        return;
                      }

                      if ((!editMatchDateUndefined && !editMatchDate) || (!editMatchTimeUndefined && !editMatchTime)) {
                        setSaveFeedback({ success: false, message: 'Por favor, preencha a data e hora ou marque como não definido!' });
                        return;
                      }

                      const selectedChamp = championships.find(c => c.id === editMatchChampId);
                      let finalPhase = editMatchPhase;
                      let finalRound = editMatchRound;

                      if (selectedChamp) {
                        if (selectedChamp.type === 'points') {
                          finalPhase = 'Pontos corridos';
                        } else if (selectedChamp.type === 'groups') {
                          finalPhase = editMatchGroup || 'Fase de grupos';
                        } else if (selectedChamp.type === 'playoffs') {
                          if (editPlayoffType === 'single') {
                            finalPhase = editPlayoffPhase;
                          } else {
                            finalPhase = `${editPlayoffPhase} - ${editPlayoffLeg}`;
                          }
                          finalRound = 1;
                        } else if (selectedChamp.type === 'mixed') {
                          if (editMatchMixedSubMode === 'groups') {
                            finalPhase = editMatchGroup || 'Fase de grupos';
                          } else {
                            if (editPlayoffType === 'single') {
                              finalPhase = editPlayoffPhase;
                            } else {
                              finalPhase = `${editPlayoffPhase} - ${editPlayoffLeg}`;
                            }
                            finalRound = 1;
                          }
                        }
                      }

                      handleSaveWrapper(
                        () => onEditMatchDirect(localEditingMatchId, {
                          championshipId: editMatchChampId,
                          homeTeamId: editMatchHomeTeamId,
                          awayTeamId: editMatchAwayTeamId,
                          phase: finalPhase,
                          round: finalRound,
                          date: editMatchDateUndefined ? null : editMatchDate,
                          time: editMatchTimeUndefined ? null : editMatchTime,
                          undefinedDate: editMatchDateUndefined,
                          undefinedTime: editMatchTimeUndefined,
                          stadium: editMatchStadium,
                          referee: editMatchReferee,
                          status: editMatchStatus,
                          liveUrl: editMatchLiveUrl
                        }),
                        () => setLocalEditingMatchId(null)
                      );
                    }}
                    className="bg-amber-500 hover:bg-amber-600 disabled:bg-zinc-700 disabled:text-zinc-500 text-black font-bold text-xs py-2.5 px-4 rounded w-full mt-2 transition-all font-mono uppercase cursor-pointer"
                  >
                    {isSaving ? 'Salvando...' : 'Salvar Alterações'}
                  </button>
                </div>
              </div>
            </div>
          )}

      {/* =======================================================
          SUB-TAB 7: MEUS PRÊMIOS E PREMIAÇÕES
          ======================================================= */}
      {activeAdminSubTab === 'awards' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left panel: Assign award */}
          <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-6">
            <h3 className="text-sm font-bold font-display text-white mb-4 uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-4.5 h-4.5 text-amber-500" /> Outorgar Premiação Oficial
            </h3>

            <form onSubmit={(e) => {
              e.preventDefault();
              if (!awardWinnerId) {
                alert("Por favor, selecione um jogador válido da busca!");
                return;
              }
              const playerObj = players.find(p => p.id === awardWinnerId);
              if (!playerObj) {
                alert("Jogador inválido.");
                return;
              }
              const teamObj = teams.find(t => t.id === playerObj.teamId);
              const winnerTeamName = teamObj ? teamObj.name : 'Sem Clube';

              handleSaveWrapper(
                () => onAssignAwardDirect(
                  awardTitle,
                  awardWinnerId,
                  playerObj.name,
                  winnerTeamName,
                  awardYearDirect,
                  awardDescDirect,
                  awardChampionshipIdDirect || undefined,
                  awardSeasonDirect || undefined
                ),
                () => {
                  setAwardDescDirect('');
                  setAwardWinnerSearch('');
                  setAwardWinnerId('');
                }
              );
            }} className="space-y-4">
              <div>
                <label className="text-xs text-zinc-400 font-mono block mb-1">Título do Prêmio:</label>
                <select
                  value={awardTitle}
                  onChange={(e) => setAwardTitle(e.target.value)}
                  className="bg-[#181b24] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white w-full focus:outline-none"
                >
                  <option value="⚽ Craque da Liga (The Best)">⚽ Craque da Liga (The Best)</option>
                  <option value="👑 Ballon d'Or">👑 Ballon d'Or</option>
                  <option value="🌟 Revelação do Campeonato">🌟 Revelação do Campeonato</option>
                  <option value="🏃 Artilheiro (Chuteira de Ouro)">🏃 Artilheiro (Chuteira de Ouro)</option>
                  <option value="👟 Chuteira de Prata">👟 Chuteira de Prata</option>
                  <option value="🚀 Prêmio Puskas (Melhor Gol)">🚀 Prêmio Puskas (Melhor Gol)</option>
                  <option value="🧤 Luva de Ouro (Melhor Goleiro)">🧤 Luva de Ouro (Melhor Goleiro)</option>
                </select>
              </div>

              {/* Searchable Player Select */}
              <div className="relative">
                <label className="text-xs text-zinc-400 font-mono block mb-1">Buscar Jogador (Nome/ID):</label>
                <input 
                  type="text" 
                  required 
                  placeholder="Digite para buscar jogador..."
                  value={awardWinnerSearch}
                  onChange={(e) => {
                    setAwardWinnerSearch(e.target.value);
                    const matched = players.find(p => p.name.toLowerCase() === e.target.value.toLowerCase());
                    if (matched) setAwardWinnerId(matched.id);
                    else setAwardWinnerId('');
                  }}
                  className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                />
                
                {/* Search suggestion box */}
                {awardWinnerSearch && !awardWinnerId && (
                  <div className="absolute z-10 left-0 right-0 mt-1 bg-[#12141c] border border-zinc-800 rounded-lg shadow-xl max-h-40 overflow-y-auto divide-y divide-zinc-800/60">
                    {players
                      .filter(p => p.name.toLowerCase().includes(awardWinnerSearch.toLowerCase()))
                      .slice(0, 10)
                      .map(p => {
                        const t = teams.find(team => team.id === p.teamId);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setAwardWinnerId(p.id);
                              setAwardWinnerSearch(p.name);
                            }}
                            className="w-full text-left px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all flex justify-between cursor-pointer"
                          >
                            <span className="font-bold">{p.name}</span>
                            <span className="text-[10px] text-zinc-500 font-mono">{t?.name || 'Sem Clube'}</span>
                          </button>
                        );
                      })}
                    {players.filter(p => p.name.toLowerCase().includes(awardWinnerSearch.toLowerCase())).length === 0 && (
                      <div className="p-3 text-xs text-zinc-500 text-center font-mono">
                        Nenhum jogador encontrado
                      </div>
                    )}
                  </div>
                )}
                {awardWinnerId && (
                  <div className="text-[10px] font-mono text-emerald-400 mt-1 flex items-center gap-1">
                    ✓ Vinculado: <strong>{players.find(p => p.id === awardWinnerId)?.name}</strong> 
                    ({teams.find(t => t.id === players.find(p => p.id === awardWinnerId)?.teamId)?.name || 'Sem Clube'})
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs text-zinc-400 font-mono block mb-1">Campeonato Vinculado (Opcional):</label>
                <select
                  value={awardChampionshipIdDirect}
                  onChange={(e) => setAwardChampionshipIdDirect(e.target.value)}
                  className="bg-[#181b24] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white w-full focus:outline-none"
                >
                  <option value="">-- Geral (Sem campeonato específico) --</option>
                  {championships.map(c => (
                    <option key={c.id} value={c.id}>{c.logo} {c.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 font-mono block mb-1">Ano / Edição:</label>
                  <input 
                    type="text" required placeholder="2026"
                    value={awardYearDirect}
                    onChange={(e) => setAwardYearDirect(e.target.value)}
                    className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 font-mono block mb-1">Temporada (Opcional):</label>
                  <input 
                    type="text" placeholder="Temporada 1"
                    value={awardSeasonDirect}
                    onChange={(e) => setAwardSeasonDirect(e.target.value)}
                    className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-zinc-400 font-mono block mb-1 font-semibold text-zinc-300">Justificativa / Descrição:</label>
                <textarea 
                  rows={3} required placeholder="Motivação detalhada..."
                  value={awardDescDirect}
                  onChange={(e) => setAwardDescDirect(e.target.value)}
                  className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-sans"
                />
              </div>

              {saveFeedback && (
                <div className={`p-2.5 rounded text-xs font-bold flex items-center gap-1.5 font-mono mb-3 ${
                  saveFeedback.success 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                }`}>
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{saveFeedback.message}</span>
                </div>
              )}

              <button 
                type="submit"
                disabled={isSaving}
                className="bg-amber-500 hover:bg-amber-600 disabled:bg-zinc-700 disabled:text-zinc-500 text-black font-bold text-xs py-2 px-4 rounded transition-colors w-full uppercase font-mono cursor-pointer"
              >
                {isSaving ? 'Salvando...' : 'Conceder Premiação'}
              </button>
            </form>
          </div>

          {/* Right Panel: List of given awards (2 cols) */}
          <div className="lg:col-span-2 bg-[#12141c] border border-zinc-800 rounded-xl p-6">
            <h3 className="text-sm font-bold font-display text-white mb-4 uppercase tracking-wider">Hall da Fama da Liga</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1">
              {awards.map(aw => (
                <div key={aw.id} className="bg-[#181b24]/40 border border-zinc-800 p-4 rounded-xl space-y-2">
                  <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                    <span>{aw.year} {aw.season && `• ${aw.season}`}</span>
                  </div>
                  <h4 className="font-bold text-amber-400 text-xs font-display flex items-center gap-1">🏆 {aw.title}</h4>
                  <p className="text-sm font-bold text-white mt-1">{aw.winnerName}</p>
                  <p className="text-[11px] text-zinc-400 font-mono uppercase">{aw.winnerTeam}</p>
                  <p className="text-[11px] text-zinc-500 font-sans mt-2 italic border-t border-zinc-800/60 pt-2 leading-relaxed">
                    "{aw.description}"
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* =======================================================
          SUB-TAB 8: NOTÍCIAS DA LIGA (CREATE / EDIT)
          ======================================================= */}
      {activeAdminSubTab === 'news' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Col: Create News */}
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-6">
              <h3 className="text-sm font-bold font-display text-white mb-4 uppercase tracking-wider flex items-center gap-1.5">
                <Newspaper className="w-4.5 h-4.5 text-amber-500" /> Publicar Notícia Oficial
              </h3>

              <form onSubmit={(e) => {
                e.preventDefault();
                handleSaveWrapper(
                  () => onCreateNews(e),
                  () => {}
                );
              }} className="space-y-4">
                <div>
                  <label className="text-xs text-zinc-400 font-mono block mb-1">Título da Matéria:</label>
                  <input 
                    type="text" required placeholder="Escreva o título principal..."
                    value={newNewsTitle}
                    onChange={(e) => setNewNewsTitle(e.target.value)}
                    className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-zinc-400 font-mono block mb-1">URL da Imagem de Capa (Opcional):</label>
                  <input 
                    type="url" placeholder="https://unsplash.com/foto.jpg"
                    value={newNewsImage}
                    onChange={(e) => setNewNewsImage(e.target.value)}
                    className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-zinc-400 font-mono block mb-1">Correlacionar ao Campeonato (Opcional):</label>
                  <select
                    value={newNewsChampId}
                    onChange={(e) => setNewNewsChampId(e.target.value)}
                    className="bg-[#181b24] border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white w-full focus:outline-none"
                  >
                    <option value="">-- Geral (Sem campeonato específico) --</option>
                    {championships.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-zinc-400 font-mono block mb-1">Artigo Completo / Conteúdo:</label>
                  <textarea 
                    rows={6} required placeholder="Redija a matéria jornalística..."
                    value={newNewsContent}
                    onChange={(e) => setNewNewsContent(e.target.value)}
                    className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none font-sans leading-relaxed"
                  />
                </div>

                <button 
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs py-2 px-4 rounded transition-colors w-full uppercase font-mono"
                >
                  ✓ Publicar Artigo
                </button>
              </form>
            </div>

            {/* Right panel: Manage Articles (2 cols) */}
            <div className="lg:col-span-2 bg-[#12141c] border border-zinc-800 rounded-xl p-6">
              <h3 className="text-sm font-bold font-display text-white mb-4 uppercase tracking-wider">Acervo de Publicações</h3>
              
              {deleteNewsSuccess && (
                <div className="p-2.5 rounded text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-3 font-mono">
                  ✓ {deleteNewsSuccess}
                </div>
              )}
              {deleteNewsError && (
                <div className="p-2.5 rounded text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 mb-3 font-mono">
                  ✗ {deleteNewsError}
                </div>
              )}

              <div className="space-y-4 max-h-[580px] overflow-y-auto pr-1">
                {newsList.map(n => (
                  <div key={n.id} className="border border-zinc-800 bg-[#181b24]/40 p-4 rounded-xl space-y-2 relative shadow">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-white text-sm leading-snug">{n.title}</h4>
                        <span className="text-[10px] text-zinc-500 font-mono uppercase block mt-1">
                          Escrito por: {n.authorName} | {n.date}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setLocalEditingNewsId(n.id);
                            setEditNewsTitle(n.title);
                            setEditNewsImage(n.image);
                            setEditNewsContent(n.content);
                            setEditNewsChampId(n.championshipId || '');
                          }}
                          className="text-xs text-amber-500 hover:text-amber-400 font-semibold font-mono cursor-pointer"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => {
                            setDeletingNewsId(n.id);
                            setDeleteNewsError(null);
                            setDeleteNewsSuccess(null);
                          }}
                          className="text-xs text-rose-500 hover:text-rose-400 font-semibold font-mono cursor-pointer"
                        >
                          Excluir
                        </button>
                      </div>
                    </div>

                    <p className="text-[11px] text-zinc-400 leading-relaxed line-clamp-2 mt-1">{n.content}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* EDIT NEWS MODAL */}
          {localEditingNewsId && (
            <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-[#12141c] border border-zinc-800 rounded-xl w-full max-w-lg p-6 relative">
                <button onClick={() => setLocalEditingNewsId(null)} className="absolute top-4 right-4 text-zinc-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
                
                <h3 className="text-base font-bold font-display text-white mb-4 uppercase tracking-wider">
                  Editar Publicação
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Título:</label>
                    <input 
                      type="text"
                      value={editNewsTitle}
                      onChange={(e) => setEditNewsTitle(e.target.value)}
                      className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Capa URL:</label>
                    <input 
                      type="url"
                      value={editNewsImage}
                      onChange={(e) => setEditNewsImage(e.target.value)}
                      className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-zinc-400 font-mono block mb-1">Artigo / Texto completo:</label>
                    <textarea 
                      rows={6}
                      value={editNewsContent}
                      onChange={(e) => setEditNewsContent(e.target.value)}
                      className="bg-[#181b24] border border-zinc-800 rounded px-3 py-1.5 text-xs text-white w-full focus:outline-none"
                    />
                  </div>

                  {saveFeedback && (
                    <div className={`p-2.5 rounded text-xs font-bold flex items-center gap-1.5 font-mono mb-3 ${
                      saveFeedback.success 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      <Check className="w-4 h-4 shrink-0" />
                      <span>{saveFeedback.message}</span>
                    </div>
                  )}

                  <button
                    disabled={isSaving}
                    onClick={() => {
                      if (!editNewsTitle.trim() || !editNewsContent.trim()) {
                        setSaveFeedback({ success: false, message: 'Título e conteúdo são obrigatórios!' });
                        return;
                      }
                      handleSaveWrapper(
                        () => onEditNews(localEditingNewsId, editNewsTitle, editNewsImage, editNewsContent, editNewsChampId),
                        () => setLocalEditingNewsId(null)
                      );
                    }}
                    className="bg-amber-500 hover:bg-amber-600 disabled:bg-zinc-700 disabled:text-zinc-500 text-black font-bold text-xs py-2 px-4 rounded w-full mt-2 cursor-pointer uppercase font-mono"
                  >
                    {isSaving ? 'Salvando...' : 'Salvar Artigo'}
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      {/* =======================================================
          SUB-TAB 9: AUDITORIA / LOGS COMPLETOS DO SISTEMA
          ======================================================= */}
      {activeAdminSubTab === 'logs' && (
        <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-6 space-y-6 shadow-lg">
          <div className="border-b border-zinc-800 pb-3">
            <h3 className="font-bold text-base font-display text-white">Log de Auditoria da Liga</h3>
            <p className="text-xs text-zinc-500 font-mono mt-1">Auditoria geral em tempo real de todas as ações administrativas realizadas no sistema.</p>
          </div>

          <div className="overflow-x-auto max-h-[500px] overflow-y-auto pr-1">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500 uppercase text-[10px] tracking-wider pb-2">
                  <th className="py-2">Data / Hora</th>
                  <th className="py-2">Administrador</th>
                  <th className="py-2">Ação Realizada</th>
                  <th className="py-2">Detalhes Operacionais</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                {adminLogs.map(log => (
                  <tr key={log.id} className="hover:bg-zinc-800/10">
                    <td className="py-3 text-zinc-500">{log.date}</td>
                    <td className="py-3 text-amber-400 font-bold">{log.adminName}</td>
                    <td className="py-3 text-zinc-200 font-bold">{log.action}</td>
                    <td className="py-3 text-zinc-400 italic leading-relaxed">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {deletingTeamId && (() => {
        const teamItem = teams.find(t => t.id === deletingTeamId);
        return (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-6 w-full max-w-md shadow-2xl relative space-y-4">
              <h3 className="font-bold font-display text-white text-base flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-500 animate-pulse" /> Confirmar Exclusão
              </h3>
              <p className="text-xs text-zinc-300 leading-relaxed font-semibold">
                Tem certeza que deseja excluir este time?
              </p>
              <div className="text-[11px] text-amber-400 bg-amber-500/5 border border-amber-500/10 rounded p-2.5 space-y-1 font-mono leading-relaxed">
                <span className="font-bold block uppercase text-[10px]">⚠️ Atenção: isso afetará:</span>
                <div>• jogadores vinculados (ficarão sem time)</div>
                <div>• campeonatos (pontuação e histórico)</div>
                <div>• partidas registradas ou pendentes</div>
                <div>• estatísticas gerais</div>
              </div>
              {teamItem && (
                <div className="bg-zinc-900/50 p-3 rounded border border-zinc-800 text-xs text-zinc-400 font-mono flex items-center gap-3">
                  <TeamLogo logo={teamItem.logo} name={teamItem.name} size="md" />
                  <span className="font-bold text-white block truncate">{teamItem.name}</span>
                </div>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setDeletingTeamId(null)}
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold font-mono text-xs py-2 px-4 rounded transition-colors uppercase cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={async () => {
                    try {
                      await onDeleteTeam(deletingTeamId);
                      setDeleteTeamSuccess('Time excluído com sucesso');
                      setDeleteTeamError(null);
                    } catch (err: any) {
                      setDeleteTeamError(err.message || 'Erro ao excluir time');
                      setDeleteTeamSuccess(null);
                    } finally {
                      setDeletingTeamId(null);
                    }
                  }}
                  className="bg-rose-600 hover:bg-rose-500 text-white font-bold font-mono text-xs py-2 px-4 rounded transition-colors uppercase shadow-[0_0_10px_rgba(239,68,68,0.3)] cursor-pointer"
                >
                  Confirmar exclusão
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {deletingNewsId && (() => {
        const newsItem = newsList.find(n => n.id === deletingNewsId);
        return (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-[#12141c] border border-zinc-800 rounded-xl p-6 w-full max-w-md shadow-2xl relative space-y-4">
              <h3 className="font-bold font-display text-white text-base flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-500 animate-pulse" /> Confirmar Exclusão
              </h3>
              <p className="text-xs text-zinc-300 leading-relaxed font-semibold">
                Deseja realmente excluir esta notícia?
              </p>
              {newsItem && (
                <div className="bg-zinc-900/50 p-3 rounded border border-zinc-800 text-[11px] text-zinc-400 font-mono">
                  <span className="font-bold text-white block truncate">{newsItem.title}</span>
                  <span>Publicado por: {newsItem.authorName}</span>
                </div>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setDeletingNewsId(null)}
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold font-mono text-xs py-2 px-4 rounded transition-colors uppercase cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={async () => {
                    try {
                      await onDeleteNews(deletingNewsId);
                      setDeleteNewsSuccess('Notícia excluída com sucesso');
                      setDeleteNewsError(null);
                    } catch (err: any) {
                      setDeleteNewsError(err.message || 'Erro ao excluir notícia');
                      setDeleteNewsSuccess(null);
                    } finally {
                      setDeletingNewsId(null);
                    }
                  }}
                  className="bg-rose-600 hover:bg-rose-500 text-white font-bold font-mono text-xs py-2 px-4 rounded transition-colors uppercase shadow-[0_0_10px_rgba(239,68,68,0.3)] cursor-pointer"
                >
                  Confirmar exclusão
                </button>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
