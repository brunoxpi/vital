# Product Marketing Context — Vital

*Last updated: 2026-05-04*

---

## Product Overview

**One-liner:**
Vital é o sistema operacional de saúde com IA que conecta seus exames, treino e alimentação — e age por você.

**What it does:**
Vital é um app mobile AI-first que unifica quatro pilares da saúde (diagnóstico, alimentação, treino e compras) sob um coordenador de IA chamado Maestro. O Maestro usa três agentes especialistas (saúde, treino, dieta) para gerar planos semanais integrados e adaptá-los em tempo real — se você dormiu mal, ele ajusta automaticamente o treino e o cardápio do dia.

**Product category:**
Health & Wellness AI / Personal Health OS — o usuário o compara a "ter um personal trainer, nutricionista e médico em um só app".

**Product type:**
App mobile (React Native / PWA) + SaaS — protótipo atual em web, roadmap para Next.js 15 + Supabase + Claude API.

**Business model:**
- App gratuito / freemium = funil de aquisição e engajamento
- **Boost** (modelo principal de receita): consulta com médico + acompanhamento contínuo dentro do app — similar ao modelo Medvi/GLP-1. O app coleta dados, o Maestro detecta o problema, o Boost fecha o ciclo com um médico real que monitora o progresso via plataforma. Preço e recorrência a definir.

---

## Target Audience

**Target users:**
Brasileiros, 28–50 anos, renda média-alta, com algum nível de consciência sobre saúde e performance — mas frustrados por não conseguir transformar essa consciência em ação consistente.

**Perfis primários:**
- Quem recebeu um exame preocupante (colesterol, vitamina D, triglicérides) e não sabe o que fazer com o resultado
- Praticante de academia que usa treino pesado mas ignora recuperação e nutrição
- Profissional ocupado que quer "fazer certo" mas não tem tempo para coordenar nutricionista + personal + médico

**Primary use case:**
Substituir a fragmentação de 4–6 apps e profissionais separados por um único sistema que age — não só informa.

**Jobs to be done:**
- "Me diga o que comer hoje com base nos meus exames e no meu treino"
- "Adapte meu plano quando algo muda (sono ruim, viagem, doença)"
- "Transforme meu exame de laboratório em um protocolo que eu realmente siga"

**Use cases:**
- Acompanhar exames e receber interpretação + plano de ação
- Treinar com plano ajustado ao recovery score do dia
- Ter cardápio semanal gerado automaticamente + lista de compras enviada pro iFood
- Monitorar preço de suplementos e comprar no melhor momento

---

## Personas

| Persona | Cares about | Challenge | Value we promise |
|---------|-------------|-----------|------------------|
| **O Performer** (30–42, academia 4x/semana) | Resultados, otimização, dados | Treina muito, come mal, ignora exames | "Seu recovery hoje é 58 — ajustei o treino e o almoço pra você não regredir" |
| **O Preocupado** (38–55, recebeu exame ruim) | Saúde, longevidade, entender o que fazer | Exame chegou, médico deu orientação genérica, não sabe por onde começar | "Triglicérides 218: já ajustei sua dieta desta semana e marquei retorno em 30 dias" |
| **O Ocupado** (32–48, executivo/empreendedor) | Eficiência, delegar decisões, não pensar no básico | Não tem tempo pra coordenar nutricionista + personal + médico | "Lista da semana pronta · 23 itens · R$ 287 · entrega amanhã via iFood" |

---

## Problems & Pain Points

**Core problem:**
Saúde é gerenciada em silos — exame no laboratório, dieta com nutricionista, treino com personal, compras no supermercado. Nenhum sistema conecta esses dados e age de forma integrada.

**Why alternatives fall short:**
- Apps de fitness (Strava, Hevy) → só treino, sem nutrição ou saúde
- Apps de dieta (MyFitnessPal) → só calorias, sem inteligência nem integração com exames
- Wearables (Garmin, Apple Watch) → coletam dados mas não agem sobre eles
- Médico/nutricionista/personal → caros, fragmentados, sem memória entre sessões

**What it costs them:**
- Tempo: 3–4 profissionais diferentes, sem comunicação entre eles
- Dinheiro: R$ 800–2000/mês em profissionais separados
- Resultado: planos que não se adaptam à vida real → abandono em semanas

**Emotional tension:**
"Eu sei que devia cuidar mais. Mas não sei por onde começar, e quando começo não consigo manter porque é complexo demais."

---

## Competitive Landscape

**Diretos:** Nenhum concorrente direto óbvio no Brasil com este nível de integração AI-first. Apps internacionais como Whoop + Levels + MyFitnessPal juntos cobrem o mesmo território — mas separados.

**Secundários (mesma dor, solução diferente):**
- Planos de saúde premium (Hapvida, SulAmérica top) — caros, sem IA, sem personalização real
- Personal trainers + nutricionistas + médicos integrados — R$ 2k+/mês, sem automação

