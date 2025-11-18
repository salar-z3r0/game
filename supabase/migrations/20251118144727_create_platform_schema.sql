/*
  # Winner's Circle Platform Schema

  1. New Tables
    - `user_profiles`
      - `id` (uuid, primary key, references auth.users)
      - `username` (text, unique)
      - `balance` (decimal, default 0)
      - `bonus_balance` (decimal, default 0)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `transactions`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references user_profiles)
      - `type` (text: 'deposit', 'withdrawal', 'win', 'loss', 'bonus')
      - `amount` (decimal)
      - `status` (text: 'pending', 'completed', 'failed')
      - `description` (text)
      - `created_at` (timestamptz)
    
    - `games`
      - `id` (uuid, primary key)
      - `name` (text)
      - `type` (text: 'spin_wheel', 'slots', 'cards')
      - `min_bet` (decimal)
      - `max_bet` (decimal)
      - `is_active` (boolean)
      - `created_at` (timestamptz)
    
    - `game_sessions`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references user_profiles)
      - `game_id` (uuid, references games)
      - `bet_amount` (decimal)
      - `win_amount` (decimal)
      - `result` (jsonb)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Users can view and update their own profile
    - Users can view their own transactions
    - Users can view active games
    - Users can view their own game sessions
    - Only authenticated users can access data
*/

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  balance decimal(10, 2) DEFAULT 0 NOT NULL,
  bonus_balance decimal(10, 2) DEFAULT 0 NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('deposit', 'withdrawal', 'win', 'loss', 'bonus')),
  amount decimal(10, 2) NOT NULL,
  status text DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'completed', 'failed')),
  description text DEFAULT '' NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own transactions"
  ON transactions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own transactions"
  ON transactions FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Create games table
CREATE TABLE IF NOT EXISTS games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('spin_wheel', 'slots', 'cards')),
  min_bet decimal(10, 2) DEFAULT 1.00 NOT NULL,
  max_bet decimal(10, 2) DEFAULT 100.00 NOT NULL,
  is_active boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE games ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view active games"
  ON games FOR SELECT
  TO authenticated
  USING (is_active = true);

-- Create game_sessions table
CREATE TABLE IF NOT EXISTS game_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  game_id uuid NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  bet_amount decimal(10, 2) NOT NULL,
  win_amount decimal(10, 2) DEFAULT 0 NOT NULL,
  result jsonb,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE game_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own game sessions"
  ON game_sessions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own game sessions"
  ON game_sessions FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Insert sample games
INSERT INTO games (name, type, min_bet, max_bet, is_active)
VALUES 
  ('Spin Wheel', 'spin_wheel', 1.00, 50.00, true),
  ('Lucky Slots', 'slots', 0.50, 100.00, true),
  ('Card Master', 'cards', 2.00, 75.00, true)
ON CONFLICT DO NOTHING;