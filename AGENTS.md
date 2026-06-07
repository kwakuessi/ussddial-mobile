# AGENTS.md — USSD Dial Mobile App

> Read this file completely before writing any code. Follow every rule strictly. Do not deviate.

---

## 1. Project Overview

**App Name:** USSD Dial
**Platform:** iOS and Android
**Purpose:** A universal USSD shortcut manager. Users save, search, favourite, and dial any USSD code from any network in any country. Instead of typing USSD codes manually every time, users save them once and dial with one tap. QR codes can also be generated for any saved USSD code.

**Core Value:**
> "Save any USSD code once. Dial it forever with one tap."

**Target Market:** Every country that supports USSD dialing — global launch.

**User Types:**
- Free user — unlimited USSD saves, all codes public, sees ads
- Paid subscriber — private USSD codes, no ads

---

## 2. Tech Stack

| Layer | Technology | Notes |
|-------|-----------|-------|
| Framework | Expo SDK (latest stable) | Managed workflow |
| Language | TypeScript | Strict mode — no `any` |
| Navigation | Expo Router (file-based) | App directory structure |
| Styling | NativeWind v5 | `className` always — no `StyleSheet` |
| State | Zustand + AsyncStorage | Persist auth and user state |
| Auth | Supabase Auth | Email + phone OTP |
| Database | Supabase (PostgreSQL) | Row Level Security enforced |
| Edge Functions | Supabase Edge Functions | Business logic server-side |
| QR Generation | react-native-qrcode-svg | On-device — free — no API |
| Network Detection | expo-cellular | Reads device SIM carrier |
| Ads | Google AdMob (expo-ads-admob) | Free tier — removed on paid plan |
| Subscription Billing | react-native-paystack-webview | Paid plan via Paystack |
| Notifications | Expo Notifications | Push alerts |
| Analytics | PostHog React Native | Screen views and funnels |
| Icons | @expo/vector-icons | Ionicons set |
| Image | expo-image | Optimised image loading |
| Sharing | expo-sharing | Share QR codes |
| Media | expo-media-library | Download QR codes |

---

## 3. Project Structure

```
ussddial-mobile/
├── app/
│   ├── (auth)/
│   │   ├── welcome.tsx          ← landing screen
│   │   ├── onboarding.tsx       ← multi-step Cal AI onboarding
│   │   ├── loading.tsx          ← setup loading screen
│   │   └── paywall.tsx          ← subscription offer
│   ├── (app)/
│   │   ├── _layout.tsx          ← bottom tab navigator
│   │   ├── home.tsx             ← favourites screen
│   │   ├── browse.tsx           ← search + browse all USSD codes
│   │   ├── my-codes.tsx         ← user's saved USSD codes
│   │   ├── add.tsx              ← add new USSD code
│   │   └── settings.tsx         ← profile, plan, notifications
│   ├── deep-link.tsx            ← handles incoming deep links
│   └── _layout.tsx              ← root layout + auth guard
├── components/
│   ├── ui/                      ← reusable UI primitives
│   ├── ussd/                    ← USSD row, USSD card components
│   └── ads/                     ← AdMob banner component
├── lib/
│   ├── supabase.ts              ← Supabase client singleton
│   ├── paystack.ts              ← Paystack subscription helper
│   ├── ussd.ts                  ← USSD dial, chain builder, validate
│   └── admob.ts                 ← AdMob helper
├── store/
│   ├── auth.ts                  ← Zustand auth store
│   ├── user.ts                  ← Zustand user profile store
│   ├── ussd.ts                  ← Zustand USSD codes store
│   └── onboarding.ts            ← Zustand onboarding store
├── types/
│   └── index.ts                 ← all shared TypeScript types
├── constants/
│   ├── theme.ts                 ← colors, spacing, typography
│   └── networks.ts              ← network config per country
└── hooks/
    ├── useAuth.ts
    ├── useUSSD.ts
    └── useSubscription.ts
```

---

## 4. Styling Rules

- **Always use NativeWind v5 `className`** — never `StyleSheet.create`
- **No hardcoded colors** — use constants from `constants/theme.ts`
- **Dark mode support** — use NativeWind `dark:` variants from day one

