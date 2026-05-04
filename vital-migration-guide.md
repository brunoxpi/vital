# Vital — Guia de Migração pra Produção

> **Target:** Next.js 15 (App Router) + Supabase (Postgres + Auth + Storage + Edge Functions) + Claude API server-side
>
> **Origem:** protótipo React single-file (`vital-app.jsx` ~6900 linhas) rodando em Claude artifact com `window.storage`
>
> **Escopo desta V0:** paridade completa com protótipo + extras (refresh tokens, push real, Maestro server-side)
>
> **Tempo estimado:** 4-6 semanas pra equipe de 1-2 devs sênior

---

## Sumário

1. [Arquitetura-alvo](#1-arquitetura-alvo)
2. [Setup inicial do projeto](#2-setup-inicial-do-projeto)
3. [Schema do Supabase (SQL completo)](#3-schema-do-supabase)
4. [Autenticação e RLS](#4-autenticação-e-rls)
5. [Estrutura de pastas do Next.js](#5-estrutura-de-pastas-do-nextjs)
6. [Migração do multi-agente pra server-side](#6-migração-do-multi-agente-pra-server-side)
7. [Google Calendar com refresh token](#7-google-calendar-com-refresh-token)
8. [Push notifications (Web Push API)](#8-push-notifications)
9. [Migração dos dados do protótipo](#9-migração-dos-dados)
10. [Roadmap de execução (4 sprints)](#10-roadmap-de-execução)
11. [Checklist de deploy](#11-checklist-de-deploy)

---

## 1. Arquitetura-alvo

```
┌─────────────────────────────────────────────────┐
│  Next.js 15 (App Router) — Vercel               │
│  ├─ app/(dashboard)/*   Server Components       │
│  ├─ app/api/*           Route Handlers          │
│  └─ lib/                Client utils + hooks    │
└──────────────┬──────────────────────────────────┘
               │
               │ @supabase/ssr (cookies)
               ↓
┌──────────────────────────────────────────────────┐
│  Supabase                                        │
│  ├─ Auth (JWT, Google OAuth, email magic link)   │
│  ├─ Postgres (RLS obrigatório em todas tabelas)  │
│  ├─ Storage (PDFs de exames, fotos de prato)     │
│  ├─ Edge Functions (Maestro + Validator)         │
│  ├─ pgvector (memory_facts semânticos)           │
│  └─ Scheduled jobs (weekly plan regen, cleanup)  │
└──────────────────────────────────────────────────┘
               ↕
┌──────────────────────────────────────────────────┐
│  Serviços externos                               │
│  ├─ Claude API (Opus 4.5 + Sonnet 4.5)           │
│  ├─ Google Calendar API (OAuth 2.0 code flow)    │
│  └─ Web Push (VAPID keys)                        │
└──────────────────────────────────────────────────┘
```

**Princípios de design:**

- **Server Components por default**, client components apenas onde há interatividade
- **Maestro e especialistas rodam em Edge Function Deno** (latência baixa, escala horizontal, isolamento de API key)
- **RLS em todas as tabelas** — nunca confiar no client pra filtrar dados
- **Service role key NUNCA chega no client** — só em server actions/API routes/Edge Functions
- **Prompt caching agressivo** — system prompts estáveis marcados como `cache_control: { type: "ephemeral", ttl: "1h" }`

---

## 2. Setup inicial do projeto

### 2.1 Bootstrap

```bash
npx create-next-app@latest vital-web --typescript --tailwind --app --turbopack
cd vital-web

# Libs core
npm install @supabase/supabase-js @supabase/ssr
npm install @anthropic-ai/sdk
npm install zod
npm install recharts
npm install lucide-react
npm install date-fns

# Types e dev
npm install -D supabase
npx supabase init

# Testes (recomendado desde o início)
npm install -D vitest @testing-library/react @testing-library/jest-dom happy-dom
```

### 2.2 Variáveis de ambiente

`.env.local`:
```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...  # NUNCA expor no client

# Claude
ANTHROPIC_API_KEY=sk-ant-api03-...

# Google Calendar (OAuth código flow)
GOOGLE_CLIENT_ID=...apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-...
GOOGLE_REDIRECT_URI=https://vital.app/api/auth/google/callback

# Web Push (gerar com: npx web-push generate-vapid-keys)
VAPID_PUBLIC_KEY=B...
VAPID_PRIVATE_KEY=...
VAPID_SUBJECT=mailto:admin@vital.app

# App
NEXT_PUBLIC_APP_URL=https://vital.app
```

### 2.3 Criar projeto no Supabase

```bash
# Login e link ao projeto
npx supabase login
npx supabase link --project-ref xxxxxxxxxxxxx

# Quando modificar schema, aplicar:
npx supabase db push
```

---

## 3. Schema do Supabase

> Salvar como `supabase/migrations/20260420000000_initial.sql`

```sql
-- ============================================================================
-- EXTENSIONS
-- ============================================================================
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";
create extension if not exists vector;  -- pgvector pra memória semântica

-- ============================================================================
-- PROFILES (1:1 com auth.users)
-- ============================================================================
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),

  -- Dados básicos
  nome text,
  idade int,
  sexo text check (sexo in ('masculino', 'feminino', 'outro')),
  peso numeric(5,2),
  altura int,

  -- Objetivos e contexto
  objetivo_principal text default 'Emagrecimento + Condicionamento + Saúde + Longevidade',
  tem_personal boolean default false,
  personal_instrucoes text,
  restricoes_alimentares text,
  alergias text,
  medicacoes_suplementos text,

  -- Integrações
  google_calendar_connected boolean default false
);

alter table public.profiles enable row level security;

create policy "users can read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Trigger: cria profile automaticamente no signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- EXAM RESULTS
-- ============================================================================
create table public.exam_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),

  date date not null,
  lab text,
  notes text,
  pdf_url text,  -- storage path do PDF original

  items jsonb not null default '[]'::jsonb
  -- Formato de items: [{id: 'ldl', value: 143, unit: 'mg/dL'}, ...]
);

create index exam_results_user_date on public.exam_results(user_id, date desc);

alter table public.exam_results enable row level security;

create policy "users manage own exam_results"
  on public.exam_results for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- CONSULTS (consultas médicas)
-- ============================================================================
create table public.consults (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),

  date date not null,
  doctor text,
  specialty text,
  reason text,
  conduta text,
  next_steps text,
  follow_up_date date,
  notes text
);

create index consults_user_date on public.consults(user_id, date desc);

alter table public.consults enable row level security;
create policy "users manage own consults"
  on public.consults for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- MODALITIES (modalidades esportivas)
-- ============================================================================
create table public.modalities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),

  name text not null,
  category text,
  color text,
  workout_type text default 'generic' check (workout_type in ('strength', 'swimming', 'martial', 'racquet', 'cardio', 'generic')),
  custom boolean default true,

  unique(user_id, name)
);

alter table public.modalities enable row level security;
create policy "users manage own modalities"
  on public.modalities for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- WORKOUTS (fichas de treino)
-- ============================================================================
create table public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),

  name text not null,
  modality text not null,
  workout_type text not null default 'strength',
  objective text,
  estimated_duration int,
  supports_modalities text[] default '{}',
  warmup text,
  cooldown text,
  tips text[] default '{}',

  exercises jsonb not null default '[]'::jsonb
  -- Formato: [{id, name, sets, reps, rest, notes}, ...]
);

create index workouts_user_modality on public.workouts(user_id, modality);

alter table public.workouts enable row level security;
create policy "users manage own workouts"
  on public.workouts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- WORKOUT LOG (sessões realizadas)
-- ============================================================================
create table public.workout_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),

  workout_id uuid references public.workouts(id) on delete set null,
  workout_name text,
  workout_type text,
  date timestamptz not null,
  modality text,
  duration int,
  rpe int check (rpe between 1 and 10),
  notes text,
  total_sets int,

  exercise_data jsonb default '{}'::jsonb
  -- Formato: { exerciseId: [{weight, reps, done, skipped}, ...] }
);

create index workout_log_user_date on public.workout_log(user_id, date desc);

alter table public.workout_log enable row level security;
create policy "users manage own workout_log"
  on public.workout_log for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- RECIPES
-- ============================================================================
create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),

  name text not null,
  meal text check (meal in ('Café da manhã', 'Lanche manhã', 'Almoço', 'Pré-treino', 'Pós-treino', 'Jantar', 'Ceia', 'Lanche')),
  kcal int,
  protein int,
  carbs int,
  fat int,
  time_minutes int,
  ingredients text[] default '{}',
  steps text[] default '{}',
  tags text[] default '{}',

  rating text check (rating in ('like', 'dislike', null))  -- unificado com recipe_ratings antigo
);

create index recipes_user_meal on public.recipes(user_id, meal);

alter table public.recipes enable row level security;
create policy "users manage own recipes"
  on public.recipes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- MEAL PLAN (planejamento diário de refeições)
-- ============================================================================
create table public.meal_plan (
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  meal_type text not null,
  recipe_id uuid references public.recipes(id) on delete set null,
  created_at timestamptz default now(),

  primary key (user_id, date, meal_type)
);

alter table public.meal_plan enable row level security;
create policy "users manage own meal_plan"
  on public.meal_plan for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- PANTRY (despensa)
-- ============================================================================
create table public.pantry (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),

  item text not null,
  quantity text,
  expires_at date
);

alter table public.pantry enable row level security;
create policy "users manage own pantry"
  on public.pantry for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- SUPPLEMENTS
-- ============================================================================
create table public.supplements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),

  name text not null,
  dose text,
  frequency text,
  motivo text,
  priority text check (priority in ('alta', 'media', 'baixa')),
  active boolean default true
);

alter table public.supplements enable row level security;
create policy "users manage own supplements"
  on public.supplements for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- REMINDERS
-- ============================================================================
create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),

  title text not null,
  body text,
  when_at timestamptz not null,
  type text default 'general',
  fired boolean default false,
  dismissed boolean default false,
  gcal_event_id text  -- se foi enviado pro Google Calendar
);

create index reminders_user_when on public.reminders(user_id, when_at) where not fired and not dismissed;

alter table public.reminders enable row level security;
create policy "users manage own reminders"
  on public.reminders for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- PRICE CHECKS
-- ============================================================================
create table public.price_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),

  product text not null,
  price numeric(10,2) not null,
  quantity text,
  avaliacao text,
  analise text,
  preco_medio_esperado text,
  alternativas text[],
  dica text
);

alter table public.price_checks enable row level security;
create policy "users manage own price_checks"
  on public.price_checks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- MASTER PLANS (output do Maestro)
-- ============================================================================
create table public.master_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),

  integrated jsonb not null,           -- plano sintetizado
  specialists jsonb,                    -- outputs dos 3 agentes
  validation jsonb,                     -- output do validator
  revisions_history jsonb default '[]',
  violations jsonb default '[]',        -- hard constraint violations
  latency_ms int,                       -- telemetria
  cost_usd numeric(10,6)
);

create index master_plans_user_date on public.master_plans(user_id, created_at desc);

alter table public.master_plans enable row level security;
create policy "users read own master_plans"
  on public.master_plans for select
  using (auth.uid() = user_id);
-- Insert apenas via service role (Edge Function)

-- ============================================================================
-- FEED ITEMS
-- ============================================================================
create table public.feed_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),

  type text check (type in ('insight', 'task', 'alert', 'celebration')),
  category text,
  title text not null,
  body text,
  action_label text,
  priority text check (priority in ('alta', 'media', 'baixa')),
  done boolean default false,
  master_plan_id uuid references public.master_plans(id) on delete cascade
);

create index feed_items_user_done on public.feed_items(user_id, done, created_at desc);

alter table public.feed_items enable row level security;
create policy "users manage own feed_items"
  on public.feed_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- MEMORY FACTS (pgvector — memória semântica)
-- ============================================================================
create table public.memory_facts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),

  fact text not null,
  category text,            -- 'saude', 'treino', 'dieta', 'preferencia', etc
  confidence real default 1.0,
  source text,              -- 'conversation', 'exam', 'manual'
  embedding vector(1536),
  superseded_by uuid references public.memory_facts(id)  -- versionamento
);

create index memory_facts_user on public.memory_facts(user_id);
create index memory_facts_embedding on public.memory_facts using hnsw (embedding vector_cosine_ops);

alter table public.memory_facts enable row level security;
create policy "users read own memory_facts"
  on public.memory_facts for select
  using (auth.uid() = user_id);
-- Insert/update apenas via service role

-- Função de match: similaridade + recency + confidence
create or replace function public.match_memory_facts(
  query_embedding vector(1536),
  match_threshold real default 0.7,
  match_count int default 10,
  p_user_id uuid default auth.uid()
)
returns table (
  id uuid,
  fact text,
  category text,
  confidence real,
  similarity real,
  score real
)
language sql stable
as $$
  select
    mf.id,
    mf.fact,
    mf.category,
    mf.confidence,
    1 - (mf.embedding <=> query_embedding) as similarity,
    (1 - (mf.embedding <=> query_embedding)) * 0.6
      + (1.0 - extract(epoch from (now() - mf.created_at)) / (365*24*3600)) * 0.2
      + mf.confidence * 0.2 as score
  from public.memory_facts mf
  where mf.user_id = p_user_id
    and mf.superseded_by is null
    and 1 - (mf.embedding <=> query_embedding) > match_threshold
  order by score desc
  limit match_count;
$$;

-- ============================================================================
-- OAUTH TOKENS (Google Calendar com refresh token persistente)
-- ============================================================================
create table public.oauth_tokens (
  user_id uuid primary key references auth.users(id) on delete cascade,
  provider text not null default 'google',
  access_token text not null,
  refresh_token text,
  expires_at timestamptz not null,
  scope text,
  updated_at timestamptz default now()
);

alter table public.oauth_tokens enable row level security;
create policy "users read own oauth_tokens"
  on public.oauth_tokens for select
  using (auth.uid() = user_id);
-- Write only via service role

-- ============================================================================
-- PUSH SUBSCRIPTIONS
-- ============================================================================
create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),

  endpoint text not null,
  p256dh text not null,
  auth_key text not null,
  user_agent text,

  unique (user_id, endpoint)
);

alter table public.push_subscriptions enable row level security;
create policy "users manage own push_subscriptions"
  on public.push_subscriptions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- LLM CALL LOG (telemetria)
-- ============================================================================
create table public.llm_calls (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now(),

  agent_name text not null,
  model text not null,
  input_tokens int,
  output_tokens int,
  cache_read_tokens int,
  latency_ms int,
  cost_usd numeric(10,6),
  success boolean,
  error text
);

create index llm_calls_user_date on public.llm_calls(user_id, created_at desc);

-- Sem RLS: só admins/service role acessam

-- ============================================================================
-- UPDATED_AT TRIGGERS
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();
```

### Aplicar migração:

```bash
npx supabase db push
```

### Tipos TypeScript:

```bash
npx supabase gen types typescript --project-id xxxxxxxxxxxxx > lib/database.types.ts
```

---

## 4. Autenticação e RLS

### 4.1 Supabase client (browser)

`lib/supabase/client.ts`:
```typescript
import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/lib/database.types';

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

### 4.2 Supabase client (server)

`lib/supabase/server.ts`:
```typescript
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { Database } from '@/lib/database.types';

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from Server Component — ignorar
          }
        },
      },
    }
  );
}

// Service role client (apenas em Edge Functions e jobs)
export function createServiceClient() {
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { cookies: { getAll: () => [], setAll: () => {} } }
  );
}
```

### 4.3 Middleware de auth

`middleware.ts`:
```typescript
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  // Rotas públicas
  const publicPaths = ['/login', '/auth', '/api/auth'];
  const isPublic = publicPaths.some(p => request.nextUrl.pathname.startsWith(p));

  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
```

### 4.4 Login page

`app/login/page.tsx`:
```typescript
'use client';
import { createClient } from '@/lib/supabase/client';
import { useState } from 'react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const supabase = createClient();

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (!error) setSent(true);
  };

  const handleGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-100">
      <div className="bg-white p-8 rounded-2xl max-w-sm w-full">
        <h1 className="font-serif text-2xl mb-6">Vital</h1>
        {sent ? (
          <p className="text-sm text-stone-600">Link enviado! Confira seu email.</p>
        ) : (
          <>
            <form onSubmit={handleMagicLink} className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full px-3 py-2 border border-stone-300 rounded-lg"
              />
              <button type="submit" className="w-full py-2.5 bg-stone-900 text-white rounded-lg font-medium">
                Entrar por email
              </button>
            </form>
            <div className="my-4 text-center text-xs text-stone-400">ou</div>
            <button onClick={handleGoogle} className="w-full py-2.5 border border-stone-300 rounded-lg font-medium">
              Entrar com Google
            </button>
          </>
        )}
      </div>
    </div>
  );
}
```

`app/auth/callback/route.ts`:
```typescript
import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');

  if (code) {
    const supabase = await createClient();
    await supabase.auth.exchangeCodeForSession(code);
  }

  return NextResponse.redirect(`${origin}/`);
}
```

---

## 5. Estrutura de pastas do Next.js

```
vital-web/
├── app/
│   ├── (public)/
│   │   ├── login/page.tsx
│   │   └── auth/callback/route.ts
│   ├── (app)/                       # rotas autenticadas
│   │   ├── layout.tsx               # <Nav /> + <Header />
│   │   ├── page.tsx                 # Dashboard
│   │   ├── saude/
│   │   │   ├── page.tsx
│   │   │   ├── exames/page.tsx
│   │   │   ├── paineis/page.tsx
│   │   │   └── evolucao/page.tsx
│   │   ├── treino/
│   │   │   ├── page.tsx             # Hoje
│   │   │   ├── fichas/page.tsx
│   │   │   ├── executar/[id]/page.tsx
│   │   │   └── evolucao/page.tsx
│   │   └── dieta/
│   │       ├── page.tsx
│   │       ├── semanal/page.tsx
│   │       └── evolucao/page.tsx
│   ├── api/
│   │   ├── maestro/route.ts         # chama Edge Function
│   │   ├── auth/google/
│   │   │   ├── authorize/route.ts
│   │   │   └── callback/route.ts
│   │   ├── gcal/sync/route.ts
│   │   ├── push/subscribe/route.ts
│   │   └── push/send/route.ts
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                           # primitivos (Card, Modal, Input)
│   ├── charts/                       # AreaChart, BarChart wrappers
│   ├── dashboard/
│   │   ├── FeedView.tsx
│   │   ├── MasterPlanCard.tsx
│   │   ├── ValidationCard.tsx
│   │   └── EvolutionMiniCards.tsx
│   ├── saude/
│   │   ├── HealthOverview.tsx
│   │   ├── HealthEvolution.tsx
│   │   └── ...
│   ├── treino/
│   └── dieta/
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   └── server.ts
│   ├── agents/                       # só types e prompts
│   │   ├── prompts.ts
│   │   └── types.ts
│   ├── hooks/
│   │   ├── useProfile.ts
│   │   ├── useWorkouts.ts
│   │   └── ...
│   └── database.types.ts
├── supabase/
│   ├── migrations/
│   └── functions/
│       ├── maestro/                  # Edge Function
│       │   ├── index.ts
│       │   ├── prompts.ts
│       │   └── validator.ts
│       ├── extract-facts/
│       └── weekly-regen/
├── public/
│   └── sw.js                         # service worker pra push
├── middleware.ts
└── package.json
```

---

## 6. Migração do multi-agente pra server-side

### 6.1 Edge Function `maestro`

> `supabase/functions/maestro/index.ts` — roda em Deno, latência baixa, chave Claude nunca chega no client.

```typescript
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import Anthropic from 'https://esm.sh/@anthropic-ai/sdk@0.60.0';
import {
  AGENT_SAUDE_SYSTEM,
  AGENT_TREINO_SYSTEM,
  AGENT_DIETA_SYSTEM,
  MAESTRO_SYSTEM,
  AGENT_VALIDATOR_SYSTEM,
} from './prompts.ts';
import { runHardConstraints } from './hard-constraints.ts';

