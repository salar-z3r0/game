import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function getUserProfile(userId) {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }

  return data;
}

export async function createUserProfile(userId, username) {
  const { data, error } = await supabase
    .from('user_profiles')
    .insert([
      {
        id: userId,
        username: username,
        balance: 0,
        bonus_balance: 25.00
      }
    ])
    .select()
    .single();

  if (error) {
    console.error('Error creating user profile:', error);
    throw error;
  }

  return data;
}

export async function updateUserBalance(userId, mainBalance, bonusBalance) {
  const { data, error } = await supabase
    .from('user_profiles')
    .update({
      balance: mainBalance,
      bonus_balance: bonusBalance,
      updated_at: new Date().toISOString()
    })
    .eq('id', userId)
    .select()
    .single();

  if (error) {
    console.error('Error updating balance:', error);
    throw error;
  }

  return data;
}

export async function createTransaction(userId, type, amount, description) {
  const { data, error } = await supabase
    .from('transactions')
    .insert([
      {
        user_id: userId,
        type: type,
        amount: amount,
        status: 'completed',
        description: description
      }
    ])
    .select()
    .single();

  if (error) {
    console.error('Error creating transaction:', error);
    throw error;
  }

  return data;
}

export async function getUserTransactions(userId, limit = 10) {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching transactions:', error);
    return [];
  }

  return data;
}

export async function getActiveGames() {
  const { data, error } = await supabase
    .from('games')
    .select('*')
    .eq('is_active', true);

  if (error) {
    console.error('Error fetching games:', error);
    return [];
  }

  return data;
}