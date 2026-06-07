-- ═══════════════════════════════════════════════════════════════════
-- USSD DIAL — Supabase Seed
-- Run this in Supabase SQL Editor (once, top to bottom)
-- ═══════════════════════════════════════════════════════════════════


-- ───────────────────────────────────────────────────────────────────
-- TABLE: countries
-- ───────────────────────────────────────────────────────────────────
create table if not exists countries (
  id        uuid primary key default gen_random_uuid(),
  code      text not null unique,   -- ISO 3166-1 alpha-2, e.g. 'GH'
  name      text not null,
  flag      text not null,          -- emoji flag
  dial_code text not null,          -- e.g. '+233'
  created_at timestamptz default now()
);

alter table countries enable row level security;

drop policy if exists "Countries readable by all" on countries;
create policy "Countries readable by all" on countries
  for select using (true);


-- ───────────────────────────────────────────────────────────────────
-- TABLE: networks
-- ───────────────────────────────────────────────────────────────────
create table if not exists networks (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  country_code text not null references countries(code),
  created_at   timestamptz default now()
);

alter table networks enable row level security;

drop policy if exists "Networks readable by all" on networks;
create policy "Networks readable by all" on networks
  for select using (true);


-- ───────────────────────────────────────────────────────────────────
-- SEED: countries
-- Coverage: Africa (primary), South/SE Asia, Middle East
-- These are regions where USSD is actively used for telco,
-- banking, mobile money, utilities, and government services.
-- ───────────────────────────────────────────────────────────────────
insert into countries (code, name, flag, dial_code) values

  -- ── Africa ──────────────────────────────────────────────────────
  ('GH', 'Ghana',            '🇬🇭', '+233'),
  ('NG', 'Nigeria',          '🇳🇬', '+234'),
  ('KE', 'Kenya',            '🇰🇪', '+254'),
  ('UG', 'Uganda',           '🇺🇬', '+256'),
  ('TZ', 'Tanzania',         '🇹🇿', '+255'),
  ('ZA', 'South Africa',     '🇿🇦', '+27'),
  ('RW', 'Rwanda',           '🇷🇼', '+250'),
  ('ET', 'Ethiopia',         '🇪🇹', '+251'),
  ('CM', 'Cameroon',         '🇨🇲', '+237'),
  ('CI', 'Côte d''Ivoire',   '🇨🇮', '+225'),
  ('SN', 'Senegal',          '🇸🇳', '+221'),
  ('ML', 'Mali',             '🇲🇱', '+223'),
  ('BF', 'Burkina Faso',     '🇧🇫', '+226'),
  ('NE', 'Niger',            '🇳🇪', '+227'),
  ('GN', 'Guinea',           '🇬🇳', '+224'),
  ('SL', 'Sierra Leone',     '🇸🇱', '+232'),
  ('LR', 'Liberia',          '🇱🇷', '+231'),
  ('TG', 'Togo',             '🇹🇬', '+228'),
  ('BJ', 'Benin',            '🇧🇯', '+229'),
  ('GM', 'Gambia',           '🇬🇲', '+220'),
  ('GW', 'Guinea-Bissau',    '🇬🇼', '+245'),
  ('MR', 'Mauritania',       '🇲🇷', '+222'),
  ('CV', 'Cabo Verde',       '🇨🇻', '+238'),
  ('MG', 'Madagascar',       '🇲🇬', '+261'),
  ('MZ', 'Mozambique',       '🇲🇿', '+258'),
  ('ZM', 'Zambia',           '🇿🇲', '+260'),
  ('ZW', 'Zimbabwe',         '🇿🇼', '+263'),
  ('MW', 'Malawi',           '🇲🇼', '+265'),
  ('BW', 'Botswana',         '🇧🇼', '+267'),
  ('NA', 'Namibia',          '🇳🇦', '+264'),
  ('LS', 'Lesotho',          '🇱🇸', '+266'),
  ('SZ', 'Eswatini',         '🇸🇿', '+268'),
  ('CD', 'DR Congo',         '🇨🇩', '+243'),
  ('CG', 'Congo',            '🇨🇬', '+242'),
  ('AO', 'Angola',           '🇦🇴', '+244'),
  ('GA', 'Gabon',            '🇬🇦', '+241'),
  ('TD', 'Chad',             '🇹🇩', '+235'),
  ('SD', 'Sudan',            '🇸🇩', '+249'),
  ('SS', 'South Sudan',      '🇸🇸', '+211'),
  ('SO', 'Somalia',          '🇸🇴', '+252'),
  ('DJ', 'Djibouti',         '🇩🇯', '+253'),
  ('KM', 'Comoros',          '🇰🇲', '+269'),
  ('MU', 'Mauritius',        '🇲🇺', '+230'),
  ('TN', 'Tunisia',          '🇹🇳', '+216'),
  ('DZ', 'Algeria',          '🇩🇿', '+213'),
  ('MA', 'Morocco',          '🇲🇦', '+212'),
  ('EG', 'Egypt',            '🇪🇬', '+20'),
  ('LY', 'Libya',            '🇱🇾', '+218'),

  -- ── South & Southeast Asia ───────────────────────────────────────
  ('IN', 'India',            '🇮🇳', '+91'),
  ('BD', 'Bangladesh',       '🇧🇩', '+880'),
  ('PK', 'Pakistan',         '🇵🇰', '+92'),
  ('LK', 'Sri Lanka',        '🇱🇰', '+94'),
  ('MM', 'Myanmar',          '🇲🇲', '+95'),
  ('NP', 'Nepal',            '🇳🇵', '+977'),
  ('KH', 'Cambodia',         '🇰🇭', '+855'),
  ('PH', 'Philippines',      '🇵🇭', '+63'),
  ('ID', 'Indonesia',        '🇮🇩', '+62'),
  ('VN', 'Vietnam',          '🇻🇳', '+84'),
  ('LA', 'Laos',             '🇱🇦', '+856'),

  -- ── Middle East ──────────────────────────────────────────────────
  ('JO', 'Jordan',           '🇯🇴', '+962'),
  ('LB', 'Lebanon',          '🇱🇧', '+961'),
  ('IQ', 'Iraq',             '🇮🇶', '+964'),
  ('YE', 'Yemen',            '🇾🇪', '+967'),
  ('PS', 'Palestine',        '🇵🇸', '+970')