**Indiretos (abordagem diferente):**
- Planilhas e WhatsApp com nutricionista — funciona no curto prazo, não escala
- YouTube / influencers de saúde — conteúdo genérico, sem personalização

**Como cada um falha:**
Nenhum age. Todos informam. O Vital age: ajusta o plano, monta a lista, sugere a consulta.

---

## Differentiation

**Key differentiators:**
- **Maestro** — IA coordenadora que conecta saúde + treino + dieta em um plano único e adaptativo
- **Integração de exames com ação imediata** — OCR de PDF → interpretação → mudança no cardápio da semana
- **Adaptação em tempo real** — sono curto detectado → treino aliviado + dieta anti-inflamatória automaticamente
- **Do diagnóstico ao carrinho** — do exame à lista de compras no iFood em um fluxo contínuo
- **Boost** — consulta médica especializada embutida no fluxo, paga só quando precisa

**Why customers choose us:**
Porque o Vital não só diz o que fazer — ele faz. A diferença entre saber e agir.

---

## Objections

| Objection | Response |
|-----------|----------|
| "Mais um app de saúde" | O Vital não é um tracker — é um coordenador. Ele age sobre os dados, não só os exibe. |
| "IA pode errar com minha saúde" | Maestro é um coordenador, não um médico. Para decisões clínicas, ele conecta você ao Boost com especialistas reais. |
| "Já tenho personal e nutricionista" | O Vital funciona com eles — integra as orientações dos seus profissionais e garante que você siga entre as consultas. |

**Anti-persona:**
Quem busca apenas rastrear dados passivamente sem intenção de mudar comportamento. Quem prefere uma abordagem puramente humanizada sem tecnologia.

---

## Switching Dynamics

**Push (o que empurra pra sair do atual):**
"Tenho 4 apps, meu exame chegou e ninguém conectou os pontos. Meu personal não sabe que meu colesterol subiu."

**Pull (o que atrai pro Vital):**
"Um lugar só que sabe tudo sobre mim e age antes de eu precisar pedir."

**Habit (o que segura no atual):**
Relacionamento com profissionais, rotina já estabelecida, desconfiança em IA para saúde.

**Anxiety (medo de trocar):**
"E se a IA recomendar errado? E se eu depender demais e meu médico discordar?"

---

## Customer Language

**Como descrevem o problema:**
- "Fico perdido com os exames — não sei o que fazer com os números"
- "Tenho personal, nutricionista e médico mas ninguém conversa entre si"
- "Sigo o plano por duas semanas e abandono porque é complexo demais de manter"
- "Sei que devia cuidar mais da saúde mas não tenho tempo pra gerenciar tudo isso"

**Como descrevem o que querem:**
- "Queria algo que me dissesse exatamente o que fazer hoje"
- "Um app que conectasse tudo e agisse por mim"
- "Tipo um personal trainer que também entende de nutrição e saúde"

**Words to use:**
Maestro, protocolo, plano integrado, recovery, pilar, agir (não só informar), adaptativo, biomarcadores, interpretar exames

**Words to avoid:**
Wellness (genérico), rastrear/tracker (passivo), dieta (peso negativo), app de academia

**Glossary:**
| Term | Meaning |
|------|---------|
| Maestro | IA coordenadora central do Vital |
| Boost | Consulta médica especializada dentro do app (R$ 297) |
| Recovery score | Índice diário de recuperação (0–100) baseado em sono, HRV, FC |
| Pilar | Cada módulo do app: Saúde, Comida, Treino, Loja |
| Plano mestre | Output integrado dos 3 agentes especialistas para a semana |

---

## Brand Voice

**Tone:**
Direto, inteligente, sem enrolação. Fala como um especialista de confiança, não como um app genérico.

**Style:**
Frases curtas. Dados antes de opiniões. Age — não pergunta permissão. Usa números reais ("Vit. D 22 ng/mL", "−23% no Whey", "R$ 287").

**Personality:**
Preciso · Proativo · Confiante · Sem paternalismo · Brasileiro (não americanizado)

---

## Proof Points

**Metrics (a validar com usuários reais):**
- Maestro gera plano integrado em 40–60 segundos
- Custo estimado da stack completa vs. personal + nutricionista + médico: 10x mais barato
- Prompt caching reduz custo de IA em 60–80%

**Customers:**
Protótipo — sem base de usuários real ainda.

**Value themes:**
| Theme | Proof |
|-------|-------|
| Age, não só informa | Maestro ajusta treino e dieta automaticamente por sono ruim |
| Conecta tudo | Do exame de laboratório ao carrinho do iFood em um fluxo |
| Especialista acessível | Boost: médico especialista por R$ 297 vs. R$ 600–1200 na clínica |

---

## Goals

**Business goal:**
Lançar beta fechado, validar retenção e o modelo Boost como principal monetização.

**Conversion action:**
Cadastro no beta → primeiro plano gerado pelo Maestro → ativação do Boost.

**Current metrics:**
Protótipo funcional em HTML/JSX. Stack de produção em planejamento (Next.js 15 + Supabase + Claude API).