### Brand Colors
```ts
// constants/theme.ts
export const colors = {
  primary: '#1A1A2E',       // deep navy — USSD Dial brand
  primaryLight: '#16213E',
  accent: '#E94560',        // red accent
  accentLight: '#FF6B6B',
  black: '#0A0A0A',
  white: '#FFFFFF',
  gray50: '#F9F9F8',
  gray100: '#F0EFEC',
  gray200: '#E0DEDA',
  gray500: '#888780',
  gray800: '#2C2C2A',
  success: '#22C55E',
  error: '#EF4444',
  warning: '#F59E0B',
  // Network colors
  mtn: '#FFCB05',
  telecel: '#E30613',
  airtel: '#FF0000',
  vodafone: '#E60000',
  glo: '#006600',
  etisalat: '#00A651',
}
```

---

## 5. TypeScript Rules

- **Strict mode** — no `any`
- **All props typed**
- **All Supabase responses typed**

### Core Types
```ts
// types/index.ts

export type Network =
  | 'MTN'
  | 'Telecel'
  | 'AirtelTigo'
  | 'Vodafone'
  | 'Glo'
  | 'Etisalat'
  | 'Other'

export type Country = {
  code: string          // e.g. 'GH', 'NG', 'KE'
  name: string          // e.g. 'Ghana'
  flag: string          // emoji e.g. '🇬🇭'
  networks: Network[]   // available networks in country
  dialCode: string      // e.g. '+233'
}

export type USSDCode = {
  id: string
  user_id: string
  label: string              // e.g. "MoMo Pay"
  ussd: string               // e.g. "*170*3*12345*50#"
  network: Network
  country_code: string
  is_private: boolean        // false = public, true = paid only
  is_favourite: boolean
  icon?: string              // emoji or network logo key
  created_at: string
  updated_at: string
}

export type SystemUSSD = {
  id: string
  label: string
  ussd_template: string      // e.g. "*170*{amount}#"
  network: Network
  country_code: string
  category: USSDCategory
  icon: string
  is_active: boolean
}

export type USSDCategory =
  | 'payment'
  | 'airtime'
  | 'data'
  | 'transfer'
  | 'balance'
  | 'loan'
  | 'insurance'
  | 'other'

export type UserProfile = {
  id: string
  email: string
  country_code: string
  network: Network
  plan: 'free' | 'paid'
  subscription_code?: string
  created_at: string
}

export type OnboardingState = {
  country: Country | null
  network: Network | null
  step: number
  setStep: (step: number) => void
  setAnswer: (key: string, value: unknown) => void
  reset: () => void
}
```

---

## 6. Supabase Rules

- **Never expose service role key** in mobile client
- **RLS always on** — never disable
- **Use singleton client** from `lib/supabase.ts`

```ts
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js'
import AsyncStorage from '@react-native-async-storage/async-storage'

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
)
```

### Environment Variables
```bash
# .env.local — never commit
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_PAYSTACK_PUBLIC_KEY=
EXPO_PUBLIC_ADMOB_BANNER_ID=
EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID=
```

---

## 7. Database Tables

```sql
-- users (managed by Supabase Auth)
-- profiles: user details
create table profiles (
  id uuid primary key references auth.users(id),
  country_code text,
  network text,
  plan text default 'free',
  subscription_code text,
  created_at timestamptz default now()
);

-- system_ussd: preloaded USSD codes managed by admin
create table system_ussd (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  ussd_template text not null,
  network text not null,
  country_code text not null,
  category text not null,
  icon text,
  is_active boolean default true,
  display_order int default 0,
  created_at timestamptz default now()
);

-- user_ussd: USSD codes saved by users
create table user_ussd (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id),
  label text not null,
  ussd text not null,
  network text not null,
  country_code text not null,
  is_private boolean default false,
  is_favourite boolean default false,
  icon text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- RLS policies
-- user_ussd: users can only see their own private codes
-- user_ussd: public codes visible to all
-- system_ussd: readable by all authenticated users
```

---

## 8. USSD Dial Rules

- **Never auto-dial** — always open native dialer with code pre-filled
- **Use `Linking.openURL('tel:*170#')`** to open dialer
- **Validate before dialing** — code must start with `*` and end with `#`
- **Network mismatch warning** — compare user SIM with code network
- **USSD hidden by default** — show as `••••••••` until eye toggled

```ts
// lib/ussd.ts
import { Linking } from 'react-native'

export function dialUSSD(code: string): void {
  Linking.openURL(`tel:${code}`)
}

export function validateUSSD(code: string): boolean {
  return code.startsWith('*') && code.endsWith('#')
}

export function maskUSSD(code: string): string {
  return '•'.repeat(code.length)
}
```

---

## 9. USSD Row Component Rules

Every USSD code in lists must use the USSDRow component.
The row shows:

```
[Network Icon] [Label]          [Eye] [QR] [Call]
               [••••••••]  →toggle→  [*170#]
               [Favourite ♡]
```

