-- USERS & PROFILES
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  pairing_code TEXT UNIQUE,
  current_plan TEXT DEFAULT 'Free',
  minutes_remaining INTEGER DEFAULT 100,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- CALL LOGS
CREATE TABLE call_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE,
  phone_number TEXT NOT NULL,
  duration_seconds INTEGER DEFAULT 0,
  status TEXT DEFAULT 'Connected', -- Connected, Busy, No Answer, Failed
  direction TEXT DEFAULT 'Outbound',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- GATEWAY DEVICES
CREATE TABLE gateways (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE,
  pairing_code TEXT NOT NULL,
  device_name TEXT,
  last_seen TIMESTAMPTZ DEFAULT NOW(),
  status TEXT DEFAULT 'Offline', -- Online, Offline
  UNIQUE(user_id, pairing_code)
);

-- RLS (Row Level Security)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE call_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE gateways ENABLE ROW LEVEL SECURITY;

-- Policies for Profiles
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Policies for Call Logs
CREATE POLICY "Users can view own call logs" ON call_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own call logs" ON call_logs FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policies for Gateways
CREATE POLICY "Users can view own gateways" ON gateways FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own gateways" ON gateways FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own gateways" ON gateways FOR UPDATE USING (auth.uid() = user_id);

-- Trigger for profile creation on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, pairing_code)
  VALUES (
    new.id, 
    new.raw_user_meta_data->>'full_name',
    'PAIR-' || UPPER(SUBSTRING(MD5(RANDOM()::TEXT), 1, 3)) || '-' || UPPER(SUBSTRING(MD5(RANDOM()::TEXT), 4, 3))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
