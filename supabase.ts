// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey && supabaseAnonKey.length > 20);

export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

// ==================== FETCH ALL DATA ====================
export const fetchDataFromSupabase = async () => {
  if (!supabase) throw new Error('Supabase não está configurado');

  const [players, teams, matches, championships, awards, news, logs] = await Promise.all([
    supabase.from('players').select('*'),
    supabase.from('teams').select('*'),
    supabase.from('matches').select('*'),
    supabase.from('championships').select('*'),
    supabase.from('awards').select('*'),
    supabase.from('news').select('*'),
    supabase.from('admin_logs').select('*').order('date', { ascending: false })
  ]);

  return {
    players: players.data || [],
    teams: teams.data || [],
    matches: matches.data || [],
    championships: championships.data || [],
    awards: awards.data || [],
    news: news.data || [],
    adminLogs: logs.data || []
  };
};

// ==================== SAVE ALL DATA ====================
export const saveDataToSupabase = async (
  data: any,
  deletedIds: any = {}
) => {
  if (!supabase) throw new Error('Supabase não configurado');

  const operations = [];

  // Players
  if (data.players?.length) {
    operations.push(supabase.from('players').upsert(data.players, { onConflict: 'id' }));
  }
  if (deletedIds.players?.length) {
    operations.push(supabase.from('players').delete().in('id', deletedIds.players));
  }

  // Teams
  if (data.teams?.length) {
    operations.push(supabase.from('teams').upsert(data.teams, { onConflict: 'id' }));
  }
  if (deletedIds.teams?.length) {
    operations.push(supabase.from('teams').delete().in('id', deletedIds.teams));
  }

  // Matches
  if (data.matches?.length) {
    operations.push(supabase.from('matches').upsert(data.matches, { onConflict: 'id' }));
  }
  if (deletedIds.matches?.length) {
    operations.push(supabase.from('matches').delete().in('id', deletedIds.matches));
  }

  // Championships
  if (data.championships?.length) {
    operations.push(supabase.from('championships').upsert(data.championships, { onConflict: 'id' }));
  }
  if (deletedIds.championships?.length) {
    operations.push(supabase.from('championships').delete().in('id', deletedIds.championships));
  }

  // Awards, News, Logs
  if (data.awards?.length) operations.push(supabase.from('awards').upsert(data.awards, { onConflict: 'id' }));
  if (data.news?.length) operations.push(supabase.from('news').upsert(data.news, { onConflict: 'id' }));
  if (data.adminLogs?.length) operations.push(supabase.from('admin_logs').upsert(data.adminLogs, { onConflict: 'id' }));

  await Promise.all(operations);
  console.log('✅ Dados persistidos no Supabase com sucesso');
};