const anthropic = new Anthropic({
  apiKey: Deno.env.get('ANTHROPIC_API_KEY'),
});

const MODEL_OPUS = 'claude-opus-4-5';
const MODEL_SONNET = 'claude-sonnet-4-6';

async function callClaude({
  system,
  user,
  model = MODEL_SONNET,
  maxTokens = 4000,
  cacheSystem = true,
}: {
  system: string;
  user: string;
  model?: string;
  maxTokens?: number;
  cacheSystem?: boolean;
}) {
  const startedAt = Date.now();
  const resp = await anthropic.messages.create({
    model,
    max_tokens: maxTokens,
    system: cacheSystem
      ? [{ type: 'text', text: system, cache_control: { type: 'ephemeral', ttl: '1h' } }]
      : system,
    messages: [{ role: 'user', content: user }],
  });
  const text = resp.content.filter(c => c.type === 'text').map(c => (c as any).text).join('\n');
  return {
    text,
    latency: Date.now() - startedAt,
    usage: resp.usage,
  };
}

function parseJSON(text: string) {
  const clean = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
  try { return JSON.parse(clean); } catch { return null; }
}

// Monta contexto do usuário a partir do banco
async function buildContext(supabase: any, userId: string) {
  const [profile, results, workouts, workoutLog, supplements, consults] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).single(),
    supabase.from('exam_results').select('*').eq('user_id', userId).order('date', { ascending: false }).limit(5),
    supabase.from('workouts').select('*').eq('user_id', userId),
    supabase.from('workout_log').select('*').eq('user_id', userId).order('date', { ascending: false }).limit(10),
    supabase.from('supplements').select('*').eq('user_id', userId).eq('active', true),
    supabase.from('consults').select('*').eq('user_id', userId).order('date', { ascending: false }).limit(3),
  ]);

  return {
    perfil: profile.data,
    exames_recentes: results.data || [],
    treinos: workouts.data || [],
    ultimos_treinos: workoutLog.data || [],
    suplementos_ativos: supplements.data || [],
    consultas_recentes: consults.data || [],
  };
}