- **Network icon** — colored circle with network initial or logo
- **Label** — bold, e.g. "MoMo Pay"
- **USSD code** — masked by default `••••••••`
- **Eye icon** — toggles USSD visibility — OFF by default
- **QR icon** — generates and shows QR code modal
- **Call button** — opens native dialer with code pre-filled
- **Favourite heart** — toggles favourite status
- **Network mismatch** — show warning badge if network differs from user SIM

---

## 10. Browse Screen Rules

- **Search bar** at top — filters by label, network, or code
- **Network filter tabs** — All / MTN / Telecel / AirtelTigo etc
- **System USSD codes** shown from `system_ussd` table
- **Filtered by user's country** by default
- **Filtered by user's network** by default — can switch
- **Each row** uses USSDRow component
- **Add to favourites** from this screen
- **Add to My Codes** from this screen
- **AdMob banner** shown at bottom for free users

---

## 11. Add USSD Screen Rules

- **Text input** for USSD code
- **As user types** — system searches `system_ussd` table
- **Matching suggestions** appear as dropdown below input
- **User taps suggestion** → auto-fills label, network, icon
- **Network compared** with user SIM — show warning if mismatch
- **Label input** — user can edit the suggested label
- **Private toggle** — free users see it but cannot enable it
  - If free user taps private toggle → show paywall prompt
- **Save button** → saves to `user_ussd` table
- **Validates** USSD format before saving

---

## 12. Favourites Screen (Home) Rules

- **Default landing screen** after login
- **All USSD codes** where `is_favourite = true`
- **Same USSDRow component** as browse screen
- **Empty state** — "No favourites yet. Browse USSD codes to add some."
- **Quick dial** from this screen — one tap opens dialer
- **AdMob banner** at bottom for free users

---

## 13. My Codes Screen Rules

- **All USSD codes saved by this user** from `user_ussd` table
- **Private codes** shown with lock icon 🔒
- **Public codes** shown with globe icon 🌐
- **Delete** — swipe left to delete
- **Edit** — swipe right to edit label or code
- **Toggle private/public** — paid users only
- **AdMob banner** at bottom for free users

---

## 14. AdMob Rules

- **Banner ad** at bottom of Browse, Favourites, My Codes screens
- **Interstitial ad** shown every 5 minutes of active use
- **Never show ads** to paid subscribers
- **Check subscription status** before rendering any ad
- **Graceful fallback** if ad fails to load — show nothing

```ts
// lib/admob.ts
export function shouldShowAds(plan: 'free' | 'paid'): boolean {
  return plan === 'free'
}
```

---

## 15. Paystack Subscription Rules

- **Paystack public key** in app — safe in client
- **Secret key** in Supabase Vault — never in app
- **react-native-paystack-webview** for payment UI
- **Monthly and yearly plans** — user chooses
- **On successful payment** — update profiles.plan to 'paid'
- **On subscription cancel** — update profiles.plan to 'free'
- **Paystack webhook** → Supabase Edge Function → updates profile

---

## 16. Onboarding Flow — Psychology-First Pattern

**Maximum 8 steps.** Every step earns its place.
Three core psychology principles applied:
- **Investment before email** — questions first, email at Step 6. By then they are committed.
- **Personalisation** — country and network collected early so app feels built for them specifically.
- **Value before paywall** — user sees their own network codes and favourites one before any payment ask.

---

### The 8 Steps

| Step | Type | Content | Psychology |
|------|------|---------|-----------|
| 1 | Welcome | "Dial any USSD code with one tap" + Get Started | Hook — clear value prop |
| 2 | Question | Select your country — searchable list with flags | Personalisation starts |
| 3 | Question | Select your network — filtered by country | Deeper personalisation |
| 4 | Interstitial | "Stop typing. Start tapping." — visual comparison | Build desire before commitment |
| 5 | Social Proof | Star rating + one testimonial + user count | Remove doubt before registration |
| 6 | Register | Email + password | Converts after investment — not before |
| 7 | Loading | "Loading your [MTN Ghana] USSD codes..." — checkmarks | Perceived value — app working for them |
| 8 | Reveal | Show their network codes — tap to favourite one | First win — reward — lands in home with value |

---

### Why Each Step Earns Its Place

- **Step 1** — hooks them immediately with a clear one-line value proposition
- **Steps 2–3** — only two questions — enough to personalise, not enough to bore
- **Step 4** — sells the value visually before they commit to registering
- **Step 5** — social proof removes the last doubt right before the ask
- **Step 6** — registration comes after two questions and two value screens — they are invested
- **Step 7** — loading screen personalised with their country and network — feels custom-built
- **Step 8** — they leave onboarding having already saved a favourite — the app is already working