on conflict (code) do nothing;


-- ───────────────────────────────────────────────────────────────────
-- SEED: networks
-- Actual carrier names shown to users in onboarding.
-- The app maps these to our Network union type for icon/colour only.
-- Users may save USSD from any service (banks, utilities, etc.)
-- regardless of which network they select here.
-- ───────────────────────────────────────────────────────────────────
insert into networks (name, country_code) values

  -- Ghana
  ('MTN',        'GH'),
  ('Telecel',    'GH'),
  ('AirtelTigo', 'GH'),

  -- Nigeria
  ('MTN',       'NG'),
  ('Glo',       'NG'),
  ('Airtel',    'NG'),
  ('9mobile',   'NG'),

  -- Kenya
  ('Safaricom', 'KE'),
  ('Airtel',    'KE'),
  ('Telkom',    'KE'),

  -- Uganda
  ('MTN',    'UG'),
  ('Airtel', 'UG'),

  -- Tanzania
  ('Vodacom', 'TZ'),
  ('Airtel',  'TZ'),
  ('Tigo',    'TZ'),
  ('Halotel', 'TZ'),

  -- South Africa
  ('MTN',      'ZA'),
  ('Vodacom',  'ZA'),
  ('Cell C',   'ZA'),
  ('Telkom',   'ZA'),

  -- Rwanda
  ('MTN',    'RW'),
  ('Airtel', 'RW'),

  -- Ethiopia
  ('Ethio Telecom', 'ET'),
  ('Safaricom',     'ET'),

  -- Cameroon
  ('MTN',     'CM'),
  ('Orange',  'CM'),
  ('Nexttel', 'CM'),

  -- Côte d'Ivoire
  ('MTN',    'CI'),
  ('Orange', 'CI'),
  ('Moov',   'CI'),

  -- Senegal
  ('Orange',    'SN'),
  ('Free',      'SN'),
  ('Expresso',  'SN'),

  -- Mali
  ('Orange',  'ML'),
  ('Moov',    'ML'),
  ('Telecel', 'ML'),

  -- Burkina Faso
  ('Orange',  'BF'),
  ('Moov',    'BF'),
  ('Telecel', 'BF'),

  -- Niger
  ('Orange', 'NE'),
  ('Moov',   'NE'),
  ('Airtel', 'NE'),

  -- Guinea
  ('Orange',   'GN'),
  ('MTN',      'GN'),
  ('Cellcom',  'GN'),

  -- Sierra Leone
  ('Orange',    'SL'),
  ('Africell',  'SL'),

  -- Liberia
  ('Orange',    'LR'),
  ('Lonestar',  'LR'),

  -- Togo
  ('Togocel', 'TG'),
  ('Moov',    'TG'),

  -- Benin
  ('MTN',    'BJ'),
  ('Moov',   'BJ'),
  ('Glo',    'BJ'),

  -- Gambia
  ('Africell', 'GM'),
  ('QCell',    'GM'),

  -- Guinea-Bissau
  ('MTN',    'GW'),
  ('Orange', 'GW'),

  -- Mauritania
  ('Mauritel',  'MR'),
  ('Mattel',    'MR'),
  ('Chinguitel','MR'),

  -- Cabo Verde
  ('CVMóvel', 'CV'),
  ('T+',      'CV'),

  -- Madagascar
  ('Orange', 'MG'),
  ('Airtel', 'MG'),
  ('Telma',  'MG'),

  -- Mozambique
  ('Vodacom', 'MZ'),
  ('Airtel',  'MZ'),
  ('Movitel', 'MZ'),

  -- Zambia
  ('MTN',    'ZM'),
  ('Airtel', 'ZM'),
  ('Zamtel', 'ZM'),

  -- Zimbabwe
  ('Econet',  'ZW'),
  ('NetOne',  'ZW'),
  ('Telecel', 'ZW'),

  -- Malawi
  ('Airtel', 'MW'),
  ('TNM',    'MW'),

  -- Botswana
  ('MTN',    'BW'),
  ('Orange', 'BW'),
  ('BTC',    'BW'),

  -- Namibia
  ('MTC',       'NA'),
  ('TN Mobile', 'NA'),

  -- Lesotho
  ('Econet',  'LS'),
  ('Vodacom', 'LS'),

  -- Eswatini
  ('MTN',            'SZ'),
  ('Eswatini Mobile','SZ'),

  -- DR Congo
  ('Vodacom', 'CD'),
  ('Airtel',  'CD'),
  ('MTN',     'CD'),
  ('Orange',  'CD'),

  -- Congo
  ('MTN',    'CG'),
  ('Airtel', 'CG'),

  -- Angola
  ('Unitel',  'AO'),
  ('Movicel', 'AO'),

  -- Gabon
  ('Airtel', 'GA'),
  ('MTN',    'GA'),
  ('Moov',   'GA'),

  -- Chad
  ('Airtel', 'TD'),
  ('Moov',   'TD'),
  ('Salam',  'TD'),

  -- Sudan
  ('Zain',   'SD'),
  ('MTN',    'SD'),
  ('Sudani', 'SD'),

  -- South Sudan
  ('MTN',  'SS'),
  ('Zain', 'SS'),

  -- Somalia
  ('Hormuud', 'SO'),
  ('Golis',   'SO'),
  ('Telesom', 'SO'),

  -- Djibouti
  ('Djibouti Telecom', 'DJ'),

  -- Comoros
  ('Comores Telecom', 'KM'),
  ('Telma',           'KM'),

  -- Mauritius
  ('Emtel',  'MU'),
  ('Orange', 'MU'),
  ('MTML',   'MU'),

  -- Tunisia
  ('Tunisie Telecom', 'TN'),
  ('Ooredoo',         'TN'),
  ('Orange',          'TN'),

  -- Algeria
  ('Mobilis', 'DZ'),
  ('Djezzy',  'DZ'),
  ('Ooredoo', 'DZ'),

  -- Morocco
  ('Maroc Telecom', 'MA'),
  ('Orange',        'MA'),
  ('Inwi',          'MA'),

  -- Egypt
  ('Vodafone', 'EG'),
  ('Orange',   'EG'),
  ('Etisalat', 'EG'),
  ('We',       'EG'),

  -- Libya
  ('Libyana',  'LY'),
  ('Al Madar', 'LY'),

  -- India
  ('Airtel', 'IN'),
  ('Jio',    'IN'),
  ('Vi',     'IN'),
  ('BSNL',   'IN'),

  -- Bangladesh
  ('Grameenphone', 'BD'),
  ('Robi',         'BD'),
  ('Banglalink',   'BD'),
  ('Teletalk',     'BD'),

  -- Pakistan
  ('Jazz',    'PK'),
  ('Zong',    'PK'),
  ('Telenor', 'PK'),
  ('Ufone',   'PK'),

  -- Sri Lanka
  ('Dialog',  'LK'),
  ('Mobitel', 'LK'),
  ('Hutch',   'LK'),
  ('Airtel',  'LK'),

  -- Myanmar
  ('MPT',     'MM'),
  ('Ooredoo', 'MM'),
  ('Telenor', 'MM'),
  ('Mytel',   'MM'),

  -- Nepal
  ('Ncell', 'NP'),
  ('NTC',   'NP'),

  -- Cambodia
  ('Cellcard', 'KH'),
  ('Smart',    'KH'),
  ('Metfone',  'KH'),

  -- Philippines
  ('Globe', 'PH'),
  ('Smart', 'PH'),
  ('DITO',  'PH'),

  -- Indonesia
  ('Telkomsel', 'ID'),
  ('Indosat',   'ID'),
  ('XL',        'ID'),
  ('Tri',       'ID'),

  -- Vietnam
  ('Viettel',   'VN'),
  ('Mobifone',  'VN'),
  ('Vinaphone', 'VN'),

  -- Laos
  ('Unitel',      'LA'),
  ('Lao Telecom', 'LA'),
  ('ETL',         'LA'),

  -- Jordan
  ('Zain',    'JO'),
  ('Orange',  'JO'),
  ('Umniah',  'JO'),

  -- Lebanon
  ('Alfa',  'LB'),
  ('Touch', 'LB'),

  -- Iraq
  ('Zain',      'IQ'),
  ('Asiacell',  'IQ'),
  ('Korek',     'IQ'),

  -- Yemen
  ('MTN',      'YE'),
  ('SabaFon',  'YE'),
  ('Yemen Mobile','YE'),

  -- Palestine
  ('Jawwal',   'PS'),
  ('Wataniya', 'PS')

on conflict do nothing;