async function runSpecialist(system: string, context: any, task: string) {
  const user = `TASK DO MAESTRO: ${task}\n\nCONTEXTO DO USUÁRIO:\n${JSON.stringify(context, null, 2)}\n\nRetorne APENAS o JSON especificado.`;
  const r = await callClaude({ system, user, model: MODEL_SONNET });
  return { parsed: parseJSON(r.text), usage: r.usage, latency: r.latency };
}

Deno.serve(async (req) => {
  // CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'authorization, content-type',
      },
    });
  }

  try {
    // Autenticação: pega JWT do Authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) throw new Error('No auth header');
    const jwt = authHeader.replace('Bearer ', '');

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );
    const { data: userData, error: userErr } = await supabase.auth.getUser(jwt);
    if (userErr || !userData.user) throw new Error('Invalid auth');
    const userId = userData.user.id;

    const { task = 'Gerar plano integrado da semana' } = await req.json();
    const startedAt = Date.now();

    // 1. Monta contexto
    const context = await buildContext(supabase, userId);

    // 2. Especialistas em paralelo
    const [saude, treino, dieta] = await Promise.all([
      runSpecialist(AGENT_SAUDE_SYSTEM, context, `Analise exames, suplementos e saúde pro objetivo: ${context.perfil.objetivo_principal}`),
      runSpecialist(AGENT_TREINO_SYSTEM, context, `Ajuste recomendações de treino pro objetivo: ${context.perfil.objetivo_principal}`),
      runSpecialist(AGENT_DIETA_SYSTEM, context, `Monte estratégia nutricional pro objetivo: ${context.perfil.objetivo_principal}`),
    ]);

    if (!saude.parsed && !treino.parsed && !dieta.parsed) {
      throw new Error('Specialists returned empty');
    }

    const specialistOutputs = {
      saude: saude.parsed,
      treino: treino.parsed,
      dieta: dieta.parsed,
    };

    // 3. Maestro sintetiza
    const maestroPrompt = `TASK: ${task}\n\nOUTPUTS DOS ESPECIALISTAS:\n${JSON.stringify({
      perfil: context.perfil,
      analise_saude: saude.parsed,
      analise_treino: treino.parsed,
      analise_dieta: dieta.parsed,
    }, null, 2)}\n\nGere o plano integrado em JSON.`;

    const maestroResp = await callClaude({
      system: MAESTRO_SYSTEM,
      user: maestroPrompt,
      model: MODEL_OPUS,
      maxTokens: 4000,
    });
    let integrated = parseJSON(maestroResp.text);
    if (!integrated) throw new Error('Maestro returned invalid JSON');

    // 4. Validação determinística
    const violations = runHardConstraints(integrated, context);

    // 5. Validator com loop de revisão (máx 2 iterações)
    let validation = null;
    const revisionsHistory = [];
    const MAX_REVISIONS = 2;

    for (let iter = 0; iter <= MAX_REVISIONS; iter++) {
      const vResp = await callClaude({
        system: AGENT_VALIDATOR_SYSTEM,
        user: `Revise CRITICAMENTE o plano:\n\n${JSON.stringify({
          perfil: context.perfil,
          plano_integrado: integrated,
          analises_especialistas: specialistOutputs,
        }, null, 2)}\n\nRetorne APENAS o JSON de validação.`,
        model: MODEL_SONNET,
      });
      validation = parseJSON(vResp.text);
      if (!validation || validation.verdict === 'PASS' || validation.verdict === 'BLOCK') break;
      if (iter === MAX_REVISIONS) break;
      if (!validation.revisions_needed?.length) break;

      revisionsHistory.push({ iter, revisions: validation.revisions_needed });

      const revResp = await callClaude({
        system: MAESTRO_SYSTEM,
        user: `Revise o plano anterior conforme pedido:\n${JSON.stringify({
          plano_anterior: integrated,
          revisoes: validation.revisions_needed,
        }, null, 2)}\n\nRetorne plano REVISADO.`,
        model: MODEL_OPUS,
      });
      const revised = parseJSON(revResp.text);
      if (revised) integrated = revised;
    }

    const totalLatency = Date.now() - startedAt;

    // 6. Persiste master_plan
    const { data: savedPlan } = await supabase.from('master_plans').insert({
      user_id: userId,
      integrated,
      specialists: specialistOutputs,
      validation,
      revisions_history: revisionsHistory,
      violations,
      latency_ms: totalLatency,
    }).select().single();

    // 7. Extrai feed_items do plano e insere
    if (integrated.feed_items?.length) {
      const items = integrated.feed_items.map((it: any) => ({
        user_id: userId,
        type: it.type,
        category: it.category,
        title: it.title,
        body: it.body,
        action_label: it.action,
        priority: it.priority,
        master_plan_id: savedPlan?.id,
      }));
      await supabase.from('feed_items').insert(items);
    }

    return new Response(JSON.stringify({
      masterPlan: savedPlan,
      violations,
      revisionsHistory,
    }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  }
});
```

**Deploy da Edge Function:**
```bash
npx supabase functions deploy maestro --no-verify-jwt
# (JWT é verificado manualmente dentro da função)