---

### What Was Cut and Why

| Removed Step | Reason |
|-------------|--------|
| How often do you dial USSD | Does not change the app experience |
| What do you mainly dial | Does not change the app experience |
| Where did you hear about us | Analytics — collect passively via PostHog |
| Referral code | Add when referral program exists |
| Notification permission | Ask contextually — not during onboarding |
| Paywall during onboarding | Show after first real use — not before |

---

### Onboarding Rules

- **Progress bar on every screen** — thin line at top growing with each step
- **Back button on every screen** except Step 1 and Step 7
- **Continue button disabled** until selection made on question screens
- **Country list** — searchable, shows flag emoji + country name
- **Network list** — filtered by selected country from Supabase
- **Loading screen minimum 2 seconds** — even if data loads faster
- **Step 8 Reveal** — show 5–10 system USSD codes for their network
- **User taps one to favourite** — saved to Supabase — they land on home with one favourite already
- **Paywall triggered later** — when user tries to toggle private on a code

---

### Onboarding Zustand Store

```ts
type OnboardingState = {
  country: Country | null
  network: Network | null
  step: number
  setStep: (step: number) => void
  setCountry: (country: Country) => void
  setNetwork: (network: Network) => void
  reset: () => void
}
```

---

## 17. MVP Screens — 5 Core

| # | Screen | Route | Purpose |
|---|--------|-------|---------|
| 1 | Favourites | `/(app)/home` | Default landing — quick dial favourites |
| 2 | Browse | `/(app)/browse` | Search and discover USSD codes |
| 3 | My Codes | `/(app)/my-codes` | User's saved codes |
| 4 | Add USSD | `/(app)/add` | Add new USSD code |
| 5 | Settings | `/(app)/settings` | Profile, plan, network, notifications |

---

## 18. Build Phases

| Phase | What Gets Built |
|-------|----------------|
| Phase 1 | Project setup, folder structure, core files, placeholder screens |
| Phase 2 | Full Cal AI onboarding — country, network, favourites selection |
| Phase 3 | Browse screen — search, filter, USSDRow component, system USSD |
| Phase 4 | Favourites screen — quick dial, add/remove |
| Phase 5 | My Codes screen — saved codes, private/public toggle |
| Phase 6 | Add USSD screen — type, suggestions, network mismatch warning |
| Phase 7 | AdMob integration — banner and interstitial |
| Phase 8 | Paystack subscription — monthly/yearly, remove ads, private codes |
| Phase 9 | QR generation — QR modal on any USSD row |
| Phase 10 | Push notifications, deep links, settings screen |

---

## 19. Vibe Coding Prompt Template

```
Read AGENTS.md first and follow it strictly.

We are building the USSD Dial mobile app.
Repo: ussddial-mobile
Stack: React Native + Expo + NativeWind v5 + Supabase + TypeScript

Current task: [DESCRIBE TASK HERE]

Rules:
- NativeWind className always — no StyleSheet
- No any types
- No secrets in client
- Follow folder structure in AGENTS.md exactly
- Preserve all existing screens
- USSD always hidden by default — eye toggle to show
- Never auto-dial — always open native dialer
- Show AdMob ads to free users only
- Network mismatch warning on all USSD interactions
```

---

## 20. Do Not Do

- ❌ Do not use `StyleSheet.create` unless absolutely necessary
- ❌ Do not expose Supabase service role key in client
- ❌ Do not auto-dial USSD — always open native dialer
- ❌ Do not show USSD code by default — always masked
- ❌ Do not allow private toggle for free users — show paywall
- ❌ Do not show ads to paid subscribers
- ❌ Do not use `any` TypeScript type
- ❌ Do not hardcode API keys or secrets
- ❌ Do not use `ScrollView` with `map()` for long lists
- ❌ Do not break existing screens when adding new features
- ❌ Do not skip network mismatch warning
- ❌ Do not generate QR by calling an external API

---

## 21. Definition of Done

- [ ] TypeScript compiles with zero errors
- [ ] NativeWind className used — no StyleSheet
- [ ] All async calls have loading and error states
- [ ] Works on both iOS and Android
- [ ] No secrets in client
- [ ] USSD masked by default on all screens
- [ ] Network mismatch warning shown where relevant
- [ ] Ads shown to free users only
- [ ] Existing screens unaffected