# Setar secrets
npx supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
```

### 6.2 API Route no Next (proxy)

`app/api/maestro/route.ts`:
```typescript
import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();

  const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/maestro`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${session.access_token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  return NextResponse.json(await res.json(), { status: res.status });
}
```

### 6.3 Hook client

`lib/hooks/useMaestro.ts`:
```typescript
'use client';
import { useState } from 'react';

export function useMaestro() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [masterPlan, setMasterPlan] = useState<any>(null);

  const generate = async (task?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/maestro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMasterPlan(data.masterPlan);
      return data;
    } catch (e: any) {
      setError(e.message);
      throw e;
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, masterPlan, generate };
}
```

### 6.4 Mover prompts pra `supabase/functions/maestro/prompts.ts`

Copiar os 5 system prompts do `vital-app.jsx`:
- `AGENT_SAUDE_SYSTEM`
- `AGENT_TREINO_SYSTEM`
- `AGENT_DIETA_SYSTEM`
- `MAESTRO_SYSTEM`
- `AGENT_VALIDATOR_SYSTEM`

### 6.5 Mover hard constraints pra `supabase/functions/maestro/hard-constraints.ts`

Copiar a função `runHardConstraints` do protótipo como está — roda em Deno nativo.

---

## 7. Google Calendar com refresh token

### 7.1 OAuth code flow (authorize)

`app/api/auth/google/authorize/route.ts`:
```typescript
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL('/login', process.env.NEXT_PUBLIC_APP_URL!));

  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
    response_type: 'code',
    scope: 'https://www.googleapis.com/auth/calendar.events',
    access_type: 'offline',         // necessário pra receber refresh_token
    prompt: 'consent',              // força refresh_token mesmo se já autorizou antes
    state: user.id,                  // pra vincular callback ao usuário
  });

  return NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
}
```

### 7.2 Callback

`app/api/auth/google/callback/route.ts`:
```typescript
import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const userId = url.searchParams.get('state');

  if (!code || !userId) {
    return NextResponse.redirect(new URL('/?gcal=error', process.env.NEXT_PUBLIC_APP_URL!));
  }

  // Troca code por tokens
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
      grant_type: 'authorization_code',
    }),
  });
  const tokens = await tokenRes.json();
  if (!tokens.access_token) {
    return NextResponse.redirect(new URL('/?gcal=error', process.env.NEXT_PUBLIC_APP_URL!));
  }

  // Persiste com service role (bypass RLS)
  const supabase = createServiceClient();
  const expiresAt = new Date(Date.now() + tokens.expires_in * 1000).toISOString();

  await supabase.from('oauth_tokens').upsert({
    user_id: userId,
    provider: 'google',
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token,  // só vem na 1ª autorização
    expires_at: expiresAt,
    scope: tokens.scope,
  });

  await supabase.from('profiles').update({
    google_calendar_connected: true,
  }).eq('id', userId);

  return NextResponse.redirect(new URL('/?gcal=success', process.env.NEXT_PUBLIC_APP_URL!));
}
```

### 7.3 Refresh automático + criação de eventos

`lib/gcal.ts`:
```typescript
import { createServiceClient } from '@/lib/supabase/server';

async function refreshGoogleToken(userId: string) {
  const supabase = createServiceClient();
  const { data: token } = await supabase.from('oauth_tokens')
    .select('refresh_token')
    .eq('user_id', userId)
    .single();
  if (!token?.refresh_token) throw new Error('No refresh token');

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      refresh_token: token.refresh_token,
      grant_type: 'refresh_token',
    }),
  });
  const data = await res.json();
  if (!data.access_token) throw new Error('Refresh failed');

  const expiresAt = new Date(Date.now() + data.expires_in * 1000).toISOString();
  await supabase.from('oauth_tokens').update({
    access_token: data.access_token,
    expires_at: expiresAt,
    updated_at: new Date().toISOString(),
  }).eq('user_id', userId);

  return data.access_token;
}

export async function getValidGoogleToken(userId: string) {
  const supabase = createServiceClient();
  const { data } = await supabase.from('oauth_tokens').select('*').eq('user_id', userId).single();
  if (!data) return null;

  // Se expira em menos de 2min, refresh preventivo
  const expiresAt = new Date(data.expires_at);
  if (expiresAt.getTime() - Date.now() < 2 * 60 * 1000) {
    return refreshGoogleToken(userId);
  }
  return data.access_token;
}

export async function createGoogleEvent(userId: string, event: any) {
  const token = await getValidGoogleToken(userId);
  if (!token) throw new Error('Not connected to Google Calendar');

  const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(event),
  });
  if (!res.ok) throw new Error(`GCal ${res.status}: ${await res.text()}`);
  return res.json();
}
```

### 7.4 API route de sync

`app/api/gcal/sync/route.ts`:
```typescript
import { createClient } from '@/lib/supabase/server';
import { createGoogleEvent } from '@/lib/gcal';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { events } = await request.json();
  const results = { created: [] as any[], failed: [] as any[] };

  for (const event of events) {
    try {
      const result = await createGoogleEvent(user.id, event);
      results.created.push({ event, result });

      // Se veio de um reminder, atualiza gcal_event_id
      if (event._reminderId) {
        await supabase.from('reminders')
          .update({ gcal_event_id: result.id })
          .eq('id', event._reminderId);
      }
    } catch (e: any) {
      results.failed.push({ event, error: e.message });
    }
  }

  return NextResponse.json(results);
}
```

---

## 8. Push notifications

### 8.1 Service worker

`public/sw.js`:
```javascript
self.addEventListener('push', (event) => {
  const data = event.data?.json() || {};
  const title = data.title || 'Vital';
  const options = {
    body: data.body,
    icon: '/icon-192.png',
    badge: '/badge-72.png',
    tag: data.tag,
    data: data.url ? { url: data.url } : {},
    actions: data.actions,
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url || '/';
  event.waitUntil(clients.openWindow(url));
});
```

### 8.2 Hook de subscrição

`lib/hooks/usePushSubscription.ts`:
```typescript
'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

const VAPID_PUBLIC = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!;

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  return Uint8Array.from(raw.split('').map(c => c.charCodeAt(0)));
}

export function usePushSubscription() {
  const [subscribed, setSubscribed] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported('serviceWorker' in navigator && 'PushManager' in window);
    (async () => {
      if (!('serviceWorker' in navigator)) return;
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      setSubscribed(!!sub);
    })();
  }, []);

  const subscribe = async () => {
    const reg = await navigator.serviceWorker.register('/sw.js');
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') throw new Error('Permissão negada');

    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC),
    });

    const supabase = createClient();
    const json = sub.toJSON();
    await supabase.from('push_subscriptions').upsert({
      endpoint: sub.endpoint,
      p256dh: json.keys!.p256dh,
      auth_key: json.keys!.auth,
      user_agent: navigator.userAgent,
    });
    setSubscribed(true);
  };

  const unsubscribe = async () => {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) {
      await sub.unsubscribe();
      const supabase = createClient();
      await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
    }
    setSubscribed(false);
  };

  return { subscribed, supported, subscribe, unsubscribe };
}
```

### 8.3 Envio de push (scheduled job)

**Supabase Edge Function com cron (a cada 1 min):**

`supabase/functions/reminders-dispatcher/index.ts`:
```typescript
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import webpush from 'https://esm.sh/web-push@3';

webpush.setVapidDetails(
  Deno.env.get('VAPID_SUBJECT')!,
  Deno.env.get('VAPID_PUBLIC_KEY')!,
  Deno.env.get('VAPID_PRIVATE_KEY')!
);

Deno.serve(async () => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );

  // Reminders que venceram nos últimos 2 min e não foram disparados
  const now = new Date();
  const window = new Date(Date.now() - 2 * 60 * 1000);

  const { data: due } = await supabase
    .from('reminders')
    .select('*')
    .eq('fired', false)
    .eq('dismissed', false)
    .gte('when_at', window.toISOString())
    .lte('when_at', now.toISOString());

  if (!due?.length) return new Response('no reminders', { status: 200 });

  for (const r of due) {
    const { data: subs } = await supabase
      .from('push_subscriptions')
      .select('*')
      .eq('user_id', r.user_id);

    for (const sub of subs || []) {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth_key },
          },
          JSON.stringify({
            title: r.title,
            body: r.body,
            tag: r.id,
            url: '/',
          })
        );
      } catch (e: any) {
        // Endpoint expirado: limpa
        if (e.statusCode === 410) {
          await supabase.from('push_subscriptions').delete().eq('id', sub.id);
        }
      }
    }

    await supabase.from('reminders').update({ fired: true }).eq('id', r.id);
  }

  return new Response(`dispatched ${due.length}`, { status: 200 });
});
```

**Cron setup no Supabase (SQL):**
```sql
select cron.schedule(
  'reminders-dispatcher',
  '* * * * *',
  $$
  select net.http_post(
    url := 'https://xxx.supabase.co/functions/v1/reminders-dispatcher',
    headers := jsonb_build_object('Authorization', 'Bearer ' || current_setting('app.settings.service_role_key'))
  );
  $$
);
```

---

## 9. Migração dos dados do protótipo

### 9.1 Export do `window.storage` no protótipo

Adicionar um botão no protótipo que gera JSON com tudo:

```typescript
// No protótipo, botão "Exportar dados"
const exportData = async () => {
  const keys = [
    'profile', 'results', 'consults', 'completed_catalog', 'modalities',
    'workouts', 'workout_log', 'recipes', 'recipe_ratings', 'pantry',
    'meal_plan', 'weekly_diet_plan', 'shopping_list', 'supplements',
    'tasks', 'feed_items', 'master_plan', 'reminders', 'price_checks'
  ];
  const data: any = {};
  for (const k of keys) {
    const r = await window.storage.get(k);
    if (r) data[k] = JSON.parse(r.value);
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vital-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
};
```

### 9.2 Import no Next.js

`app/api/import/route.ts`:
```typescript
import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const data = await request.json();
  const userId = user.id;
  const results = { imported: {} as Record<string, number>, errors: [] as string[] };

  // Profile
  if (data.profile) {
    await supabase.from('profiles').upsert({
      id: userId,
      nome: data.profile.nome,
      idade: data.profile.idade,
      sexo: data.profile.sexo,
      peso: data.profile.peso,
      altura: data.profile.altura,
      objetivo_principal: data.profile.objetivoPrincipal,
      tem_personal: data.profile.temPersonal,
      personal_instrucoes: data.profile.personalInstrucoes,
      restricoes_alimentares: data.profile.restricoesAlimentares,
      alergias: data.profile.alergias,
      medicacoes_suplementos: data.profile.medicacoesSuplementos,
    });
    results.imported.profile = 1;
  }

  // Exam results
  if (data.results?.length) {
    const rows = data.results.map((r: any) => ({
      user_id: userId,
      date: r.date,
      lab: r.lab,
      notes: r.notes,
      items: r.items,
    }));
    const { count } = await supabase.from('exam_results').insert(rows);
    results.imported.exam_results = count || 0;
  }

  // ... repetir pra cada tabela

  return NextResponse.json(results);
}
```

Página simples `app/(app)/import/page.tsx` com input file que lê o JSON e envia pra essa rota.

---

## 10. Roadmap de execução

### Sprint 1 — Fundação (1 semana)
- [ ] Bootstrap Next.js + Supabase + tipos
- [ ] Schema SQL aplicado + RLS testado
- [ ] Auth funcional (magic link + Google)
- [ ] Layout base: sidebar, header, mobile nav
- [ ] Página de perfil + edição
- [ ] Import de dados do protótipo

**Critério de pronto:** consigo logar, ver meu perfil importado e editar.

### Sprint 2 — Domínios básicos (1.5 semanas)
- [ ] Saúde: catálogo, exames, consultas, painéis, histórico, evolução
- [ ] Treino: modalidades, fichas, executar, log, evolução
- [ ] Dieta: recipes, meal plan, shopping list, evolução
- [ ] Todos com server components + hooks + RLS

**Critério de pronto:** todas telas do protótipo funcionam com dados reais do Supabase.

### Sprint 3 — IA server-side (1 semana)
- [ ] Edge Function `maestro` deployada
- [ ] Edge Function `extract-facts` (roda após cada sessão)
- [ ] Dashboard mostra plano mestre + validation card
- [ ] Geração assíncrona com status polling
- [ ] Feed items persistidos
- [ ] Telemetria em `llm_calls`

**Critério de pronto:** clico em "Atualizar plano", Edge Function roda 40-60s e dashboard atualiza.

### Sprint 4 — Integrações + polimento (1-1.5 semanas)
- [ ] Google Calendar com refresh token
- [ ] Push notifications (service worker + VAPID + dispatcher cron)
- [ ] Upload PDF de exames (Supabase Storage)
- [ ] Análise de preço + descoberta de receitas (também via Edge Function)
- [ ] Prompt caching otimizado
- [ ] Tests E2E com Playwright (pelo menos dos fluxos críticos)

**Critério de pronto:** paridade com protótipo + todos os extras funcionando em produção.

---

## 11. Checklist de deploy

### Produção (Vercel)

- [ ] Variáveis de ambiente configuradas na Vercel
- [ ] Domínio configurado (ex: `vital.app`)
- [ ] Adicionar domínio nas origens autorizadas do Google OAuth
- [ ] Adicionar domínio nas URL autorizadas do Supabase Auth
- [ ] Edge Functions deployadas: `maestro`, `extract-facts`, `reminders-dispatcher`
- [ ] Secrets das Edge Functions setadas
- [ ] Cron jobs ativos no Supabase
- [ ] RLS validado com teste manual (logar como usuário A, tentar ler dados de B)
- [ ] Service worker servido com `Cache-Control: max-age=0` no header
- [ ] Logs + observability (Vercel Analytics + Supabase logs)

### Segurança

- [ ] `SUPABASE_SERVICE_ROLE_KEY` só em server (nunca em `NEXT_PUBLIC_*`)
- [ ] `ANTHROPIC_API_KEY` só em Edge Function secrets
- [ ] `GOOGLE_CLIENT_SECRET` só em server env
- [ ] `VAPID_PRIVATE_KEY` só em Edge Function secrets
- [ ] Rate limiting na route `/api/maestro` (ex: Upstash Ratelimit, 10 calls/hora por user)
- [ ] CORS das Edge Functions com whitelist de domínios

### Custos estimados (mensal, ~1000 usuários ativos)

| Serviço | Uso | Custo |
|---|---|---|
| Supabase Pro | DB + Auth + Storage + Functions | $25 |
| Vercel Pro | hosting + edge | $20 |
| Claude API | ~1000 planos/mês + Q&A | $500–1500 |
| Domínio | vital.app | ~$10 |
| **Total** | | **$555–1555/mês** |

Com prompt caching aggressive (90% desconto em cache_read), custo de Claude pode cair 60-80%.

---

## Referências pra equipe

- Guia oficial Supabase + Next 15: https://supabase.com/docs/guides/auth/server-side/nextjs
- Anthropic SDK: https://github.com/anthropics/anthropic-sdk-typescript
- Prompt caching: https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching
- Web Push (VAPID): https://web.dev/push-notifications/
- Google OAuth 2.0 code flow: https://developers.google.com/identity/protocols/oauth2/web-server

---

## Próximos passos imediatos

1. Dev cria repo, aplica schema SQL, bootstra Next.js
2. Sprint 1 entregue e revisado
3. Paralelamente, eu (você) exporto os dados atuais do protótipo via botão
4. Sprint 2-4 conforme roadmap
5. Deploy gradual: staging → beta (você + 5 pessoas) → público

Qualquer dúvida técnica específica em implementação, me chama com o contexto do erro/bloqueio.
