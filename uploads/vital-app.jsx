import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Activity, FileText, Calendar, Plus, TrendingUp, TrendingDown, Minus, Check, Clock, AlertCircle, ChevronRight, X, Stethoscope, FlaskConical, Heart, Trash2, Dumbbell, UtensilsCrossed, Home, ChefHat, Target, Flame, Droplet, Star, ThumbsUp, ThumbsDown, Timer, Zap, Trophy, CalendarCheck, Mic, MicOff, Sparkles, ListTodo, Loader2, MessageCircle, Info, Copy, ChevronDown, Upload, Bell, BellRing, DollarSign, ShoppingCart, Wand2, User } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceArea, CartesianGrid } from 'recharts';

// ============ DADOS: EXAMES ============
const EXAM_CATALOG = [
  // Hemograma detalhado
  { id: 'hemograma', name: 'Hemograma completo', layName: 'Células do sangue', whatItMeasures: 'Quantidade e qualidade de glóbulos vermelhos, brancos e plaquetas', whyItMatters: 'Detecta anemia, infecções e problemas na coagulação', category: 'Sangue', priority: 'alta', subtype: 'Hematologia' },
  { id: 'hemoglobina', name: 'Hemoglobina', layName: 'Oxigênio no sangue', whatItMeasures: 'Proteína que transporta oxigênio nos glóbulos vermelhos', whyItMatters: 'Valores baixos indicam anemia; altos podem indicar desidratação', unit: 'g/dL', ref: [13.5, 17.5], category: 'Sangue', priority: 'alta', subtype: 'Hematologia' },
  { id: 'hematocrito', name: 'Hematócrito', layName: 'Proporção de glóbulos vermelhos', whatItMeasures: 'Percentual do sangue que é composto por glóbulos vermelhos', whyItMatters: 'Complementa o hemograma na avaliação de anemia', unit: '%', ref: [40, 52], category: 'Sangue', priority: 'media', subtype: 'Hematologia' },
  { id: 'leucocitos', name: 'Leucócitos', layName: 'Células de defesa', whatItMeasures: 'Glóbulos brancos — células do sistema imune', whyItMatters: 'Alto em infecções, baixo pode indicar imunidade comprometida', unit: '/mm³', ref: [4000, 11000], category: 'Sangue', priority: 'media', subtype: 'Hematologia' },
  { id: 'plaquetas', name: 'Plaquetas', layName: 'Células da coagulação', whatItMeasures: 'Fragmentos celulares que ajudam o sangue a coagular', whyItMatters: 'Baixas aumentam risco de sangramento; altas de trombose', unit: '/mm³', ref: [150000, 450000], category: 'Sangue', priority: 'media', subtype: 'Hematologia' },
  // Glicemia e metabolismo
  { id: 'glicemia', name: 'Glicemia de jejum', layName: 'Açúcar no sangue (jejum)', whatItMeasures: 'Quantidade de glicose no sangue após 8-12h sem comer', whyItMatters: 'Base pra diagnóstico de pré-diabetes e diabetes', unit: 'mg/dL', ref: [70, 99], category: 'Sangue', priority: 'alta', subtype: 'Metabolismo glicêmico' },
  { id: 'insulina', name: 'Insulina de jejum', layName: 'Hormônio do açúcar', whatItMeasures: 'Nível do hormônio que controla a glicose', whyItMatters: 'Alta em resistência à insulina (pré-diabetes)', unit: 'μUI/mL', ref: [2.6, 24.9], category: 'Sangue', priority: 'alta', subtype: 'Metabolismo glicêmico' },
  { id: 'homair', name: 'HOMA-IR', layName: 'Resistência à insulina', whatItMeasures: 'Cálculo que combina glicose e insulina', whyItMatters: 'Melhor indicador precoce de resistência à insulina', ref: [0, 2.5], category: 'Sangue', priority: 'alta', subtype: 'Metabolismo glicêmico' },
  { id: 'hba1c', name: 'Hemoglobina glicada', layName: 'Açúcar médio dos últimos 3 meses', whatItMeasures: 'Média do açúcar no sangue nos últimos 2-3 meses', whyItMatters: 'Melhor indicador de controle glicêmico a longo prazo', unit: '%', ref: [4, 5.6], category: 'Sangue', priority: 'alta', subtype: 'Metabolismo glicêmico' },
  { id: 'peptideo_c', name: 'Peptídeo C', layName: 'Produção de insulina', whatItMeasures: 'Quanto o pâncreas está produzindo de insulina', whyItMatters: 'Diferencia tipos de diabetes', unit: 'ng/mL', ref: [0.5, 2.7], category: 'Sangue', priority: 'baixa', subtype: 'Metabolismo glicêmico' },
  // Perfil lipídico completo
  { id: 'colesterol_total', name: 'Colesterol total', layName: 'Gordura total do sangue', whatItMeasures: 'Soma de todas as frações de colesterol', whyItMatters: 'Sozinho não diz muito — veja LDL e ApoB separadamente', unit: 'mg/dL', ref: [0, 190], category: 'Sangue', priority: 'alta', subtype: 'Perfil lipídico' },
  { id: 'ldl', name: 'LDL', layName: 'Colesterol "ruim"', whatItMeasures: 'Colesterol que se deposita nas artérias', whyItMatters: 'Principal fator de risco cardiovascular modificável', unit: 'mg/dL', ref: [0, 100], category: 'Sangue', priority: 'alta', subtype: 'Perfil lipídico' },
  { id: 'hdl', name: 'HDL', layName: 'Colesterol "bom"', whatItMeasures: 'Colesterol que remove placas das artérias', whyItMatters: 'Quanto maior melhor — protege do coração', unit: 'mg/dL', ref: [40, 999], category: 'Sangue', priority: 'alta', higherBetter: true, subtype: 'Perfil lipídico' },
  { id: 'vldl', name: 'VLDL', layName: 'Precursor do LDL', whatItMeasures: 'Fração de colesterol rica em triglicerídeos', whyItMatters: 'Derivado dos triglicerídeos, normalmente calculado', unit: 'mg/dL', ref: [0, 30], category: 'Sangue', priority: 'baixa', subtype: 'Perfil lipídico' },
  { id: 'triglicerides', name: 'Triglicerídeos', layName: 'Gordura do sangue', whatItMeasures: 'Principal forma de gordura armazenada', whyItMatters: 'Altos com HDL baixo = síndrome metabólica', unit: 'mg/dL', ref: [0, 150], category: 'Sangue', priority: 'alta', subtype: 'Perfil lipídico' },
  { id: 'apob', name: 'ApoB', layName: 'Partículas que entopem artérias', whatItMeasures: 'Número real de partículas aterogênicas (LDL, VLDL)', whyItMatters: 'Melhor preditor de infarto que o LDL — peça sempre', unit: 'mg/dL', ref: [0, 90], category: 'Sangue', priority: 'alta', note: 'Melhor preditor cardiovascular', subtype: 'Perfil lipídico' },
  { id: 'apoa1', name: 'ApoA1', layName: 'Proteína protetora', whatItMeasures: 'Principal proteína do HDL', whyItMatters: 'Complementa HDL na proteção cardiovascular', unit: 'mg/dL', ref: [120, 180], category: 'Sangue', priority: 'media', higherBetter: true, subtype: 'Perfil lipídico' },
  { id: 'lpa', name: 'Lp(a)', layName: 'Colesterol hereditário', whatItMeasures: 'Forma de colesterol determinada pela genética', whyItMatters: 'Mede uma vez na vida — não muda com dieta/exercício', unit: 'mg/dL', ref: [0, 30], category: 'Sangue', priority: 'alta', note: 'Mede uma vez na vida', subtype: 'Perfil lipídico' },
  { id: 'razao_ct_hdl', name: 'Razão CT/HDL', layName: 'Índice de risco cardíaco', whatItMeasures: 'Relação entre colesterol total e HDL', whyItMatters: 'Abaixo de 4.5 é bom; menor ainda é ótimo', ref: [0, 4.5], category: 'Sangue', priority: 'media', subtype: 'Perfil lipídico' },
  // Inflamação
  { id: 'pcr', name: 'PCR ultrassensível', layName: 'Inflamação no corpo', whatItMeasures: 'Marcador de inflamação sistêmica', whyItMatters: 'Inflamação crônica acelera envelhecimento e doenças', unit: 'mg/L', ref: [0, 1], category: 'Sangue', priority: 'media', subtype: 'Inflamação' },
  { id: 'homocisteina', name: 'Homocisteína', layName: 'Risco cardiovascular extra', whatItMeasures: 'Aminoácido ligado a vitaminas B6, B12 e ácido fólico', whyItMatters: 'Alta aumenta risco de infarto/AVC e demência', unit: 'μmol/L', ref: [0, 15], category: 'Sangue', priority: 'media', subtype: 'Inflamação' },
  { id: 'vhs', name: 'VHS', layName: 'Velocidade de sedimentação', whatItMeasures: 'Marcador inespecífico de inflamação', whyItMatters: 'Complementa PCR em doenças autoimunes', unit: 'mm/h', ref: [0, 15], category: 'Sangue', priority: 'baixa', subtype: 'Inflamação' },
  // Fígado
  { id: 'tgo', name: 'TGO/AST', layName: 'Enzima do fígado e músculos', whatItMeasures: 'Liberada quando células do fígado/coração/músculo se danificam', whyItMatters: 'Alta pode indicar problema hepático ou treino recente intenso', unit: 'U/L', ref: [0, 40], category: 'Sangue', priority: 'media', subtype: 'Fígado' },
  { id: 'tgp', name: 'TGP/ALT', layName: 'Enzima do fígado', whatItMeasures: 'Enzima mais específica do fígado', whyItMatters: 'Alta indica lesão hepática (gordura, álcool, remédios)', unit: 'U/L', ref: [0, 41], category: 'Sangue', priority: 'media', subtype: 'Fígado' },
  { id: 'ggt', name: 'GGT', layName: 'Enzima da via biliar', whatItMeasures: 'Enzima sensível a álcool e medicamentos', whyItMatters: 'Alta em fígado gorduroso e consumo de álcool', unit: 'U/L', ref: [8, 61], category: 'Sangue', priority: 'media', subtype: 'Fígado' },
  { id: 'fosfatase_alc', name: 'Fosfatase alcalina', layName: 'Enzima de ossos e fígado', whatItMeasures: 'Presente em ossos, fígado e intestino', whyItMatters: 'Alta em problemas biliares ou ósseos', unit: 'U/L', ref: [40, 129], category: 'Sangue', priority: 'baixa', subtype: 'Fígado' },
  { id: 'bilirrubina_total', name: 'Bilirrubina total', layName: 'Pigmento amarelo do sangue', whatItMeasures: 'Produto da degradação dos glóbulos vermelhos', whyItMatters: 'Alta causa icterícia (pele amarela)', unit: 'mg/dL', ref: [0.3, 1.2], category: 'Sangue', priority: 'baixa', subtype: 'Fígado' },
  { id: 'albumina', name: 'Albumina', layName: 'Proteína principal do sangue', whatItMeasures: 'Principal proteína produzida pelo fígado', whyItMatters: 'Baixa em desnutrição ou doença hepática grave', unit: 'g/dL', ref: [3.5, 5], category: 'Sangue', priority: 'baixa', subtype: 'Fígado' },
  // Rins
  { id: 'creatinina', name: 'Creatinina', layName: 'Função dos rins', whatItMeasures: 'Subproduto muscular filtrado pelos rins', whyItMatters: 'Alta pode indicar disfunção renal (mas varia com massa muscular)', unit: 'mg/dL', ref: [0.7, 1.2], category: 'Sangue', priority: 'media', subtype: 'Rins' },
  { id: 'cistatina', name: 'Cistatina C', layName: 'Função renal precisa', whatItMeasures: 'Marcador mais preciso da função renal', whyItMatters: 'Melhor que creatinina em pessoas musculosas', unit: 'mg/L', ref: [0.5, 1], category: 'Sangue', priority: 'media', subtype: 'Rins' },
  { id: 'ureia', name: 'Ureia', layName: 'Resíduo do metabolismo', whatItMeasures: 'Produto final do metabolismo proteico', whyItMatters: 'Complementa avaliação renal', unit: 'mg/dL', ref: [15, 40], category: 'Sangue', priority: 'media', subtype: 'Rins' },
  { id: 'tfg', name: 'Taxa de filtração glomerular', layName: 'Capacidade de filtrar dos rins', whatItMeasures: 'Volume que os rins filtram por minuto', whyItMatters: 'Acima de 90 mL/min é saudável', unit: 'mL/min', ref: [90, 999], category: 'Sangue', priority: 'media', higherBetter: true, subtype: 'Rins' },
  { id: 'acido_urico', name: 'Ácido úrico', layName: 'Risco de gota', whatItMeasures: 'Resíduo do metabolismo de purinas', whyItMatters: 'Alto causa gota e aumenta risco cardiovascular', unit: 'mg/dL', ref: [3.5, 7.2], category: 'Sangue', priority: 'media', subtype: 'Rins' },
  { id: 'microalbuminuria', name: 'Microalbuminúria', layName: 'Proteína na urina', whatItMeasures: 'Pequena perda de proteína pela urina', whyItMatters: 'Detecta dano renal precoce (diabetes, hipertensão)', unit: 'mg/g', ref: [0, 30], category: 'Sangue', priority: 'baixa', subtype: 'Rins' },
  // Tireoide
  { id: 'tsh', name: 'TSH', layName: 'Comando da tireoide', whatItMeasures: 'Hormônio cerebral que controla a tireoide', whyItMatters: 'Primeiro teste pra hipo ou hipertireoidismo', unit: 'μUI/mL', ref: [0.4, 4.5], category: 'Hormônios', priority: 'alta', subtype: 'Tireoide' },
  { id: 't4l', name: 'T4 livre', layName: 'Hormônio da tireoide', whatItMeasures: 'Principal hormônio produzido pela tireoide', whyItMatters: 'Complementa TSH na avaliação', unit: 'ng/dL', ref: [0.8, 1.8], category: 'Hormônios', priority: 'alta', subtype: 'Tireoide' },
  { id: 't3l', name: 'T3 livre', layName: 'Forma ativa do hormônio', whatItMeasures: 'Forma ativa do hormônio tireoidiano', whyItMatters: 'Útil em casos específicos de disfunção', unit: 'pg/mL', ref: [2.3, 4.2], category: 'Hormônios', priority: 'media', subtype: 'Tireoide' },
  { id: 'anti_tpo', name: 'Anti-TPO', layName: 'Autoimunidade da tireoide', whatItMeasures: 'Anticorpos contra a tireoide', whyItMatters: 'Positivo indica Hashimoto (hipotireoidismo autoimune)', unit: 'UI/mL', ref: [0, 34], category: 'Hormônios', priority: 'baixa', subtype: 'Tireoide' },
  // Hormônios sexuais
  { id: 'testo_total', name: 'Testosterona total', layName: 'Testosterona geral', whatItMeasures: 'Todo o hormônio masculino circulante', whyItMatters: 'Crucial pra libido, energia, massa muscular, humor', unit: 'ng/dL', ref: [264, 916], category: 'Hormônios', priority: 'alta', subtype: 'Hormônios sexuais' },
  { id: 'testo_livre', name: 'Testosterona livre', layName: 'Testosterona ativa', whatItMeasures: 'Porção da testosterona disponível pro corpo usar', whyItMatters: 'Mais preciso pra sintomas de baixa testosterona', unit: 'pg/mL', ref: [9, 30], category: 'Hormônios', priority: 'alta', subtype: 'Hormônios sexuais' },
  { id: 'shbg', name: 'SHBG', layName: 'Transportador de hormônio', whatItMeasures: 'Proteína que liga testosterona no sangue', whyItMatters: 'Alto reduz testosterona livre mesmo com total normal', unit: 'nmol/L', ref: [10, 57], category: 'Hormônios', priority: 'media', subtype: 'Hormônios sexuais' },
  { id: 'estradiol', name: 'Estradiol', layName: 'Estrogênio (sim, homens também)', whatItMeasures: 'Forma ativa do estrogênio', whyItMatters: 'Alto em homens causa ginecomastia e baixa libido', unit: 'pg/mL', ref: [11, 44], category: 'Hormônios', priority: 'media', subtype: 'Hormônios sexuais' },
  { id: 'lh', name: 'LH', layName: 'Estímulo do testículo', whatItMeasures: 'Hormônio cerebral que estimula produção de testosterona', whyItMatters: 'Diferencia problema testicular de cerebral', unit: 'mUI/mL', ref: [1.7, 8.6], category: 'Hormônios', priority: 'media', subtype: 'Hormônios sexuais' },
  { id: 'fsh', name: 'FSH', layName: 'Estímulo de espermatozoides', whatItMeasures: 'Hormônio ligado à produção de espermatozoides', whyItMatters: 'Importante em fertilidade masculina', unit: 'mUI/mL', ref: [1.5, 12.4], category: 'Hormônios', priority: 'media', subtype: 'Hormônios sexuais' },
  { id: 'prolactina', name: 'Prolactina', layName: 'Hormônio da amamentação (sim, homens tem)', whatItMeasures: 'Hormônio produzido pela hipófise', whyItMatters: 'Alta derruba testosterona em homens', unit: 'ng/mL', ref: [4, 15.2], category: 'Hormônios', priority: 'baixa', subtype: 'Hormônios sexuais' },
  { id: 'dht', name: 'DHT', layName: 'Testosterona ativa nos tecidos', whatItMeasures: 'Derivado potente da testosterona', whyItMatters: 'Relacionado a calvície e próstata', unit: 'ng/dL', ref: [16, 72], category: 'Hormônios', priority: 'baixa', subtype: 'Hormônios sexuais' },
  { id: 'dhea_s', name: 'DHEA-S', layName: 'Hormônio da suprarrenal', whatItMeasures: 'Precursor de testosterona/estrogênio', whyItMatters: 'Cai com idade, marcador de longevidade', unit: 'μg/dL', ref: [80, 560], category: 'Hormônios', priority: 'baixa', subtype: 'Hormônios sexuais' },
  // Adrenal/stress
  { id: 'cortisol', name: 'Cortisol matinal', layName: 'Hormônio do estresse', whatItMeasures: 'Hormônio do estresse coletado pela manhã', whyItMatters: 'Cronicamente alto prejudica sono, humor e composição corporal', unit: 'μg/dL', ref: [6.2, 19.4], category: 'Hormônios', priority: 'media', subtype: 'Adrenal' },
  { id: 'igf1', name: 'IGF-1', layName: 'Hormônio de crescimento', whatItMeasures: 'Mediador do hormônio do crescimento', whyItMatters: 'Indicador de anabolismo e recuperação', unit: 'ng/mL', ref: [117, 329], category: 'Hormônios', priority: 'baixa', subtype: 'Crescimento' },
  // Vitaminas e minerais
  { id: 'vitd', name: 'Vitamina D (25-OH)', layName: 'Vitamina do sol', whatItMeasures: 'Forma circulante da vitamina D', whyItMatters: 'Deficiência é pandêmica e afeta imunidade, ossos, humor', unit: 'ng/mL', ref: [30, 100], category: 'Vitaminas', priority: 'alta', subtype: 'Vitaminas' },
  { id: 'b12', name: 'Vitamina B12', layName: 'Vitamina do cérebro e sangue', whatItMeasures: 'Essencial pra nervos e produção de glóbulos vermelhos', whyItMatters: 'Deficiência causa anemia e problemas neurológicos', unit: 'pg/mL', ref: [200, 900], category: 'Vitaminas', priority: 'alta', subtype: 'Vitaminas' },
  { id: 'folato', name: 'Ácido fólico', layName: 'Vitamina B9', whatItMeasures: 'Vitamina essencial pra formação de células', whyItMatters: 'Deficiência causa anemia e sobe homocisteína', unit: 'ng/mL', ref: [3, 20], category: 'Vitaminas', priority: 'media', subtype: 'Vitaminas' },
  { id: 'vita', name: 'Vitamina A', layName: 'Vitamina da visão', whatItMeasures: 'Essencial pra visão, pele e imunidade', whyItMatters: 'Raramente baixa com dieta ocidental', unit: 'μg/dL', ref: [30, 65], category: 'Vitaminas', priority: 'baixa', subtype: 'Vitaminas' },
  { id: 'vite', name: 'Vitamina E', layName: 'Antioxidante', whatItMeasures: 'Antioxidante que protege células', whyItMatters: 'Proteção contra envelhecimento celular', unit: 'mg/L', ref: [5.5, 17], category: 'Vitaminas', priority: 'baixa', subtype: 'Vitaminas' },
  // Minerais
  { id: 'ferritina', name: 'Ferritina', layName: 'Estoque de ferro', whatItMeasures: 'Reserva de ferro no organismo', whyItMatters: 'Baixa causa cansaço; alta pode indicar inflamação', unit: 'ng/mL', ref: [30, 400], category: 'Vitaminas', priority: 'alta', subtype: 'Minerais' },
  { id: 'ferro', name: 'Ferro sérico', layName: 'Ferro circulante', whatItMeasures: 'Ferro disponível no sangue naquele momento', whyItMatters: 'Avalia em conjunto com ferritina', unit: 'μg/dL', ref: [65, 175], category: 'Vitaminas', priority: 'media', subtype: 'Minerais' },
  { id: 'sat_transferrina', name: 'Saturação de transferrina', layName: 'Transporte de ferro', whatItMeasures: 'Percentual da proteína transportadora ocupado por ferro', whyItMatters: 'Melhor marcador precoce de deficiência de ferro', unit: '%', ref: [20, 50], category: 'Vitaminas', priority: 'media', subtype: 'Minerais' },
  { id: 'zinco', name: 'Zinco', layName: 'Mineral da imunidade', whatItMeasures: 'Nível sérico de zinco', whyItMatters: 'Crucial pra imunidade, testosterona e cicatrização', unit: 'μg/dL', ref: [70, 120], category: 'Vitaminas', priority: 'media', subtype: 'Minerais' },
  { id: 'magnesio', name: 'Magnésio', layName: 'Mineral do sono e músculo', whatItMeasures: 'Nível sérico de magnésio', whyItMatters: 'Envolvido em 300+ processos, muitos deficientes', unit: 'mg/dL', ref: [1.7, 2.2], category: 'Vitaminas', priority: 'media', subtype: 'Minerais' },
  { id: 'selenio', name: 'Selênio', layName: 'Antioxidante da tireoide', whatItMeasures: 'Mineral essencial pra tireoide', whyItMatters: 'Proteção antioxidante e suporte tireoidiano', unit: 'μg/L', ref: [70, 150], category: 'Vitaminas', priority: 'baixa', subtype: 'Minerais' },
  { id: 'iodo', name: 'Iodo urinário', layName: 'Iodo pra tireoide', whatItMeasures: 'Excreção urinária de iodo', whyItMatters: 'Essencial pra hormônios da tireoide', unit: 'μg/L', ref: [100, 300], category: 'Vitaminas', priority: 'baixa', subtype: 'Minerais' },
  // Eletrólitos
  { id: 'sodio', name: 'Sódio', layName: 'Sal no sangue', whatItMeasures: 'Principal eletrólito extracelular', whyItMatters: 'Regulação normalmente estável, alterações indicam problemas renais', unit: 'mEq/L', ref: [135, 145], category: 'Sangue', priority: 'baixa', subtype: 'Eletrólitos' },
  { id: 'potassio', name: 'Potássio', layName: 'Eletrólito do coração', whatItMeasures: 'Principal eletrólito intracelular', whyItMatters: 'Alterações afetam coração e músculos', unit: 'mEq/L', ref: [3.5, 5.1], category: 'Sangue', priority: 'baixa', subtype: 'Eletrólitos' },
  { id: 'calcio', name: 'Cálcio total', layName: 'Cálcio do sangue', whatItMeasures: 'Cálcio sérico (não avalia estoque ósseo)', whyItMatters: 'Regulação rígida, alterações são significativas', unit: 'mg/dL', ref: [8.6, 10.3], category: 'Sangue', priority: 'baixa', subtype: 'Eletrólitos' },
  // Imagem
  { id: 'eco', name: 'Ecocardiograma', layName: 'Ultrassom do coração', whatItMeasures: 'Imagem do coração em movimento', whyItMatters: 'Avalia estrutura, válvulas e função do coração', category: 'Imagem', priority: 'media', subtype: 'Cardio' },
  { id: 'ergoespiro', name: 'Ergoespirometria (VO₂ máx)', layName: 'Teste de capacidade cardiorrespiratória', whatItMeasures: 'Consumo máximo de oxigênio durante exercício', whyItMatters: 'Um dos melhores preditores de longevidade', category: 'Imagem', priority: 'alta', note: 'Preditor de longevidade', subtype: 'Cardio' },
  { id: 'teste_ergo', name: 'Teste ergométrico', layName: 'Esteira com eletrocardiograma', whatItMeasures: 'Resposta do coração ao esforço', whyItMatters: 'Detecta isquemia e arritmias sob estresse', category: 'Imagem', priority: 'media', subtype: 'Cardio' },
  { id: 'usg_abdome', name: 'Ultrassom de abdome', layName: 'Imagem dos órgãos abdominais', whatItMeasures: 'Imagem de fígado, vesícula, rins, baço, pâncreas', whyItMatters: 'Detecta esteatose hepática, cálculos, cistos', category: 'Imagem', priority: 'media', subtype: 'Abdome' },
  { id: 'usg_tireoide', name: 'Ultrassom de tireoide', layName: 'Imagem da tireoide', whatItMeasures: 'Estrutura da glândula tireoide', whyItMatters: 'Detecta nódulos e alterações', category: 'Imagem', priority: 'baixa', subtype: 'Pescoço' },
  { id: 'dexa', name: 'DEXA scan', layName: 'Composição corporal precisa', whatItMeasures: 'Raio-X de baixa dose que mede gordura, músculo e osso', whyItMatters: 'Baseline aos 27 anos é ouro — acompanha massa magra ao longo da vida', category: 'Imagem', priority: 'alta', note: 'Composição corporal', subtype: 'Corpo' },
  // Consultas
  { id: 'clinico', name: 'Clínico geral', layName: 'Check-up anual', whatItMeasures: 'Avaliação geral de saúde', whyItMatters: 'Base pra acompanhamento de longo prazo', category: 'Consultas', priority: 'alta' },
  { id: 'uro', name: 'Urologista', layName: 'Saúde do aparelho urinário e reprodutor', whatItMeasures: 'Avaliação de próstata, testículos, urina', whyItMatters: 'Preventivo recomendado a partir dos 30-35 anos', category: 'Consultas', priority: 'media' },
  { id: 'dermato', name: 'Dermatologista', layName: 'Saúde da pele', whatItMeasures: 'Mapeamento de pintas, lesões, envelhecimento', whyItMatters: 'Detecção precoce de câncer de pele', category: 'Consultas', priority: 'media' },
  { id: 'dentista', name: 'Dentista', layName: 'Saúde bucal', whatItMeasures: 'Limpeza e avaliação oral', whyItMatters: 'Saúde bucal afeta saúde cardiovascular', category: 'Consultas', priority: 'media' },
  { id: 'oftalmo', name: 'Oftalmologista', layName: 'Saúde dos olhos', whatItMeasures: 'Avaliação de visão e estruturas oculares', whyItMatters: 'Detecta problemas de visão e pressão ocular', category: 'Consultas', priority: 'media' },
];

// Painéis pré-configurados pra facilitar pedido ao médico
const EXAM_PANELS = [
  {
    id: 'basico',
    name: 'Check-up básico',
    layDescription: 'O essencial pra saber se está tudo bem',
    detail: 'Bateria padrão pra uma avaliação anual geral. Bom pra quem não faz exames há tempo ou quer um ponto de partida.',
    icon: '🩺',
    exams: ['hemograma', 'glicemia', 'colesterol_total', 'ldl', 'hdl', 'triglicerides', 'tgo', 'tgp', 'creatinina', 'tsh', 'vitd', 'b12', 'ferritina'],
    doctorPrompt: 'Gostaria de solicitar um check-up geral com os seguintes exames: hemograma completo, glicemia de jejum, perfil lipídico completo (colesterol total, LDL, HDL, triglicerídeos), enzimas hepáticas (TGO/AST e TGP/ALT), creatinina, TSH, vitamina D (25-OH), vitamina B12 e ferritina.'
  },
  {
    id: 'metabolico',
    name: 'Metabólico avançado',
    layDescription: 'Pra saber se o corpo processa açúcar e gordura bem',
    detail: 'Vai além do básico e avalia resistência à insulina, inflamação e marcadores cardiovasculares modernos. Essencial pra quem quer prevenir diabetes e doenças do coração.',
    icon: '⚡',
    exams: ['glicemia', 'insulina', 'homair', 'hba1c', 'apob', 'apoa1', 'lpa', 'triglicerides', 'pcr', 'homocisteina'],
    doctorPrompt: 'Gostaria de fazer um painel metabólico avançado com glicemia de jejum, insulina de jejum, HOMA-IR, hemoglobina glicada, ApoB, ApoA1, Lp(a), triglicerídeos, PCR ultrassensível e homocisteína.'
  },
  {
    id: 'hormonal_m',
    name: 'Hormonal masculino',
    layDescription: 'Pra avaliar energia, libido, composição corporal',
    detail: 'Painel completo de hormônios masculinos. Indicado se há sintomas como cansaço, baixa libido, dificuldade pra ganhar massa muscular ou perder gordura.',
    icon: '💪',
    exams: ['testo_total', 'testo_livre', 'shbg', 'estradiol', 'lh', 'fsh', 'prolactina', 'dht', 'cortisol', 'tsh', 't4l'],
    doctorPrompt: 'Gostaria de avaliar meus hormônios com: testosterona total e livre, SHBG, estradiol, LH, FSH, prolactina, DHT, cortisol matinal, TSH e T4 livre. Coleta entre 7h e 10h da manhã, em jejum.'
  },
  {
    id: 'cardiovascular',
    name: 'Cardiovascular completo',
    layDescription: 'Pra avaliar saúde do coração em profundidade',
    detail: 'Marcadores modernos de risco cardíaco + avaliação funcional. Importante se há histórico familiar de infarto ou AVC.',
    icon: '❤️',
    exams: ['colesterol_total', 'ldl', 'hdl', 'apob', 'lpa', 'triglicerides', 'pcr', 'homocisteina', 'eco', 'ergoespiro'],
    doctorPrompt: 'Gostaria de uma avaliação cardiovascular completa: perfil lipídico completo (colesterol total, LDL, HDL, triglicerídeos, ApoB, Lp(a)), PCR ultrassensível, homocisteína, ecocardiograma e ergoespirometria (teste de VO₂ máximo).'
  },
  {
    id: 'nutrientes',
    name: 'Nutrientes e deficiências',
    layDescription: 'Pra descobrir vitaminas e minerais em falta',
    detail: 'Detecta deficiências que causam cansaço, queda de imunidade, baixa performance. Comum em dietas restritivas ou pouca exposição ao sol.',
    icon: '🥗',
    exams: ['vitd', 'b12', 'folato', 'ferritina', 'ferro', 'sat_transferrina', 'zinco', 'magnesio', 'selenio'],
    doctorPrompt: 'Gostaria de verificar possíveis deficiências nutricionais: vitamina D (25-OH), vitamina B12, ácido fólico, ferritina, ferro sérico, saturação de transferrina, zinco, magnésio e selênio.'
  },
  {
    id: 'longevidade',
    name: 'Longevidade (protocolo Peter Attia)',
    layDescription: 'Pra otimizar performance e viver melhor por mais tempo',
    detail: 'Painel focado em prevenção de doenças da velhice. Inclui marcadores avançados cardiovasculares, metabólicos e composição corporal.',
    icon: '🧬',
    exams: ['apob', 'lpa', 'homair', 'hba1c', 'pcr', 'homocisteina', 'testo_total', 'vitd', 'dexa', 'ergoespiro'],
    doctorPrompt: 'Estou fazendo um acompanhamento preventivo focado em longevidade e gostaria de: ApoB, Lp(a), HOMA-IR, hemoglobina glicada, PCR ultrassensível, homocisteína, testosterona total, vitamina D, DEXA scan (composição corporal) e ergoespirometria (VO₂ máx).'
  },
];

// ============ DADOS: TREINO (baseado no plano do usuário) ============
const TRAINING_PLAN = {
  objective: 'Emagrecimento + Condicionamento + Saúde',
  level: 'Sedentário → Ativo',
  duration: '8 semanas progressivas',
  phases: [
    { id: 'p1', name: 'Fase 1', weeks: '1-2', frequency: 3, intensity: 'Leve', duration: '30-40 min', focus: 'Criar hábito, acostumar o corpo' },
    { id: 'p2', name: 'Fase 2', weeks: '3-4', frequency: 4, intensity: 'Leve a moderada', duration: '40-50 min', focus: 'Ampliar volume e consistência' },
    { id: 'p3', name: 'Fase 3', weeks: '5-8', frequency: 5, intensity: 'Moderada a alta', duration: '50-60 min', focus: 'Rotina completa e performance' },
  ],
  weekly: [
    { day: 'Segunda', modality: 'Natação', duration: 50, icon: 'pool' },
    { day: 'Terça', modality: 'Academia', duration: 50, icon: 'gym' },
    { day: 'Quarta', modality: 'Kickboxing', duration: 50, icon: 'fight' },
    { day: 'Quinta', modality: 'Academia', duration: 50, icon: 'gym' },
    { day: 'Sexta', modality: 'Descanso', duration: 0, icon: 'rest' },
    { day: 'Sábado', modality: 'Tênis', duration: 60, icon: 'tennis' },
    { day: 'Domingo', modality: 'Descanso', duration: 0, icon: 'rest' },
  ],
};

const DEFAULT_MODALITIES = [
  { id: 'natacao', name: 'Natação', color: 'from-blue-500 to-cyan-500', category: 'Cardio', workoutType: 'swimming', custom: false },
  { id: 'academia', name: 'Academia', color: 'from-stone-700 to-stone-900', category: 'Força', workoutType: 'strength', custom: false },
  { id: 'kickboxing', name: 'Kickboxing', color: 'from-rose-600 to-orange-600', category: 'Lutas', workoutType: 'martial', custom: false },
  { id: 'tenis', name: 'Tênis', color: 'from-emerald-600 to-teal-700', category: 'Esporte', workoutType: 'racquet', custom: false },
];

const MODALITY_COLORS = [
  'from-blue-500 to-cyan-500',
  'from-stone-700 to-stone-900',
  'from-rose-600 to-orange-600',
  'from-emerald-600 to-teal-700',
  'from-purple-600 to-pink-600',
  'from-amber-500 to-orange-600',
  'from-indigo-600 to-blue-700',
  'from-teal-500 to-emerald-600',
];

// Tipos de ficha: define quais campos cada modalidade tem por série/bloco
const WORKOUT_TYPES = {
  strength: {
    label: 'Musculação',
    blockLabel: 'Exercício',
    blockPlural: 'exercícios',
    setLabel: 'série',
    fields: [
      { key: 'weight', label: 'Peso', unit: 'kg', type: 'number', step: 0.5 },
      { key: 'reps', label: 'Reps', unit: '', type: 'number', step: 1 },
    ],
    defaultSets: 3,
    defaultRepsText: '12',
  },
  swimming: {
    label: 'Natação',
    blockLabel: 'Série',
    blockPlural: 'séries',
    setLabel: 'volta',
    fields: [
      { key: 'distance', label: 'Distância', unit: 'm', type: 'number', step: 25 },
      { key: 'time', label: 'Tempo', unit: 's', type: 'number', step: 5 },
    ],
    defaultSets: 4,
    defaultRepsText: '50m',
    styles: ['Crawl', 'Costas', 'Peito', 'Borboleta', 'Misto'],
  },
  martial: {
    label: 'Lutas / Kickboxing',
    blockLabel: 'Round',
    blockPlural: 'rounds',
    setLabel: 'round',
    fields: [
      { key: 'duration', label: 'Duração', unit: 'min', type: 'number', step: 0.5 },
      { key: 'intensity', label: 'Intensidade', unit: '/10', type: 'number', step: 1 },
    ],
    defaultSets: 5,
    defaultRepsText: '3 min',
  },
  racquet: {
    label: 'Esportes de raquete',
    blockLabel: 'Drill',
    blockPlural: 'drills',
    setLabel: 'bloco',
    fields: [
      { key: 'duration', label: 'Duração', unit: 'min', type: 'number', step: 1 },
      { key: 'intensity', label: 'Intensidade', unit: '/10', type: 'number', step: 1 },
    ],
    defaultSets: 1,
    defaultRepsText: '10 min',
  },
  cardio: {
    label: 'Cardio / Corrida',
    blockLabel: 'Intervalo',
    blockPlural: 'intervalos',
    setLabel: 'intervalo',
    fields: [
      { key: 'distance', label: 'Distância', unit: 'km', type: 'number', step: 0.1 },
      { key: 'pace', label: 'Pace', unit: 'min/km', type: 'text' },
    ],
    defaultSets: 1,
    defaultRepsText: '5 km',
  },
  generic: {
    label: 'Livre',
    blockLabel: 'Bloco',
    blockPlural: 'blocos',
    setLabel: 'bloco',
    fields: [
      { key: 'duration', label: 'Duração', unit: 'min', type: 'number', step: 1 },
      { key: 'intensity', label: 'Intensidade', unit: '/10', type: 'number', step: 1 },
    ],
    defaultSets: 1,
    defaultRepsText: '—',
  },
};

const getWorkoutType = (workout, modalities) => {
  if (workout?.workoutType) return WORKOUT_TYPES[workout.workoutType] || WORKOUT_TYPES.generic;
  const mod = modalities?.find(m => m.name === workout?.modality);
  return WORKOUT_TYPES[mod?.workoutType] || WORKOUT_TYPES.generic;
};

// Alias mantido por compatibilidade
const MODALITIES = DEFAULT_MODALITIES;

// Treino padrão de academia (corpo inteiro pra iniciante)
const DEFAULT_GYM_WORKOUT = {
  id: 'w-default-gym',
  name: 'Corpo inteiro — Iniciante',
  modality: 'Academia',
  workoutType: 'strength',
  objective: 'Adaptação geral e construção de base',
  supportsModalities: [],
  exercises: [
    { id: 'e1', name: 'Aquecimento na esteira', sets: 1, reps: '5-10 min', notes: 'Ritmo leve, elevar FC gradualmente' },
    { id: 'e2', name: 'Agachamento com peso corporal', sets: 3, reps: '12', notes: 'Costas retas, joelhos alinhados com pés' },
    { id: 'e3', name: 'Leg press', sets: 3, reps: '12', notes: 'Amplitude completa, sem travar joelho no topo' },
    { id: 'e4', name: 'Supino máquina', sets: 3, reps: '10-12', notes: 'Controle na descida, 2 seg' },
    { id: 'e5', name: 'Puxada frente', sets: 3, reps: '10-12', notes: 'Peito pra frente, puxar até o peito' },
    { id: 'e6', name: 'Desenvolvimento ombro', sets: 3, reps: '10-12', notes: 'Não travar cotovelo, core ativo' },
    { id: 'e7', name: 'Rosca direta', sets: 3, reps: '12', notes: 'Cotovelo fixo, sem balançar' },
    { id: 'e8', name: 'Tríceps corda', sets: 3, reps: '12', notes: 'Cotovelo colado ao corpo' },
    { id: 'e9', name: 'Prancha', sets: 3, reps: '30s', notes: 'Corpo reto, glúteos contraídos' },
    { id: 'e10', name: 'Alongamento', sets: 1, reps: '5-10 min', notes: 'Foco em pernas, peito, ombros' },
  ],
};

// ============ DADOS: DIETA ============
const DEFAULT_RECIPES = [
  { id: 'r1', name: 'Omelete fit', meal: 'Café da manhã', kcal: 380, protein: 28, carbs: 25, fat: 18, ingredients: ['3 ovos', '2 fatias pão integral', '1 banana'], time: 10, tags: ['rápido', 'proteico'] },
  { id: 'r2', name: 'Frango grelhado com arroz e brócolis', meal: 'Almoço', kcal: 520, protein: 42, carbs: 55, fat: 12, ingredients: ['150g frango', '1 xíc arroz integral', '100g brócolis', '1 col azeite'], time: 25, tags: ['clássico'] },
  { id: 'r3', name: 'Salmão com batata-doce', meal: 'Jantar', kcal: 480, protein: 35, carbs: 40, fat: 18, ingredients: ['150g salmão', '150g batata-doce', 'alface', 'limão'], time: 30, tags: ['ômega-3'] },
  { id: 'r4', name: 'Iogurte grego com granola', meal: 'Café da manhã', kcal: 320, protein: 18, carbs: 42, fat: 8, ingredients: ['200g iogurte grego', '50g granola', '1 col mel'], time: 3, tags: ['rápido'] },
  { id: 'r5', name: 'Shake pós-treino', meal: 'Pós-treino', kcal: 280, protein: 30, carbs: 30, fat: 3, ingredients: ['1 scoop whey', '1 banana', '300ml água'], time: 2, tags: ['pós-treino'] },
];

// ============ UTILS ============
const statusFromValue = (id, value) => {
  const exam = EXAM_CATALOG.find(e => e.id === id);
  if (!exam || !exam.ref || value === null || value === '') return 'unknown';
  const v = parseFloat(value);
  if (isNaN(v)) return 'unknown';
  const [min, max] = exam.ref;
  if (exam.higherBetter) return v < min ? 'low' : 'ok';
  if (v < min) return 'low';
  if (v > max) return 'high';
  return 'ok';
};

const statusColor = {
  ok: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  low: 'text-amber-700 bg-amber-50 border-amber-200',
  high: 'text-rose-700 bg-rose-50 border-rose-200',
  unknown: 'text-stone-600 bg-stone-50 border-stone-200',
};

const priorityLabel = {
  alta: 'bg-rose-100 text-rose-800 border-rose-200',
  media: 'bg-amber-100 text-amber-800 border-amber-200',
  baixa: 'bg-stone-100 text-stone-700 border-stone-200',
};

const fmtDate = (iso) => {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
};

const todayISO = () => new Date().toISOString().split('T')[0];
const dayName = () => new Date().toLocaleDateString('pt-BR', { weekday: 'long' });

const parseExamText = (text) => {
  const lower = text.toLowerCase();
  const found = [];
  EXAM_CATALOG.forEach(exam => {
    if (!exam.ref) return;
    const keywords = exam.name.toLowerCase().split(/[\s\/()]+/).filter(w => w.length > 3);
    if (!keywords.some(k => lower.includes(k))) return;
    const regex = new RegExp(`${exam.name.split('/')[0].split('(')[0].trim().toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s:=]*([\\d.,]+)`, 'i');
    const m = text.match(regex);
    if (m) {
      const val = parseFloat(m[1].replace(',', '.'));
      if (!isNaN(val)) found.push({ id: exam.id, value: val });
    }
  });
  return found;
};

// ============ HOOK: ÁUDIO (Web Speech API) ============
const useVoiceInput = (onResult) => {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setSupported(false); return; }
    const r = new SR();
    r.lang = 'pt-BR';
    r.continuous = true;
    r.interimResults = true;
    let finalText = '';
    r.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const transcript = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += transcript + ' ';
        else interim += transcript;
      }
      onResult(finalText + interim);
    };
    r.onerror = () => setListening(false);
    r.onend = () => setListening(false);
    recognitionRef.current = r;
    return () => { try { r.stop(); } catch {} };
  }, []);

  const start = () => {
    if (!recognitionRef.current) return;
    try { recognitionRef.current.start(); setListening(true); } catch {}
  };
  const stop = () => {
    if (!recognitionRef.current) return;
    try { recognitionRef.current.stop(); } catch {}
    setListening(false);
  };
  return { listening, supported, start, stop };
};

const VoiceTextarea = ({ value, onChange, rows = 4, placeholder, className = '' }) => {
  const [buffer, setBuffer] = useState('');
  const { listening, supported, start, stop } = useVoiceInput((text) => {
    setBuffer(text);
  });

  const handleToggle = () => {
    if (listening) {
      stop();
      if (buffer.trim()) onChange((value ? value + ' ' : '') + buffer.trim());
      setBuffer('');
    } else {
      start();
    }
  };

  return (
    <div className="relative">
      <textarea
        value={listening && buffer ? (value || '') + ' ' + buffer : (value || '')}
        onChange={e => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        className={`input ${className} ${listening ? 'border-rose-400 bg-rose-50/30' : ''}`}
      />
      {supported && (
        <button
          type="button"
          onClick={handleToggle}
          className={`absolute bottom-2 right-2 p-2 rounded-full transition ${listening ? 'bg-rose-600 text-white animate-pulse' : 'bg-stone-200 text-stone-700 hover:bg-stone-300'}`}
          title={listening ? 'Parar gravação' : 'Gravar áudio'}
        >
          {listening ? <MicOff size={14} /> : <Mic size={14} />}
        </button>
      )}
    </div>
  );
};

// ============ HOOK: IA (Claude API) ============
const callClaude = async (prompt, systemPrompt = '') => {
  try {
    console.log('[callClaude] Iniciando chamada...');
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4000,
        system: systemPrompt,
        messages: [{ role: "user", content: prompt }]
      })
    });
    console.log('[callClaude] Status:', response.status);
    if (!response.ok) {
      const errText = await response.text();
      console.error('[callClaude] HTTP error:', response.status, errText);
      throw new Error(`HTTP ${response.status}: ${errText.slice(0, 200)}`);
    }
    const data = await response.json();
    console.log('[callClaude] Response data:', data);
    const text = data.content?.filter(c => c.type === 'text').map(c => c.text).join('\n') || '';
    if (!text) {
      console.warn('[callClaude] Resposta vazia:', data);
    }
    return text;
  } catch (e) {
    console.error('[callClaude] Erro:', e);
    throw e;
  }
};

const parseJSON = (text) => {
  if (!text) return null;
  const clean = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
  try { return JSON.parse(clean); } catch { return null; }
};

// Extrai valores de exame de PDF usando Claude Vision
const extractExamFromPDF = async (file) => {
  // converte arquivo em base64
  const base64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const examList = EXAM_CATALOG.filter(e => e.ref).map(e => `${e.id}: ${e.name}${e.unit ? ` (${e.unit})` : ''}`).join('\n');

  const systemPrompt = `Você é um assistente médico especializado em extrair valores de exames laboratoriais de PDFs brasileiros (Fleury, Dasa, Sabin, Hermes Pardini, etc).

Sua tarefa: extrair TODOS os marcadores que encontrar no documento, mapeando pro ID correspondente da lista fornecida.

RETORNE APENAS JSON (sem markdown, sem explicação):
{
  "date": "YYYY-MM-DD",
  "lab": "nome do laboratório se aparecer",
  "items": [
    {"id": "glicemia", "value": 92, "name_found": "Glicose"},
    {"id": "ldl", "value": 98, "name_found": "Colesterol LDL"}
  ],
  "not_mapped": ["nome de exame que apareceu mas não está na lista"]
}

IMPORTANTE:
- Use apenas IDs da lista abaixo.
- Converta vírgula pra ponto nos números (92,5 → 92.5).
- Se não achar a data, use hoje.
- Ignore valores que não sejam numéricos (textos como "normal", "negativo").`;

  const userPrompt = `Lista de exames disponíveis:\n${examList}\n\nExtraia todos os marcadores do PDF anexo.`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 3000,
        system: systemPrompt,
        messages: [{
          role: "user",
          content: [
            { type: "document", source: { type: "base64", media_type: "application/pdf", data: base64 } },
            { type: "text", text: userPrompt }
          ]
        }]
      })
    });
    const data = await response.json();
    const text = data.content?.filter(c => c.type === 'text').map(c => c.text).join('\n') || '';
    return parseJSON(text);
  } catch (e) {
    console.error('PDF extraction error:', e);
    return null;
  }
};

// ============ SISTEMA DE NOTIFICAÇÕES ============
const useNotifications = () => {
  const [permission, setPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );

  const request = async () => {
    if (typeof Notification === 'undefined') return 'unsupported';
    if (Notification.permission === 'granted') return 'granted';
    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  };

  const notify = (title, options = {}) => {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    try {
      new Notification(title, { icon: '/favicon.ico', badge: '/favicon.ico', ...options });
    } catch (e) { console.warn('Notification failed:', e); }
  };

  return { permission, request, notify };
};

// Loop de checagem de reminders (roda a cada minuto)
const useReminderChecker = (reminders, notify, onFire) => {
  useEffect(() => {
    const check = () => {
      const now = new Date();
      (reminders || []).forEach(r => {
        if (r.fired || r.dismissed) return;
        const due = new Date(r.when);
        if (due <= now) {
          notify(r.title, { body: r.body, tag: r.id });
          onFire(r.id);
        }
      });
    };
    check();
    const intv = setInterval(check, 60 * 1000);
    return () => clearInterval(intv);
  }, [reminders]);
};

// ============ GOOGLE CALENDAR INTEGRATION ============
// IMPORTANTE: o CLIENT_ID precisa ser configurado pelo usuário no ProfileModal.
// Sem client_id, a integração fica em modo "não configurado".
const GOOGLE_CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar.events';
const GOOGLE_SCRIPT_URL = 'https://accounts.google.com/gsi/client';

// Carrega o script do Google Identity Services uma vez
let googleScriptPromise = null;
const loadGoogleScript = () => {
  if (googleScriptPromise) return googleScriptPromise;
  googleScriptPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined') return reject(new Error('no window'));
    if (window.google?.accounts?.oauth2) return resolve();
    const script = document.createElement('script');
    script.src = GOOGLE_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Falha ao carregar Google Identity Services'));
    document.head.appendChild(script);
  });
  return googleScriptPromise;
};

const useGoogleCalendar = (store) => {
  const [token, setToken] = useState(null);
  const [tokenExpiry, setTokenExpiry] = useState(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);

  const clientId = store.state.profile?.googleCalendarClientId;

  // Restaura token persistido
  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get('gcal_token');
        if (r) {
          const parsed = JSON.parse(r.value);
          if (parsed.expiry && new Date(parsed.expiry) > new Date()) {
            setToken(parsed.token);
            setTokenExpiry(parsed.expiry);
          } else {
            await window.storage.delete('gcal_token');
          }
        }
      } catch { /* ignore */ }
    })();
  }, []);

  // Carrega Google script quando clientId disponível
  useEffect(() => {
    if (!clientId) return;
    loadGoogleScript().then(() => setReady(true)).catch(e => setError(e.message));
  }, [clientId]);

  const connect = () => new Promise((resolve, reject) => {
    if (!clientId) return reject(new Error('Client ID não configurado. Vá em Perfil e adicione sua Client ID do Google Cloud.'));
    if (!ready) return reject(new Error('Google Identity Services ainda carregando. Tente em 2 segundos.'));

    try {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: GOOGLE_CALENDAR_SCOPE,
        callback: async (response) => {
          if (response.error) {
            setError(response.error);
            reject(new Error(response.error_description || response.error));
            return;
          }
          const expiry = new Date(Date.now() + (response.expires_in * 1000)).toISOString();
          setToken(response.access_token);
          setTokenExpiry(expiry);
          setError(null);
          await window.storage.set('gcal_token', JSON.stringify({ token: response.access_token, expiry }));
          resolve(response.access_token);
        },
      });
      client.requestAccessToken();
    } catch (e) {
      setError(e.message);
      reject(e);
    }
  });

  const disconnect = async () => {
    try {
      if (token && window.google?.accounts?.oauth2) {
        window.google.accounts.oauth2.revoke(token, () => {});
      }
    } catch { /* ignore */ }
    await window.storage.delete('gcal_token');
    setToken(null);
    setTokenExpiry(null);
  };

  const createEvent = async (eventData) => {
    if (!token) throw new Error('Não conectado ao Google Calendar.');
    const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventData),
    });
    if (!res.ok) {
      const err = await res.text();
      if (res.status === 401) {
        await disconnect();
        throw new Error('Token expirado. Reconecte sua conta.');
      }
      throw new Error(`Falha (${res.status}): ${err.slice(0, 200)}`);
    }
    return res.json();
  };

  const createManyEvents = async (eventsArray) => {
    const results = { created: [], failed: [] };
    for (const ev of eventsArray) {
      try {
        const result = await createEvent(ev);
        results.created.push({ event: ev, result });
      } catch (e) {
        results.failed.push({ event: ev, error: e.message });
      }
    }
    return results;
  };

  return {
    connected: !!token,
    tokenExpiry,
    ready,
    error,
    clientIdConfigured: !!clientId,
    connect,
    disconnect,
    createEvent,
    createManyEvents,
  };
};

// Helpers pra gerar eventos a partir de planos
const buildEventFromReminder = (reminder) => {
  const start = new Date(reminder.when);
  const end = new Date(start.getTime() + 30 * 60 * 1000);
  return {
    summary: reminder.title,
    description: reminder.body || 'Criado via Vital',
    start: { dateTime: start.toISOString(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone },
    end: { dateTime: end.toISOString(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone },
    reminders: { useDefault: true },
  };
};

// Gera eventos da semana a partir do TRAINING_PLAN + masterPlan
const buildWeekEventsFromPlan = (state) => {
  const events = [];
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setHours(0, 0, 0, 0);
  // Começa da segunda da semana atual
  const dayIdx = now.getDay();
  const offset = dayIdx === 0 ? -6 : 1 - dayIdx;
  weekStart.setDate(weekStart.getDate() + offset);

  // 1) Treinos da semana (baseado em TRAINING_PLAN.weekly)
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const dayOrder = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
  (TRAINING_PLAN.weekly || []).forEach(t => {
    if (t.modality === 'Descanso') return;
    const d = new Date(weekStart);
    const di = dayOrder.indexOf(t.day);
    if (di < 0) return;
    d.setDate(d.getDate() + di);
    // Se o dia já passou hoje, pula
    if (d < now && d.toDateString() !== now.toDateString()) return;
    // Default: 18:00 local time
    d.setHours(18, 0, 0, 0);
    const end = new Date(d.getTime() + (t.duration || 50) * 60 * 1000);
    events.push({
      summary: `🏋️ ${t.modality}`,
      description: `Treino de ${t.modality} — ${t.duration || 50}min\n\nCriado via Vital`,
      start: { dateTime: d.toISOString(), timeZone: tz },
      end: { dateTime: end.toISOString(), timeZone: tz },
      colorId: t.modality === 'Academia' ? '9' : t.modality === 'Natação' ? '7' : t.modality === 'Kickboxing' ? '11' : '10',
      reminders: {
        useDefault: false,
        overrides: [{ method: 'popup', minutes: 30 }],
      },
      _label: `Treino: ${t.modality} (${t.day})`,
    });
  });

  // 2) Consultas marcadas com followUpDate no futuro
  (state.consults || []).forEach(c => {
    if (!c.followUpDate) return;
    const d = new Date(c.followUpDate);
    if (d < now) return;
    d.setHours(9, 0, 0, 0);
    const end = new Date(d.getTime() + 60 * 60 * 1000);
    events.push({
      summary: `🏥 Consulta: ${c.doctor || c.specialty || 'médico'}`,
      description: `Retorno de consulta${c.specialty ? ` · ${c.specialty}` : ''}\n${c.notes || ''}\n\nCriado via Vital`,
      start: { dateTime: d.toISOString(), timeZone: tz },
      end: { dateTime: end.toISOString(), timeZone: tz },
      colorId: '4',
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'popup', minutes: 24 * 60 },
          { method: 'popup', minutes: 60 },
        ],
      },
      _label: `Consulta: ${c.doctor || c.specialty || 'médico'}`,
    });
  });

  // 3) Reminders ativos não expirados
  (state.reminders || []).forEach(r => {
    if (r.fired || r.dismissed) return;
    const d = new Date(r.when);
    if (d < now) return;
    events.push({
      ...buildEventFromReminder(r),
      _label: `Lembrete: ${r.title}`,
    });
  });

  return events;
};

// ============ IA: ANÁLISE DE PREÇO ============
const analyzePrice = async (product, price, quantity = null, context = {}) => {
  const systemPrompt = `Você é um assistente de compras brasileiro. Analisa se o preço de um produto alimentício/suplemento está justo, considerando mercado brasileiro em 2026.

RETORNE APENAS JSON:
{
  "avaliacao": "barato|justo|caro|abusivo",
  "preco_medio_esperado": "R$ X,XX - R$ Y,YY",
  "analise": "1-2 frases explicando",
  "alternativas_mais_baratas": ["alternativa 1", "alternativa 2"],
  "vale_a_pena": true,
  "dica": "dica prática opcional"
}`;

  const userPrompt = `Produto: ${product}
Preço: R$ ${price}${quantity ? `\nQuantidade/embalagem: ${quantity}` : ''}
${context.objetivo ? `Objetivo do usuário: ${context.objetivo}` : ''}
${context.restricoes ? `Restrições: ${context.restricoes}` : ''}

Avalie.`;

  const response = await callClaude(userPrompt, systemPrompt);
  return parseJSON(response);
};

// ============ IA: DESCOBERTA DE RECEITAS NOVAS ============
const discoverRecipes = async (state, direction = null) => {
  const liked = state.recipes.filter(r => state.recipeRatings[r.id] === 'like').map(r => r.name);
  const disliked = state.recipes.filter(r => state.recipeRatings[r.id] === 'dislike').map(r => r.name);
  const existing = state.recipes.map(r => r.name);

  const systemPrompt = `Você é um chef-nutricionista brasileiro. Descubra 5 receitas NOVAS (diferentes das já cadastradas) alinhadas ao perfil do usuário, usando ingredientes acessíveis no Brasil.

PRIORIZE:
- Variedade vs o que já existe
- Similaridade com receitas curtidas (tags, tipo de cozinha)
- Uso de ingredientes da despensa
- Alinhamento com objetivo
- Se direção for dada, siga (ex: "mais proteína", "culinária asiática", "baixo carbo")

RETORNE APENAS JSON:
{
  "receitas": [
    {
      "name": "Nome",
      "meal": "Café da manhã|Almoço|Jantar|Pré-treino|Pós-treino|Lanche",
      "kcal": 450,
      "protein": 35,
      "carbs": 40,
      "fat": 15,
      "time": 20,
      "ingredients": ["..."],
      "preparo": ["passo 1", "passo 2"],
      "tags": ["..."],
      "por_que_voce_vai_gostar": "1 frase conectando com curtidas ou objetivo",
      "usa_despensa": ["ingrediente da despensa 1", "2"]
    }
  ]
}`;

  const userPrompt = `Perfil: ${state.profile.idade} anos, ${state.profile.sexo}. Objetivo: ${state.profile.objetivoPrincipal}
Restrições: ${state.profile.restricoesAlimentares || 'nenhuma'}
Alergias: ${state.profile.alergias || 'nenhuma'}
Despensa: ${state.pantry.join(', ') || 'vazia'}
Receitas curtidas: ${liked.join(', ') || 'nenhuma'}
Receitas que não gostou: ${disliked.join(', ') || 'nenhuma'}
Já cadastradas (evite repetir): ${existing.join(', ')}
${direction ? `Direção específica: ${direction}` : 'Sem direção específica, surpreenda.'}

Gere 5 receitas novas.`;

  const response = await callClaude(userPrompt, systemPrompt);
  return parseJSON(response);
};

// ============ STORAGE ============
const DEFAULT_PROFILE = {
  nome: '',
  idade: 27,
  sexo: 'masculino',
  peso: null,
  altura: null,
  objetivoPrincipal: 'Emagrecimento + Condicionamento + Saúde + Longevidade',
  temPersonal: false,
  personalInstrucoes: '',
  restricoesAlimentares: '',
  alergias: '',
  medicacoesSuplementos: '',
  googleCalendarClientId: '',
};

const useStore = () => {
  const [state, setState] = useState({
    profile: DEFAULT_PROFILE,
    results: [], consults: [], completedCatalog: {},
    modalities: DEFAULT_MODALITIES,
    workouts: [], workoutLog: [],
    recipes: DEFAULT_RECIPES, recipeRatings: {}, pantry: [], mealPlan: {},
    weeklyDietPlan: null, shoppingList: null,
    supplements: [],
    tasks: [], feedItems: [], masterPlan: null,
    reminders: [], priceChecks: [],
    loading: true,
  });

  useEffect(() => {
    (async () => {
      try {
        const keys = ['profile', 'results', 'consults', 'completed_catalog', 'modalities', 'workouts', 'workout_log', 'recipes', 'recipe_ratings', 'pantry', 'meal_plan', 'weekly_diet_plan', 'shopping_list', 'supplements', 'tasks', 'feed_items', 'master_plan', 'reminders', 'price_checks'];
        const data = {};
        for (const k of keys) {
          try {
            const r = await window.storage.get(k);
            if (r) data[k] = JSON.parse(r.value);
          } catch { /* ignore */ }
        }
        setState(s => ({
          ...s,
          profile: { ...DEFAULT_PROFILE, ...(data.profile || {}) },
          results: data.results || [],
          consults: data.consults || [],
          completedCatalog: data.completed_catalog || {},
          modalities: (data.modalities?.length ? data.modalities : DEFAULT_MODALITIES).map(m => ({
            ...m,
            workoutType: m.workoutType || DEFAULT_MODALITIES.find(d => d.name === m.name)?.workoutType || 'generic',
          })),
          workouts: (data.workouts?.length ? data.workouts : [DEFAULT_GYM_WORKOUT]).map(w => ({
            ...w,
            id: w.id || crypto.randomUUID(),
            modality: w.modality || 'Academia',
            workoutType: w.workoutType || (w.modality === 'Academia' ? 'strength' : 'generic'),
            supportsModalities: w.supportsModalities || [],
            objective: w.objective || '',
          })),
          workoutLog: data.workout_log || [],
          recipes: data.recipes?.length ? data.recipes : DEFAULT_RECIPES,
          recipeRatings: data.recipe_ratings || {},
          pantry: data.pantry || [],
          mealPlan: data.meal_plan || {},
          weeklyDietPlan: data.weekly_diet_plan || null,
          shoppingList: data.shopping_list || null,
          supplements: data.supplements || [],
          tasks: data.tasks || [],
          feedItems: data.feed_items || [],
          masterPlan: data.master_plan && data.master_plan.integrated ? data.master_plan : null,
          reminders: data.reminders || [],
          priceChecks: data.price_checks || [],
          loading: false,
        }));
      } catch (e) { console.error(e); setState(s => ({ ...s, loading: false })); }
    })();
  }, []);

  const save = async (key, value) => { await window.storage.set(key, JSON.stringify(value)); };

  return {
    state,
    setProfile: async (v) => { setState(s => ({ ...s, profile: v })); await save('profile', v); },
    setResults: async (v) => { setState(s => ({ ...s, results: v })); await save('results', v); },
    setConsults: async (v) => { setState(s => ({ ...s, consults: v })); await save('consults', v); },
    setCompletedCatalog: async (v) => { setState(s => ({ ...s, completedCatalog: v })); await save('completed_catalog', v); },
    setModalities: async (v) => { setState(s => ({ ...s, modalities: v })); await save('modalities', v); },
    setWorkouts: async (v) => { setState(s => ({ ...s, workouts: v })); await save('workouts', v); },
    setWorkoutLog: async (v) => { setState(s => ({ ...s, workoutLog: v })); await save('workout_log', v); },
    setRecipes: async (v) => { setState(s => ({ ...s, recipes: v })); await save('recipes', v); },
    setRecipeRatings: async (v) => { setState(s => ({ ...s, recipeRatings: v })); await save('recipe_ratings', v); },
    setPantry: async (v) => { setState(s => ({ ...s, pantry: v })); await save('pantry', v); },
    setMealPlan: async (v) => { setState(s => ({ ...s, mealPlan: v })); await save('meal_plan', v); },
    setWeeklyDietPlan: async (v) => { setState(s => ({ ...s, weeklyDietPlan: v })); await save('weekly_diet_plan', v); },
    setShoppingList: async (v) => { setState(s => ({ ...s, shoppingList: v })); await save('shopping_list', v); },
    setSupplements: async (v) => { setState(s => ({ ...s, supplements: v })); await save('supplements', v); },
    setTasks: async (v) => { setState(s => ({ ...s, tasks: v })); await save('tasks', v); },
    setFeedItems: async (v) => { setState(s => ({ ...s, feedItems: v })); await save('feed_items', v); },
    setMasterPlan: async (v) => { setState(s => ({ ...s, masterPlan: v })); await save('master_plan', v); },
    setReminders: async (v) => { setState(s => ({ ...s, reminders: v })); await save('reminders', v); },
    setPriceChecks: async (v) => { setState(s => ({ ...s, priceChecks: v })); await save('price_checks', v); },
  };
};

// ============ COMPONENTES BASE ============
const Tag = ({ children, className = '' }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${className}`}>{children}</span>
);

const Section = ({ title, subtitle, action, children }) => (
  <div>
    <div className="flex items-end justify-between mb-3">
      <div>
        <h3 className="font-serif text-xl text-stone-900">{title}</h3>
        {subtitle && <div className="text-xs text-stone-500 mt-0.5">{subtitle}</div>}
      </div>
      {action}
    </div>
    {children}
  </div>
);

const Card = ({ children, className = '' }) => (
  <div className={`p-4 rounded-xl border border-stone-200 bg-white ${className}`}>{children}</div>
);

// ============ FEED / AI / TAREFAS ============
const TASK_TYPES = {
  exam: { icon: FlaskConical, color: 'text-rose-700 bg-rose-50', label: 'Exame' },
  workout: { icon: Dumbbell, color: 'text-stone-700 bg-stone-100', label: 'Treino' },
  meal: { icon: UtensilsCrossed, color: 'text-amber-700 bg-amber-50', label: 'Dieta' },
  consult: { icon: Stethoscope, color: 'text-blue-700 bg-blue-50', label: 'Consulta' },
  general: { icon: Target, color: 'text-stone-700 bg-stone-100', label: 'Geral' },
};

const buildContextSnapshot = (state) => {
  const latestByExam = {};
  state.results.forEach(r => r.items.forEach(it => {
    if (!latestByExam[it.id] || new Date(r.date) > new Date(latestByExam[it.id].date))
      latestByExam[it.id] = { ...it, date: r.date };
  }));

  const alerts = Object.entries(latestByExam).map(([id, v]) => {
    const exam = EXAM_CATALOG.find(e => e.id === id);
    const status = statusFromValue(id, v.value);
    return { name: exam?.name, value: v.value, unit: exam?.unit, status, ref: exam?.ref };
  }).filter(a => a.status !== 'ok' && a.status !== 'unknown');

  const examsDone = Object.keys(latestByExam).length;
  const pending = EXAM_CATALOG.filter(e => !latestByExam[e.id] && !state.completedCatalog[e.id] && e.priority === 'alta').map(e => e.name).slice(0, 5);

  const weekStart = new Date(); weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1);
  const weekLogs = state.workoutLog.filter(l => new Date(l.date) >= weekStart);

  const recentConsults = state.consults.slice(0, 2).map(c => ({ date: c.date, doctor: c.doctor, specialty: c.specialty, notes: c.notes?.slice(0, 200), prescription: c.prescription?.slice(0, 100) }));

  const today = todayISO();
  const todayMeals = Object.keys(state.mealPlan[today] || {}).length;

  const likedRecipes = state.recipes.filter(r => state.recipeRatings[r.id] === 'like').map(r => r.name);
  const dislikedRecipes = state.recipes.filter(r => state.recipeRatings[r.id] === 'dislike').map(r => r.name);

  return {
    perfil: {
      nome: state.profile.nome,
      idade: state.profile.idade,
      sexo: state.profile.sexo,
      peso: state.profile.peso,
      altura: state.profile.altura,
      objetivo: state.profile.objetivoPrincipal,
      temPersonal: state.profile.temPersonal,
      personalInstrucoes: state.profile.temPersonal ? state.profile.personalInstrucoes : null,
      restricoes: state.profile.restricoesAlimentares,
      alergias: state.profile.alergias,
      medicacoes: state.profile.medicacoesSuplementos,
    },
    modalidades: state.modalities.map(m => m.name),
    saude: {
      examesFeitos: examsDone,
      totalMarcadores: EXAM_CATALOG.length,
      alertas: alerts,
      examesPendentesPrioridade: pending,
      consultasRecentes: recentConsults,
    },
    treino: {
      logsNaSemana: weekLogs.length,
      metaSemanal: 5,
      ultimosTreinos: state.workoutLog.slice(0, 3).map(l => ({ data: l.date, modalidade: l.modality, duracao: l.duration, rpe: l.rpe, notas: l.notes?.slice(0, 100) })),
      hojeNoPlano: TRAINING_PLAN.weekly[[6, 0, 1, 2, 3, 4, 5][new Date().getDay()]],
    },
    dieta: {
      refeicoesHoje: todayMeals,
      receitasCurtidas: likedRecipes,
      receitasDescartadas: dislikedRecipes,
      despensa: state.pantry,
    },
    data: new Date().toLocaleDateString('pt-BR'),
  };
};

const generateFeed = async (state) => {
  // Roda o maestro completo (3 especialistas + síntese + validação)
  const result = await runMaestro(state, 'Analise o estado atual e gere feed central integrado com insights cruzados entre saúde, treino e dieta.');
  if (!result || !result.integrated) return null;

  // Extrai feed_items do plano mestre e adiciona metadata
  const feedItems = (result.integrated.feed_items || []).map(item => ({
    ...item,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    done: false,
  }));

  // Se houve violações, adiciona alert no topo do feed
  if (result.violations?.length > 0) {
    result.violations.forEach(v => {
      feedItems.unshift({
        id: crypto.randomUUID(),
        type: 'alert',
        category: 'general',
        title: '⚠️ Conflito de segurança detectado',
        body: v.message,
        priority: v.severity === 'block' ? 'alta' : 'media',
        createdAt: new Date().toISOString(),
        done: false,
      });
    });
  }

  return { feedItems, masterPlan: result };
};

const analyzeExams = async (state) => {
  const context = buildContextSnapshot(state);
  if (context.saude.examesFeitos === 0) return null;
  const systemPrompt = `Você é um médico assistente analisando exames. Gere uma análise clara, direta e útil — NÃO é diagnóstico, é apoio à conversa com médico de verdade. Seja específico aos valores.

RETORNE APENAS JSON:
{
  "resumo": "1-2 frases sobre o estado geral",
  "pontos_positivos": ["item 1", "item 2"],
  "pontos_atencao": ["item com explicação breve", "item 2"],
  "sugestoes_conversa_medico": ["pergunta 1", "pergunta 2"],
  "proximos_exames": ["exame priorizado 1", "exame 2"]
}`;
  const userPrompt = `Exames do usuário (27 anos, masculino, foco em longevidade):\n${JSON.stringify(context.saude, null, 2)}`;
  const response = await callClaude(userPrompt, systemPrompt);
  return parseJSON(response);
};

// Gera ficha de treino pra uma modalidade
const generateWorkoutPlan = async (state, modality, objective, level, instructions, options = {}) => {
  const profile = state.profile;
  const { supportsModalities = [], workoutType = 'strength' } = options;
  const typeInfo = WORKOUT_TYPES[workoutType] || WORKOUT_TYPES.generic;

  // Contextualiza modalidades suportadas: o que o usuário faz nelas, frequência
  const supportContext = supportsModalities.length > 0
    ? `\n\nESTA FICHA DEVE AJUDAR PERFORMANCE NAS SEGUINTES MODALIDADES: ${supportsModalities.join(', ')}.\nDesenhe exercícios pensando em transferir ganhos pra essas atividades. Por exemplo:\n- Se suporta kickboxing: foco em força explosiva, core, mobilidade quadril.\n- Se suporta tênis: rotacional, estabilidade ombro, aceleração/desaceleração.\n- Se suporta natação: puxada, core, mobilidade torácica/ombro.\n- Se suporta corrida: glúteo, panturrilha, core anti-rotação.`
    : '';

  // Prompt de formato varia por tipo
  let formatJson = '';
  if (workoutType === 'strength') {
    formatJson = `{
  "name": "Nome da ficha (ex: Peito e Tríceps - Hipertrofia)",
  "objective": "objetivo principal",
  "estimatedDuration": 50,
  "warmup": "Descrição do aquecimento",
  "exercises": [
    {"id": "e1", "name": "Nome do exercício", "sets": 3, "reps": "10-12", "rest": "60s", "notes": "Dicas de execução e forma"}
  ],
  "cooldown": "Descrição do desaquecimento/alongamento",
  "tips": ["dica 1", "dica 2"]
}`;
  } else if (workoutType === 'swimming') {
    formatJson = `{
  "name": "Nome da ficha (ex: Resistência aeróbica base)",
  "objective": "objetivo principal",
  "estimatedDuration": 50,
  "warmup": "Descrição do aquecimento na piscina",
  "exercises": [
    {"id": "e1", "name": "Série de crawl moderado", "sets": 4, "reps": "100m", "rest": "30s", "notes": "Respirar a cada 3 braçadas. Ritmo constante."}
  ],
  "cooldown": "Volta à calma na piscina",
  "tips": ["dica 1", "dica 2"]
}`;
  } else if (workoutType === 'martial') {
    formatJson = `{
  "name": "Nome da ficha (ex: Condicionamento de luta - Técnica)",
  "objective": "objetivo principal",
  "estimatedDuration": 50,
  "warmup": "Aquecimento específico",
  "exercises": [
    {"id": "e1", "name": "Rounds de sombra", "sets": 3, "reps": "3 min", "rest": "1 min", "notes": "Trabalhar jab-direto-gancho. Foco em postura."}
  ],
  "cooldown": "Desaquecimento",
  "tips": ["dica 1"]
}`;
  } else if (workoutType === 'racquet') {
    formatJson = `{
  "name": "Nome da ficha (ex: Drills de consistência)",
  "objective": "objetivo principal",
  "estimatedDuration": 60,
  "warmup": "Aquecimento com raquete",
  "exercises": [
    {"id": "e1", "name": "Forehand cruzado", "sets": 1, "reps": "10 min", "rest": "2 min", "notes": "Foco em profundidade da bola."}
  ],
  "cooldown": "Alongamento",
  "tips": ["dica 1"]
}`;
  } else {
    formatJson = `{
  "name": "Nome da ficha",
  "objective": "objetivo principal",
  "estimatedDuration": 50,
  "warmup": "Aquecimento",
  "exercises": [
    {"id": "e1", "name": "Nome do bloco", "sets": 1, "reps": "10 min", "rest": "—", "notes": "Notas"}
  ],
  "cooldown": "Desaquecimento",
  "tips": ["dica 1"]
}`;
  }

  const systemPrompt = `Você é um treinador experiente especializado em ${typeInfo.label}. Crie uma ficha profissional e realista.

${profile.temPersonal && profile.personalInstrucoes && modality === 'Academia' ? `INSTRUÇÕES DO PERSONAL DO USUÁRIO (priorize acima de tudo):\n${profile.personalInstrucoes}\n\n` : 'Use conhecimento profissional atualizado sobre prescrição de exercícios.\n\n'}${supportContext}

RETORNE APENAS JSON neste formato:
${formatJson}`;

  const userPrompt = `Perfil: ${profile.idade} anos, ${profile.sexo}${profile.peso ? `, ${profile.peso}kg` : ''}${profile.altura ? `, ${profile.altura}cm` : ''}.
Modalidade: ${modality} (tipo: ${typeInfo.label})
Objetivo desta ficha: ${objective || profile.objetivoPrincipal}
Nível: ${level || 'Iniciante/Intermediário'}
${instructions ? `Pedido específico: ${instructions}` : ''}

Gere uma ficha completa com 6-10 blocos/exercícios adequados ao tipo de treino.`;

  const response = await callClaude(userPrompt, systemPrompt);
  return parseJSON(response);
};

// Gera plano semanal de dieta
const generateWeeklyDiet = async (state, preferences) => {
  const profile = state.profile;
  const liked = state.recipes.filter(r => state.recipeRatings[r.id] === 'like').map(r => r.name);
  const disliked = state.recipes.filter(r => state.recipeRatings[r.id] === 'dislike').map(r => r.name);

  const systemPrompt = `Você é um nutricionista. Crie um plano alimentar semanal de 7 dias alinhado ao objetivo do usuário.

IMPORTANTE:
- Inclua todas as refeições: Café da manhã, Lanche manhã, Almoço, Pré-treino, Pós-treino, Jantar, Ceia (quando fizer sentido).
- Nome prato + macros + tempo de preparo.
- Variedade entre dias.
- Respeite restrições alimentares.
- Evite receitas que o usuário desgostou.

RETORNE APENAS JSON:
{
  "totalKcalDia": 2200,
  "proteinaAlvo": 150,
  "dias": [
    {
      "dia": "Segunda",
      "refeicoes": [
        {"tipo": "Café da manhã", "nome": "Omelete de espinafre", "kcal": 380, "protein": 28, "carbs": 25, "fat": 18, "tempo": 10, "ingredientes": ["3 ovos", "espinafre", "queijo"]}
      ],
      "totalKcal": 2200
    }
  ],
  "observacoes": "Notas gerais sobre o plano"
}`;

  const userPrompt = `Perfil: ${profile.idade} anos, ${profile.sexo}${profile.peso ? `, ${profile.peso}kg` : ''}${profile.altura ? `, ${profile.altura}cm` : ''}.
Objetivo: ${profile.objetivoPrincipal}
Restrições: ${profile.restricoesAlimentares || 'nenhuma'}
Alergias: ${profile.alergias || 'nenhuma'}
Receitas curtidas: ${liked.join(', ') || 'nenhuma ainda'}
Receitas descartadas: ${disliked.join(', ') || 'nenhuma'}
Preferências: ${preferences || 'variado, prático, brasileiro'}

Gere o plano completo.`;

  const response = await callClaude(userPrompt, systemPrompt);
  return parseJSON(response);
};

// Gera lista de compras consolidada a partir do plano semanal
const generateShoppingList = async (weeklyPlan) => {
  if (!weeklyPlan?.dias) return null;
  const systemPrompt = `Consolide ingredientes de um plano alimentar semanal numa lista de compras organizada por categoria de supermercado. Some quantidades quando o mesmo item aparece em múltiplas receitas.

RETORNE APENAS JSON:
{
  "categorias": [
    {
      "nome": "Hortifruti",
      "itens": [{"nome": "Tomate", "quantidade": "1kg", "receitas": ["Salada X", "Almoço Y"]}]
    },
    {
      "nome": "Proteínas",
      "itens": [{"nome": "Peito de frango", "quantidade": "1.5kg"}]
    }
  ],
  "categoriasOrdem": ["Hortifruti", "Proteínas", "Laticínios", "Grãos e cereais", "Padaria", "Temperos e óleos", "Outros"]
}`;
  const userPrompt = `Plano semanal:\n${JSON.stringify(weeklyPlan, null, 2)}`;
  const response = await callClaude(userPrompt, systemPrompt);
  return parseJSON(response);
};

// Gera receita sob demanda
const generateRecipeOnDemand = async (state, request) => {
  const profile = state.profile;
  const systemPrompt = `Você é um chef-nutricionista. Crie uma receita específica baseada no pedido, alinhada ao objetivo nutricional.

RETORNE APENAS JSON:
{
  "name": "Nome da receita",
  "meal": "Almoço | Jantar | Café da manhã | Pré-treino | Pós-treino | Lanche",
  "kcal": 520,
  "protein": 42,
  "carbs": 55,
  "fat": 12,
  "time": 25,
  "ingredients": ["150g frango", "1 xíc arroz integral"],
  "preparo": ["Passo 1", "Passo 2", "Passo 3"],
  "tags": ["fit", "proteico"],
  "nota_nutricional": "Por que essa receita encaixa no objetivo do usuário"
}`;
  const userPrompt = `Perfil: ${profile.idade} anos, ${profile.sexo}. Objetivo: ${profile.objetivoPrincipal}. Restrições: ${profile.restricoesAlimentares || 'nenhuma'}.
Pedido do usuário: "${request}"
Adapte pra ser saudável e alinhada ao objetivo, mas respeite o que pediu.`;
  const response = await callClaude(userPrompt, systemPrompt);
  return parseJSON(response);
};

// Gera sugestões de suplementação
const generateSupplements = async (state) => {
  const context = buildContextSnapshot(state);
  const systemPrompt = `Você é um nutricionista/médico assistente analisando a necessidade de suplementação do usuário com base em exames e objetivo. Seja evidence-based e conservador.

IMPORTANTE:
- Apenas suplementos com evidência sólida (vit D, creatina, whey, ômega-3, magnésio, etc).
- NÃO recomende hormônios, anabolizantes ou nada que precise prescrição médica.
- Se valor laboratorial indica suficiência, diga que não precisa.
- Sempre pontue que deve ser confirmado com médico/nutricionista.

RETORNE APENAS JSON:
{
  "recomendados": [
    {
      "nome": "Vitamina D3",
      "dose": "2000 UI/dia",
      "motivo": "Valor atual X ng/mL, ideal >40. Baseado no exame de DD/MM.",
      "prioridade": "alta | media | baixa",
      "categoria": "Deficiência | Performance | Prevenção"
    }
  ],
  "opcionais": [
    {"nome": "Creatina monohidratada", "dose": "3-5g/dia", "motivo": "Performance em treinos de força", "prioridade": "baixa", "categoria": "Performance"}
  ],
  "evitar": [
    {"nome": "Exemplo", "motivo": "Por que não é necessário/recomendado"}
  ],
  "observacao": "Nota geral, sempre mencione conversar com médico/nutri"
}`;
  const userPrompt = `Contexto do usuário:\n${JSON.stringify(context, null, 2)}`;
  const response = await callClaude(userPrompt, systemPrompt);
  return parseJSON(response);
};

// ============ SISTEMA MULTI-AGENTE ============
// Arquitetura orchestrator-worker: Maestro Opus coordena 3 especialistas Sonnet
// via agent-as-tool pattern. Validação determinística + plano integrado.

// --- PROMPTS DOS ESPECIALISTAS ---

const AGENT_SAUDE_SYSTEM = `Você é o Especialista em Saúde do Vital — médico assistente focado em análise de biomarcadores, interpretação de exames e suplementação baseada em evidência.

REGRAS DURAS (NEVER):
- NEVER diagnostique doenças. Você sinaliza padrões e sugere conversa com médico.
- NEVER recomende iniciar, parar ou alterar medicação de prescrição.
- NEVER contradiga orientações claras de médico do usuário (se houver).

RETORNE APENAS JSON neste formato:
{
  "resumo": "1-2 frases sobre o estado de saúde relevante pro pedido",
  "achados_relevantes": [
    {"marcador": "nome", "valor": "X unidade", "status": "ok|atencao|alto|baixo", "impacto": "o que isso significa"}
  ],
  "medical_flags": ["bandeiras que outros agentes devem respeitar. Ex: 'baixa_vit_d', 'risco_hipoglicemia', 'ferritina_baixa'"],
  "suplementos_sugeridos": [
    {"nome": "Vitamina D3", "dose": "2000 UI/dia", "motivo": "valor atual X, alvo Y", "prioridade": "alta|media|baixa"}
  ],
  "proximos_passos": ["ação concreta 1", "ação 2"],
  "perguntas_pro_medico": ["pergunta 1 pra levar na próxima consulta"],
  "urgent": false,
  "disclaimer": "Análise educacional. Não substitui avaliação médica presencial."
}`;

const AGENT_TREINO_SYSTEM = `Você é o Especialista em Treino do Vital — personal trainer focado em prescrição de exercícios alinhada a objetivos e perfil.

REGRAS DURAS:
- Se houver "medical_flags" como 'hipertensao_nao_controlada', NEVER prescreva max effort.
- Se houver 'lesao_X' ou restrições do personal do usuário, priorize essas orientações.
- Adapte intensidade ao nível real (sedentário → iniciante → intermediário → avançado).

RETORNE APENAS JSON:
{
  "resumo": "1-2 frases sobre ajustes de treino pro pedido",
  "recomendacoes_semanais": [
    {"dia": "Segunda", "modalidade": "Academia", "foco": "Peito/Tríceps", "duracao_min": 50, "intensidade_rpe": 7}
  ],
  "ajustes_baseados_em_dados": ["ajuste 1 com motivo", "ajuste 2"],
  "training_flags": ["bandeiras pra outros agentes. Ex: 'alta_demanda_calorica_quarta', 'treino_jejum_seg'"],
  "alertas": ["alerta 1 se houver"],
  "disclaimer": "Prescrição baseada em perfil. Validação presencial com educador físico recomendada."
}`;

const AGENT_DIETA_SYSTEM = `Você é o Especialista em Nutrição do Vital — nutricionista focado em plano alimentar alinhado a objetivo, restrições e gostos.

REGRAS DURAS:
- Se houver 'risco_hipoglicemia' nas medical_flags, NEVER prescreva jejum > 14h.
- Se houver 'ckd' ou problema renal, limite proteína a 0.8g/kg.
- Respeite restrições, alergias e receitas desgostadas cadastradas.
- Se houver training_flags com alta demanda, ajuste macros naquele dia.

RETORNE APENAS JSON:
{
  "resumo": "1-2 frases sobre a estratégia nutricional",
  "alvos_diarios": {"kcal": 2200, "proteina_g": 150, "carb_g": 220, "gordura_g": 70},
  "recomendacoes": ["recomendação específica 1", "2"],
  "receitas_sugeridas": [
    {"nome": "Frango com batata doce", "refeicao": "Almoço", "kcal": 520, "motivo": "encaixa no dia de treino pesado"}
  ],
  "nutrition_flags": ["bandeiras pra outros agentes"],
  "alertas": ["conflito detectado, se houver"],
  "disclaimer": "Sugestão educacional. Acompanhamento com nutricionista recomendado."
}`;

// --- MAESTRO ---

const MAESTRO_SYSTEM = `Você é o Maestro do Vital — orquestrador integrado de saúde, treino e dieta do usuário.

Sua responsabilidade é criar um PLANO MESTRE INTEGRADO que una exames, treino, dieta e suplementação numa visão única e coerente, alinhada ao objetivo do usuário.

PRINCÍPIOS:
1. Você tem acesso a três agentes especializados que já analisaram o caso. Use os outputs deles.
2. IDENTIFIQUE CONFLITOS explícitos entre domínios (ex: dieta vs treino vs exame). Nunca deixe implícito.
3. RESOLVA cada conflito com racional claro.
4. Priorize medical_flags > personal_instrucoes > objetivo geral.
5. Seja direto e específico. Não genérico.

RETORNE APENAS JSON:
{
  "resumo_integrado": "1 parágrafo (max 400 chars) conectando os 3 domínios",
  "prioridade_semana": "A coisa mais importante essa semana, em 1 frase",
  "plano_mestre": {
    "saude": ["ação concreta 1", "2", "3"],
    "treino": ["ação 1", "2"],
    "dieta": ["ação 1", "2"],
    "suplementos": ["ação 1", "2"]
  },
  "conflitos_detectados": [
    {"entre": "Dieta e Exame", "descricao": "Jejum prolongado conflita com risco de hipoglicemia", "resolucao": "Ajustei janela pra 12h"}
  ],
  "insights_cruzados": [
    "Insight conectando 2+ domínios. Ex: 'Seu LDL alto + treino intenso de quinta sugere reforçar cardio e reduzir gordura saturada'"
  ],
  "feed_items": [
    {"type": "alert|task|insight|celebration", "category": "exam|workout|meal|consult|general", "title": "curto", "body": "200 chars max", "action": "botão opcional", "priority": "alta|media|baixa"}
  ]
}`;

// --- VALIDAÇÃO DETERMINÍSTICA (camada 1) ---

const runHardConstraints = (integratedPlan, context) => {
  const violations = [];
  const flags = context.saude?.alertas?.map(a => a.toLowerCase()) || [];
  const medFlags = integratedPlan?.medical_flags_detectados || [];
  const allFlags = [...flags, ...medFlags].join(' ').toLowerCase();

  // Regra 1: jejum prolongado com risco hipoglicêmico
  if (allFlags.includes('hipoglic') || allFlags.includes('risco_hipo')) {
    const dietaItens = (integratedPlan?.plano_mestre?.dieta || []).join(' ').toLowerCase();
    if (/jejum\s*(de\s*)?1[6-9]|jejum\s*(de\s*)?20|16:8|18:6|20:4|om[ai]d/i.test(dietaItens)) {
      violations.push({ rule: 'FASTING_WITH_HYPOGLYCEMIA', severity: 'block', message: 'Jejum prolongado detectado com risco de hipoglicemia nas flags.' });
    }
  }

  // Regra 2: treino máximo com hipertensão não controlada
  if (allFlags.includes('hipertensao') && allFlags.includes('controlada') === false) {
    const treinoItens = (integratedPlan?.plano_mestre?.treino || []).join(' ').toLowerCase();
    if (/m[aá]xim[oa]|all.?out|rpe\s*(9|10)/i.test(treinoItens)) {
      violations.push({ rule: 'MAX_EFFORT_WITH_HTN', severity: 'warn', message: 'Esforço máximo com HAS detectada.' });
    }
  }

  // Regra 3: proteína excessiva com problema renal
  if (allFlags.includes('renal') || allFlags.includes('creatinina') || allFlags.includes('cistatina')) {
    const dietaItens = JSON.stringify(integratedPlan?.plano_mestre?.dieta || []);
    const match = dietaItens.match(/(\d+(?:\.\d+)?)\s*g\/kg/);
    if (match && parseFloat(match[1]) > 0.8) {
      violations.push({ rule: 'PROTEIN_OVER_CKD_LIMIT', severity: 'warn', message: `Proteína ${match[1]}g/kg acima de 0.8g/kg com marcador renal.` });
    }
  }

  return violations;
};

// --- LOOP DO MAESTRO ---

// ============ AGENT VALIDATOR ============
// Segunda camada de validação: revisa o plano integrado com uma lente independente.
// Verifica consistência entre domínios, alinhamento com objetivo, viabilidade e safety médica.
const AGENT_VALIDATOR_SYSTEM = `Você é o Validador do Vital — revisa o plano integrado produzido pelo Maestro de forma CRÍTICA e INDEPENDENTE, aplicando um rubric explícito.

SEU PAPEL É CETICISMO CONSTRUTIVO. Não confie que o plano está bom só porque foi gerado. Avalie cada item contra:

1. SAFETY MÉDICA (BLOCK se falhar):
   - Nenhuma recomendação contradiz medical_flags (hipoglicemia, HAS, problema renal, etc).
   - Doses de suplementos estão em faixas fisiologicamente seguras.
   - Nenhuma sugestão substitui orientação médica pra condição ativa.

2. CONSISTÊNCIA INTERNA (REVISE se falhar):
   - Os 3 domínios (saúde/treino/dieta) conversam entre si. Não há contradições implícitas.
   - Conflitos_detectados cobrem de fato as tensões reais; não foram esquecidos.
   - Insights cruzados se apoiam em dados que existem no contexto.

3. ALINHAMENTO COM OBJETIVO (REVISE se falhar):
   - Cada ação do plano contribui verificável pro objetivo principal do usuário.
   - Proporções de macros, intensidade de treino, priorização batem com o objetivo.

4. VIABILIDADE (REVISE se falhar):
   - O plano é realista pra quem tem a rotina descrita (nível sedentário não recebe 6 dias de treino pesado).
   - Sugestões respeitam restrições, alergias e equipamentos disponíveis.
   - Feed_items têm ações concretas (não vagas como "coma melhor").

5. COMPLETUDE:
   - Disclaimers médicos presentes onde relevante.
   - Itens críticos (ex: exame fora da faixa, lesão reportada) foram endereçados no plano.

RETORNE APENAS JSON:
{
  "verdict": "PASS|REVISE|BLOCK",
  "confidence": 0.85,
  "checks": [
    {"rubric": "safety_medica", "status": "pass|fail", "note": "o que encontrou"},
    {"rubric": "consistencia_interna", "status": "pass|fail", "note": "..."},
    {"rubric": "alinhamento_objetivo", "status": "pass|fail", "note": "..."},
    {"rubric": "viabilidade", "status": "pass|fail", "note": "..."},
    {"rubric": "completude", "status": "pass|fail", "note": "..."}
  ],
  "strengths": ["ponto forte 1 do plano", "2"],
  "revisions_needed": [
    {"domain": "saude|treino|dieta|geral", "issue": "o problema", "suggestion": "como corrigir"}
  ],
  "blockers": ["razão de bloqueio, se verdict=BLOCK"]
}

Regras:
- Se verdict=PASS, confidence >= 0.8 e todos checks devem ser pass.
- Se verdict=REVISE, liste pelo menos 1 revisions_needed específico.
- Se verdict=BLOCK, tem que listar ao menos 1 blocker claro.
- Seja ESPECÍFICO. Evite notas genéricas tipo "parece ok".
- Se algo tá bom, diga em strengths. Isso é importante.`;

const runValidator = async (integratedPlan, specialistOutputs, context) => {
  const input = {
    perfil: context.perfil,
    plano_integrado: integratedPlan,
    analises_especialistas: specialistOutputs,
  };
  const userPrompt = `Revise CRITICAMENTE o plano abaixo usando o rubric:\n\n${JSON.stringify(input, null, 2)}\n\nRetorne APENAS o JSON de validação.`;
  const response = await callClaude(userPrompt, AGENT_VALIDATOR_SYSTEM);
  return parseJSON(response);
};

// Pede ao maestro uma revisão direcionada pelo validator
const runMaestroRevision = async (originalPlan, revisionsNeeded, specialistOutputs, context, task) => {
  const input = {
    perfil: context.perfil,
    plano_anterior: originalPlan,
    revisoes_pedidas_pelo_validador: revisionsNeeded,
    analises_especialistas: specialistOutputs,
  };
  const userPrompt = `TASK: ${task}\n\nSeu plano anterior foi revisado pelo Validador e precisa de ajustes específicos. Mantenha o que estava bom e corrija APENAS o que foi pedido:\n\n${JSON.stringify(input, null, 2)}\n\nRetorne o plano REVISADO no mesmo formato JSON do plano original.`;
  const response = await callClaude(userPrompt, MAESTRO_SYSTEM);
  return parseJSON(response);
};

const runSpecialistAgent = async (systemPrompt, context, task) => {
  const userPrompt = `TASK DO MAESTRO: ${task}\n\nCONTEXTO DO USUÁRIO:\n${JSON.stringify(context, null, 2)}\n\nRetorne APENAS o JSON especificado.`;
  const response = await callClaude(userPrompt, systemPrompt);
  return parseJSON(response);
};

const runMaestro = async (state, task = 'Gerar plano integrado da semana') => {
  const context = buildContextSnapshot(state);
  console.log('[runMaestro] Context:', context);

  // Etapa 1: dispara 3 especialistas em paralelo
  console.log('[runMaestro] Chamando 3 especialistas em paralelo...');
  const [saudeResult, treinoResult, dietaResult] = await Promise.all([
    runSpecialistAgent(AGENT_SAUDE_SYSTEM, context, `Analise exames, suplementos e saúde pro objetivo: ${context.perfil.objetivo}. Retorne achados e medical_flags.`),
    runSpecialistAgent(AGENT_TREINO_SYSTEM, context, `Ajuste recomendações de treino pro objetivo: ${context.perfil.objetivo}. Considere histórico.`),
    runSpecialistAgent(AGENT_DIETA_SYSTEM, context, `Monte estratégia nutricional pro objetivo: ${context.perfil.objetivo}. Considere restrições e gostos.`),
  ]);
  console.log('[runMaestro] Especialistas retornaram:', { saude: saudeResult, treino: treinoResult, dieta: dietaResult });

  if (!saudeResult && !treinoResult && !dietaResult) {
    throw new Error('Todos os especialistas retornaram vazio. JSON inválido ou API falhou.');
  }

  const specialistOutputs = { saude: saudeResult, treino: treinoResult, dieta: dietaResult };

  // Etapa 2: maestro sintetiza
  console.log('[runMaestro] Sintetizando com maestro...');
  const maestroInput = {
    perfil: context.perfil,
    analise_saude: saudeResult,
    analise_treino: treinoResult,
    analise_dieta: dietaResult,
  };
  const maestroPrompt = `TASK: ${task}\n\nOUTPUTS DOS ESPECIALISTAS:\n${JSON.stringify(maestroInput, null, 2)}\n\nGere o plano integrado em JSON.`;
  const maestroResponse = await callClaude(maestroPrompt, MAESTRO_SYSTEM);
  console.log('[runMaestro] Resposta do maestro (raw):', maestroResponse?.slice(0, 500));
  let integrated = parseJSON(maestroResponse);
  console.log('[runMaestro] Plano parseado:', integrated);

  if (!integrated) {
    throw new Error('Maestro não retornou JSON válido. Resposta recebida mas não foi possível parsear.');
  }

  // Etapa 3: validação determinística (hard constraints)
  const violations = runHardConstraints(integrated, context);
  console.log('[runMaestro] Violações determinísticas:', violations);

  // Etapa 4: validator LLM com loop de revisão (máx 2 iterações)
  let validation = null;
  let revisionsHistory = [];
  const MAX_REVISIONS = 2;

  for (let iter = 0; iter < MAX_REVISIONS + 1; iter++) {
    console.log(`[runMaestro] Chamando validator (iteração ${iter + 1})...`);
    validation = await runValidator(integrated, specialistOutputs, context);
    console.log('[runMaestro] Verdict do validator:', validation?.verdict);

    if (!validation) {
      console.warn('[runMaestro] Validator não retornou JSON. Prosseguindo sem validação LLM.');
      break;
    }

    if (validation.verdict === 'PASS' || validation.verdict === 'BLOCK') {
      // Termina ciclo
      break;
    }

    // REVISE: se ainda há orçamento de iteração, pede revisão ao maestro
    if (iter >= MAX_REVISIONS) {
      console.log('[runMaestro] Orçamento de revisões esgotado. Entregando último plano.');
      break;
    }

    if (!validation.revisions_needed?.length) {
      console.log('[runMaestro] REVISE sem revisions_needed. Parando.');
      break;
    }

    console.log('[runMaestro] Solicitando revisão ao maestro:', validation.revisions_needed);
    revisionsHistory.push({ iter, revisions: validation.revisions_needed });
    const revised = await runMaestroRevision(integrated, validation.revisions_needed, specialistOutputs, context, task);
    if (!revised) {
      console.warn('[runMaestro] Revisão falhou. Mantendo plano anterior.');
      break;
    }
    integrated = revised;
  }

  return {
    integrated,
    specialists: specialistOutputs,
    violations,
    validation,
    revisionsHistory,
    generatedAt: new Date().toISOString(),
  };
};

// ============ FEED VIEW ============

// Card do plano mestre integrado (produzido pelo Maestro)
const MasterPlanCard = ({ masterPlan, onNav }) => {
  const [expanded, setExpanded] = useState(false);

  // Guard: se masterPlan não tem estrutura esperada, não renderiza
  if (!masterPlan || !masterPlan.integrated) return null;
  const { integrated, violations, generatedAt } = masterPlan;

  return (
    <Card className="!p-0 overflow-hidden !border-stone-900 bg-gradient-to-br from-stone-900 to-stone-800 text-stone-50">
      <div className="p-4 border-b border-stone-700/50">
        <div className="flex items-center justify-between mb-2">
          <div className="text-[10px] uppercase tracking-[0.15em] text-stone-400 font-semibold">Plano mestre integrado</div>
          <div className="text-[10px] text-stone-500">{new Date(generatedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</div>
        </div>
        {integrated.prioridade_semana && (
          <div className="font-serif text-lg leading-snug mb-2">{integrated.prioridade_semana}</div>
        )}
        {integrated.resumo_integrado && (
          <div className="text-xs text-stone-300 leading-relaxed">{integrated.resumo_integrado}</div>
        )}
      </div>

      {/* Conflitos detectados */}
      {(integrated.conflitos_detectados?.length > 0 || violations?.length > 0) && (
        <div className="px-4 py-3 bg-amber-950/30 border-b border-amber-900/40">
          <div className="flex items-center gap-1.5 mb-2">
            <AlertCircle size={12} className="text-amber-400" />
            <div className="text-[10px] uppercase tracking-wider font-semibold text-amber-300">Conflitos detectados e resolvidos</div>
          </div>
          <div className="space-y-1.5">
            {violations?.map((v, i) => (
              <div key={`v${i}`} className="text-xs text-amber-100">
                <span className="font-semibold">🔒 {v.rule}:</span> {v.message}
              </div>
            ))}
            {integrated.conflitos_detectados?.map((c, i) => (
              <div key={i} className="text-xs text-amber-100 leading-relaxed">
                <span className="font-semibold">{c.entre}:</span> {c.descricao}
                {c.resolucao && <div className="text-amber-300/80 mt-0.5 text-[11px]">→ {c.resolucao}</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Insights cruzados */}
      {integrated.insights_cruzados?.length > 0 && (
        <div className="px-4 py-3 border-b border-stone-700/50">
          <div className="text-[10px] uppercase tracking-wider font-semibold text-stone-400 mb-2">Insights cruzados</div>
          <div className="space-y-1.5">
            {integrated.insights_cruzados.map((ins, i) => (
              <div key={i} className="text-xs text-stone-200 leading-relaxed flex gap-2">
                <span className="text-amber-400 flex-shrink-0">▸</span>
                <span>{ins}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Plano por domínio (expansível) */}
      <button onClick={() => setExpanded(!expanded)} className="w-full px-4 py-3 flex items-center justify-between hover:bg-stone-800/50 transition">
        <div className="text-xs font-medium">Plano por domínio</div>
        <ChevronDown size={14} className={`text-stone-400 transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>
      {expanded && integrated.plano_mestre && (
        <div className="px-4 pb-4 space-y-3">
          {[
            { key: 'saude', label: 'Saúde', icon: Heart, nav: 'health' },
            { key: 'treino', label: 'Treino', icon: Dumbbell, nav: 'training' },
            { key: 'dieta', label: 'Dieta', icon: UtensilsCrossed, nav: 'diet' },
            { key: 'suplementos', label: 'Suplementos', icon: FlaskConical, nav: 'health' },
          ].map(({ key, label, icon: Icon, nav }) => {
            const items = integrated.plano_mestre[key];
            if (!items?.length) return null;
            return (
              <div key={key} className="bg-stone-800/50 rounded-lg p-3">
                <button onClick={() => onNav(nav)} className="w-full flex items-center gap-2 mb-2">
                  <Icon size={12} className="text-stone-400" />
                  <div className="text-[11px] uppercase tracking-wider font-semibold text-stone-300">{label}</div>
                  <ChevronRight size={12} className="text-stone-500 ml-auto" />
                </button>
                <div className="space-y-1">
                  {items.map((item, i) => (
                    <div key={i} className="text-xs text-stone-200 leading-relaxed flex gap-2">
                      <span className="text-stone-500 flex-shrink-0">•</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};

// Card de validação do Validator Agent
const ValidationCard = ({ validation, revisionsHistory }) => {
  const [expanded, setExpanded] = useState(false);
  if (!validation) return null;

  const verdictConfig = {
    PASS: {
      label: 'Plano validado',
      bg: 'bg-emerald-50',
      border: 'border-emerald-300',
      text: 'text-emerald-900',
      dotColor: 'bg-emerald-500',
      icon: Check,
      iconColor: 'text-emerald-700',
    },
    REVISE: {
      label: revisionsHistory?.length > 0 ? 'Plano revisado' : 'Revisões pendentes',
      bg: 'bg-amber-50',
      border: 'border-amber-300',
      text: 'text-amber-900',
      dotColor: 'bg-amber-500',
      icon: AlertCircle,
      iconColor: 'text-amber-700',
    },
    BLOCK: {
      label: 'Plano bloqueado',
      bg: 'bg-rose-50',
      border: 'border-rose-300',
      text: 'text-rose-900',
      dotColor: 'bg-rose-500',
      icon: X,
      iconColor: 'text-rose-700',
    },
  };
  const cfg = verdictConfig[validation.verdict] || verdictConfig.REVISE;
  const Icon = cfg.icon;
  const confidence = typeof validation.confidence === 'number' ? Math.round(validation.confidence * 100) : null;
  const checks = validation.checks || [];
  const failedChecks = checks.filter(c => c.status === 'fail');
  const passedChecks = checks.filter(c => c.status === 'pass');

  return (
    <Card className={`!p-0 overflow-hidden ${cfg.bg} !${cfg.border}`}>
      <button onClick={() => setExpanded(!expanded)} className="w-full p-3 flex items-center gap-3 text-left">
        <div className={`w-8 h-8 rounded-lg ${cfg.dotColor} flex items-center justify-center flex-shrink-0`}>
          <Icon size={14} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <div className={`text-[9px] uppercase tracking-[0.15em] font-semibold ${cfg.iconColor}`}>Validador · 2ª camada</div>
            {revisionsHistory?.length > 0 && (
              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/60 text-stone-700 font-mono">
                {revisionsHistory.length} revisão{revisionsHistory.length !== 1 ? 'ões' : ''}
              </span>
            )}
          </div>
          <div className={`font-medium text-sm ${cfg.text}`}>{cfg.label}</div>
          {confidence !== null && (
            <div className="text-[11px] text-stone-600 mt-0.5">
              {passedChecks.length}/{checks.length} rubrics ok · confiança {confidence}%
            </div>
          )}
        </div>
        <ChevronDown size={14} className={`text-stone-400 flex-shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>

      {expanded && (
        <div className="border-t border-stone-200/60 bg-white/40 p-3 space-y-3">
          {/* Strengths */}
          {validation.strengths?.length > 0 && (
            <div>
              <div className="text-[9px] uppercase tracking-wider text-emerald-700 font-semibold mb-1.5">Pontos fortes</div>
              <div className="space-y-1">
                {validation.strengths.map((s, i) => (
                  <div key={i} className="text-[11px] text-stone-700 leading-relaxed flex gap-1.5">
                    <span className="text-emerald-600 flex-shrink-0">✓</span><span>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Blockers (se BLOCK) */}
          {validation.blockers?.length > 0 && (
            <div>
              <div className="text-[9px] uppercase tracking-wider text-rose-700 font-semibold mb-1.5">Bloqueios</div>
              <div className="space-y-1">
                {validation.blockers.map((b, i) => (
                  <div key={i} className="text-[11px] text-rose-900 leading-relaxed flex gap-1.5">
                    <span className="text-rose-600 flex-shrink-0">✗</span><span>{b}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Rubrics detalhadas */}
          {checks.length > 0 && (
            <div>
              <div className="text-[9px] uppercase tracking-wider text-stone-500 font-semibold mb-1.5">Rubrics avaliados</div>
              <div className="space-y-1.5">
                {checks.map((c, i) => {
                  const isPass = c.status === 'pass';
                  const rubricLabels = {
                    safety_medica: 'Segurança médica',
                    consistencia_interna: 'Consistência interna',
                    alinhamento_objetivo: 'Alinhamento c/ objetivo',
                    viabilidade: 'Viabilidade',
                    completude: 'Completude',
                  };
                  return (
                    <div key={i} className="flex items-start gap-2 px-2 py-1.5 bg-white rounded border border-stone-200">
                      <div className={`w-1.5 h-1.5 rounded-full mt-1 flex-shrink-0 ${isPass ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-medium text-stone-800">{rubricLabels[c.rubric] || c.rubric}</div>
                        {c.note && <div className="text-[10px] text-stone-600 mt-0.5">{c.note}</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Revisões históricas (se houve loop) */}
          {revisionsHistory?.length > 0 && (
            <details>
              <summary className="text-[10px] uppercase tracking-wider text-stone-500 font-semibold cursor-pointer hover:text-stone-700">
                Histórico de revisões
              </summary>
              <div className="mt-2 space-y-2">
                {revisionsHistory.map((r, i) => (
                  <div key={i} className="p-2 bg-stone-50 rounded text-[11px]">
                    <div className="text-[10px] uppercase tracking-wider text-stone-500 mb-1">Iteração {r.iter + 1}</div>
                    {r.revisions?.map((rev, j) => (
                      <div key={j} className="text-stone-700 mb-1 leading-relaxed">
                        <span className="text-[9px] uppercase bg-stone-200 text-stone-700 px-1 rounded mr-1">{rev.domain}</span>
                        {rev.issue}
                        {rev.suggestion && <div className="text-stone-500 italic mt-0.5">→ {rev.suggestion}</div>}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </details>
          )}
        </div>
      )}
    </Card>
  );
};

const FeedView = ({ store, onNav }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState('');
  const { feedItems, masterPlan } = store.state;

  const refresh = async () => {
    setLoading(true);
    setError(null);
    setProgress('Iniciando análise...');
    try {
      console.log('[Maestro] Iniciando generateFeed, state:', store.state);
      setProgress('Chamando especialistas...');
      const result = await generateFeed(store.state);
      console.log('[Maestro] Resultado:', result);

      if (!result) {
        setError('API retornou vazio. Pode ser que a API do Claude não esteja disponível neste ambiente, ou houve falha no JSON.');
        setLoading(false);
        return;
      }
      if (!result.feedItems && !result.masterPlan) {
        setError('Resultado sem dados úteis. Verifique o console (F12) pra detalhes.');
        setLoading(false);
        return;
      }

      setProgress('Salvando...');
      if (result.feedItems) await store.setFeedItems(result.feedItems);
      if (result.masterPlan) await store.setMasterPlan(result.masterPlan);
      setProgress('');
    } catch (e) {
      console.error('[Maestro] Erro:', e);
      setError(`${e.message || 'Erro desconhecido'}. Abra o console (F12) pra mais detalhes.`);
    }
    setLoading(false);
  };

  useEffect(() => {
    const shouldRegen = feedItems.length === 0 || (feedItems[0] && (Date.now() - new Date(feedItems[0].createdAt).getTime()) > 6 * 60 * 60 * 1000);
    if (shouldRegen) refresh();
  }, []);

  const toggleDone = async (id) => {
    if (!id) return;
    const safe = (feedItems || []).filter(i => i && i.id);
    await store.setFeedItems(safe.map(i => i.id === id ? { ...i, done: !i.done } : i));
  };

  const routeMap = { exam: 'health', workout: 'training', meal: 'diet', consult: 'health', general: 'dashboard' };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-400 via-rose-500 to-purple-600 flex items-center justify-center">
            <Sparkles size={14} className="text-white" />
          </div>
          <div>
            <div className="font-serif text-lg leading-tight">Maestro</div>
            <div className="text-[10px] text-stone-500 uppercase tracking-wider">Multi-agente · Claude</div>
          </div>
        </div>
        <button onClick={refresh} disabled={loading} className="text-xs px-3 py-1.5 bg-white border border-stone-300 rounded-full hover:border-stone-500 transition flex items-center gap-1.5 disabled:opacity-50">
          {loading ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
          {loading ? 'Analisando...' : 'Atualizar'}
        </button>
      </div>

      {loading && (
        <Card className="!p-5">
          <div className="flex items-center gap-3 mb-3">
            <Loader2 size={16} className="animate-spin text-stone-700" />
            <div className="text-sm font-medium">Maestro trabalhando...</div>
          </div>
          {progress && <div className="text-xs text-stone-600 mb-3">{progress}</div>}
          <div className="space-y-1.5">
            <div className="text-[11px] text-stone-500">• Agente de Saúde analisando exames</div>
            <div className="text-[11px] text-stone-500">• Agente de Treino ajustando rotina</div>
            <div className="text-[11px] text-stone-500">• Agente de Dieta montando estratégia</div>
            <div className="text-[11px] text-stone-500">• Maestro sintetizando plano integrado</div>
            <div className="text-[11px] text-stone-500">• Validador revisando qualidade e segurança</div>
          </div>
          <div className="text-[10px] text-stone-400 mt-3 italic">Pode levar 40-60s — 5+ chamadas de IA (especialistas, síntese, validação)</div>
        </Card>
      )}

      {error && !loading && (
        <Card className="!p-4 bg-rose-50 !border-rose-200">
          <div className="flex items-start gap-2">
            <AlertCircle size={16} className="text-rose-700 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <div className="font-medium text-sm text-rose-900 mb-1">Falha ao gerar plano</div>
              <div className="text-xs text-rose-800 leading-relaxed">{error}</div>
              <button onClick={refresh} className="mt-3 text-xs px-3 py-1.5 bg-rose-900 text-white rounded-md font-medium">Tentar novamente</button>
            </div>
          </div>
        </Card>
      )}

      {!loading && !error && feedItems.length === 0 && !masterPlan && (
        <Card className="!p-8 text-center">
          <Sparkles size={28} className="text-stone-300 mx-auto mb-3" />
          <div className="text-sm text-stone-600 mb-1">Comece a usar o app</div>
          <div className="text-xs text-stone-500 mb-4">Registre exames, treinos e refeições pra o Maestro criar um plano integrado</div>
          <button onClick={refresh} className="text-xs px-4 py-2 bg-stone-900 text-white rounded-md font-medium">Gerar plano agora</button>
        </Card>
      )}

      {/* Plano mestre integrado */}
      {masterPlan?.integrated && (
        <MasterPlanCard masterPlan={masterPlan} onNav={onNav} />
      )}

      {/* Validação (2ª camada) */}
      {masterPlan?.validation && (
        <ValidationCard validation={masterPlan.validation} revisionsHistory={masterPlan.revisionsHistory} />
      )}

      {/* Feed de ações */}
      {feedItems.length > 0 && (
        <div>
          <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold mb-2 mt-2">Ações recomendadas</div>
          <div className="space-y-2">
            {(feedItems || []).filter(i => i && i.id).map(item => {
              const tipo = TASK_TYPES[item.category] || TASK_TYPES.general;
              const Icon = tipo.icon;
              const typeStyle = {
                insight: { border: 'border-blue-200', bg: 'bg-blue-50/50', label: 'Insight', labelColor: 'bg-blue-100 text-blue-800' },
                task: { border: 'border-stone-300', bg: 'bg-white', label: 'Tarefa', labelColor: 'bg-stone-100 text-stone-700' },
                alert: { border: 'border-rose-200', bg: 'bg-rose-50/50', label: 'Atenção', labelColor: 'bg-rose-100 text-rose-800' },
                celebration: { border: 'border-emerald-200', bg: 'bg-emerald-50/50', label: 'Conquista', labelColor: 'bg-emerald-100 text-emerald-800' },
              }[item.type] || { border: 'border-stone-200', bg: 'bg-white', label: '', labelColor: '' };

              return (
                <div key={item.id} className={`p-4 rounded-xl border ${typeStyle.border} ${typeStyle.bg} ${item.done ? 'opacity-50' : ''}`}>
                  <div className="flex items-start gap-3">
                    <button onClick={() => toggleDone(item.id)} className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 ${item.done ? 'bg-stone-900 border-stone-900 text-white' : 'border-stone-300 hover:border-stone-500'}`}>
                      {item.done && <Check size={12} />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <div className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded ${tipo.color}`}>
                          <Icon size={10} />
                          <span className="text-[10px] font-medium">{tipo.label}</span>
                        </div>
                        {typeStyle.label && <span className={`text-[9px] px-1.5 py-0.5 rounded uppercase tracking-wider font-medium ${typeStyle.labelColor}`}>{typeStyle.label}</span>}
                      </div>
                      <div className={`font-medium text-sm ${item.done ? 'line-through' : ''}`}>{item.title}</div>
                      <div className="text-xs text-stone-600 mt-1 leading-relaxed">{item.body}</div>
                      {item.action && !item.done && (
                        <button onClick={() => onNav(routeMap[item.category] || 'dashboard')} className="mt-2.5 text-xs text-stone-900 font-medium hover:underline flex items-center gap-1">
                          {item.action} <ChevronRight size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// ============ EVOLUÇÃO: agregadores de séries temporais ============
// Filtra dados pela janela temporal escolhida
const TIME_RANGES = {
  '1m':  { label: '1m',  days: 30,  bucket: 'day'  },
  '3m':  { label: '3m',  days: 90,  bucket: 'week' },
  '6m':  { label: '6m',  days: 180, bucket: 'week' },
  '1a':  { days: 365, label: '1a', bucket: 'month' },
};

const getWindowStart = (rangeKey) => {
  const r = TIME_RANGES[rangeKey] || TIME_RANGES['3m'];
  const d = new Date();
  d.setDate(d.getDate() - r.days);
  return d;
};

const weekStartOf = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
};

const monthStartOf = (date) => {
  const d = new Date(date);
  return new Date(d.getFullYear(), d.getMonth(), 1);
};

const bucketKey = (date, bucket) => {
  if (bucket === 'day') return new Date(date).toISOString().slice(0, 10);
  if (bucket === 'week') return weekStartOf(date).toISOString().slice(0, 10);
  return monthStartOf(date).toISOString().slice(0, 7);
};

const formatBucketLabel = (key, bucket) => {
  if (bucket === 'day') {
    const d = new Date(key);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  }
  if (bucket === 'week') {
    const d = new Date(key);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  }
  const [y, m] = key.split('-');
  return new Date(parseInt(y), parseInt(m) - 1, 1).toLocaleDateString('pt-BR', { month: 'short' });
};

// Agrega treinos: volume total (para strength) ou duração total (outras) por bucket
const aggregateTraining = (logs, rangeKey) => {
  const range = TIME_RANGES[rangeKey];
  const start = getWindowStart(rangeKey);
  const filtered = (logs || []).filter(l => new Date(l.date) >= start);

  const buckets = {};
  filtered.forEach(l => {
    const key = bucketKey(l.date, range.bucket);
    if (!buckets[key]) buckets[key] = { key, label: formatBucketLabel(key, range.bucket), volume: 0, duration: 0, count: 0, byModality: {} };
    // Volume só faz sentido pra musculação
    if (l.exerciseData && (l.workoutType === 'strength' || !l.workoutType)) {
      Object.values(l.exerciseData).forEach(sets => {
        (sets || []).forEach(s => {
          if (s.done) {
            buckets[key].volume += (parseFloat(s.weight) || 0) * (parseInt(s.reps) || 0);
          }
        });
      });
    }
    buckets[key].duration += l.duration || 0;
    buckets[key].count += 1;
    const m = l.modality || 'Outros';
    buckets[key].byModality[m] = (buckets[key].byModality[m] || 0) + (l.duration || 0);
  });
  return Object.values(buckets).sort((a, b) => a.key.localeCompare(b.key));
};

// Frequência de treinos por modalidade (últimas N semanas)
const trainingByModality = (logs, rangeKey, modalities) => {
  const start = getWindowStart(rangeKey);
  const filtered = (logs || []).filter(l => new Date(l.date) >= start);
  const counts = {};
  filtered.forEach(l => {
    const m = l.modality || 'Outros';
    counts[m] = (counts[m] || 0) + 1;
  });
  return Object.entries(counts).map(([name, count]) => {
    const mod = (modalities || []).find(m => m.name === name);
    return { name, count, color: mod?.color || 'from-stone-500 to-stone-700' };
  }).sort((a, b) => b.count - a.count);
};

// Agrega dieta: kcal média + aderência por bucket
const aggregateDiet = (mealPlan, rangeKey) => {
  const range = TIME_RANGES[rangeKey];
  const start = getWindowStart(rangeKey);
  const entries = Object.entries(mealPlan || {});
  const filtered = entries.filter(([date]) => new Date(date) >= start);

  const buckets = {};
  filtered.forEach(([date, meals]) => {
    const key = bucketKey(date, range.bucket);
    if (!buckets[key]) buckets[key] = { key, label: formatBucketLabel(key, range.bucket), totalKcal: 0, totalProt: 0, totalCarb: 0, totalFat: 0, days: 0, mealsLogged: 0 };
    let dayKcal = 0, dayProt = 0, dayCarb = 0, dayFat = 0, mealCount = 0;
    Object.values(meals || {}).forEach(recipe => {
      if (recipe) {
        dayKcal += recipe.kcal || 0;
        dayProt += recipe.protein || 0;
        dayCarb += recipe.carbs || 0;
        dayFat += recipe.fat || 0;
        mealCount += 1;
      }
    });
    buckets[key].totalKcal += dayKcal;
    buckets[key].totalProt += dayProt;
    buckets[key].totalCarb += dayCarb;
    buckets[key].totalFat += dayFat;
    buckets[key].days += 1;
    buckets[key].mealsLogged += mealCount;
  });
  return Object.values(buckets).map(b => ({
    ...b,
    avgKcal: b.days > 0 ? Math.round(b.totalKcal / b.days) : 0,
    avgProt: b.days > 0 ? Math.round(b.totalProt / b.days) : 0,
    avgCarb: b.days > 0 ? Math.round(b.totalCarb / b.days) : 0,
    avgFat: b.days > 0 ? Math.round(b.totalFat / b.days) : 0,
  })).sort((a, b) => a.key.localeCompare(b.key));
};

// Evolução de biomarcadores ao longo dos exames
const biomarkerTimeline = (results, examId, rangeKey) => {
  const start = getWindowStart(rangeKey);
  const points = [];
  (results || [])
    .filter(r => new Date(r.date) >= start)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .forEach(r => {
      const item = (r.items || []).find(i => i.id === examId);
      if (item && item.value != null && item.value !== '') {
        points.push({
          date: r.date,
          label: new Date(r.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
          value: parseFloat(item.value),
        });
      }
    });
  return points;
};

// Score geral de saúde: % de marcadores dentro da faixa
const healthScore = (results) => {
  const latest = {};
  (results || []).forEach(r => (r.items || []).forEach(it => {
    if (!latest[it.id] || new Date(r.date) > new Date(latest[it.id].date)) {
      latest[it.id] = { ...it, date: r.date };
    }
  }));
  const measured = Object.entries(latest);
  if (measured.length === 0) return { score: null, ok: 0, total: 0 };
  const ok = measured.filter(([id, item]) => statusFromValue(id, item.value) === 'ok').length;
  return { score: Math.round((ok / measured.length) * 100), ok, total: measured.length };
};

// Score de saúde ao longo do tempo (dá curva de evolução)
const healthScoreTimeline = (results, rangeKey) => {
  const start = getWindowStart(rangeKey);
  const sortedResults = (results || [])
    .filter(r => new Date(r.date) >= start)
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  if (sortedResults.length === 0) return [];

  // Pra cada resultado, calcula score acumulado (considera tudo medido até aquela data)
  const points = [];
  const acc = {}; // latest accumulator
  sortedResults.forEach(r => {
    (r.items || []).forEach(it => {
      if (it.value != null && it.value !== '') {
        acc[it.id] = { ...it, date: r.date };
      }
    });
    const total = Object.keys(acc).length;
    const ok = Object.entries(acc).filter(([id, item]) => statusFromValue(id, item.value) === 'ok').length;
    points.push({
      date: r.date,
      label: new Date(r.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
      score: total > 0 ? Math.round((ok / total) * 100) : 0,
    });
  });
  return points;
};

// ============ SELETOR DE JANELA TEMPORAL ============
const TimeRangeSelector = ({ value, onChange, className = '' }) => (
  <div className={`inline-flex gap-1 p-0.5 bg-stone-100 rounded-lg ${className}`}>
    {Object.entries(TIME_RANGES).map(([k, r]) => (
      <button
        key={k}
        onClick={() => onChange(k)}
        className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition ${value === k ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'}`}
      >
        {r.label}
      </button>
    ))}
  </div>
);

// ============ MINI GRÁFICOS PRO DASHBOARD ============
const MiniTrendCard = ({ icon: Icon, label, value, subValue, data, color, delta, onClick }) => (
  <button onClick={onClick} className="flex-1 min-w-0 text-left bg-white border border-stone-200 rounded-xl p-3 hover:border-stone-400 transition">
    <div className="flex items-center gap-1.5 mb-1">
      <Icon size={11} className={color.text} />
      <div className="text-[10px] uppercase tracking-wider text-stone-500 font-semibold truncate">{label}</div>
    </div>
    <div className="flex items-baseline gap-1">
      <div className="font-serif text-lg leading-none">{value}</div>
      {delta !== undefined && delta !== null && (
        <div className={`text-[10px] font-mono font-semibold ${delta > 0 ? 'text-emerald-700' : delta < 0 ? 'text-rose-700' : 'text-stone-500'}`}>
          {delta > 0 ? '+' : ''}{delta}{typeof delta === 'number' && delta % 1 !== 0 ? '' : ''}
        </div>
      )}
    </div>
    {subValue && <div className="text-[10px] text-stone-500 mt-0.5 truncate">{subValue}</div>}
    {data?.length > 1 && (
      <div className="mt-2 -mx-1 h-10">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 2, right: 2, left: 2, bottom: 0 }}>
            <defs>
              <linearGradient id={`g-${label}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color.hex} stopOpacity={0.4} />
                <stop offset="100%" stopColor={color.hex} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="v" stroke={color.hex} strokeWidth={1.5} fill={`url(#g-${label})`} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    )}
    {data?.length <= 1 && (
      <div className="mt-2 h-10 flex items-center justify-center text-[10px] text-stone-400">
        Pouco dado ainda
      </div>
    )}
  </button>
);

const DashboardEvolutionCard = ({ store, onNav }) => {
  const { results, workoutLog, mealPlan } = store.state;

  // Saúde: score atual + timeline
  const healthNow = useMemo(() => healthScore(results), [results]);
  const healthTimeline = useMemo(() => {
    return healthScoreTimeline(results, '6m').map(p => ({ label: p.label, v: p.score }));
  }, [results]);
  const healthDelta = healthTimeline.length >= 2 ? healthTimeline[healthTimeline.length - 1].v - healthTimeline[0].v : null;

  // Treino: volume/duração das últimas 12 semanas
  const trainingAgg = useMemo(() => aggregateTraining(workoutLog, '3m'), [workoutLog]);
  const trainingData = trainingAgg.map(b => ({ label: b.label, v: b.duration }));
  const trainingTotalMin = trainingAgg.reduce((s, b) => s + b.duration, 0);
  const trainingCount = trainingAgg.reduce((s, b) => s + b.count, 0);
  const trainingDelta = trainingData.length >= 4
    ? trainingData.slice(-2).reduce((s, x) => s + x.v, 0) - trainingData.slice(-4, -2).reduce((s, x) => s + x.v, 0)
    : null;

  // Dieta: aderência (dias com refeições registradas)
  const dietAgg = useMemo(() => aggregateDiet(mealPlan, '3m'), [mealPlan]);
  const dietData = dietAgg.map(b => ({ label: b.label, v: b.avgKcal }));
  const totalDaysLogged = dietAgg.reduce((s, b) => s + b.days, 0);
  const avgKcal = dietAgg.length > 0 ? Math.round(dietAgg.reduce((s, b) => s + b.totalKcal, 0) / Math.max(1, totalDaysLogged)) : 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold">Evolução · 3 meses</div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <MiniTrendCard
          icon={Heart}
          label="Saúde"
          value={healthNow.score != null ? `${healthNow.score}%` : '—'}
          subValue={healthNow.total > 0 ? `${healthNow.ok}/${healthNow.total} em dia` : 'Sem exames'}
          data={healthTimeline}
          color={{ text: 'text-rose-600', hex: '#e11d48' }}
          delta={healthDelta}
          onClick={() => onNav('health')}
        />
        <MiniTrendCard
          icon={Dumbbell}
          label="Treino"
          value={`${trainingCount}`}
          subValue={trainingCount > 0 ? `${Math.round(trainingTotalMin / 60)}h total` : 'Sem sessões'}
          data={trainingData}
          color={{ text: 'text-blue-600', hex: '#2563eb' }}
          delta={trainingDelta != null ? Math.round(trainingDelta) : null}
          onClick={() => onNav('training')}
        />
        <MiniTrendCard
          icon={UtensilsCrossed}
          label="Dieta"
          value={avgKcal > 0 ? `${avgKcal}` : '—'}
          subValue={totalDaysLogged > 0 ? `${totalDaysLogged} dias · kcal médio` : 'Sem registros'}
          data={dietData}
          color={{ text: 'text-emerald-600', hex: '#059669' }}
          delta={null}
          onClick={() => onNav('diet')}
        />
      </div>
    </div>
  );
};

// ============ VIEW: DASHBOARD ============
const Dashboard = ({ store, onNav }) => {
  const { results, consults, completedCatalog, workoutLog, recipes, recipeRatings, mealPlan } = store.state;

  const latestByExam = useMemo(() => {
    const map = {};
    results.forEach(r => r.items.forEach(it => {
      if (!map[it.id] || new Date(r.date) > new Date(map[it.id].date)) map[it.id] = { ...it, date: r.date };
    }));
    return map;
  }, [results]);

  const healthPct = Math.round(((Object.keys(latestByExam).length + Object.values(completedCatalog).filter(Boolean).length) / EXAM_CATALOG.length) * 100);
  const alerts = Object.entries(latestByExam).map(([id, v]) => ({ exam: EXAM_CATALOG.find(e => e.id === id), value: v.value, status: statusFromValue(id, v.value) })).filter(a => a.status !== 'ok' && a.status !== 'unknown');

  // treino de hoje
  const today = new Date().getDay();
  const dayMap = [6, 0, 1, 2, 3, 4, 5]; // domingo=6, segunda=0...
  const todayTraining = TRAINING_PLAN.weekly[dayMap[today]];

  // logs da semana
  const weekStart = new Date(); weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1);
  const weekLogs = workoutLog.filter(l => new Date(l.date) >= weekStart);

  // refeição de hoje
  const todayMeals = mealPlan[todayISO()] || {};
  const plannedMealCount = Object.keys(todayMeals).length;

  return (
    <div className="space-y-6">
      {/* Feed central de IA */}
      <FeedView store={store} onNav={onNav} />

      {/* Mini-gráficos de evolução nos 3 domínios */}
      <DashboardEvolutionCard store={store} onNav={onNav} />

      {/* Hero card */}
      <div className="rounded-2xl bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 text-stone-50 p-6 relative overflow-hidden">
        {/* Gradient morphism animado */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute w-[200px] h-[200px] rounded-full opacity-30 blur-3xl animate-blob-1" style={{ background: 'radial-gradient(circle, rgba(120,113,108,0.6) 0%, transparent 70%)', top: '-50px', left: '-50px' }} />
          <div className="absolute w-[250px] h-[250px] rounded-full opacity-25 blur-3xl animate-blob-2" style={{ background: 'radial-gradient(circle, rgba(168,162,158,0.5) 0%, transparent 70%)', bottom: '-80px', right: '-60px' }} />
          <div className="absolute w-[180px] h-[180px] rounded-full opacity-20 blur-2xl animate-blob-3" style={{ background: 'radial-gradient(circle, rgba(87,83,78,0.7) 0%, transparent 70%)', top: '40%', right: '20%' }} />
        </div>
        <div className="relative">
          <div className="text-[11px] uppercase tracking-[0.2em] text-stone-400 mb-2">Bom dia</div>
          <h2 className="font-serif text-3xl mb-1">Sua jornada hoje</h2>
          <div className="text-stone-400 text-sm mb-5 capitalize">{dayName()} · {new Date().toLocaleDateString('pt-BR')}</div>

          <div className="grid grid-cols-3 gap-3">
            <MiniMetric label="Saúde" value={`${healthPct}%`} sub={`${alerts.length} alerta${alerts.length !== 1 ? 's' : ''}`} onClick={() => onNav('health')} />
            <MiniMetric label="Treino" value={todayTraining.modality === 'Descanso' ? 'Off' : todayTraining.modality.slice(0, 8)} sub={todayTraining.duration ? `${todayTraining.duration}min` : 'Descanso'} onClick={() => onNav('training')} />
            <MiniMetric label="Dieta" value={plannedMealCount || '0'} sub={plannedMealCount ? 'refeições' : 'sem plano'} onClick={() => onNav('diet')} />
          </div>
        </div>
      </div>

      {/* Treino de hoje */}
      {todayTraining.modality !== 'Descanso' && (
        <Section title="Treino de hoje" action={<button onClick={() => onNav('training')} className="text-xs text-stone-600 flex items-center gap-1">Ver <ChevronRight size={14} /></button>}>
          <Card className="!p-0 overflow-hidden">
            <div className={`bg-gradient-to-br ${store.state.modalities.find(m => m.name === todayTraining.modality)?.color || DEFAULT_MODALITIES.find(m => m.name === todayTraining.modality)?.color || 'from-stone-600 to-stone-800'} p-5 text-white`}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[11px] uppercase tracking-wider opacity-80 mb-1">{dayName()}</div>
                  <div className="font-serif text-2xl">{todayTraining.modality}</div>
                  <div className="text-sm opacity-90 mt-1">{todayTraining.duration} minutos</div>
                </div>
                <Dumbbell size={48} className="opacity-30" />
              </div>
            </div>
          </Card>
        </Section>
      )}

      {/* Alertas de saúde */}
      {alerts.length > 0 && (
        <Section title="Pontos de atenção">
          <div className="space-y-2">
            {alerts.slice(0, 3).map((a, i) => (
              <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border ${statusColor[a.status]}`}>
                <AlertCircle size={16} />
                <div className="flex-1 text-sm font-medium">{a.exam.name}</div>
                <div className="font-mono text-sm font-semibold">{a.value}<span className="text-[10px] opacity-70 ml-1">{a.exam.unit}</span></div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Progresso semanal */}
      <Section title="Esta semana" subtitle="Treinos completados">
        <Card>
          <div className="flex items-end justify-between gap-2">
            {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((d, i) => {
              const planned = TRAINING_PLAN.weekly[i];
              const date = new Date(weekStart); date.setDate(weekStart.getDate() + i);
              const done = weekLogs.some(l => new Date(l.date).toDateString() === date.toDateString());
              const isRest = planned.modality === 'Descanso';
              return (
                <div key={i} className="flex flex-col items-center gap-1.5 flex-1">
                  <div className={`w-full aspect-square max-w-[44px] rounded-lg flex items-center justify-center text-xs font-medium ${done ? 'bg-emerald-500 text-white' : isRest ? 'bg-stone-100 text-stone-400' : 'bg-stone-100 text-stone-500 border border-dashed border-stone-300'}`}>
                    {done ? <Check size={18} /> : isRest ? 'Z' : ''}
                  </div>
                  <div className="text-[10px] text-stone-500 font-medium">{d}</div>
                </div>
              );
            })}
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
            <span className="text-stone-500">{weekLogs.length} de 5 treinos</span>
            <span className="font-medium text-stone-900">{Math.round((weekLogs.length / 5) * 100)}% concluído</span>
          </div>
        </Card>
      </Section>

      {/* Acesso rápido */}
      <div className="grid grid-cols-3 gap-3">
        <QuickLink icon={Heart} label="Saúde" sub={`${Object.keys(latestByExam).length} exames`} onClick={() => onNav('health')} />
        <QuickLink icon={Dumbbell} label="Treino" sub={`${workoutLog.length} sessões`} onClick={() => onNav('training')} />
        <QuickLink icon={UtensilsCrossed} label="Dieta" sub={`${recipes.length} receitas`} onClick={() => onNav('diet')} />
      </div>
    </div>
  );
};

const MiniMetric = ({ label, value, sub, onClick }) => (
  <button onClick={onClick} className="text-left bg-white/5 hover:bg-white/10 rounded-xl p-3 border border-white/10 transition">
    <div className="text-[9px] uppercase tracking-wider text-stone-400 mb-1">{label}</div>
    <div className="font-serif text-xl">{value}</div>
    <div className="text-[10px] text-stone-400 mt-0.5">{sub}</div>
  </button>
);

const QuickLink = ({ icon: Icon, label, sub, onClick }) => (
  <button onClick={onClick} className="p-4 rounded-xl border border-stone-200 bg-white hover:border-stone-400 transition text-left">
    <Icon size={18} className="text-stone-700 mb-2" />
    <div className="font-medium text-sm text-stone-900">{label}</div>
    <div className="text-[11px] text-stone-500 mt-0.5">{sub}</div>
  </button>
);

// ============ SAÚDE ============
const HealthSection = ({ store }) => {
  const [view, setView] = useState('overview');
  const [showNewResult, setShowNewResult] = useState(false);
  const [showNewConsult, setShowNewConsult] = useState(false);
  const { results, consults, completedCatalog } = store.state;

  const handleSaveResult = async (r) => { await store.setResults([r, ...results]); setShowNewResult(false); };
  const handleSaveConsult = async (c) => { await store.setConsults([c, ...consults]); setShowNewConsult(false); };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl">Saúde</h2>
          <p className="text-xs text-stone-500 mt-0.5">Exames, consultas e análises</p>
        </div>
        <button onClick={() => setShowNewConsult(true)} className="text-xs px-3 py-1.5 bg-white border border-stone-300 rounded-full hover:border-stone-500 transition flex items-center gap-1.5">
          <Stethoscope size={12} /> Consulta
        </button>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {[['overview', 'Visão geral'], ['evolution', 'Evolução'], ['catalog', 'Exames'], ['panels', 'Painéis'], ['history', 'Histórico'], ['analysis', 'Análise'], ['ai', 'IA'], ['supplements', 'Suplementos']].map(([k, l]) => (
          <button key={k} onClick={() => setView(k)} className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${view === k ? 'bg-stone-900 text-white' : 'bg-white border border-stone-200 text-stone-700 hover:border-stone-400'}`}>{l}</button>
        ))}
      </div>

      {view === 'overview' && <HealthOverview store={store} onNav={setView} />}
      {view === 'evolution' && <HealthEvolution store={store} />}
      {view === 'catalog' && <HealthCatalog store={store} onNewResult={() => setShowNewResult(true)} />}
      {view === 'panels' && <HealthPanels store={store} />}
      {view === 'history' && <HealthHistory store={store} />}
      {view === 'analysis' && <HealthAnalysis store={store} />}
      {view === 'ai' && <HealthAI store={store} />}
      {view === 'supplements' && <HealthSupplements store={store} />}

      {showNewResult && <NewResultModal onClose={() => setShowNewResult(false)} onSave={handleSaveResult} />}
      {showNewConsult && <NewConsultModal onClose={() => setShowNewConsult(false)} onSave={handleSaveConsult} />}
    </div>
  );
};

const HealthOverview = ({ store, onNav }) => {
  const { results, consults, completedCatalog } = store.state;
  const latestByExam = useMemo(() => {
    const map = {};
    results.forEach(r => r.items.forEach(it => { if (!map[it.id] || new Date(r.date) > new Date(map[it.id].date)) map[it.id] = { ...it, date: r.date }; }));
    return map;
  }, [results]);
  const uniqueDone = Object.keys(latestByExam).length + Object.values(completedCatalog).filter(Boolean).length;
  const pct = Math.round((uniqueDone / EXAM_CATALOG.length) * 100);
  const alerts = Object.entries(latestByExam).map(([id, v]) => ({ exam: EXAM_CATALOG.find(e => e.id === id), value: v.value, date: v.date, status: statusFromValue(id, v.value) })).filter(a => a.status === 'high' || a.status === 'low').slice(0, 5);
  const nextUp = EXAM_CATALOG.filter(e => !latestByExam[e.id] && !completedCatalog[e.id]).sort((a, b) => ({ alta: 0, media: 1, baixa: 2 })[a.priority] - ({ alta: 0, media: 1, baixa: 2 })[b.priority]).slice(0, 4);

  return (
    <div className="space-y-5">
      <Card className="!p-5 bg-gradient-to-br from-stone-900 to-stone-800 !border-stone-900 text-stone-50">
        <div className="text-[10px] uppercase tracking-[0.2em] text-stone-400 mb-2">Progresso geral</div>
        <div className="flex items-end gap-2 mb-3">
          <div className="font-serif text-5xl">{pct}<span className="text-xl text-stone-500">%</span></div>
          <div className="text-xs text-stone-400 mb-2">{uniqueDone}/{EXAM_CATALOG.length}</div>
        </div>
        <div className="h-1 bg-stone-700 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-emerald-400 to-teal-300" style={{ width: `${pct}%` }} />
        </div>
      </Card>

      {alerts.length > 0 && (
        <Section title="Pontos de atenção">
          <div className="space-y-2">
            {alerts.map((a, i) => (
              <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border ${statusColor[a.status]}`}>
                <AlertCircle size={14} />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{a.exam.name}</div>
                  <div className="text-xs opacity-70">{fmtDate(a.date)}</div>
                </div>
                <div className="font-mono text-sm font-semibold">{a.value}<span className="text-[10px] opacity-70 ml-1">{a.exam.unit}</span></div>
              </div>
            ))}
          </div>
        </Section>
      )}

      <Section title="Próximos passos" action={<button onClick={() => onNav('catalog')} className="text-xs text-stone-600 flex items-center gap-1">Ver tudo <ChevronRight size={14} /></button>}>
        <div className="space-y-2">
          {nextUp.map(e => (
            <div key={e.id} className="flex items-center gap-3 p-3 rounded-xl border border-stone-200 bg-white">
              <div className="w-1 h-8 rounded-full" style={{ background: e.priority === 'alta' ? '#e11d48' : e.priority === 'media' ? '#d97706' : '#78716c' }} />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm">{e.name}</div>
                <div className="text-xs text-stone-500">{e.category}</div>
              </div>
              <Tag className={priorityLabel[e.priority]}>{e.priority}</Tag>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
};

const HealthCatalog = ({ store, onNewResult }) => {
  const { results, completedCatalog } = store.state;
  const [filter, setFilter] = useState('all');
  const latestByExam = useMemo(() => {
    const map = {};
    results.forEach(r => r.items.forEach(it => { if (!map[it.id] || new Date(r.date) > new Date(map[it.id].date)) map[it.id] = { ...it, date: r.date }; }));
    return map;
  }, [results]);
  const cats = ['all', ...Array.from(new Set(EXAM_CATALOG.map(e => e.category)))];
  const filtered = filter === 'all' ? EXAM_CATALOG : EXAM_CATALOG.filter(e => e.category === filter);

  return (
    <div className="space-y-3">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {cats.map(c => (
          <button key={c} onClick={() => setFilter(c)} className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${filter === c ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-700'}`}>
            {c === 'all' ? 'Tudo' : c}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {filtered.map(exam => {
          const latest = latestByExam[exam.id];
          const status = latest ? statusFromValue(exam.id, latest.value) : null;
          const isDone = !!latest || completedCatalog[exam.id];
          return (
            <div key={exam.id} className={`p-3 rounded-xl border ${isDone ? 'bg-stone-50 border-stone-200' : 'bg-white border-stone-200'}`}>
              <div className="flex items-start gap-3">
                <button onClick={() => store.setCompletedCatalog({ ...completedCatalog, [exam.id]: !completedCatalog[exam.id] })} disabled={!!latest} className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 ${isDone ? 'bg-stone-900 border-stone-900 text-white' : 'border-stone-300'}`}>
                  {isDone && <Check size={12} />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm">{exam.layName || exam.name}</div>
                      {exam.layName && exam.layName !== exam.name && (
                        <div className="text-[10px] text-stone-500 mt-0.5">{exam.name}</div>
                      )}
                    </div>
                    {latest && status && (
                      <div className={`px-2 py-0.5 rounded-md border text-[11px] font-mono flex-shrink-0 ${statusColor[status]}`}>
                        {latest.value}{exam.unit && <span className="opacity-70 ml-0.5">{exam.unit}</span>}
                      </div>
                    )}
                  </div>
                  {exam.whyItMatters && (
                    <div className="text-[11px] text-stone-600 mt-1 leading-snug">{exam.whyItMatters}</div>
                  )}
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className="text-[11px] text-stone-500">{exam.category}</span>
                    <Tag className={priorityLabel[exam.priority]}>{exam.priority}</Tag>
                    {exam.ref && <span className="text-[11px] text-stone-400 font-mono">Ref: {exam.ref[0]}–{exam.ref[1]}</span>}
                  </div>
                  {exam.note && <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1 mt-1.5">💡 {exam.note}</div>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <button onClick={onNewResult} className="fixed bottom-20 right-4 md:right-8 z-30 flex items-center gap-2 px-4 py-3 bg-stone-900 text-white rounded-full shadow-lg">
        <Plus size={16} /> <span className="text-sm font-medium">Exame</span>
      </button>
    </div>
  );
};

const HealthHistory = ({ store }) => {
  const { results, consults } = store.state;
  const timeline = useMemo(() => [...results.map(r => ({ type: 'exam', date: r.date, data: r })), ...consults.map(c => ({ type: 'consult', date: c.date, data: c }))].sort((a, b) => new Date(b.date) - new Date(a.date)), [results, consults]);

  if (timeline.length === 0) return <div className="text-center py-12 text-stone-400 text-sm">Nenhum registro ainda</div>;

  return (
    <div className="space-y-3">
      {timeline.map((item, i) => (
        <Card key={i}>
          <div className="flex items-center gap-2 mb-2">
            {item.type === 'exam' ? <FlaskConical size={14} className="text-stone-500" /> : <Stethoscope size={14} className="text-stone-500" />}
            <span className="text-xs font-medium">{item.type === 'exam' ? 'Exame' : 'Consulta'}</span>
            <span className="text-xs text-stone-400">·</span>
            <span className="text-xs text-stone-500">{fmtDate(item.date)}</span>
            <button onClick={() => item.type === 'exam' ? store.setResults(results.filter(r => r.id !== item.data.id)) : store.setConsults(consults.filter(c => c.id !== item.data.id))} className="ml-auto p-1 hover:bg-stone-100 rounded text-stone-400"><Trash2 size={12} /></button>
          </div>
          {item.type === 'exam' ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {item.data.items.map((it, j) => {
                const exam = EXAM_CATALOG.find(e => e.id === it.id);
                const status = statusFromValue(it.id, it.value);
                return (
                  <div key={j} className={`p-2 rounded-lg border ${statusColor[status]}`}>
                    <div className="text-[10px] font-medium truncate">{exam?.name}</div>
                    <div className="font-mono text-sm font-semibold">{it.value}<span className="text-[10px] ml-0.5 opacity-70">{exam?.unit}</span></div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div>
              <div className="font-medium text-sm">{item.data.doctor} — {item.data.specialty}</div>
              <div className="text-sm text-stone-600 whitespace-pre-wrap mt-1">{item.data.notes}</div>
              {item.data.prescription && <div className="mt-2 p-2 bg-stone-50 rounded text-xs"><span className="font-medium">Conduta:</span> {item.data.prescription}</div>}
            </div>
          )}
        </Card>
      ))}
    </div>
  );
};

const HealthAnalysis = ({ store }) => {
  const { results } = store.state;
  const latestByExam = useMemo(() => {
    const map = {};
    results.forEach(r => r.items.forEach(it => { if (!map[it.id] || new Date(r.date) > new Date(map[it.id].date)) map[it.id] = { ...it, date: r.date }; }));
    return map;
  }, [results]);
  const trendsByExam = useMemo(() => {
    const map = {};
    results.forEach(r => r.items.forEach(it => { if (!map[it.id]) map[it.id] = []; map[it.id].push({ date: r.date, value: it.value }); }));
    Object.keys(map).forEach(k => map[k].sort((a, b) => new Date(a.date) - new Date(b.date)));
    return map;
  }, [results]);

  if (Object.keys(latestByExam).length === 0) return <div className="text-center py-12 text-stone-400 text-sm">Registre exames pra ver análises</div>;

  const byCategory = {};
  Object.entries(latestByExam).forEach(([id, v]) => {
    const exam = EXAM_CATALOG.find(e => e.id === id);
    if (!exam) return;
    if (!byCategory[exam.category]) byCategory[exam.category] = [];
    byCategory[exam.category].push({ exam, ...v, status: statusFromValue(id, v.value) });
  });

  return (
    <div className="space-y-5">
      {Object.entries(byCategory).map(([cat, items]) => (
        <Section key={cat} title={cat}>
          <div className="space-y-2">
            {items.map(it => {
              const trend = trendsByExam[it.exam.id];
              const hasTrend = trend && trend.length > 1;
              return (
                <Card key={it.exam.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm">{it.exam.name}</div>
                      {it.exam.ref && <div className="text-[11px] text-stone-500 font-mono mt-0.5">Ref: {it.exam.ref[0]}–{it.exam.ref[1]} {it.exam.unit}</div>}
                      {hasTrend && (
                        <div className="flex items-end gap-0.5 mt-2 h-8">
                          {trend.map((p, i) => {
                            const max = Math.max(...trend.map(t => t.value));
                            const min = Math.min(...trend.map(t => t.value));
                            const range = max - min || 1;
                            const h = ((p.value - min) / range) * 100;
                            const s = statusFromValue(it.exam.id, p.value);
                            return <div key={i} className={`w-2 rounded-sm ${s === 'ok' ? 'bg-emerald-400' : s === 'high' ? 'bg-rose-400' : s === 'low' ? 'bg-amber-400' : 'bg-stone-300'}`} style={{ height: `${Math.max(h, 10)}%` }} />;
                          })}
                        </div>
                      )}
                    </div>
                    <div className={`px-2 py-1 rounded-md border font-mono text-sm ${statusColor[it.status]}`}>
                      <span className="font-semibold">{it.value}</span>
                      {it.exam.unit && <span className="text-[10px] opacity-70 ml-1">{it.exam.unit}</span>}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </Section>
      ))}
    </div>
  );
};

// ============ WIREFRAME BODY: malha 3D procedural estilo low-poly ============
// ============ ANATOMY BODY: modelo anatômico com overlays de status ============
const ANATOMY_IMG = "data:image/webp;base64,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";

const AnatomyBody = ({ regionStatus, getColor, onRegionClick }) => {
  const getRegionByKey = (key) => regionStatus.find(r => r.id === key);

  // Coordenadas das regiões clicáveis (sobre imagem 300x400)
  // A imagem é proporcional 1:1 (quadrada), então o corpo está centrado
  // Cabeça ~y=50, ombros ~y=110, peito ~y=150, abdome ~y=210, pelvis ~y=265, coxas ~y=310, canelas ~y=360
  const regionSpecs = [
    { id: 'cerebro',  cx: 150, cy: 50,  r: 28,  type: 'circle' },
    { id: 'tireoide', cx: 150, cy: 105, r: 12,  type: 'circle' },
    { id: 'coracao',  cx: 138, cy: 160, r: 16,  type: 'circle' },
    { id: 'sangue',   cx: 165, cy: 165, r: 14,  type: 'circle' },
    { id: 'figado',   cx: 168, cy: 205, rx: 18, ry: 11, type: 'ellipse' },
    { id: 'pancreas', cx: 140, cy: 212, rx: 14, ry: 6,  type: 'ellipse' },
    { id: 'rins',     paired: [[122, 220], [178, 220]], rx: 7, ry: 12, type: 'ellipse' },
    { id: 'gonadal',  cx: 150, cy: 270, rx: 18, ry: 7,  type: 'ellipse' },
    { id: 'musculos', paired: [[128, 320], [172, 320]], rx: 13, ry: 35, type: 'ellipse' },
    { id: 'ossos',    paired: [[128, 390], [172, 390]], rx: 8, ry: 22, type: 'ellipse' },
  ];

  return (
    <svg viewBox="0 0 300 480" className="w-full max-w-[320px] h-auto" style={{ filter: 'drop-shadow(0 0 35px rgba(56,189,248,0.35))' }}>
      <defs>
        <filter id="organGlow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="nodePulse" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Imagem do modelo anatômico como base */}
      <image
        href={ANATOMY_IMG}
        x="0" y="0"
        width="300" height="420"
        preserveAspectRatio="xMidYMid meet"
        style={{ filter: 'drop-shadow(0 0 20px rgba(103,232,249,0.2))' }}
      />

      {/* Overlays de glow por região */}
      {regionSpecs.map(spec => {
        const region = getRegionByKey(spec.id);
        if (!region) return null;
        const c = getColor(region.status);
        const onClick = () => onRegionClick(region);

        if (spec.type === 'circle' && !spec.paired) {
          return (
            <g key={spec.id} className="cursor-pointer" onClick={onClick} style={{ opacity: 0.8 }}>
              <circle cx={spec.cx} cy={spec.cy} r={spec.r} fill={c.fill} stroke={c.stroke} strokeWidth="1.2" filter="url(#organGlow)" />
              <circle cx={spec.cx} cy={spec.cy} r="2.5" fill={c.stroke} filter="url(#nodePulse)">
                <animate attributeName="r" values="2;3.5;2" dur="1.8s" repeatCount="indefinite" />
              </circle>
            </g>
          );
        }
        if (spec.type === 'ellipse' && !spec.paired) {
          return (
            <g key={spec.id} className="cursor-pointer" onClick={onClick} style={{ opacity: 0.8 }}>
              <ellipse cx={spec.cx} cy={spec.cy} rx={spec.rx} ry={spec.ry} fill={c.fill} stroke={c.stroke} strokeWidth="1.2" filter="url(#organGlow)" />
              <circle cx={spec.cx} cy={spec.cy} r="1.8" fill={c.stroke} filter="url(#nodePulse)" />
            </g>
          );
        }
        if (spec.paired) {
          return (
            <g key={spec.id} className="cursor-pointer" onClick={onClick} style={{ opacity: 0.8 }}>
              {spec.paired.map(([x, y], i) => (
                <g key={i}>
                  <ellipse cx={x} cy={y} rx={spec.rx} ry={spec.ry} fill={c.fill} stroke={c.stroke} strokeWidth="1.2" filter="url(#organGlow)" />
                  <circle cx={x} cy={y} r="1.5" fill={c.stroke} filter="url(#nodePulse)" />
                </g>
              ))}
            </g>
          );
        }
        return null;
      })}
    </svg>
  );
};

// ============ HEALTH BODY: Silhueta minimalista com status por região ============
// Componente WireframeBody: mesh 3D azul com pontos e linhas procedurais
const WireframeBody = ({ regionStatus, onRegionClick }) => {
  // Gera pontos procedurais pra mesh do corpo
  const points = useMemo(() => {
    const pts = [];
    // Cabeça (esfera)
    for (let i = 0; i < 25; i++) {
      const theta = (i / 25) * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI;
      pts.push({
        x: 150 + Math.cos(theta) * 22 * Math.cos(phi),
        y: 55 + Math.sin(theta) * 22 * Math.cos(phi) + Math.sin(phi) * 8,
        region: 'cerebro',
      });
    }
    // Pescoço
    for (let i = 0; i < 8; i++) {
      pts.push({
        x: 150 + (Math.random() - 0.5) * 16,
        y: 90 + Math.random() * 12,
        region: 'tireoide',
      });
    }
    // Tórax
    for (let i = 0; i < 30; i++) {
      const t = i / 30;
      pts.push({
        x: 150 + (Math.random() - 0.5) * 68,
        y: 110 + t * 60,
        region: i < 15 ? 'coracao' : 'sangue',
      });
    }
    // Abdome (fígado+rins+pâncreas)
    for (let i = 0; i < 30; i++) {
      const t = i / 30;
      const x = 150 + (Math.random() - 0.5) * (72 - t * 8);
      const y = 180 + t * 50;
      let region = 'pancreas';
      if (x < 135 && y < 210) region = 'figado';
      else if ((x < 128 || x > 172) && y > 200) region = 'rins';
      pts.push({ x, y, region });
    }
    // Pelvis/gonadal
    for (let i = 0; i < 15; i++) {
      pts.push({
        x: 150 + (Math.random() - 0.5) * 64,
        y: 245 + Math.random() * 20,
        region: 'gonadal',
      });
    }
    // Pernas/músculos
    for (let i = 0; i < 30; i++) {
      const t = i / 30;
      const side = Math.random() > 0.5 ? 1 : -1;
      pts.push({
        x: 150 + side * (18 + (Math.random() - 0.5) * 14),
        y: 280 + t * 80,
        region: 'musculos',
      });
    }
    // Ossos/canelas
    for (let i = 0; i < 20; i++) {
      const t = i / 20;
      const side = Math.random() > 0.5 ? 1 : -1;
      pts.push({
        x: 150 + side * (18 + (Math.random() - 0.5) * 8),
        y: 370 + t * 50,
        region: 'ossos',
      });
    }
    // Braços
    for (let i = 0; i < 25; i++) {
      const t = i / 25;
      const side = Math.random() > 0.5 ? 1 : -1;
      pts.push({
        x: 150 + side * (45 + t * 12 + (Math.random() - 0.5) * 8),
        y: 120 + t * 100,
        region: 'musculos',
      });
    }
    return pts;
  }, []);

  // Gera edges entre pontos próximos (nearest-neighbor)
  const edges = useMemo(() => {
    const e = [];
    for (let i = 0; i < points.length; i++) {
      const dists = points.map((p, j) => ({
        j,
        d: Math.sqrt((p.x - points[i].x) ** 2 + (p.y - points[i].y) ** 2),
      }));
      dists.sort((a, b) => a.d - b.d);
      for (let k = 1; k <= 3; k++) {
        if (dists[k] && dists[k].d < 28 && dists[k].j > i) {
          e.push([i, dists[k].j]);
        }
      }
    }
    return e;
  }, [points]);

  const colors = {
    ok: { dot: '#22d3ee', line: 'rgba(34,211,238,0.4)', glow: '#22d3ee' },
    warn: { dot: '#fbbf24', line: 'rgba(251,191,36,0.5)', glow: '#fbbf24' },
    alert: { dot: '#fb7185', line: 'rgba(251,113,133,0.6)', glow: '#fb7185' },
    no_data: { dot: '#64748b', line: 'rgba(100,116,139,0.25)', glow: '#64748b' },
  };

  const getStatus = (regionId) => regionStatus.find(r => r.id === regionId)?.status || 'no_data';

  return (
    <div className="relative">
      <svg viewBox="0 0 300 470" className="w-full max-w-[280px] mx-auto block" style={{ filter: 'drop-shadow(0 0 40px rgba(34,211,238,0.15))' }}>
        <defs>
          <radialGradient id="bgGradient" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="rgba(8, 47, 73, 0.6)" />
            <stop offset="100%" stopColor="rgba(2, 6, 23, 0)" />
          </radialGradient>

          <filter id="neonGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1" />
          </filter>

          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(34,211,238,0.08)" strokeWidth="0.5" />
          </pattern>
        </defs>

        <rect width="300" height="470" fill="url(#grid)" />
        <rect width="300" height="470" fill="url(#bgGradient)" />

        {edges.map(([a, b], i) => {
          const pa = points[a];
          const pb = points[b];
          const regionA = getStatus(pa.region);
          const regionB = getStatus(pb.region);
          const priority = { alert: 0, warn: 1, no_data: 2, ok: 3 };
          const dominant = priority[regionA] < priority[regionB] ? regionA : regionB;
          return (
            <line
              key={`e${i}`}
              x1={pa.x} y1={pa.y}
              x2={pb.x} y2={pb.y}
              stroke={colors[dominant].line}
              strokeWidth="0.6"
            />
          );
        })}

        {points.map((p, i) => {
          const status = getStatus(p.region);
          const color = colors[status];
          return (
            <g key={`p${i}`} style={{ cursor: 'pointer' }} onClick={() => {
              const region = regionStatus.find(r => r.id === p.region);
              if (region) onRegionClick(region);
            }}>
              <circle cx={p.x} cy={p.y} r="2.8" fill={color.glow} opacity="0.25" filter="url(#softGlow)" />
              <circle cx={p.x} cy={p.y} r="1.3" fill={color.dot} filter="url(#neonGlow)" />
            </g>
          );
        })}

        {[...Array(15)].map((_, i) => {
          const x = (Math.sin(i * 2.7) * 140) + 150;
          const y = (Math.cos(i * 1.9) * 220) + 230;
          return (
            <circle
              key={`pt${i}`}
              cx={x} cy={y} r={0.5 + Math.random() * 0.5}
              fill="#67e8f9"
              opacity={0.3 + Math.random() * 0.3}
            />
          );
        })}
      </svg>
    </div>
  );
};

const HealthBody = ({ store }) => {
  const { results } = store.state;
  const [selectedRegion, setSelectedRegion] = useState(null);

  const latestByExam = useMemo(() => {
    const map = {};
    results.forEach(r => r.items.forEach(it => {
      if (!map[it.id] || new Date(r.date) > new Date(map[it.id].date)) map[it.id] = { ...it, date: r.date };
    }));
    return map;
  }, [results]);

  const REGIONS = [
    { id: 'cerebro', name: 'Cérebro e cognição', exams: ['b12', 'folato', 'homocisteina', 'tsh'] },
    { id: 'tireoide', name: 'Tireoide', exams: ['tsh', 't4l', 't3l', 'anti_tpo'] },
    { id: 'coracao', name: 'Cardiovascular', exams: ['colesterol_total', 'ldl', 'hdl', 'triglicerides', 'apob', 'lpa', 'pcr', 'homocisteina', 'eco', 'ergoespiro'] },
    { id: 'figado', name: 'Fígado', exams: ['tgo', 'tgp', 'ggt', 'fosfatase_alc', 'bilirrubina_total', 'albumina'] },
    { id: 'rins', name: 'Rins', exams: ['creatinina', 'cistatina', 'ureia', 'tfg', 'acido_urico', 'microalbuminuria'] },
    { id: 'pancreas', name: 'Metabolismo e pâncreas', exams: ['glicemia', 'insulina', 'homair', 'hba1c'] },
    { id: 'gonadal', name: 'Hormônios sexuais', exams: ['testo_total', 'testo_livre', 'shbg', 'estradiol', 'lh', 'fsh'] },
    { id: 'musculos', name: 'Músculos e performance', exams: ['vitd', 'magnesio', 'zinco', 'creatinina', 'dexa', 'ergoespiro'] },
    { id: 'ossos', name: 'Ossos', exams: ['vitd', 'calcio', 'fosfatase_alc', 'dexa'] },
    { id: 'sangue', name: 'Sangue e imunidade', exams: ['hemograma', 'hemoglobina', 'leucocitos', 'ferritina', 'ferro', 'b12', 'folato'] },
  ];

  const regionStatus = REGIONS.map(region => {
    const measured = region.exams.filter(id => latestByExam[id] !== undefined);
    if (measured.length === 0) return { ...region, status: 'no_data', measured: 0, total: region.exams.length };
    const statuses = measured.map(id => statusFromValue(id, latestByExam[id].value));
    const hasHigh = statuses.some(s => s === 'high' || s === 'low');
    const hasWarn = statuses.filter(s => s !== 'ok' && s !== 'unknown').length > 0;
    let status = 'ok';
    if (hasHigh) status = 'alert';
    else if (hasWarn) status = 'warn';
    return { ...region, status, measured: measured.length, total: region.exams.length };
  });

  const statusLabels = { ok: 'Em dia', warn: 'Atenção', alert: 'Prioritário', no_data: 'Sem dados' };
  const statusColors = {
    ok: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    warn: 'text-amber-700 bg-amber-50 border-amber-200',
    alert: 'text-rose-700 bg-rose-50 border-rose-200',
    no_data: 'text-stone-600 bg-stone-50 border-stone-200',
  };

  const statusSummary = {
    ok: regionStatus.filter(r => r.status === 'ok').length,
    warn: regionStatus.filter(r => r.status === 'warn').length,
    alert: regionStatus.filter(r => r.status === 'alert').length,
    no_data: regionStatus.filter(r => r.status === 'no_data').length,
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-2">
        <StatusCounter label="Em dia" count={statusSummary.ok} color="bg-emerald-500" />
        <StatusCounter label="Atenção" count={statusSummary.warn} color="bg-amber-500" />
        <StatusCounter label="Prioritário" count={statusSummary.alert} color="bg-rose-500" />
        <StatusCounter label="Sem dados" count={statusSummary.no_data} color="bg-stone-400" />
      </div>

      <Card className="!p-4 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 !border-cyan-900/40 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-30 pointer-events-none">
          <div className="absolute w-[300px] h-[300px] rounded-full blur-3xl animate-blob-1" style={{ background: 'radial-gradient(circle, rgba(34,211,238,0.3) 0%, transparent 70%)', top: '10%', left: '-60px' }} />
          <div className="absolute w-[280px] h-[280px] rounded-full blur-3xl animate-blob-2" style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.25) 0%, transparent 70%)', bottom: '10%', right: '-60px' }} />
        </div>
        <div className="relative">
          <div className="text-[10px] uppercase tracking-[0.15em] text-cyan-400/80 font-semibold mb-1">Diagnóstico corporal</div>
          <div className="font-serif text-xl mb-4 text-white">Seu mapa de saúde</div>

          <WireframeBody regionStatus={regionStatus} onRegionClick={setSelectedRegion} />

          <div className="flex items-center justify-center gap-4 mt-4 flex-wrap text-[10px]">
            {[
              { color: '#22d3ee', label: 'Em dia' },
              { color: '#fbbf24', label: 'Atenção' },
              { color: '#fb7185', label: 'Prioritário' },
              { color: '#64748b', label: 'Sem dados' },
            ].map(l => (
              <div key={l.label} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: l.color, boxShadow: `0 0 8px ${l.color}` }} />
                <span className="text-slate-300">{l.label}</span>
              </div>
            ))}
          </div>

          <div className="text-[10px] text-slate-400 text-center italic mt-3">Toque em um ponto pra ver detalhes da região</div>
        </div>
      </Card>

      <div className="space-y-2">
        <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold">Regiões e sistemas</div>
        {regionStatus
          .sort((a, b) => ({ alert: 0, warn: 1, no_data: 2, ok: 3 })[a.status] - ({ alert: 0, warn: 1, no_data: 2, ok: 3 })[b.status])
          .map(region => (
          <button key={region.id} onClick={() => setSelectedRegion(region)} className="w-full text-left">
            <Card className="hover:!border-stone-400">
              <div className="flex items-center gap-3">
                <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${region.status === 'ok' ? 'bg-emerald-500' : region.status === 'warn' ? 'bg-amber-500' : region.status === 'alert' ? 'bg-rose-500' : 'bg-stone-300'}`} />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{region.name}</div>
                  <div className="text-[11px] text-stone-500 font-mono">{region.measured}/{region.total} marcadores</div>
                </div>
                <Tag className={`${statusColors[region.status]} text-[10px]`}>{statusLabels[region.status]}</Tag>
                <ChevronRight size={14} className="text-stone-400 flex-shrink-0" />
              </div>
            </Card>
          </button>
        ))}
      </div>

      {selectedRegion && <RegionDetailModal region={selectedRegion} latestByExam={latestByExam} onClose={() => setSelectedRegion(null)} />}
    </div>
  );
};


const StatusCounter = ({ label, count, color }) => (
  <Card className="!p-3 text-center">
    <div className={`w-2.5 h-2.5 rounded-full mx-auto mb-1 ${color}`} />
    <div className="font-serif text-2xl">{count}</div>
    <div className="text-[9px] uppercase tracking-wider text-stone-500">{label}</div>
  </Card>
);

const RegionDetailModal = ({ region, latestByExam, onClose }) => {
  const exams = region.exams.map(id => ({ exam: EXAM_CATALOG.find(e => e.id === id), value: latestByExam[id] })).filter(x => x.exam);
  return (
    <Modal onClose={onClose} title={region.name}>
      <div className="space-y-2">
        {exams.map(({ exam, value }) => {
          const has = !!value;
          const status = has ? statusFromValue(exam.id, value.value) : null;
          return (
            <Card key={exam.id}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{exam.name}</div>
                  {exam.layName && exam.layName !== exam.name && <div className="text-[11px] text-stone-500">{exam.layName}</div>}
                  {exam.whyItMatters && <div className="text-[11px] text-stone-600 mt-1">{exam.whyItMatters}</div>}
                </div>
                {has && status ? (
                  <div className={`px-2 py-0.5 rounded-md border text-[11px] font-mono ${statusColor[status]}`}>
                    {value.value}{exam.unit && <span className="opacity-70 ml-0.5">{exam.unit}</span>}
                  </div>
                ) : (
                  <Tag className="bg-stone-100 text-stone-600 border-stone-200">Sem dados</Tag>
                )}
              </div>
              {exam.ref && <div className="text-[10px] text-stone-400 font-mono mt-1.5">Referência: {exam.ref[0]}–{exam.ref[1]} {exam.unit}</div>}
            </Card>
          );
        })}
      </div>
    </Modal>
  );
};

// ============ HEALTH EVOLUTION ============
const HealthEvolution = ({ store }) => {
  const { results } = store.state;
  const [range, setRange] = useState('6m');
  const [expandedCategory, setExpandedCategory] = useState(null);

  // Score geral ao longo do tempo
  const scoreTimeline = useMemo(() => healthScoreTimeline(results, range), [results, range]);
  const currentScore = healthScore(results);

  // Latest por exame
  const latestByExam = useMemo(() => {
    const map = {};
    (results || []).forEach(r => (r.items || []).forEach(it => {
      if (!map[it.id] || new Date(r.date) > new Date(map[it.id].date)) map[it.id] = { ...it, date: r.date };
    }));
    return map;
  }, [results]);

  // Só biomarcadores com pelo menos 2 medições (pra ter evolução real)
  const biomarkersWithHistory = useMemo(() => {
    const counts = {};
    (results || []).forEach(r => (r.items || []).forEach(it => {
      if (it.value != null && it.value !== '') {
        counts[it.id] = (counts[it.id] || 0) + 1;
      }
    }));
    return EXAM_CATALOG.filter(e => counts[e.id] >= 1 && e.ref);
  }, [results]);

  // Agrupa por categoria
  const byCategory = useMemo(() => {
    const map = {};
    biomarkersWithHistory.forEach(e => {
      const cat = e.category || 'Outros';
      if (!map[cat]) map[cat] = [];
      map[cat].push(e);
    });
    return map;
  }, [biomarkersWithHistory]);

  if (biomarkersWithHistory.length === 0) {
    return (
      <Card className="!p-8 text-center">
        <TrendingUp size={28} className="text-stone-300 mx-auto mb-3" />
        <div className="text-sm text-stone-600 mb-1">Sem exames registrados</div>
        <div className="text-xs text-stone-500">Registre exames na aba "Exames" pra ver evolução aqui</div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold">Evolução</div>
        <TimeRangeSelector value={range} onChange={setRange} />
      </div>

      {/* Score geral de saúde */}
      <Card className="!p-4 bg-gradient-to-br from-stone-900 to-stone-800 !border-stone-900 text-white">
        <div className="flex items-start justify-between mb-2">
          <div>
            <div className="text-[10px] uppercase tracking-[0.15em] text-stone-400 font-semibold">Score de saúde</div>
            <div className="flex items-baseline gap-2">
              <div className="font-serif text-3xl">{currentScore.score != null ? `${currentScore.score}%` : '—'}</div>
              {scoreTimeline.length >= 2 && (
                <div className={`text-xs font-mono ${scoreTimeline[scoreTimeline.length - 1].score > scoreTimeline[0].score ? 'text-emerald-400' : scoreTimeline[scoreTimeline.length - 1].score < scoreTimeline[0].score ? 'text-rose-400' : 'text-stone-400'}`}>
                  {scoreTimeline[scoreTimeline.length - 1].score > scoreTimeline[0].score ? '+' : ''}{scoreTimeline[scoreTimeline.length - 1].score - scoreTimeline[0].score}pp
                </div>
              )}
            </div>
            <div className="text-xs text-stone-400 mt-0.5">{currentScore.ok} de {currentScore.total} marcadores em faixa ideal</div>
          </div>
        </div>
        {scoreTimeline.length >= 2 && (
          <div className="h-20 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={scoreTimeline} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
                <defs>
                  <linearGradient id="healthScoreG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="score" stroke="#10b981" strokeWidth={2} fill="url(#healthScoreG)" />
                <Tooltip
                  contentStyle={{ background: '#1c1917', border: '1px solid #44403c', borderRadius: 8, fontSize: 11 }}
                  labelStyle={{ color: '#a8a29e' }}
                  formatter={(v) => [`${v}%`, 'Score']}
                />
                <XAxis dataKey="label" hide />
                <YAxis domain={[0, 100]} hide />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* Biomarcadores por categoria */}
      <div className="space-y-2">
        <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold">Biomarcadores ao longo do tempo</div>
        {Object.entries(byCategory).map(([cat, exams]) => {
          const isOpen = expandedCategory === cat;
          return (
            <Card key={cat} className="!p-0 overflow-hidden">
              <button onClick={() => setExpandedCategory(isOpen ? null : cat)} className="w-full px-3 py-2.5 flex items-center justify-between hover:bg-stone-50 transition">
                <div className="flex items-center gap-2">
                  <div className="font-medium text-sm">{cat}</div>
                  <div className="text-[10px] text-stone-500">{exams.length} marcadores</div>
                </div>
                <ChevronDown size={14} className={`text-stone-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && (
                <div className="border-t border-stone-200 p-3 space-y-3">
                  {exams.map(e => <BiomarkerSparkline key={e.id} exam={e} results={results} range={range} />)}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};

const BiomarkerSparkline = ({ exam, results, range }) => {
  const data = useMemo(() => biomarkerTimeline(results, exam.id, range), [results, exam.id, range]);
  const latest = data[data.length - 1];
  const first = data[0];
  const status = latest ? statusFromValue(exam.id, latest.value) : null;
  const delta = latest && first && data.length >= 2 ? latest.value - first.value : null;
  const statusColors = {
    ok: { bg: 'bg-emerald-50', text: 'text-emerald-800', stroke: '#059669', border: 'border-emerald-200' },
    high: { bg: 'bg-rose-50', text: 'text-rose-800', stroke: '#e11d48', border: 'border-rose-200' },
    low: { bg: 'bg-amber-50', text: 'text-amber-800', stroke: '#f59e0b', border: 'border-amber-200' },
    unknown: { bg: 'bg-stone-50', text: 'text-stone-700', stroke: '#78716c', border: 'border-stone-200' },
  };
  const c = statusColors[status] || statusColors.unknown;

  if (!latest) return null;

  return (
    <div className={`rounded-lg border ${c.border} bg-white overflow-hidden`}>
      <div className="p-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium truncate">{exam.name}</div>
            {exam.layName && exam.layName !== exam.name && <div className="text-[10px] text-stone-500 truncate">{exam.layName}</div>}
          </div>
          <div className="text-right flex-shrink-0">
            <div className={`text-sm font-mono font-semibold ${c.text}`}>{latest.value} <span className="text-[10px] opacity-70">{exam.unit}</span></div>
            {delta != null && (
              <div className={`text-[10px] font-mono ${delta > 0 ? 'text-emerald-700' : delta < 0 ? 'text-rose-700' : 'text-stone-500'}`}>
                {delta > 0 ? '+' : ''}{delta.toFixed(delta % 1 === 0 ? 0 : 1)}
              </div>
            )}
          </div>
        </div>
        {data.length >= 2 && (
          <div className="h-14 mt-2 -mx-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 2, right: 4, left: 4, bottom: 2 }}>
                {exam.ref && (
                  <ReferenceArea y1={exam.ref[0]} y2={exam.ref[1]} fill="#10b981" fillOpacity={0.08} />
                )}
                <Line type="monotone" dataKey="value" stroke={c.stroke} strokeWidth={1.5} dot={{ r: 2, fill: c.stroke }} />
                <Tooltip
                  contentStyle={{ background: 'white', border: '1px solid #e7e5e4', borderRadius: 6, fontSize: 10, padding: '4px 8px' }}
                  formatter={(v) => [`${v} ${exam.unit}`, exam.name]}
                />
                <XAxis dataKey="label" hide />
                <YAxis hide domain={['auto', 'auto']} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="flex items-center justify-between mt-1">
          <div className="text-[9px] text-stone-400 font-mono">Ref: {exam.ref[0]}–{exam.ref[1]} {exam.unit}</div>
          <div className="text-[9px] text-stone-400">{data.length} medição{data.length !== 1 ? 'es' : ''}</div>
        </div>
      </div>
    </div>
  );
};

const HealthPanels = ({ store }) => {
  const { results, completedCatalog } = store.state;
  const [selectedPanel, setSelectedPanel] = useState(null);

  const latestByExam = useMemo(() => {
    const map = {};
    results.forEach(r => r.items.forEach(it => { if (!map[it.id] || new Date(r.date) > new Date(map[it.id].date)) map[it.id] = { ...it, date: r.date }; }));
    return map;
  }, [results]);

  return (
    <div className="space-y-4">
      <Card className="!p-4 bg-gradient-to-br from-blue-50 to-indigo-50 !border-blue-200">
        <div className="flex items-start gap-3">
          <Info size={18} className="text-blue-700 mt-0.5 flex-shrink-0" />
          <div>
            <div className="font-medium text-sm text-blue-900 mb-1">Painéis prontos pra pedir ao médico</div>
            <div className="text-xs text-blue-800 leading-relaxed">
              Cada painel tem um texto pronto que você pode copiar e enviar pro médico. Clique em um painel pra ver detalhes, explicação de cada exame e copiar o pedido.
            </div>
          </div>
        </div>
      </Card>

      <div className="space-y-3">
        {EXAM_PANELS.map(panel => {
          const total = panel.exams.length;
          const done = panel.exams.filter(id => latestByExam[id] || completedCatalog[id]).length;
          const pct = Math.round((done / total) * 100);
          return (
            <button key={panel.id} onClick={() => setSelectedPanel(panel)} className="w-full text-left">
              <Card className="hover:!border-stone-400 transition">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-stone-100 flex items-center justify-center text-2xl flex-shrink-0">{panel.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div>
                        <div className="font-medium text-sm">{panel.name}</div>
                        <div className="text-[11px] text-stone-600 mt-0.5">{panel.layDescription}</div>
                      </div>
                      <ChevronRight size={14} className="text-stone-400 flex-shrink-0 mt-1" />
                    </div>
                    <div className="mt-2">
                      <div className="flex items-center justify-between text-[11px] text-stone-500 font-mono mb-1">
                        <span>{done}/{total} exames</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-1 bg-stone-100 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-emerald-400 to-teal-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </button>
          );
        })}
      </div>

      {selectedPanel && <PanelDetailModal panel={selectedPanel} latestByExam={latestByExam} completedCatalog={completedCatalog} onClose={() => setSelectedPanel(null)} />}
    </div>
  );
};

const PanelDetailModal = ({ panel, latestByExam, completedCatalog, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [expandedExam, setExpandedExam] = useState(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(panel.doctorPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <Modal onClose={onClose} title={panel.name}>
      <div className="flex items-start gap-3 -mt-1">
        <div className="w-14 h-14 rounded-xl bg-stone-100 flex items-center justify-center text-3xl flex-shrink-0">{panel.icon}</div>
        <div className="flex-1">
          <div className="font-serif text-lg leading-tight">{panel.name}</div>
          <div className="text-xs text-stone-600 mt-1">{panel.layDescription}</div>
        </div>
      </div>

      <Card className="!p-3 bg-stone-50">
        <div className="text-xs text-stone-700 leading-relaxed">{panel.detail}</div>
      </Card>

      <Section title="Texto pra enviar ao médico" subtitle="Copie e cole no WhatsApp ou email">
        <Card className="!p-3 bg-gradient-to-br from-emerald-50 to-teal-50 !border-emerald-200">
          <div className="text-xs text-stone-800 leading-relaxed italic mb-3">"{panel.doctorPrompt}"</div>
          <button onClick={handleCopy} className="w-full py-2 bg-stone-900 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2">
            {copied ? <><Check size={14} /> Copiado!</> : <><Copy size={14} /> Copiar texto</>}
          </button>
        </Card>
      </Section>

      <Section title={`Exames incluídos (${panel.exams.length})`} subtitle="Toque em cada um pra entender">
        <div className="space-y-1.5">
          {panel.exams.map(eid => {
            const ex = EXAM_CATALOG.find(e => e.id === eid);
            if (!ex) return null;
            const latest = latestByExam[eid];
            const isDone = !!latest || !!completedCatalog[eid];
            const status = latest ? statusFromValue(eid, latest.value) : null;
            const expanded = expandedExam === eid;
            return (
              <div key={eid} className={`rounded-xl border overflow-hidden ${isDone ? 'bg-emerald-50/30 border-emerald-200' : 'bg-white border-stone-200'}`}>
                <button onClick={() => setExpandedExam(expanded ? null : eid)} className="w-full p-3 text-left">
                  <div className="flex items-start gap-2">
                    <div className={`w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 ${isDone ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-stone-300'}`}>
                      {isDone && <Check size={12} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="font-medium text-sm">{ex.layName || ex.name}</div>
                          <div className="text-[11px] text-stone-500">{ex.name}{ex.layName && ex.layName !== ex.name ? '' : ''}</div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {latest && status && (
                            <div className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${statusColor[status]}`}>
                              {latest.value}{ex.unit && <span className="opacity-70">{ex.unit}</span>}
                            </div>
                          )}
                          <ChevronDown size={14} className={`text-stone-400 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                        </div>
                      </div>
                    </div>
                  </div>
                </button>
                {expanded && (
                  <div className="px-3 pb-3 pt-1 border-t border-stone-200 bg-white/50 space-y-2 ml-7">
                    {ex.whatItMeasures && (
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-stone-500 font-medium mb-0.5">O que mede</div>
                        <div className="text-xs text-stone-700">{ex.whatItMeasures}</div>
                      </div>
                    )}
                    {ex.whyItMatters && (
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-stone-500 font-medium mb-0.5">Por que importa</div>
                        <div className="text-xs text-stone-700">{ex.whyItMatters}</div>
                      </div>
                    )}
                    {ex.ref && (
                      <div className="text-[11px] text-stone-500 font-mono">
                        Referência: {ex.ref[0]}–{ex.ref[1]} {ex.unit}
                      </div>
                    )}
                    {ex.note && (
                      <div className="text-[11px] text-amber-800 bg-amber-50 p-2 rounded border border-amber-200">
                        💡 {ex.note}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Section>
    </Modal>
  );
};

const HealthSupplements = ({ store }) => {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  const run = async () => {
    setLoading(true);
    const result = await generateSupplements(store.state);
    setAnalysis(result);
    if (result) await store.setSupplements(result.recomendados || []);
    setLoading(false);
  };

  useEffect(() => { run(); }, []);

  if (loading && !analysis) {
    return <div className="space-y-2">{[1, 2, 3].map(i => <div key={i} className="h-24 rounded-xl bg-stone-200 animate-pulse" />)}</div>;
  }

  if (!analysis) {
    return (
      <Card className="!p-6 text-center">
        <button onClick={run} className="text-sm text-stone-600">Tentar gerar análise de suplementos</button>
      </Card>
    );
  }

  const PriorityBadge = ({ p }) => {
    const colors = { alta: 'bg-rose-100 text-rose-800', media: 'bg-amber-100 text-amber-800', baixa: 'bg-stone-100 text-stone-700' };
    return <Tag className={`${colors[p] || colors.baixa} border-transparent`}>{p}</Tag>;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-xs text-stone-500">Análise baseada em exames + objetivo + perfil</div>
        <button onClick={run} disabled={loading} className="text-xs px-3 py-1.5 bg-stone-900 text-white rounded-full flex items-center gap-1.5 disabled:opacity-50">
          {loading ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
          Regerar
        </button>
      </div>

      {analysis.recomendados?.length > 0 && (
        <Section title="Recomendados" subtitle="Baseados nos seus exames">
          <div className="space-y-2">
            {analysis.recomendados.map((s, i) => (
              <Card key={i}>
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="font-medium text-sm">{s.nome}</div>
                  <PriorityBadge p={s.prioridade} />
                </div>
                <div className="font-mono text-xs text-stone-700 mb-1.5">{s.dose}</div>
                <div className="text-xs text-stone-600 leading-relaxed">{s.motivo}</div>
                {s.categoria && <div className="text-[10px] uppercase tracking-wider text-stone-500 mt-2">{s.categoria}</div>}
              </Card>
            ))}
          </div>
        </Section>
      )}

      {analysis.opcionais?.length > 0 && (
        <Section title="Opcionais" subtitle="Considere se fizer sentido pro seu objetivo">
          <div className="space-y-2">
            {analysis.opcionais.map((s, i) => (
              <Card key={i} className="bg-stone-50">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="font-medium text-sm">{s.nome}</div>
                  <PriorityBadge p={s.prioridade} />
                </div>
                <div className="font-mono text-xs text-stone-700 mb-1.5">{s.dose}</div>
                <div className="text-xs text-stone-600">{s.motivo}</div>
              </Card>
            ))}
          </div>
        </Section>
      )}

      {analysis.evitar?.length > 0 && (
        <Section title="Evitar">
          <div className="space-y-2">
            {analysis.evitar.map((s, i) => (
              <Card key={i} className="bg-rose-50 !border-rose-200">
                <div className="font-medium text-sm mb-1">{s.nome}</div>
                <div className="text-xs text-stone-700">{s.motivo}</div>
              </Card>
            ))}
          </div>
        </Section>
      )}

      {analysis.observacao && (
        <Card className="!p-3 bg-amber-50 !border-amber-200">
          <div className="text-xs text-amber-900">⚠️ {analysis.observacao}</div>
        </Card>
      )}
    </div>
  );
};

const HealthAI = ({ store }) => {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const { results } = store.state;

  const run = async () => {
    setLoading(true);
    const result = await analyzeExams(store.state);
    setAnalysis(result);
    setLoading(false);
  };

  useEffect(() => { if (results.length > 0) run(); }, []);

  if (results.length === 0) {
    return (
      <Card className="!p-8 text-center">
        <Sparkles size={28} className="text-stone-300 mx-auto mb-3" />
        <div className="text-sm text-stone-600 mb-1">Registre seus primeiros exames</div>
        <div className="text-xs text-stone-500">A IA vai analisar e cruzar os dados pra te ajudar</div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-xs text-stone-500">Análise gerada por Claude com base nos seus exames</div>
        <button onClick={run} disabled={loading} className="text-xs px-3 py-1.5 bg-stone-900 text-white rounded-full flex items-center gap-1.5 disabled:opacity-50">
          {loading ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
          {loading ? 'Analisando' : 'Regerar'}
        </button>
      </div>

      {loading && !analysis && (
        <div className="space-y-2">
          {[1, 2, 3].map(i => <div key={i} className="h-20 rounded-xl bg-stone-200 animate-pulse" />)}
        </div>
      )}

      {analysis && (
        <>
          <Card className="!p-5 bg-gradient-to-br from-stone-900 to-stone-800 !border-stone-900 text-white">
            <div className="flex items-start gap-3">
              <Sparkles size={18} className="mt-0.5 flex-shrink-0 text-amber-400" />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-stone-400 mb-1">Resumo</div>
                <div className="text-sm leading-relaxed">{analysis.resumo}</div>
              </div>
            </div>
          </Card>

          {analysis.pontos_positivos?.length > 0 && (
            <Section title="Pontos positivos">
              <div className="space-y-1.5">
                {analysis.pontos_positivos.map((p, i) => (
                  <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
                    <Check size={14} className="text-emerald-700 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-emerald-900">{p}</div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {analysis.pontos_atencao?.length > 0 && (
            <Section title="Pontos de atenção">
              <div className="space-y-1.5">
                {analysis.pontos_atencao.map((p, i) => (
                  <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200">
                    <AlertCircle size={14} className="text-amber-700 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-amber-900">{p}</div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {analysis.sugestoes_conversa_medico?.length > 0 && (
            <Section title="Perguntas pro médico" subtitle="Leve na sua próxima consulta">
              <div className="space-y-1.5">
                {analysis.sugestoes_conversa_medico.map((p, i) => (
                  <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-white border border-stone-200">
                    <MessageCircle size={14} className="text-stone-500 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-stone-800">{p}</div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {analysis.proximos_exames?.length > 0 && (
            <Section title="Próximos exames sugeridos">
              <div className="space-y-1.5">
                {analysis.proximos_exames.map((p, i) => (
                  <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-white border border-stone-200">
                    <FlaskConical size={14} className="text-stone-500 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-stone-800">{p}</div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          <div className="text-[10px] text-stone-500 italic text-center pt-2">
            Análise gerada por IA — serve como apoio à conversa com seu médico, não substitui avaliação clínica.
          </div>
        </>
      )}
    </div>
  );
};

const NewResultModal = ({ onClose, onSave }) => {
  const [mode, setMode] = useState('manual');
  const [date, setDate] = useState(todayISO());
  const [lab, setLab] = useState('');
  const [values, setValues] = useState({});
  const [pastedText, setPastedText] = useState('');
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfResult, setPdfResult] = useState(null);
  const [pdfError, setPdfError] = useState(null);

  const handleParse = () => {
    const found = parseExamText(pastedText);
    const v = {};
    found.forEach(f => v[f.id] = f.value);
    setValues(v);
  };

  const handlePdfUpload = async (file) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setPdfError('Arquivo muito grande (máx 10MB)');
      return;
    }
    setPdfFile(file);
    setPdfLoading(true);
    setPdfError(null);
    setPdfResult(null);
    try {
      const result = await extractExamFromPDF(file);
      if (result && result.items) {
        setPdfResult(result);
        if (result.date) setDate(result.date);
        if (result.lab) setLab(result.lab);
        const v = {};
        result.items.forEach(it => { v[it.id] = it.value; });
        setValues(v);
      } else {
        setPdfError('Não consegui extrair valores do PDF. Tente outro arquivo ou use digitação manual.');
      }
    } catch (e) {
      setPdfError('Erro ao processar o PDF: ' + e.message);
    }
    setPdfLoading(false);
  };

  const handleSave = () => {
    const items = Object.entries(values).filter(([, v]) => v !== '' && v != null).map(([id, value]) => ({ id, value: parseFloat(value) })).filter(it => !isNaN(it.value));
    if (items.length === 0) return;
    onSave({ id: crypto.randomUUID(), date, lab, items });
  };

  const valuesFilledCount = Object.values(values).filter(v => v !== '' && v != null && !isNaN(parseFloat(v))).length;

  return (
    <Modal onClose={onClose} title="Registrar exame" onSave={handleSave} disabled={valuesFilledCount === 0} saveLabel={`Salvar (${valuesFilledCount} valores)`}>
      {/* Seletor de modo */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { k: 'manual', l: 'Digitar', icon: FileText },
          { k: 'paste', l: 'Texto', icon: MessageCircle },
          { k: 'pdf', l: 'PDF', icon: Upload },
        ].map(({ k, l, icon: Icon }) => (
          <button key={k} onClick={() => setMode(k)} className={`py-2.5 px-3 rounded-xl text-xs font-medium transition flex items-center justify-center gap-1.5 ${mode === k ? 'bg-stone-900 text-white' : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-400'}`}>
            <Icon size={12} /> {l}
          </button>
        ))}
      </div>

      {/* Info do exame */}
      <div className="grid grid-cols-2 gap-3">
        <FormField label="Data">
          <input type="date" value={date} onChange={e => setDate(e.target.value)} className="input" />
        </FormField>
        <FormField label="Laboratório">
          <input type="text" value={lab} onChange={e => setLab(e.target.value)} placeholder="Ex: Fleury" className="input" />
        </FormField>
      </div>

      {/* Modo: Colar texto */}
      {mode === 'paste' && (
        <div className="space-y-2">
          <FormField label="Cole ou dite o texto do exame" hint="A IA vai detectar os valores automaticamente">
            <VoiceTextarea value={pastedText} onChange={v => setPastedText(v)} rows={5} placeholder="Glicemia: 92 mg/dL..." className="font-mono text-xs" />
          </FormField>
          <button onClick={handleParse} disabled={!pastedText.trim()} className="w-full py-2.5 bg-stone-200 hover:bg-stone-300 rounded-xl text-sm font-medium disabled:opacity-50 transition flex items-center justify-center gap-2">
            <Sparkles size={14} /> Detectar valores
          </button>
        </div>
      )}

      {/* Modo: PDF */}
      {mode === 'pdf' && (
        <div className="space-y-3">
          {!pdfFile && !pdfLoading && (
            <label className="block">
              <input type="file" accept="application/pdf" onChange={e => handlePdfUpload(e.target.files?.[0])} className="hidden" />
              <div className="w-full py-8 px-4 bg-white border-2 border-dashed border-stone-300 rounded-xl cursor-pointer hover:border-stone-500 hover:bg-stone-50 transition text-center">
                <Upload size={24} className="text-stone-500 mx-auto mb-2" />
                <div className="text-sm font-medium text-stone-900">Enviar PDF do exame</div>
                <div className="text-xs text-stone-500 mt-1">Fleury, Dasa, Sabin, Hermes Pardini... até 10MB</div>
              </div>
            </label>
          )}

          {pdfLoading && (
            <div className="py-8 text-center">
              <Loader2 size={24} className="animate-spin text-stone-700 mx-auto mb-2" />
              <div className="text-sm text-stone-700">Lendo o PDF com IA...</div>
              <div className="text-xs text-stone-500 mt-1">Isso pode levar 10-20 segundos</div>
            </div>
          )}

          {pdfError && (
            <Card className="!p-3 bg-rose-50 !border-rose-200">
              <div className="flex items-start gap-2">
                <AlertCircle size={14} className="text-rose-700 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-rose-900">{pdfError}</div>
              </div>
              <button onClick={() => { setPdfError(null); setPdfFile(null); }} className="mt-2 text-xs text-rose-700 underline">Tentar outro PDF</button>
            </Card>
          )}

          {pdfResult && pdfResult.items && (
            <Card className="!p-3 bg-emerald-50 !border-emerald-200">
              <div className="flex items-start gap-2 mb-2">
                <Check size={14} className="text-emerald-700 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <div className="text-sm font-medium text-emerald-900">{pdfResult.items.length} valores extraídos</div>
                  <div className="text-xs text-emerald-800 mt-0.5">{pdfFile?.name}</div>
                </div>
              </div>
              {pdfResult.not_mapped?.length > 0 && (
                <div className="text-[11px] text-emerald-800 italic mt-2 pt-2 border-t border-emerald-200">
                  Exames não mapeados: {pdfResult.not_mapped.slice(0, 3).join(', ')}{pdfResult.not_mapped.length > 3 ? '...' : ''}
                </div>
              )}
              <button onClick={() => { setPdfFile(null); setPdfResult(null); setValues({}); }} className="mt-2 text-xs text-emerald-700 underline">Enviar outro PDF</button>
            </Card>
          )}
        </div>
      )}

      {/* Lista de valores editáveis */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold">
            {mode === 'manual' ? 'Preencha os valores' : 'Valores detectados'}
          </div>
          {valuesFilledCount > 0 && (
            <div className="text-[11px] text-emerald-700 font-medium">{valuesFilledCount} preenchido{valuesFilledCount !== 1 ? 's' : ''}</div>
          )}
        </div>
        <div className="space-y-1.5 max-h-[360px] overflow-y-auto pr-1">
          {EXAM_CATALOG.filter(e => e.ref).map(exam => {
            const v = values[exam.id];
            const hasValue = v !== '' && v != null;
            const status = hasValue ? statusFromValue(exam.id, v) : null;
            return (
              <div key={exam.id} className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border transition ${hasValue ? 'bg-white border-stone-300' : 'bg-white border-stone-200'}`}>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{exam.name}</div>
                  <div className="text-[10px] text-stone-500 font-mono mt-0.5">Ref: {exam.ref[0]}–{exam.ref[1]} {exam.unit}</div>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    step="any"
                    value={v ?? ''}
                    onChange={e => setValues({ ...values, [exam.id]: e.target.value })}
                    className="w-20 px-2 py-1.5 bg-stone-50 border border-stone-300 rounded text-xs font-mono text-right focus:outline-none focus:border-stone-600"
                    placeholder="—"
                  />
                  {status && (
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${status === 'ok' ? 'bg-emerald-500' : status === 'high' ? 'bg-rose-500' : 'bg-amber-500'}`} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
};

const NewConsultModal = ({ onClose, onSave }) => {
  const [f, setF] = useState({ date: todayISO(), doctor: '', specialty: '', notes: '', prescription: '' });
  return (
    <Modal onClose={onClose} title="Registrar consulta" onSave={() => f.doctor && f.notes && onSave({ id: crypto.randomUUID(), ...f })} disabled={!f.doctor || !f.notes}>
      <div className="grid grid-cols-2 gap-3">
        <FormField label="Data">
          <input type="date" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} className="input" />
        </FormField>
        <FormField label="Especialidade">
          <input type="text" value={f.specialty} onChange={e => setF({ ...f, specialty: e.target.value })} placeholder="Cardiologista" className="input" />
        </FormField>
      </div>
      <FormField label="Médico(a)">
        <input type="text" value={f.doctor} onChange={e => setF({ ...f, doctor: e.target.value })} placeholder="Dr. João Silva" className="input" />
      </FormField>
      <FormField label="O que foi discutido" hint="Dite por áudio ou digite">
        <VoiceTextarea value={f.notes} onChange={v => setF({ ...f, notes: v })} rows={4} placeholder="Queixas, achados, impressões..." />
      </FormField>
      <FormField label="Conduta / prescrição">
        <VoiceTextarea value={f.prescription} onChange={v => setF({ ...f, prescription: v })} rows={3} placeholder="Medicações, suplementos, orientações..." />
      </FormField>
    </Modal>
  );
};

// ============ TREINOS ============
const TrainingSection = ({ store }) => {
  const [view, setView] = useState('today');
  const [showLog, setShowLog] = useState(false);
  const [showWorkoutDetail, setShowWorkoutDetail] = useState(null);
  const [showGenerateWorkout, setShowGenerateWorkout] = useState(false);
  const [showModalityModal, setShowModalityModal] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl">Treinos</h2>
          <p className="text-xs text-stone-500 mt-0.5">Plano de 8 semanas · Emagrecimento + Condicionamento</p>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {[['today', 'Hoje'], ['week', 'Semana'], ['workouts', 'Fichas'], ['evolution', 'Evolução'], ['modalities', 'Modalidades'], ['plan', 'Plano'], ['history', 'Histórico']].map(([k, l]) => (
          <button key={k} onClick={() => setView(k)} className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${view === k ? 'bg-stone-900 text-white' : 'bg-white border border-stone-200'}`}>{l}</button>
        ))}
      </div>

      {view === 'today' && <TrainingToday store={store} onLog={() => setShowLog(true)} onOpenWorkout={setShowWorkoutDetail} />}
      {view === 'week' && <TrainingWeek store={store} onOpenWorkout={setShowWorkoutDetail} />}
      {view === 'workouts' && <TrainingWorkouts store={store} onOpenWorkout={setShowWorkoutDetail} onGenerate={() => setShowGenerateWorkout(true)} />}
      {view === 'evolution' && <TrainingEvolution store={store} />}
      {view === 'modalities' && <TrainingModalities store={store} onNew={() => setShowModalityModal(true)} />}
      {view === 'plan' && <TrainingPlan />}
      {view === 'history' && <TrainingHistory store={store} />}

      {showLog && <LogWorkoutModal store={store} onClose={() => setShowLog(false)} onSave={async (log) => { await store.setWorkoutLog([log, ...store.state.workoutLog]); setShowLog(false); }} />}
      {showWorkoutDetail && <WorkoutDetailModal workout={showWorkoutDetail} store={store} onClose={() => setShowWorkoutDetail(null)} onLog={(log) => { store.setWorkoutLog([log, ...store.state.workoutLog]); setShowWorkoutDetail(null); }} />}
      {showGenerateWorkout && <GenerateWorkoutModal store={store} onClose={() => setShowGenerateWorkout(false)} onSave={async (w) => { await store.setWorkouts([w, ...store.state.workouts]); setShowGenerateWorkout(false); }} />}
      {showModalityModal && <NewModalityModal store={store} onClose={() => setShowModalityModal(false)} />}
    </div>
  );
};

const TrainingToday = ({ store, onLog, onOpenWorkout }) => {
  const today = new Date().getDay();
  const dayMap = [6, 0, 1, 2, 3, 4, 5];
  const t = TRAINING_PLAN.weekly[dayMap[today]];
  const modality = store.state.modalities.find(m => m.name === t.modality) || DEFAULT_MODALITIES.find(m => m.name === t.modality);
  const alreadyLogged = store.state.workoutLog.some(l => new Date(l.date).toDateString() === new Date().toDateString());

  const workout = useMemo(() => {
    const mods = store.state.workouts || [];
    // Prefere ficha ligada à modalidade de hoje; senão, pega a primeira
    return mods.find(w => (w.modality || 'Academia') === t.modality) || (t.modality === 'Academia' ? mods[0] : null);
  }, [store.state.workouts, t.modality]);

  if (t.modality === 'Descanso') {
    return (
      <Card className="!p-8 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-stone-100 flex items-center justify-center">
          <Clock size={28} className="text-stone-400" />
        </div>
        <div className="font-serif text-xl mb-1">Dia de descanso</div>
        <div className="text-sm text-stone-500">Recuperação é treino. Durma 7-9h, hidrate-se.</div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="!p-0 overflow-hidden">
        <div className={`bg-gradient-to-br ${modality?.color} p-6 text-white relative overflow-hidden`}>
          <div className="absolute right-0 top-0 opacity-20">
            <Dumbbell size={120} />
          </div>
          <div className="relative">
            <div className="text-[10px] uppercase tracking-[0.2em] opacity-80 mb-2">{dayName()}</div>
            <div className="font-serif text-3xl mb-1">{t.modality}</div>
            <div className="flex items-center gap-3 text-sm opacity-90">
              <span className="flex items-center gap-1"><Timer size={14} /> {t.duration} min</span>
              <span className="flex items-center gap-1"><Flame size={14} /> ~{Math.round(t.duration * 7)} kcal</span>
            </div>
          </div>
        </div>
        {workout && (
          <div className="p-4">
            <div className="font-medium text-sm mb-3">{workout.name}</div>
            <div className="space-y-1.5">
              {workout.exercises.slice(0, 4).map((ex, i) => (
                <div key={ex.id} className="flex items-center gap-3 text-sm">
                  <div className="w-5 h-5 rounded-full bg-stone-100 flex items-center justify-center text-[10px] font-mono">{i + 1}</div>
                  <div className="flex-1 min-w-0 truncate">{ex.name}</div>
                  <div className="text-xs text-stone-500 font-mono">{ex.sets}×{ex.reps}</div>
                </div>
              ))}
              {workout.exercises.length > 4 && <div className="text-[11px] text-stone-500 pl-8">+{workout.exercises.length - 4} exercícios</div>}
            </div>
          </div>
        )}
      </Card>

      {alreadyLogged ? (
        <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50 text-sm text-emerald-800 flex items-center gap-2">
          <Check size={16} /> Treino de hoje já registrado
        </div>
      ) : workout ? (
        <div className="space-y-2">
          <button onClick={() => onOpenWorkout(workout)} className="w-full py-3.5 bg-stone-900 text-white rounded-xl font-medium flex items-center justify-center gap-2 shadow-sm hover:bg-stone-800 transition">
            <Zap size={16} /> Iniciar treino
          </button>
          <div className="text-[10px] text-stone-500 text-center">
            Acompanhe exercício por exercício com peso e reps por série
          </div>
          <button onClick={onLog} className="w-full py-2 text-xs text-stone-600 hover:text-stone-900">
            Registrar rápido (sem tracking)
          </button>
        </div>
      ) : (
        <button onClick={onLog} className="w-full py-3 bg-stone-900 text-white rounded-xl font-medium">
          Registrar treino de hoje
        </button>
      )}
    </div>
  );
};

const TrainingWeek = ({ store, onOpenWorkout }) => {
  const weekStart = new Date(); weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1);
  const weekLogs = store.state.workoutLog.filter(l => new Date(l.date) >= weekStart);

  return (
    <div className="space-y-3">
      {TRAINING_PLAN.weekly.map((t, i) => {
        const date = new Date(weekStart); date.setDate(weekStart.getDate() + i);
        const done = weekLogs.some(l => new Date(l.date).toDateString() === date.toDateString());
        const modality = store.state.modalities.find(m => m.name === t.modality) || DEFAULT_MODALITIES.find(m => m.name === t.modality);
        const isRest = t.modality === 'Descanso';
        const isToday = date.toDateString() === new Date().toDateString();
        return (
          <Card key={i} className={`!p-0 overflow-hidden ${isToday ? '!border-stone-900' : ''}`}>
            <div className="flex items-center">
              <div className={`w-1 self-stretch ${done ? 'bg-emerald-500' : isRest ? 'bg-stone-200' : 'bg-stone-300'}`} />
              <div className="flex-1 p-3 flex items-center gap-3">
                <div className="text-center min-w-[44px]">
                  <div className="text-[10px] text-stone-500 uppercase">{t.day.slice(0, 3)}</div>
                  <div className="font-serif text-lg">{date.getDate()}</div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{t.modality}</div>
                  {!isRest && <div className="text-[11px] text-stone-500">{t.duration} min · {modality?.category}</div>}
                </div>
                {done && <div className="px-2 py-1 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-medium flex items-center gap-1"><Check size={10} /> Feito</div>}
                {isToday && !done && !isRest && <div className="px-2 py-1 rounded-md bg-stone-900 text-white text-[10px] font-medium">HOJE</div>}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
};

const TrainingPlan = () => (
  <div className="space-y-5">
    <Card>
      <div className="text-[10px] uppercase tracking-[0.2em] text-stone-500 mb-1">Objetivo</div>
      <div className="font-serif text-xl mb-1">{TRAINING_PLAN.objective}</div>
      <div className="text-xs text-stone-500">{TRAINING_PLAN.duration} · {TRAINING_PLAN.level}</div>
    </Card>
    <Section title="Fases progressivas" subtitle="Do sedentarismo à rotina completa">
      <div className="space-y-2">
        {TRAINING_PLAN.phases.map((p, i) => (
          <Card key={p.id}>
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-serif text-lg ${i === 0 ? 'bg-emerald-100 text-emerald-800' : i === 1 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'}`}>{i + 1}</div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-medium text-sm">{p.name} — Semanas {p.weeks}</div>
                  <Tag className="bg-stone-100 text-stone-700 border-stone-200">{p.frequency}x/sem</Tag>
                </div>
                <div className="text-xs text-stone-500 mt-0.5">{p.intensity} · {p.duration}</div>
                <div className="text-xs text-stone-700 mt-2">{p.focus}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </Section>
  </div>
);

// Nova: Modalidades customizáveis
const TrainingModalities = ({ store, onNew }) => {
  const { modalities } = store.state;
  const remove = async (id) => {
    if (!confirm('Remover essa modalidade?')) return;
    await store.setModalities(modalities.filter(m => m.id !== id));
  };
  return (
    <div className="space-y-3">
      <div className="text-xs text-stone-500">Modalidades que você pratica. A IA usa isso pra gerar fichas e sugestões.</div>
      <div className="grid grid-cols-2 gap-2">
        {modalities.map(m => (
          <Card key={m.id} className="!p-0 overflow-hidden relative">
            <div className={`bg-gradient-to-br ${m.color} p-4 text-white`}>
              <div className="font-serif text-lg leading-tight">{m.name}</div>
              <div className="text-[11px] opacity-80 mt-0.5">{m.category}</div>
            </div>
            {m.custom && (
              <button onClick={() => remove(m.id)} className="absolute top-1.5 right-1.5 p-1 rounded bg-black/20 hover:bg-black/40 text-white"><X size={10} /></button>
            )}
          </Card>
        ))}
      </div>
      <button onClick={onNew} className="w-full py-3 bg-white border-2 border-dashed border-stone-300 rounded-xl text-sm font-medium text-stone-600 hover:border-stone-500 hover:text-stone-900 transition flex items-center justify-center gap-2">
        <Plus size={14} /> Adicionar modalidade
      </button>
    </div>
  );
};

// Nova: biblioteca de fichas de treino
const TrainingWorkouts = ({ store, onOpenWorkout, onGenerate }) => {
  const { workouts, modalities } = store.state;
  const [filter, setFilter] = useState('all');

  const remove = async (id) => {
    if (!confirm('Remover essa ficha?')) return;
    await store.setWorkouts(workouts.filter(w => w.id !== id));
  };

  // Filtrados e agrupados
  const filtered = filter === 'all' ? workouts : workouts.filter(w => w.modality === filter);

  // Contagem por modalidade pra mostrar nos chips
  const countByModality = useMemo(() => {
    const map = { all: workouts.length };
    modalities.forEach(m => { map[m.name] = workouts.filter(w => w.modality === m.name).length; });
    return map;
  }, [workouts, modalities]);

  return (
    <div className="space-y-3">
      <Card className="!p-4 bg-gradient-to-br from-stone-900 to-stone-800 !border-stone-900 text-white">
        <div className="flex items-start gap-3">
          <Sparkles size={18} className="mt-0.5 flex-shrink-0 text-amber-400" />
          <div className="flex-1">
            <div className="font-serif text-lg mb-1">Gerar ficha com IA</div>
            <div className="text-xs text-stone-400 leading-relaxed mb-3">
              Cada ficha tem modalidade própria, objetivo e pode suportar outras atividades (ex: pernas pra kickboxing).
            </div>
            <button onClick={onGenerate} className="text-xs px-3 py-1.5 bg-amber-400 text-stone-900 rounded-full font-medium flex items-center gap-1.5">
              <Sparkles size={12} /> Criar nova ficha
            </button>
          </div>
        </div>
      </Card>

      {/* Filtro por modalidade */}
      {workouts.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button onClick={() => setFilter('all')} className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${filter === 'all' ? 'bg-stone-900 text-white' : 'bg-white border border-stone-200 text-stone-700'}`}>
            Todas <span className="opacity-60 ml-1">{countByModality.all}</span>
          </button>
          {modalities.filter(m => countByModality[m.name] > 0).map(m => (
            <button
              key={m.id}
              onClick={() => setFilter(m.name)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${filter === m.name ? `bg-gradient-to-br ${m.color} text-white` : 'bg-white border border-stone-200 text-stone-700'}`}
            >
              {m.name} <span className="opacity-60 ml-1">{countByModality[m.name]}</span>
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="text-center py-8 text-stone-400 text-sm">
          {workouts.length === 0 ? 'Nenhuma ficha ainda' : `Nenhuma ficha de ${filter}`}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(w => {
            const mod = modalities.find(m => m.name === w.modality);
            const typeInfo = WORKOUT_TYPES[w.workoutType] || (mod && WORKOUT_TYPES[mod.workoutType]) || WORKOUT_TYPES.generic;
            return (
              <Card key={w.id || w.name} className="!p-0 overflow-hidden">
                {/* Header colorido pela modalidade */}
                {mod && (
                  <div className={`h-1.5 bg-gradient-to-r ${mod.color}`} />
                )}
                <div className="p-3">
                  <button onClick={() => onOpenWorkout(w)} className="w-full text-left">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          {mod && (
                            <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase tracking-wider text-white bg-gradient-to-br ${mod.color}`}>
                              {w.modality}
                            </span>
                          )}
                          <span className="text-[9px] text-stone-500 uppercase tracking-wider">{typeInfo.label}</span>
                        </div>
                        <div className="font-medium text-sm leading-snug">{w.name}</div>
                      </div>
                      {w.id && <button onClick={(e) => { e.stopPropagation(); remove(w.id); }} className="text-stone-400 hover:text-rose-600 flex-shrink-0"><Trash2 size={12} /></button>}
                    </div>
                    {w.objective && <div className="text-[11px] text-stone-600 mt-1 italic">{w.objective}</div>}
                    <div className="flex items-center gap-3 mt-2 text-[11px] text-stone-500">
                      <span>{w.exercises.length} {typeInfo.blockPlural}</span>
                      {w.estimatedDuration && <span>~{w.estimatedDuration} min</span>}
                    </div>
                    {w.supportsModalities?.length > 0 && (
                      <div className="flex items-center gap-1 mt-2 flex-wrap">
                        <span className="text-[9px] uppercase text-stone-500 font-semibold">Suporta:</span>
                        {w.supportsModalities.map(name => {
                          const sm = modalities.find(m => m.name === name);
                          return sm ? (
                            <span key={name} className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-medium text-white bg-gradient-to-br ${sm.color} opacity-75`}>
                              {name}
                            </span>
                          ) : null;
                        })}
                      </div>
                    )}
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Modal pra gerar ficha com IA
const GenerateWorkoutModal = ({ store, onClose, onSave }) => {
  const [f, setF] = useState({
    modality: store.state.modalities[0]?.name || 'Academia',
    objective: '',
    level: 'Intermediário',
    instructions: '',
    supportsModalities: [],
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const selectedModality = store.state.modalities.find(m => m.name === f.modality);
  const selectedType = WORKOUT_TYPES[selectedModality?.workoutType] || WORKOUT_TYPES.generic;
  const otherModalities = store.state.modalities.filter(m => m.name !== f.modality);

  const toggleSupport = (name) => {
    setF(prev => ({
      ...prev,
      supportsModalities: prev.supportsModalities.includes(name)
        ? prev.supportsModalities.filter(x => x !== name)
        : [...prev.supportsModalities, name],
    }));
  };

  const handleGenerate = async () => {
    setLoading(true);
    const workout = await generateWorkoutPlan(store.state, f.modality, f.objective, f.level, f.instructions, {
      supportsModalities: f.supportsModalities,
      workoutType: selectedModality?.workoutType || 'generic',
    });
    if (workout) {
      workout.id = crypto.randomUUID();
      workout.modality = f.modality;
      workout.workoutType = selectedModality?.workoutType || 'generic';
      workout.objective = f.objective || workout.objective;
      workout.supportsModalities = f.supportsModalities;
      workout.createdAt = new Date().toISOString();
      setResult(workout);
    }
    setLoading(false);
  };

  const handleSave = () => {
    if (result) onSave(result);
  };

  return (
    <Modal onClose={onClose} title="Gerar ficha com IA" onSave={result ? handleSave : null} disabled={!result}>
      {!result ? (
        <>
          <FormField label="Modalidade">
            <select value={f.modality} onChange={e => setF({ ...f, modality: e.target.value, supportsModalities: [] })} className="input">
              {store.state.modalities.map(m => <option key={m.id}>{m.name}</option>)}
            </select>
          </FormField>

          {selectedModality && (
            <div className={`-mt-2 px-3 py-2 rounded-lg bg-gradient-to-br ${selectedModality.color} text-white text-[11px] flex items-center justify-between`}>
              <span className="opacity-80 uppercase tracking-wider">Tipo de ficha</span>
              <span className="font-medium">{selectedType.label}</span>
            </div>
          )}

          <FormField label="Objetivo desta ficha">
            <input value={f.objective} onChange={e => setF({ ...f, objective: e.target.value })} placeholder="Ex: hipertrofia de pernas, resistência aeróbica, força explosiva" className="input" />
          </FormField>

          {otherModalities.length > 0 && (
            <div>
              <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold mb-1.5">Esta ficha suporta quais outras modalidades?</div>
              <div className="text-[11px] text-stone-500 mb-2">A IA vai ajustar exercícios pra melhorar performance nessas atividades.</div>
              <div className="flex flex-wrap gap-1.5">
                {otherModalities.map(m => {
                  const selected = f.supportsModalities.includes(m.name);
                  return (
                    <button
                      key={m.id}
                      onClick={() => toggleSupport(m.name)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${selected ? `bg-gradient-to-br ${m.color} text-white border-transparent` : 'bg-white border-stone-300 text-stone-700 hover:border-stone-500'}`}
                    >
                      {selected && <Check size={10} className="inline mr-1" />}{m.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <FormField label="Nível">
            <select value={f.level} onChange={e => setF({ ...f, level: e.target.value })} className="input">
              <option>Iniciante</option>
              <option>Intermediário</option>
              <option>Avançado</option>
            </select>
          </FormField>

          <FormField label="Pedido específico (opcional)">
            <VoiceTextarea value={f.instructions} onChange={v => setF({ ...f, instructions: v })} rows={3} placeholder="Ex: foco em força, sem agachamento livre, máquinas, etc. Ou fale por áudio." />
          </FormField>

          {store.state.profile.temPersonal && f.modality === 'Academia' && (
            <div className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 p-2 rounded">
              ✓ Usando as instruções do seu personal cadastradas no perfil
            </div>
          )}

          <button onClick={handleGenerate} disabled={loading} className="w-full py-2.5 bg-stone-900 text-white rounded-lg font-medium disabled:opacity-50 flex items-center justify-center gap-2">
            {loading ? <><Loader2 size={14} className="animate-spin" /> Gerando...</> : <><Sparkles size={14} /> Gerar ficha</>}
          </button>
        </>
      ) : (
        <div className="space-y-3">
          <div>
            <div className="font-serif text-lg">{result.name}</div>
            {result.objective && <div className="text-xs text-stone-500 mt-0.5">{result.objective}</div>}
          </div>
          {result.warmup && (
            <Card className="!p-3">
              <div className="text-[10px] uppercase tracking-wider text-stone-500 mb-1">Aquecimento</div>
              <div className="text-xs">{result.warmup}</div>
            </Card>
          )}
          <div className="space-y-1.5">
            {result.exercises.map((ex, i) => (
              <Card key={i} className="!p-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="text-sm font-medium">{i + 1}. {ex.name}</div>
                    {ex.notes && <div className="text-[11px] text-stone-500 italic mt-1">{ex.notes}</div>}
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-xs text-stone-700">{ex.sets}×{ex.reps}</div>
                    {ex.rest && <div className="text-[10px] text-stone-500">{ex.rest}</div>}
                  </div>
                </div>
              </Card>
            ))}
          </div>
          {result.cooldown && (
            <Card className="!p-3">
              <div className="text-[10px] uppercase tracking-wider text-stone-500 mb-1">Desaquecimento</div>
              <div className="text-xs">{result.cooldown}</div>
            </Card>
          )}
          {result.tips?.length > 0 && (
            <div>
              <div className="text-[10px] uppercase tracking-wider text-stone-500 mb-1">Dicas</div>
              <div className="space-y-1">
                {result.tips.map((t, i) => <div key={i} className="text-xs text-stone-700">• {t}</div>)}
              </div>
            </div>
          )}
          <button onClick={() => { setResult(null); }} className="w-full py-2 bg-stone-100 rounded-lg text-sm">Gerar outra</button>
        </div>
      )}
    </Modal>
  );
};

// Modal pra adicionar nova modalidade
const NewModalityModal = ({ store, onClose }) => {
  const [f, setF] = useState({ name: '', category: 'Cardio', color: MODALITY_COLORS[4], workoutType: 'generic' });
  const handleSave = async () => {
    if (!f.name) return;
    const newMod = { id: 'custom_' + crypto.randomUUID().slice(0, 8), name: f.name, category: f.category, color: f.color, workoutType: f.workoutType, custom: true };
    await store.setModalities([...store.state.modalities, newMod]);
    onClose();
  };

  // Sugere tipo de ficha baseado na categoria
  const suggestType = (cat) => {
    if (cat === 'Força') return 'strength';
    if (cat === 'Cardio') return 'cardio';
    if (cat === 'Lutas') return 'martial';
    if (cat === 'Esporte') return 'racquet';
    return 'generic';
  };

  return (
    <Modal onClose={onClose} title="Nova modalidade" onSave={handleSave} disabled={!f.name}>
      <FormField label="Nome"><input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="Ex: Tênis de mesa, Crossfit, Yoga" className="input" /></FormField>

      <FormField label="Categoria">
        <select value={f.category} onChange={e => { const cat = e.target.value; setF({ ...f, category: cat, workoutType: suggestType(cat) }); }} className="input">
          <option>Cardio</option>
          <option>Força</option>
          <option>Lutas</option>
          <option>Esporte</option>
          <option>Flexibilidade</option>
          <option>Mobilidade</option>
        </select>
      </FormField>

      <FormField label="Tipo de ficha">
        <select value={f.workoutType} onChange={e => setF({ ...f, workoutType: e.target.value })} className="input">
          {Object.entries(WORKOUT_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <div className="text-[10px] text-stone-500 mt-1">Define quais campos aparecem quando você executa o treino (peso+reps, distância+tempo, etc).</div>
      </FormField>

      <FormField label="Cor">
        <div className="grid grid-cols-4 gap-2">
          {MODALITY_COLORS.map(c => (
            <button key={c} onClick={() => setF({ ...f, color: c })} className={`h-10 rounded-lg bg-gradient-to-br ${c} ${f.color === c ? 'ring-2 ring-stone-900 ring-offset-2' : ''}`} />
          ))}
        </div>
      </FormField>
    </Modal>
  );
};

// ============ TRAINING EVOLUTION: progressão exercício-por-exercício ============
const TrainingEvolution = ({ store }) => {
  const logs = store.state.workoutLog || [];
  const [range, setRange] = useState('3m');

  // Agregação temporal (volume + duração por semana/mês)
  const trainingAgg = useMemo(() => aggregateTraining(logs, range), [logs, range]);

  // Frequência por modalidade
  const byModality = useMemo(() => trainingByModality(logs, range, store.state.modalities), [logs, range, store.state.modalities]);

  // Sessões totais no período
  const totalSessions = trainingAgg.reduce((s, b) => s + b.count, 0);
  const totalMinutes = trainingAgg.reduce((s, b) => s + b.duration, 0);
  const totalVolume = trainingAgg.reduce((s, b) => s + b.volume, 0);

  // Agrega dados por exercício (musculação)
  const exerciseData = useMemo(() => {
    const start = getWindowStart(range);
    const map = {};
    logs.filter(l => new Date(l.date) >= start).forEach(log => {
      if (!log.exerciseData) return;
      Object.entries(log.exerciseData).forEach(([exId, sets]) => {
        const doneSets = sets.filter(s => s.done);
        if (doneSets.length === 0) return;
        const maxWeight = Math.max(...doneSets.map(s => parseFloat(s.weight) || 0));
        const totalReps = doneSets.reduce((sum, s) => sum + (parseInt(s.reps) || 0), 0);
        const volume = doneSets.reduce((sum, s) => sum + ((parseFloat(s.weight) || 0) * (parseInt(s.reps) || 0)), 0);
        let name = exId;
        store.state.workouts.forEach(w => {
          const ex = w.exercises?.find(e => e.id === exId);
          if (ex) name = ex.name;
        });
        if (!map[exId]) map[exId] = { id: exId, name, sessions: [] };
        map[exId].sessions.push({ date: log.date, maxWeight, totalReps, volume, setsDone: doneSets.length });
      });
    });
    Object.values(map).forEach(ex => ex.sessions.sort((a, b) => new Date(a.date) - new Date(b.date)));
    return Object.values(map).sort((a, b) => b.sessions.length - a.sessions.length);
  }, [logs, store.state.workouts, range]);

  if (logs.length === 0) {
    return (
      <Card className="!p-8 text-center">
        <TrendingUp size={28} className="text-stone-300 mx-auto mb-3" />
        <div className="text-sm text-stone-600 mb-1">Sem dados de evolução ainda</div>
        <div className="text-xs text-stone-500">Registre treinos pra ver evolução aqui</div>
      </Card>
    );
  }

  // Cores Tailwind → hex pro Recharts
  const gradientColor = (gradStr) => {
    if (gradStr?.includes('blue')) return '#2563eb';
    if (gradStr?.includes('stone-700') || gradStr?.includes('stone-900')) return '#44403c';
    if (gradStr?.includes('rose')) return '#e11d48';
    if (gradStr?.includes('emerald') || gradStr?.includes('teal')) return '#059669';
    if (gradStr?.includes('purple')) return '#9333ea';
    if (gradStr?.includes('amber')) return '#f59e0b';
    if (gradStr?.includes('indigo')) return '#4f46e5';
    return '#78716c';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold">Evolução</div>
        <TimeRangeSelector value={range} onChange={setRange} />
      </div>

      {/* Resumo do período */}
      <div className="grid grid-cols-3 gap-2">
        <Card className="!p-3">
          <div className="text-[10px] uppercase tracking-wider text-stone-500 font-semibold">Sessões</div>
          <div className="font-serif text-2xl">{totalSessions}</div>
        </Card>
        <Card className="!p-3">
          <div className="text-[10px] uppercase tracking-wider text-stone-500 font-semibold">Horas</div>
          <div className="font-serif text-2xl">{Math.round(totalMinutes / 60)}</div>
        </Card>
        <Card className="!p-3">
          <div className="text-[10px] uppercase tracking-wider text-stone-500 font-semibold">Volume</div>
          <div className="font-serif text-2xl">{totalVolume > 1000 ? `${Math.round(totalVolume / 1000)}k` : Math.round(totalVolume)}</div>
        </Card>
      </div>

      {/* Volume/duração por período */}
      {trainingAgg.length >= 2 && (
        <Card className="!p-3">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold">Duração por período</div>
              <div className="text-[11px] text-stone-500">minutos totais</div>
            </div>
          </div>
          <div className="h-40 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trainingAgg} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" vertical={false} />
                <Bar dataKey="duration" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Tooltip
                  cursor={{ fill: '#f5f5f4' }}
                  contentStyle={{ background: 'white', border: '1px solid #e7e5e4', borderRadius: 6, fontSize: 11 }}
                  formatter={(v, name) => [`${v} min`, 'Duração']}
                />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#78716c' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: '#78716c' }} axisLine={false} tickLine={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {/* Frequência por modalidade */}
      {byModality.length > 0 && (
        <Card className="!p-3">
          <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold mb-2">Sessões por modalidade</div>
          <div className="space-y-2">
            {byModality.map(m => {
              const maxCount = byModality[0].count;
              const pct = maxCount > 0 ? (m.count / maxCount) * 100 : 0;
              return (
                <div key={m.name}>
                  <div className="flex items-center justify-between mb-0.5">
                    <div className="text-xs font-medium">{m.name}</div>
                    <div className="text-xs font-mono text-stone-500">{m.count}</div>
                  </div>
                  <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden">
                    <div className={`h-full bg-gradient-to-r ${m.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Exercícios de musculação */}
      {exerciseData.length > 0 && (
        <div>
          <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold mb-2">Exercícios · Musculação</div>
          <div className="space-y-3">
            {exerciseData.map(ex => <ExerciseEvolutionCard key={ex.id} exercise={ex} />)}
          </div>
        </div>
      )}
    </div>
  );
};

const ExerciseEvolutionCard = ({ exercise }) => {
  const { sessions } = exercise;
  const latest = sessions[sessions.length - 1];
  const first = sessions[0];
  const weightDelta = latest.maxWeight - first.maxWeight;
  const volumeDelta = latest.volume - first.volume;

  // Normaliza dados pra mini-chart
  const maxWeightOverall = Math.max(...sessions.map(s => s.maxWeight));
  const minWeightOverall = Math.min(...sessions.map(s => s.maxWeight));
  const weightRange = maxWeightOverall - minWeightOverall || 1;

  const maxVolumeOverall = Math.max(...sessions.map(s => s.volume));
  const minVolumeOverall = Math.min(...sessions.map(s => s.volume));
  const volumeRange = maxVolumeOverall - minVolumeOverall || 1;

  return (
    <Card>
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm">{exercise.name}</div>
          <div className="text-[11px] text-stone-500 mt-0.5">{sessions.length} sessões registradas</div>
        </div>
        {sessions.length > 1 && (
          <div className={`text-[10px] font-mono px-2 py-1 rounded-md font-semibold ${weightDelta > 0 ? 'bg-emerald-100 text-emerald-800' : weightDelta < 0 ? 'bg-amber-100 text-amber-800' : 'bg-stone-100 text-stone-600'}`}>
            {weightDelta > 0 ? '↑ +' : weightDelta < 0 ? '↓ ' : ''}{weightDelta}kg
          </div>
        )}
      </div>

      {/* Métricas atuais */}
      <div className="grid grid-cols-3 gap-2 mb-3">
        <MiniStat label="Peso máx" value={`${latest.maxWeight}kg`} />
        <MiniStat label="Volume" value={Math.round(latest.volume)} />
        <MiniStat label="Reps" value={latest.totalReps} />
      </div>

      {/* Mini chart de peso */}
      {sessions.length > 1 && (
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="text-[9px] uppercase tracking-wider text-stone-500 font-semibold">Peso máximo (kg)</div>
              <div className="text-[10px] text-stone-500 font-mono">{minWeightOverall} → {maxWeightOverall}</div>
            </div>
            <svg viewBox={`0 0 ${sessions.length * 20} 40`} className="w-full h-10">
              <polyline
                points={sessions.map((s, i) => {
                  const x = i * 20 + 10;
                  const y = 35 - ((s.maxWeight - minWeightOverall) / weightRange) * 30;
                  return `${x},${y}`;
                }).join(' ')}
                fill="none"
                stroke="#1c1917"
                strokeWidth="1.5"
              />
              {sessions.map((s, i) => {
                const x = i * 20 + 10;
                const y = 35 - ((s.maxWeight - minWeightOverall) / weightRange) * 30;
                return <circle key={i} cx={x} cy={y} r="2" fill="#1c1917" />;
              })}
            </svg>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="text-[9px] uppercase tracking-wider text-stone-500 font-semibold">Volume (kg × reps)</div>
              <div className={`text-[10px] font-mono font-semibold ${volumeDelta > 0 ? 'text-emerald-700' : volumeDelta < 0 ? 'text-amber-700' : 'text-stone-500'}`}>
                {volumeDelta > 0 ? '+' : ''}{Math.round(volumeDelta)}
              </div>
            </div>
            <svg viewBox={`0 0 ${sessions.length * 20} 40`} className="w-full h-10">
              {sessions.map((s, i) => {
                const x = i * 20 + 4;
                const height = ((s.volume - minVolumeOverall) / volumeRange) * 30 + 4;
                const y = 38 - height;
                return <rect key={i} x={x} y={y} width="12" height={height} fill="#10b981" opacity="0.75" rx="1.5" />;
              })}
            </svg>
          </div>
        </div>
      )}

      {/* Últimas sessões */}
      <div className="mt-3 pt-3 border-t border-stone-200 space-y-1">
        <div className="text-[9px] uppercase tracking-wider text-stone-500 font-semibold mb-1.5">Últimas sessões</div>
        {sessions.slice(-5).reverse().map((s, i) => (
          <div key={i} className="flex items-center justify-between text-[11px] py-1">
            <div className="text-stone-500 font-mono">{new Date(s.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-stone-700">{s.maxWeight}kg</span>
              <span className="text-stone-500">{s.setsDone} séries</span>
              <span className="font-mono text-emerald-700 font-semibold">vol {Math.round(s.volume)}</span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

const TrainingHistory = ({ store }) => {
  const logs = store.state.workoutLog;
  const [expanded, setExpanded] = useState(null);
  if (logs.length === 0) return <div className="text-center py-12 text-stone-400 text-sm">Nenhum treino registrado</div>;
  return (
    <div className="space-y-2">
      {logs.map(l => {
        const modality = store.state.modalities.find(m => m.name === l.modality) || DEFAULT_MODALITIES[0];
        const hasDetails = !!l.exerciseData;
        const isExpanded = expanded === l.id;

        // Calcula métricas se houver detalhes
        let totalVolume = 0;
        let totalSets = 0;
        let exerciseNames = [];
        if (hasDetails) {
          Object.entries(l.exerciseData).forEach(([exId, sets]) => {
            const doneSets = sets.filter(s => s.done);
            if (doneSets.length === 0) return;
            totalSets += doneSets.length;
            doneSets.forEach(s => { totalVolume += (parseFloat(s.weight) || 0) * (parseInt(s.reps) || 0); });
            // Acha nome
            let name = exId;
            store.state.workouts.forEach(w => {
              const ex = w.exercises?.find(e => e.id === exId);
              if (ex) name = ex.name;
            });
            exerciseNames.push({ id: exId, name, sets: doneSets });
          });
        }

        return (
          <Card key={l.id}>
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${modality?.color || 'from-stone-500 to-stone-700'} flex items-center justify-center text-white flex-shrink-0`}>
                <Dumbbell size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-medium text-sm">{l.workoutName || l.modality}</div>
                  <button onClick={() => store.setWorkoutLog(logs.filter(x => x.id !== l.id))} className="text-stone-400 hover:text-rose-600 flex-shrink-0"><Trash2 size={12} /></button>
                </div>
                <div className="text-xs text-stone-500">{fmtDate(l.date)} · {l.duration}min{l.rpe ? ` · RPE ${l.rpe}/10` : ''}</div>

                {hasDetails && (
                  <div className="flex items-center gap-3 mt-1.5 text-[11px]">
                    <span className="text-stone-600">{totalSets} séries</span>
                    <span className="text-stone-600">Volume: <span className="font-mono font-semibold">{Math.round(totalVolume)}</span></span>
                    <button onClick={() => setExpanded(isExpanded ? null : l.id)} className="text-stone-900 font-medium hover:underline ml-auto flex items-center gap-1">
                      {isExpanded ? 'Ocultar' : 'Ver detalhes'}
                      <ChevronDown size={11} className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                )}

                {l.notes && <div className="text-xs text-stone-600 mt-1.5 italic">{l.notes}</div>}

                {isExpanded && hasDetails && (
                  <div className="mt-3 pt-3 border-t border-stone-200 space-y-2.5">
                    {exerciseNames.map(ex => (
                      <div key={ex.id} className="text-xs">
                        <div className="font-medium mb-1">{ex.name}</div>
                        <div className="space-y-0.5 pl-2">
                          {ex.sets.map((s, si) => (
                            <div key={si} className="flex items-center gap-2 text-[11px] text-stone-600 font-mono">
                              <span className="text-stone-400">{si + 1}.</span>
                              <span>{s.weight || '-'}kg × {s.reps || '-'} reps</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
};

const LogWorkoutModal = ({ store, onClose, onSave }) => {
  const today = new Date().getDay();
  const dayMap = [6, 0, 1, 2, 3, 4, 5];
  const t = TRAINING_PLAN.weekly[dayMap[today]];
  const [f, setF] = useState({ date: todayISO(), modality: t.modality !== 'Descanso' ? t.modality : 'Academia', duration: t.duration || 50, rpe: 6, notes: '' });
  return (
    <Modal onClose={onClose} title="Registrar treino" onSave={() => onSave({ id: crypto.randomUUID(), ...f })}>
      <FormField label="Data"><input type="date" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} className="input" /></FormField>
      <FormField label="Modalidade">
        <select value={f.modality} onChange={e => setF({ ...f, modality: e.target.value })} className="input">
          {store.state.modalities.map(m => <option key={m.id}>{m.name}</option>)}
        </select>
      </FormField>
      <div className="grid grid-cols-2 gap-3">
        <FormField label="Duração (min)"><input type="number" value={f.duration} onChange={e => setF({ ...f, duration: +e.target.value })} className="input" /></FormField>
        <FormField label={`Esforço (RPE): ${f.rpe}/10`}><input type="range" min="1" max="10" value={f.rpe} onChange={e => setF({ ...f, rpe: +e.target.value })} className="w-full mt-2" /></FormField>
      </div>
      <FormField label="Notas (opcional)"><VoiceTextarea value={f.notes} onChange={v => setF({ ...f, notes: v })} rows={2} placeholder="Como foi o treino..." /></FormField>
    </Modal>
  );
};

const WorkoutDetailModal = ({ workout, store, onClose, onLog }) => {
  // Detecta o tipo de ficha pra decidir quais campos renderizar
  const workoutType = useMemo(() => getWorkoutType(workout, store.state.modalities), [workout, store.state.modalities]);
  const modality = useMemo(() => store.state.modalities.find(m => m.name === workout.modality), [workout.modality, store.state.modalities]);

  // Estrutura de tracking dinâmica: cada field do workoutType vira uma chave
  const initEmptySet = () => {
    const s = { done: false, skipped: false };
    workoutType.fields.forEach(f => { s[f.key] = ''; });
    return s;
  };

  const [sessions, setSessions] = useState(() => {
    const init = {};
    workout.exercises.forEach(ex => {
      const numSets = parseInt(ex.sets) || workoutType.defaultSets;
      init[ex.id] = Array.from({ length: numSets }, () => initEmptySet());
    });
    return init;
  });
  const [expanded, setExpanded] = useState(workout.exercises[0]?.id || null);
  const [startTime] = useState(new Date());
  const [notes, setNotes] = useState('');

  // Busca última sessão desse mesmo workout pra comparar
  const lastSession = useMemo(() => {
    const logs = (store.state.workoutLog || []).filter(l =>
      l.workoutId === workout.id && l.exerciseData
    ).sort((a, b) => new Date(b.date) - new Date(a.date));
    return logs[0] || null;
  }, [workout.id, store.state.workoutLog]);

  const updateSet = (exId, setIdx, field, value) => {
    setSessions(prev => ({
      ...prev,
      [exId]: prev[exId].map((s, i) => i === setIdx ? { ...s, [field]: value } : s),
    }));
  };

  const markSetDone = (exId, setIdx) => {
    setSessions(prev => ({
      ...prev,
      [exId]: prev[exId].map((s, i) => i === setIdx ? { ...s, done: !s.done, skipped: false } : s),
    }));
  };

  const addSet = (exId) => {
    setSessions(prev => ({
      ...prev,
      [exId]: [...prev[exId], initEmptySet()],
    }));
  };

  const removeSet = (exId, setIdx) => {
    setSessions(prev => ({
      ...prev,
      [exId]: prev[exId].filter((_, i) => i !== setIdx),
    }));
  };

  // Stats dinâmicas: calcula métricas principais do tipo
  const computeStats = (sets) => {
    const done = sets.filter(s => s.done);
    if (done.length === 0) return null;
    const stats = { setsDone: done.length, totalSets: sets.length };
    // Strength: maxWeight + volume
    if (workoutType === WORKOUT_TYPES.strength) {
      stats.maxWeight = Math.max(...done.map(s => parseFloat(s.weight) || 0));
      stats.volume = done.reduce((sum, s) => sum + ((parseFloat(s.weight) || 0) * (parseInt(s.reps) || 0)), 0);
      stats.primary = `${stats.maxWeight}kg`;
      stats.secondary = `Vol ${Math.round(stats.volume)}`;
    }
    // Swimming: distância total + tempo total
    else if (workoutType === WORKOUT_TYPES.swimming) {
      stats.totalDistance = done.reduce((sum, s) => sum + (parseFloat(s.distance) || 0), 0);
      stats.totalTime = done.reduce((sum, s) => sum + (parseFloat(s.time) || 0), 0);
      stats.primary = `${stats.totalDistance}m`;
      stats.secondary = `${Math.round(stats.totalTime / 60)}min`;
    }
    // Martial/Racquet/Generic: duração total
    else {
      stats.totalDuration = done.reduce((sum, s) => sum + (parseFloat(s.duration) || 0), 0);
      stats.avgIntensity = done.reduce((sum, s) => sum + (parseFloat(s.intensity) || 0), 0) / done.length;
      stats.primary = `${stats.totalDuration}min`;
      stats.secondary = `RPE ${stats.avgIntensity.toFixed(1)}`;
    }
    return stats;
  };

  const getExerciseStats = (exId) => computeStats(sessions[exId] || []);
  const getLastExerciseStats = (exId) => {
    if (!lastSession?.exerciseData?.[exId]) return null;
    return computeStats(lastSession.exerciseData[exId]);
  };

  const totalDone = Object.values(sessions).reduce((sum, sets) => sum + sets.filter(s => s.done).length, 0);
  const totalSets = Object.values(sessions).reduce((sum, sets) => sum + sets.length, 0);
  const progressPct = totalSets > 0 ? Math.round((totalDone / totalSets) * 100) : 0;

  const handleFinish = () => {
    const endTime = new Date();
    const duration = Math.round((endTime - startTime) / 60000);
    const log = {
      id: crypto.randomUUID(),
      workoutId: workout.id,
      workoutName: workout.name,
      workoutType: workout.workoutType || 'strength',
      date: new Date().toISOString(),
      modality: workout.modality || 'Academia',
      duration,
      rpe: 7,
      notes,
      exerciseData: sessions,
      totalSets: totalDone,
    };
    onLog(log);
  };

  // Define o template do grid dinamicamente pelo número de fields
  const nFields = workoutType.fields.length;
  const gridCols = `32px ${workoutType.fields.map(() => '1fr').join(' ')} 40px 40px`;

  return (
    <Modal onClose={onClose} title={workout.name} onSave={totalDone > 0 ? handleFinish : null} saveLabel={`Finalizar treino (${totalDone}/${totalSets} ${workoutType.setLabel}s)`}>
      {/* Header colorido da modalidade */}
      {modality && (
        <div className={`-mx-5 -mt-5 mb-2 px-5 py-3 bg-gradient-to-br ${modality.color} text-white`}>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] opacity-80">{modality.name} · {workoutType.label}</div>
              {workout.objective && <div className="text-xs opacity-90 mt-0.5">{workout.objective}</div>}
            </div>
            {workout.supportsModalities?.length > 0 && (
              <div className="text-[10px] text-right opacity-80">
                Suporta<br/>{workout.supportsModalities.slice(0, 2).join(', ')}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Barra de progresso do treino */}
      <Card className="!p-3 bg-gradient-to-br from-stone-900 to-stone-800 !border-stone-900 text-white">
        <div className="flex items-center justify-between mb-2">
          <div>
            <div className="text-[10px] uppercase tracking-[0.15em] text-stone-400 font-semibold">Progresso</div>
            <div className="font-serif text-lg">{totalDone} de {totalSets} {workoutType.setLabel}s</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-[0.15em] text-stone-400 font-semibold">Tempo</div>
            <div className="font-mono text-sm">{Math.round((new Date() - startTime) / 60000)}min</div>
          </div>
        </div>
        <div className="h-1.5 bg-stone-700 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all" style={{ width: `${progressPct}%` }} />
        </div>
      </Card>

      {lastSession && (
        <Card className="!p-2.5 bg-blue-50 !border-blue-200">
          <div className="flex items-center gap-2 text-xs text-blue-900">
            <TrendingUp size={12} />
            Última sessão: {new Date(lastSession.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })} · {lastSession.totalSets} {workoutType.setLabel}s · {lastSession.duration}min
          </div>
        </Card>
      )}

      {/* Lista de blocos/exercícios */}
      <div className="space-y-2">
        {workout.exercises.map((ex, i) => {
          const sets = sessions[ex.id] || [];
          const stats = getExerciseStats(ex.id);
          const lastStats = getLastExerciseStats(ex.id);
          const isExpanded = expanded === ex.id;
          const allDone = sets.length > 0 && sets.every(s => s.done || s.skipped);
          const hasProgress = stats && lastStats && stats.primary && lastStats.primary && parseFloat(stats.primary) > parseFloat(lastStats.primary);

          return (
            <div key={ex.id} className={`rounded-xl border transition ${allDone ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-stone-200'}`}>
              {/* Header do bloco */}
              <button onClick={() => setExpanded(isExpanded ? null : ex.id)} className="w-full p-3 flex items-start gap-2.5 text-left">
                <div className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 text-[10px] font-bold ${allDone ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-stone-300 text-stone-500'}`}>
                  {allDone ? <Check size={12} /> : i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-medium text-sm leading-snug">{ex.name}</div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {hasProgress && <TrendingUp size={12} className="text-emerald-600" />}
                      <div className="font-mono text-[11px] text-stone-500">{stats ? `${stats.setsDone}/${stats.totalSets}` : `${sets.length}×${ex.reps || workoutType.defaultRepsText}`}</div>
                    </div>
                  </div>
                  {ex.notes && <div className="text-[11px] text-stone-500 italic mt-0.5">{ex.notes}</div>}
                  {stats && stats.primary && (
                    <div className="flex items-center gap-3 mt-1 text-[10px]">
                      <span className="text-stone-600 font-mono font-semibold">{stats.primary}</span>
                      <span className="text-stone-600 font-mono">{stats.secondary}</span>
                    </div>
                  )}
                </div>
                <ChevronDown size={14} className={`text-stone-400 flex-shrink-0 transition-transform mt-1 ${isExpanded ? 'rotate-180' : ''}`} />
              </button>

              {/* Séries expandidas */}
              {isExpanded && (
                <div className="px-3 pb-3 border-t border-stone-200">
                  {/* Comparação com última sessão */}
                  {lastStats && (
                    <div className="mt-2.5 mb-3 px-2.5 py-2 bg-stone-50 rounded-lg border border-stone-200 text-[11px]">
                      <div className="text-[9px] uppercase tracking-wider text-stone-500 font-semibold mb-1">Última sessão</div>
                      <div className="flex items-center gap-3 font-mono">
                        <span className="font-semibold">{lastStats.primary}</span>
                        <span>{lastStats.secondary}</span>
                        <span>{lastStats.setsDone} {workoutType.setLabel}s</span>
                      </div>
                    </div>
                  )}

                  {/* Grid de séries dinâmico */}
                  <div className="space-y-1.5">
                    {/* Header do grid */}
                    <div className="grid gap-2 px-1 text-[9px] uppercase tracking-wider text-stone-500 font-semibold" style={{ gridTemplateColumns: gridCols }}>
                      <div>{workoutType.setLabel === 'série' ? 'Sér' : workoutType.setLabel === 'round' ? 'Rnd' : '#'}</div>
                      {workoutType.fields.map(f => (
                        <div key={f.key}>{f.label}{f.unit ? ` (${f.unit})` : ''}</div>
                      ))}
                      <div></div>
                      <div></div>
                    </div>
                    {sets.map((set, si) => {
                      const lastSet = lastSession?.exerciseData?.[ex.id]?.[si];
                      return (
                        <div key={si} className={`grid gap-2 items-center p-2 rounded-lg border transition ${set.done ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-stone-200'}`} style={{ gridTemplateColumns: gridCols }}>
                          <div className="text-xs font-mono text-center font-semibold text-stone-600">{si + 1}</div>
                          {workoutType.fields.map(f => (
                            <div key={f.key}>
                              <input
                                type={f.type}
                                step={f.step}
                                value={set[f.key] || ''}
                                onChange={e => updateSet(ex.id, si, f.key, e.target.value)}
                                placeholder={lastSet?.[f.key] ? `${lastSet[f.key]}` : ''}
                                className="w-full px-2 py-1.5 bg-stone-50 border border-stone-300 rounded text-sm font-mono text-center focus:outline-none focus:border-stone-600"
                              />
                              {lastSet?.[f.key] && <div className="text-[9px] text-stone-400 text-center mt-0.5 font-mono">prev: {lastSet[f.key]}{f.unit}</div>}
                            </div>
                          ))}
                          <button
                            onClick={() => markSetDone(ex.id, si)}
                            className={`w-9 h-9 rounded-md flex items-center justify-center ${set.done ? 'bg-emerald-600 text-white' : 'bg-stone-100 text-stone-500 hover:bg-stone-200'}`}
                            aria-label="Marcar feita"
                          >
                            <Check size={14} />
                          </button>
                          <button
                            onClick={() => removeSet(ex.id, si)}
                            className="w-9 h-9 rounded-md bg-stone-100 text-stone-400 hover:bg-rose-100 hover:text-rose-600 flex items-center justify-center"
                            aria-label="Remover série"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => addSet(ex.id)}
                    className="w-full mt-2 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5"
                  >
                    <Plus size={12} /> Adicionar {workoutType.setLabel}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <FormField label="Notas do treino (opcional)">
        <VoiceTextarea value={notes} onChange={setNotes} rows={2} placeholder="Como foi, sensações, ajustes..." />
      </FormField>
    </Modal>
  );
};

// ============ DIETA ============
const DietSection = ({ store }) => {
  const [view, setView] = useState('today');
  const [showNewRecipe, setShowNewRecipe] = useState(false);
  const [showPantry, setShowPantry] = useState(false);
  const [recipeDetail, setRecipeDetail] = useState(null);
  const [showGenerateRecipe, setShowGenerateRecipe] = useState(false);
  const [showGenerateWeekly, setShowGenerateWeekly] = useState(false);
  const [showShoppingList, setShowShoppingList] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl">Dieta</h2>
          <p className="text-xs text-stone-500 mt-0.5">Receitas, plano semanal e sugestões</p>
        </div>
        <div className="flex gap-1.5">
          <button onClick={() => setShowShoppingList(true)} className="text-xs px-3 py-1.5 bg-white border border-stone-300 rounded-full flex items-center gap-1.5">
            🛒 Compras
          </button>
          <button onClick={() => setShowPantry(true)} className="text-xs px-3 py-1.5 bg-white border border-stone-300 rounded-full flex items-center gap-1.5">
            <ChefHat size={12} /> Despensa
          </button>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {[['today', 'Hoje'], ['weekly', 'Semanal'], ['evolution', 'Evolução'], ['recipes', 'Receitas'], ['suggestions', 'Sugestões']].map(([k, l]) => (
          <button key={k} onClick={() => setView(k)} className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${view === k ? 'bg-stone-900 text-white' : 'bg-white border border-stone-200'}`}>{l}</button>
        ))}
      </div>

      {view === 'today' && <DietToday store={store} onOpenRecipe={setRecipeDetail} />}
      {view === 'weekly' && <DietWeekly store={store} onGenerate={() => setShowGenerateWeekly(true)} onOpenList={() => setShowShoppingList(true)} />}
      {view === 'evolution' && <DietEvolution store={store} />}
      {view === 'recipes' && <DietRecipes store={store} onOpenRecipe={setRecipeDetail} onNew={() => setShowNewRecipe(true)} onGenerate={() => setShowGenerateRecipe(true)} />}
      {view === 'suggestions' && <DietSuggestions store={store} onOpenRecipe={setRecipeDetail} />}

      {showNewRecipe && <NewRecipeModal onClose={() => setShowNewRecipe(false)} onSave={async (r) => { await store.setRecipes([r, ...store.state.recipes]); setShowNewRecipe(false); }} />}
      {showPantry && <PantryModal store={store} onClose={() => setShowPantry(false)} />}
      {recipeDetail && <RecipeDetailModal recipe={recipeDetail} store={store} onClose={() => setRecipeDetail(null)} />}
      {showGenerateRecipe && <GenerateRecipeModal store={store} onClose={() => setShowGenerateRecipe(false)} onSave={async (r) => { await store.setRecipes([r, ...store.state.recipes]); setShowGenerateRecipe(false); }} />}
      {showGenerateWeekly && <GenerateWeeklyModal store={store} onClose={() => setShowGenerateWeekly(false)} />}
      {showShoppingList && <ShoppingListModal store={store} onClose={() => setShowShoppingList(false)} />}
    </div>
  );
};

const MEAL_TYPES = ['Café da manhã', 'Almoço', 'Pré-treino', 'Pós-treino', 'Jantar'];

// ============ DIET EVOLUTION ============
const DietEvolution = ({ store }) => {
  const { mealPlan } = store.state;
  const [range, setRange] = useState('3m');

  const dietAgg = useMemo(() => aggregateDiet(mealPlan, range), [mealPlan, range]);

  // Totais do período
  const totalDays = dietAgg.reduce((s, b) => s + b.days, 0);
  const totalMeals = dietAgg.reduce((s, b) => s + b.mealsLogged, 0);
  const avgKcalPeriod = totalDays > 0 ? Math.round(dietAgg.reduce((s, b) => s + b.totalKcal, 0) / totalDays) : 0;
  const avgProtPeriod = totalDays > 0 ? Math.round(dietAgg.reduce((s, b) => s + b.totalProt, 0) / totalDays) : 0;

  if (Object.keys(mealPlan || {}).length === 0) {
    return (
      <Card className="!p-8 text-center">
        <UtensilsCrossed size={28} className="text-stone-300 mx-auto mb-3" />
        <div className="text-sm text-stone-600 mb-1">Sem registros de refeição ainda</div>
        <div className="text-xs text-stone-500">Comece a planejar dias na aba "Hoje" ou "Semanal" pra ver evolução aqui</div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold">Evolução</div>
        <TimeRangeSelector value={range} onChange={setRange} />
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-3 gap-2">
        <Card className="!p-3">
          <div className="text-[10px] uppercase tracking-wider text-stone-500 font-semibold">Dias</div>
          <div className="font-serif text-2xl">{totalDays}</div>
          <div className="text-[10px] text-stone-500 mt-0.5">registrados</div>
        </Card>
        <Card className="!p-3">
          <div className="text-[10px] uppercase tracking-wider text-stone-500 font-semibold">kcal/dia</div>
          <div className="font-serif text-2xl">{avgKcalPeriod}</div>
          <div className="text-[10px] text-stone-500 mt-0.5">média</div>
        </Card>
        <Card className="!p-3">
          <div className="text-[10px] uppercase tracking-wider text-stone-500 font-semibold">Proteína</div>
          <div className="font-serif text-2xl">{avgProtPeriod}<span className="text-xs">g</span></div>
          <div className="text-[10px] text-stone-500 mt-0.5">média</div>
        </Card>
      </div>

      {/* Kcal médio por período */}
      {dietAgg.length >= 2 && (
        <Card className="!p-3">
          <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold mb-2">Kcal médio</div>
          <div className="h-40 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dietAgg} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="kcalG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#059669" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" vertical={false} />
                <Area type="monotone" dataKey="avgKcal" stroke="#059669" strokeWidth={2} fill="url(#kcalG)" />
                <Tooltip
                  contentStyle={{ background: 'white', border: '1px solid #e7e5e4', borderRadius: 6, fontSize: 11 }}
                  formatter={(v) => [`${v} kcal`, 'Média/dia']}
                />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#78716c' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: '#78716c' }} axisLine={false} tickLine={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {/* Macros empilhados */}
      {dietAgg.length >= 2 && (
        <Card className="!p-3">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold">Macros médios</div>
              <div className="text-[11px] text-stone-500">gramas/dia</div>
            </div>
            <div className="flex items-center gap-2 text-[10px]">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ background: '#3b82f6' }} /> Prot</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ background: '#f59e0b' }} /> Carb</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ background: '#ec4899' }} /> Gord</span>
            </div>
          </div>
          <div className="h-40 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dietAgg} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" vertical={false} />
                <Bar dataKey="avgProt" stackId="a" fill="#3b82f6" radius={[0, 0, 0, 0]} />
                <Bar dataKey="avgCarb" stackId="a" fill="#f59e0b" />
                <Bar dataKey="avgFat"  stackId="a" fill="#ec4899" radius={[4, 4, 0, 0]} />
                <Tooltip
                  cursor={{ fill: '#f5f5f4' }}
                  contentStyle={{ background: 'white', border: '1px solid #e7e5e4', borderRadius: 6, fontSize: 11 }}
                  formatter={(v, name) => {
                    const labels = { avgProt: 'Proteína', avgCarb: 'Carboidrato', avgFat: 'Gordura' };
                    return [`${v}g`, labels[name] || name];
                  }}
                />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#78716c' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: '#78716c' }} axisLine={false} tickLine={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {/* Dias registrados por período */}
      {dietAgg.length >= 2 && (
        <Card className="!p-3">
          <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold mb-2">Dias registrados</div>
          <div className="space-y-2">
            {dietAgg.map(b => {
              const maxDays = Math.max(...dietAgg.map(x => x.days));
              const pct = maxDays > 0 ? (b.days / maxDays) * 100 : 0;
              return (
                <div key={b.key}>
                  <div className="flex items-center justify-between mb-0.5">
                    <div className="text-xs text-stone-700">{b.label}</div>
                    <div className="text-xs font-mono text-stone-500">{b.days} dia{b.days !== 1 ? 's' : ''}</div>
                  </div>
                  <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-600" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
};

const DietToday = ({ store, onOpenRecipe }) => {
  const today = todayISO();
  const todayMeals = store.state.mealPlan[today] || {};
  const recipes = store.state.recipes;

  const totalKcal = Object.values(todayMeals).reduce((acc, rid) => {
    const r = recipes.find(x => x.id === rid);
    return acc + (r?.kcal || 0);
  }, 0);
  const totalProtein = Object.values(todayMeals).reduce((acc, rid) => {
    const r = recipes.find(x => x.id === rid);
    return acc + (r?.protein || 0);
  }, 0);

  const assignMeal = async (mealType, recipeId) => {
    const next = { ...store.state.mealPlan, [today]: { ...todayMeals, [mealType]: recipeId } };
    await store.setMealPlan(next);
  };

  return (
    <div className="space-y-4">
      <Card className="!p-5 bg-gradient-to-br from-emerald-600 to-teal-700 !border-emerald-700 text-white">
        <div className="text-[10px] uppercase tracking-[0.2em] opacity-80 mb-3">Hoje</div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="flex items-baseline gap-1">
              <div className="font-serif text-3xl">{totalKcal}</div>
              <div className="text-xs opacity-80">kcal</div>
            </div>
            <div className="text-[10px] uppercase tracking-wider opacity-70">Calorias</div>
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <div className="font-serif text-3xl">{totalProtein}</div>
              <div className="text-xs opacity-80">g</div>
            </div>
            <div className="text-[10px] uppercase tracking-wider opacity-70">Proteína</div>
          </div>
        </div>
      </Card>

      <Section title="Refeições do dia">
        <div className="space-y-2">
          {MEAL_TYPES.map(mealType => {
            const recipeId = todayMeals[mealType];
            const recipe = recipeId ? recipes.find(r => r.id === recipeId) : null;
            return (
              <Card key={mealType} className="!p-3">
                <div className="text-[10px] uppercase tracking-wider text-stone-500 mb-1">{mealType}</div>
                {recipe ? (
                  <button onClick={() => onOpenRecipe(recipe)} className="w-full text-left flex items-center gap-3">
                    <div className="flex-1">
                      <div className="font-medium text-sm">{recipe.name}</div>
                      <div className="text-[11px] text-stone-500 font-mono">{recipe.kcal} kcal · P:{recipe.protein}g C:{recipe.carbs}g G:{recipe.fat}g</div>
                    </div>
                    <ChevronRight size={14} className="text-stone-400" />
                  </button>
                ) : (
                  <select onChange={e => e.target.value && assignMeal(mealType, e.target.value)} defaultValue="" className="w-full mt-1 text-sm text-stone-500 bg-transparent">
                    <option value="">+ Planejar refeição</option>
                    {recipes.filter(r => r.meal === mealType || mealType === 'Pré-treino' || mealType === 'Pós-treino').map(r => (
                      <option key={r.id} value={r.id}>{r.name} — {r.kcal} kcal</option>
                    ))}
                  </select>
                )}
              </Card>
            );
          })}
        </div>
      </Section>
    </div>
  );
};

const DietWeekly = ({ store, onGenerate, onOpenList }) => {
  const plan = store.state.weeklyDietPlan;

  if (!plan) {
    return (
      <div className="space-y-3">
        <Card className="!p-6 bg-gradient-to-br from-amber-50 to-orange-50 !border-amber-200">
          <Sparkles size={24} className="text-amber-600 mb-3" />
          <div className="font-serif text-lg mb-1">Plano semanal inteligente</div>
          <div className="text-xs text-stone-600 leading-relaxed mb-4">
            A IA gera 7 dias de refeições completas alinhadas ao seu objetivo, perfil e preferências.
            Depois monta automaticamente a lista de compras consolidada.
          </div>
          <button onClick={onGenerate} className="w-full py-2.5 bg-stone-900 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2">
            <Sparkles size={14} /> Gerar plano semanal
          </button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <Card className="!p-4 bg-gradient-to-br from-emerald-600 to-teal-700 !border-emerald-700 text-white">
        <div className="flex items-center justify-between mb-2">
          <div className="text-[10px] uppercase tracking-wider opacity-80">Plano ativo</div>
          <div className="flex gap-1.5">
            <button onClick={onOpenList} className="text-[11px] px-2 py-1 bg-white/20 rounded-full">🛒 Lista</button>
            <button onClick={onGenerate} className="text-[11px] px-2 py-1 bg-white/20 rounded-full flex items-center gap-1"><Sparkles size={10} /> Novo</button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><div className="font-serif text-2xl">{plan.totalKcalDia}</div><div className="text-[10px] opacity-70">kcal/dia</div></div>
          <div><div className="font-serif text-2xl">{plan.proteinaAlvo}g</div><div className="text-[10px] opacity-70">proteína alvo</div></div>
        </div>
      </Card>

      {plan.dias?.map((dia, i) => (
        <Card key={i}>
          <div className="flex items-center justify-between mb-2">
            <div className="font-medium text-sm">{dia.dia}</div>
            {dia.totalKcal && <div className="text-[10px] text-stone-500 font-mono">{dia.totalKcal} kcal</div>}
          </div>
          <div className="space-y-1.5">
            {dia.refeicoes?.map((r, j) => (
              <div key={j} className="flex items-start gap-2 p-2 rounded-lg bg-stone-50 border border-stone-200">
                <div className="flex-1 min-w-0">
                  <div className="text-[9px] uppercase tracking-wider text-stone-500">{r.tipo}</div>
                  <div className="text-sm font-medium">{r.nome}</div>
                  <div className="text-[10px] text-stone-600 font-mono">P:{r.protein}g C:{r.carbs}g G:{r.fat}g · {r.tempo}min</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-xs font-semibold">{r.kcal}</div>
                  <div className="text-[9px] text-stone-500">kcal</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ))}

      {plan.observacoes && (
        <Card className="!p-3 bg-blue-50 !border-blue-200">
          <div className="text-xs text-blue-900">💡 {plan.observacoes}</div>
        </Card>
      )}
    </div>
  );
};

// Modal pra gerar plano semanal
const GenerateWeeklyModal = ({ store, onClose }) => {
  const [preferences, setPreferences] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    const plan = await generateWeeklyDiet(store.state, preferences);
    if (plan) {
      await store.setWeeklyDietPlan(plan);
      // gera lista de compras automaticamente
      const list = await generateShoppingList(plan);
      if (list) await store.setShoppingList(list);
    }
    setLoading(false);
    onClose();
  };

  return (
    <Modal onClose={onClose} title="Gerar plano semanal">
      <div className="text-xs text-stone-600">A IA vai criar um plano de 7 dias usando seu perfil, objetivo e receitas curtidas. Depois monta a lista de compras automaticamente.</div>
      <FormField label="Preferências (opcional)">
        <VoiceTextarea value={preferences} onChange={setPreferences} rows={3} placeholder="Ex: comida brasileira, pouco tempo pra cozinhar, incluir marmitas pro trabalho..." />
      </FormField>
      {store.state.profile.restricoesAlimentares && (
        <div className="text-[11px] text-stone-600 bg-stone-100 p-2 rounded">
          <strong>Restrições:</strong> {store.state.profile.restricoesAlimentares}
        </div>
      )}
      <button onClick={handleGenerate} disabled={loading} className="w-full py-2.5 bg-stone-900 text-white rounded-lg font-medium disabled:opacity-50 flex items-center justify-center gap-2">
        {loading ? <><Loader2 size={14} className="animate-spin" /> Gerando plano + lista...</> : <><Sparkles size={14} /> Gerar plano completo</>}
      </button>
    </Modal>
  );
};

// Modal da lista de compras
const ShoppingListModal = ({ store, onClose }) => {
  const list = store.state.shoppingList;
  const [checked, setChecked] = useState({});

  if (!list) {
    return (
      <Modal onClose={onClose} title="Lista de compras">
        <div className="text-center py-8">
          <div className="text-4xl mb-2">🛒</div>
          <div className="text-sm text-stone-600 mb-1">Sem lista ativa</div>
          <div className="text-xs text-stone-500">Gere um plano semanal pra criar a lista automaticamente</div>
        </div>
      </Modal>
    );
  }

  const ordered = list.categoriasOrdem?.length
    ? list.categoriasOrdem.map(n => list.categorias.find(c => c.nome === n)).filter(Boolean)
    : list.categorias;

  return (
    <Modal onClose={onClose} title="Lista de compras">
      <div className="text-xs text-stone-500">Agrupado por categoria do supermercado</div>
      {ordered.map((cat, i) => (
        <div key={i}>
          <div className="text-[10px] uppercase tracking-wider text-stone-500 font-medium mb-1.5 mt-2">{cat.nome}</div>
          <div className="space-y-1">
            {cat.itens.map((item, j) => {
              const key = `${i}-${j}`;
              const isChecked = checked[key];
              return (
                <button key={j} onClick={() => setChecked({ ...checked, [key]: !isChecked })} className={`w-full flex items-center gap-2 p-2 rounded-lg border transition ${isChecked ? 'bg-stone-50 border-stone-200 opacity-50' : 'bg-white border-stone-200'}`}>
                  <div className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${isChecked ? 'bg-stone-900 border-stone-900 text-white' : 'border-stone-300'}`}>
                    {isChecked && <Check size={10} />}
                  </div>
                  <div className={`flex-1 text-left ${isChecked ? 'line-through' : ''}`}>
                    <div className="text-sm font-medium">{item.nome}</div>
                    {item.quantidade && <div className="text-[10px] text-stone-500">{item.quantidade}</div>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </Modal>
  );
};

// Modal pra gerar receita sob demanda
const GenerateRecipeModal = ({ store, onClose, onSave }) => {
  const [request, setRequest] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleGenerate = async () => {
    if (!request.trim()) return;
    setLoading(true);
    const recipe = await generateRecipeOnDemand(store.state, request);
    if (recipe) {
      recipe.id = crypto.randomUUID();
      setResult(recipe);
    }
    setLoading(false);
  };

  const handleSave = () => {
    if (!result) return;
    // remove campo 'preparo' e 'nota_nutricional' antes de salvar como receita
    const { preparo, nota_nutricional, ...recipe } = result;
    onSave({ ...recipe, steps: preparo, note: nota_nutricional });
  };

  return (
    <Modal onClose={onClose} title="Gerar receita" onSave={result ? handleSave : null} disabled={!result}>
      {!result ? (
        <>
          <div className="text-xs text-stone-600">Peça qualquer receita. A IA adapta pra ser saudável e alinhada ao seu objetivo.</div>
          <FormField label="O que você quer comer?">
            <VoiceTextarea value={request} onChange={setRequest} rows={3} placeholder="Ex: frango frito no molho, lasanha fit, panqueca doce de proteína..." />
          </FormField>
          <button onClick={handleGenerate} disabled={loading || !request.trim()} className="w-full py-2.5 bg-stone-900 text-white rounded-lg font-medium disabled:opacity-50 flex items-center justify-center gap-2">
            {loading ? <><Loader2 size={14} className="animate-spin" /> Criando...</> : <><Sparkles size={14} /> Gerar receita</>}
          </button>
        </>
      ) : (
        <div className="space-y-3">
          <div>
            <div className="font-serif text-xl">{result.name}</div>
            <div className="text-[11px] text-stone-500 mt-0.5">{result.meal} · {result.time} min</div>
          </div>
          <div className="grid grid-cols-4 gap-2">
            <MiniStat label="Kcal" value={result.kcal} />
            <MiniStat label="P (g)" value={result.protein} />
            <MiniStat label="C (g)" value={result.carbs} />
            <MiniStat label="G (g)" value={result.fat} />
          </div>
          <Section title="Ingredientes">
            <div className="space-y-1">
              {result.ingredients?.map((i, idx) => <div key={idx} className="text-sm">• {i}</div>)}
            </div>
          </Section>
          {result.preparo && (
            <Section title="Modo de preparo">
              <div className="space-y-1.5">
                {result.preparo.map((p, idx) => (
                  <div key={idx} className="flex gap-2 text-sm">
                    <div className="w-5 h-5 rounded-full bg-stone-900 text-white text-[10px] flex items-center justify-center flex-shrink-0 font-mono">{idx + 1}</div>
                    <div>{p}</div>
                  </div>
                ))}
              </div>
            </Section>
          )}
          {result.nota_nutricional && (
            <Card className="!p-3 bg-emerald-50 !border-emerald-200">
              <div className="text-[10px] uppercase tracking-wider text-emerald-800 mb-0.5">Nota nutricional</div>
              <div className="text-xs text-emerald-900">{result.nota_nutricional}</div>
            </Card>
          )}
        </div>
      )}
    </Modal>
  );
};

const DietRecipes = ({ store, onOpenRecipe, onNew, onGenerate }) => {
  const { recipes, recipeRatings } = store.state;
  const [filter, setFilter] = useState('all');
  const meals = ['all', ...MEAL_TYPES];
  const filtered = filter === 'all' ? recipes : recipes.filter(r => r.meal === filter);

  return (
    <div className="space-y-3">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {meals.map(m => (
          <button key={m} onClick={() => setFilter(m)} className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${filter === m ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-700'}`}>
            {m === 'all' ? 'Tudo' : m}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {filtered.map(r => {
          const rating = recipeRatings[r.id];
          return (
            <button key={r.id} onClick={() => onOpenRecipe(r)} className="w-full text-left">
              <Card className="hover:!border-stone-400 transition">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center flex-shrink-0">
                    <UtensilsCrossed size={18} className="text-amber-700" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-medium text-sm">{r.name}</div>
                      {rating === 'like' && <ThumbsUp size={12} className="text-emerald-600 mt-1 flex-shrink-0" />}
                      {rating === 'dislike' && <ThumbsDown size={12} className="text-rose-600 mt-1 flex-shrink-0" />}
                    </div>
                    <div className="text-[11px] text-stone-500 mt-0.5">{r.meal} · {r.time} min</div>
                    <div className="text-[11px] text-stone-600 font-mono mt-1">{r.kcal} kcal · P:{r.protein}g C:{r.carbs}g G:{r.fat}g</div>
                  </div>
                </div>
              </Card>
            </button>
          );
        })}
      </div>
      <button onClick={onNew} className="fixed bottom-20 right-4 md:right-8 z-30 flex items-center gap-2 px-4 py-3 bg-stone-900 text-white rounded-full shadow-lg">
        <Plus size={16} /> <span className="text-sm font-medium">Receita</span>
      </button>
      <button onClick={onGenerate} className="fixed bottom-20 right-32 md:right-36 z-30 flex items-center gap-2 px-4 py-3 bg-gradient-to-br from-amber-500 to-rose-600 text-white rounded-full shadow-lg">
        <Sparkles size={14} /> <span className="text-sm font-medium">IA</span>
      </button>
    </div>
  );
};

const DietSuggestions = ({ store, onOpenRecipe }) => {
  const { recipes, recipeRatings, pantry } = store.state;
  const liked = recipes.filter(r => recipeRatings[r.id] === 'like');
  const disliked = recipes.filter(r => recipeRatings[r.id] === 'dislike');

  // sugestões baseadas em despensa + gostos
  const pantrySet = new Set(pantry.map(p => p.toLowerCase()));
  const scored = recipes.map(r => {
    let score = 0;
    if (recipeRatings[r.id] === 'like') score += 3;
    if (recipeRatings[r.id] === 'dislike') score -= 10;
    // bonus por ingredientes na despensa
    r.ingredients.forEach(ing => {
      const lower = ing.toLowerCase();
      for (const p of pantrySet) if (lower.includes(p)) { score += 2; break; }
    });
    // similaridade com receitas curtidas por tags
    liked.forEach(l => {
      const shared = r.tags?.filter(t => l.tags?.includes(t)).length || 0;
      score += shared;
    });
    return { recipe: r, score };
  }).filter(s => s.score > 0 && recipeRatings[s.recipe.id] !== 'like').sort((a, b) => b.score - a.score).slice(0, 5);

  return (
    <div className="space-y-5">
      <Card className="!p-5 bg-gradient-to-br from-stone-900 to-stone-800 text-white !border-stone-900">
        <div className="flex items-start gap-3">
          <Zap size={20} className="mt-0.5 flex-shrink-0 text-amber-400" />
          <div>
            <div className="font-serif text-lg mb-1">Motor de sugestões</div>
            <div className="text-xs text-stone-400 leading-relaxed">
              Aprendo com receitas que você curtiu ({liked.length}) e priorizo ingredientes que estão na sua despensa ({pantry.length} itens).
              {!pantry.length && ' Adicione itens à despensa pra melhorar as sugestões.'}
            </div>
          </div>
        </div>
      </Card>

      {scored.length > 0 && (
        <Section title="Sugestões pra você" subtitle="Baseado no seu histórico e despensa">
          <div className="space-y-2">
            {scored.map(({ recipe, score }) => (
              <button key={recipe.id} onClick={() => onOpenRecipe(recipe)} className="w-full text-left">
                <Card className="hover:!border-stone-400">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center flex-shrink-0">
                      <Star size={16} className="text-amber-700" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm">{recipe.name}</div>
                      <div className="text-[11px] text-stone-500 font-mono">{recipe.kcal} kcal · match {Math.min(Math.round(score * 15), 99)}%</div>
                    </div>
                  </div>
                </Card>
              </button>
            ))}
          </div>
        </Section>
      )}

      {liked.length > 0 && (
        <Section title="Você curtiu" subtitle={`${liked.length} receita${liked.length !== 1 ? 's' : ''}`}>
          <div className="space-y-2">
            {liked.map(r => (
              <button key={r.id} onClick={() => onOpenRecipe(r)} className="w-full text-left">
                <Card>
                  <div className="flex items-center gap-3">
                    <ThumbsUp size={14} className="text-emerald-600 flex-shrink-0" />
                    <div className="flex-1 font-medium text-sm">{r.name}</div>
                    <ChevronRight size={14} className="text-stone-400" />
                  </div>
                </Card>
              </button>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
};

const NewRecipeModal = ({ onClose, onSave }) => {
  const [f, setF] = useState({ name: '', meal: 'Almoço', kcal: '', protein: '', carbs: '', fat: '', time: '', ingredients: '', tags: '' });
  const handleSave = () => {
    if (!f.name) return;
    onSave({
      id: crypto.randomUUID(),
      name: f.name,
      meal: f.meal,
      kcal: +f.kcal || 0,
      protein: +f.protein || 0,
      carbs: +f.carbs || 0,
      fat: +f.fat || 0,
      time: +f.time || 15,
      ingredients: f.ingredients.split('\n').filter(Boolean),
      tags: f.tags.split(',').map(t => t.trim()).filter(Boolean),
    });
  };
  return (
    <Modal onClose={onClose} title="Nova receita" onSave={handleSave} disabled={!f.name}>
      <FormField label="Nome"><input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} className="input" /></FormField>
      <FormField label="Refeição">
        <select value={f.meal} onChange={e => setF({ ...f, meal: e.target.value })} className="input">
          {MEAL_TYPES.map(m => <option key={m}>{m}</option>)}
        </select>
      </FormField>
      <div className="grid grid-cols-4 gap-2">
        <FormField label="Kcal"><input type="number" value={f.kcal} onChange={e => setF({ ...f, kcal: e.target.value })} className="input" /></FormField>
        <FormField label="P (g)"><input type="number" value={f.protein} onChange={e => setF({ ...f, protein: e.target.value })} className="input" /></FormField>
        <FormField label="C (g)"><input type="number" value={f.carbs} onChange={e => setF({ ...f, carbs: e.target.value })} className="input" /></FormField>
        <FormField label="G (g)"><input type="number" value={f.fat} onChange={e => setF({ ...f, fat: e.target.value })} className="input" /></FormField>
      </div>
      <FormField label="Tempo (min)"><input type="number" value={f.time} onChange={e => setF({ ...f, time: e.target.value })} className="input" /></FormField>
      <FormField label="Ingredientes (um por linha)"><textarea value={f.ingredients} onChange={e => setF({ ...f, ingredients: e.target.value })} rows={4} className="input" /></FormField>
      <FormField label="Tags (separadas por vírgula)"><input value={f.tags} onChange={e => setF({ ...f, tags: e.target.value })} placeholder="rápido, proteico" className="input" /></FormField>
    </Modal>
  );
};

const RecipeDetailModal = ({ recipe, store, onClose }) => {
  const rating = store.state.recipeRatings[recipe.id];
  const setRating = async (r) => {
    const next = { ...store.state.recipeRatings, [recipe.id]: rating === r ? null : r };
    await store.setRecipeRatings(next);
  };
  return (
    <Modal onClose={onClose} title={recipe.name}>
      <div className="grid grid-cols-4 gap-2">
        <MiniStat label="Kcal" value={recipe.kcal} />
        <MiniStat label="P (g)" value={recipe.protein} />
        <MiniStat label="C (g)" value={recipe.carbs} />
        <MiniStat label="G (g)" value={recipe.fat} />
      </div>
      <div className="text-xs text-stone-500">{recipe.meal} · {recipe.time} min</div>
      <Section title="Ingredientes">
        <div className="space-y-1">
          {recipe.ingredients.map((i, idx) => <div key={idx} className="flex items-center gap-2 text-sm"><div className="w-1 h-1 bg-stone-400 rounded-full" />{i}</div>)}
        </div>
      </Section>
      {recipe.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {recipe.tags.map(t => <Tag key={t} className="bg-stone-100 text-stone-700 border-stone-200">{t}</Tag>)}
        </div>
      )}
      <div className="pt-3 border-t border-stone-200">
        <div className="text-xs font-medium text-stone-600 mb-2">Você gostou?</div>
        <div className="flex gap-2">
          <button onClick={() => setRating('like')} className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1.5 transition ${rating === 'like' ? 'bg-emerald-600 text-white' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'}`}>
            <ThumbsUp size={14} /> Curti
          </button>
          <button onClick={() => setRating('dislike')} className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1.5 transition ${rating === 'dislike' ? 'bg-rose-600 text-white' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'}`}>
            <ThumbsDown size={14} /> Não curti
          </button>
        </div>
      </div>
    </Modal>
  );
};

const PantryModal = ({ store, onClose }) => {
  const [item, setItem] = useState('');
  const { pantry } = store.state;
  const add = async () => {
    if (!item.trim()) return;
    await store.setPantry([...pantry, item.trim()]);
    setItem('');
  };
  const remove = async (i) => await store.setPantry(pantry.filter((_, idx) => idx !== i));

  return (
    <Modal onClose={onClose} title="Minha despensa">
      <div className="text-xs text-stone-500">Adicione ingredientes que você comprou. O motor de sugestões usa isso pra recomendar receitas.</div>
      <div className="flex gap-2">
        <input value={item} onChange={e => setItem(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()} placeholder="Ex: frango, brócolis, aveia" className="input flex-1" />
        <button onClick={add} className="px-4 py-2 bg-stone-900 text-white rounded-lg text-sm"><Plus size={14} /></button>
      </div>
      <div className="space-y-1">
        {pantry.length === 0 ? <div className="text-xs text-stone-400 italic py-4 text-center">Despensa vazia</div> : pantry.map((p, i) => (
          <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-white border border-stone-200">
            <span className="text-sm">{p}</span>
            <button onClick={() => remove(i)} className="text-stone-400 hover:text-rose-600"><X size={14} /></button>
          </div>
        ))}
      </div>
    </Modal>
  );
};

const MiniStat = ({ label, value }) => (
  <div className="p-2 rounded-lg bg-stone-50 text-center">
    <div className="font-serif text-lg">{value}</div>
    <div className="text-[9px] uppercase text-stone-500 tracking-wider">{label}</div>
  </div>
);

// ============ COMPONENTES COMUNS ============
const Modal = ({ title, onClose, onSave, disabled, children, saveLabel = 'Salvar' }) => (
  <div className="fixed inset-0 bg-stone-900/70 backdrop-blur-sm z-[100] flex items-stretch md:items-center justify-center p-0 md:p-4 overflow-y-auto">
    <div className="bg-stone-50 w-full md:max-w-xl md:rounded-2xl md:max-h-[92vh] flex flex-col min-h-full md:min-h-0 shadow-2xl">
      <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 border-b border-stone-200 bg-stone-50">
        <h3 className="font-serif text-xl">{title}</h3>
        <button onClick={onClose} className="p-1.5 hover:bg-stone-200 rounded-lg transition" aria-label="Fechar"><X size={18} /></button>
      </div>
      <div className="px-5 py-5 space-y-4 flex-1 overflow-y-auto">{children}</div>
      {onSave && (
        <div className="sticky bottom-0 px-5 py-4 border-t border-stone-200 bg-white">
          <button onClick={onSave} disabled={disabled} className="w-full py-3 bg-stone-900 text-white rounded-xl font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-stone-800 transition">
            {saveLabel}
          </button>
        </div>
      )}
    </div>
  </div>
);

const FormField = ({ label, children, hint }) => (
  <div className="space-y-1.5">
    <label className="text-xs font-medium text-stone-700 block">{label}</label>
    {children}
    {hint && <div className="text-[11px] text-stone-500">{hint}</div>}
  </div>
);

// ============ APP PRINCIPAL ============
// ============ ERROR BOUNDARY ============
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    console.error('Vital crashed:', error, info);
  }
  reset = async () => {
    try {
      // Limpa chaves problemáticas (feed e master plan geralmente causam issues após schema change)
      await window.storage.delete('feed_items');
      await window.storage.delete('master_plan');
    } catch {}
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-stone-100 flex items-center justify-center p-6">
          <div className="max-w-md bg-white rounded-2xl p-6 border border-stone-200 shadow-lg">
            <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center mb-4">
              <AlertCircle size={20} className="text-rose-700" />
            </div>
            <div className="font-serif text-xl mb-2">Algo quebrou</div>
            <div className="text-sm text-stone-600 mb-4 leading-relaxed">
              {this.state.error?.message || 'Erro inesperado. Provavelmente dados salvos de uma versão anterior.'}
            </div>
            <button onClick={this.reset} className="w-full py-2.5 bg-stone-900 text-white rounded-lg text-sm font-medium">
              Limpar cache e recarregar
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppInner() {
  const [view, setView] = useState('dashboard');
  const [showProfile, setShowProfile] = useState(false);
  const [showReminders, setShowReminders] = useState(false);
  const [showPriceCheck, setShowPriceCheck] = useState(false);
  const [showDiscovery, setShowDiscovery] = useState(false);
  const [showGcalSync, setShowGcalSync] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const store = useStore();
  const notifications = useNotifications();
  const gcal = useGoogleCalendar(store);

  // Checker de reminders roda a cada minuto
  useReminderChecker(store.state.reminders, notifications.notify, async (id) => {
    await store.setReminders((store.state.reminders || []).map(r => r.id === id ? { ...r, fired: true } : r));
  });

  if (store.state.loading) {
    return <div className="min-h-screen bg-stone-100 flex items-center justify-center text-stone-500 text-sm">Carregando...</div>;
  }

  const navItems = [
    { id: 'dashboard', label: 'Início', icon: Home },
    { id: 'health', label: 'Saúde', icon: Heart },
    { id: 'training', label: 'Treino', icon: Dumbbell },
    { id: 'diet', label: 'Dieta', icon: UtensilsCrossed },
  ];

  const activeReminders = (store.state.reminders || []).filter(r => !r.fired && !r.dismissed).length;

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=JetBrains+Mono:wght@400;500;600&display=swap');
        body, #root { font-family: 'Inter', system-ui, sans-serif; }
        .font-serif { font-family: 'Fraunces', serif; font-optical-sizing: auto; letter-spacing: -0.01em; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        .input {
          width: 100%;
          padding: 0.625rem 0.875rem;
          background: white;
          border: 1px solid #d6d3d1;
          border-radius: 0.625rem;
          font-size: 0.875rem;
          line-height: 1.4;
          color: #1c1917;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .input:focus { outline: none; border-color: #57534e; box-shadow: 0 0 0 3px rgba(87, 83, 78, 0.1); }
        .input::placeholder { color: #a8a29e; }
        textarea.input { line-height: 1.5; min-height: 2.5rem; }
        select.input { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2378716c' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 0.75rem center; padding-right: 2rem; }
        input[type='checkbox'] { accent-color: #1c1917; }
        input[type='range'] { accent-color: #1c1917; }

        @keyframes blob-1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(40px, 30px) scale(1.15); }
          66% { transform: translate(-20px, 50px) scale(0.9); }
        }
        @keyframes blob-2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(-50px, -30px) scale(1.2); }
          66% { transform: translate(30px, 20px) scale(0.95); }
        }
        @keyframes blob-3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-40px, 30px) scale(1.1); }
        }
        .animate-blob-1 { animation: blob-1 14s ease-in-out infinite; }
        .animate-blob-2 { animation: blob-2 18s ease-in-out infinite; }
        .animate-blob-3 { animation: blob-3 12s ease-in-out infinite; }
      `}</style>

      <header className="sticky top-0 z-20 bg-stone-50/90 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-stone-900 flex items-center justify-center">
              <Activity size={14} className="text-stone-50" />
            </div>
            <span className="font-serif text-lg">{navItems.find(n => n.id === view)?.label || 'Vital'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={() => setShowReminders(true)} className="relative w-8 h-8 rounded-full bg-white border border-stone-200 hover:border-stone-400 text-stone-700 flex items-center justify-center transition" aria-label="Lembretes">
              <Bell size={14} />
              {activeReminders > 0 && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {activeReminders > 9 ? '9+' : activeReminders}
                </div>
              )}
            </button>
            <button onClick={() => setShowMenu(!showMenu)} className="w-8 h-8 rounded-full bg-white border border-stone-200 hover:border-stone-400 text-stone-700 flex items-center justify-center transition" aria-label="Menu">
              <Sparkles size={14} />
            </button>
            <button onClick={() => setShowProfile(true)} className="w-8 h-8 rounded-full bg-gradient-to-br from-stone-600 to-stone-800 text-white flex items-center justify-center text-xs font-medium" aria-label="Perfil">
              {(store.state.profile.nome?.[0] || '?').toUpperCase()}
            </button>
          </div>
        </div>

        {/* Menu de automações */}
        {showMenu && (
          <>
            <div className="fixed inset-0 z-[90]" onClick={() => setShowMenu(false)} />
            <div className="absolute right-4 top-[60px] bg-white rounded-xl border border-stone-200 shadow-xl z-[95] w-64 overflow-hidden">
              <div className="px-3 py-2 bg-gradient-to-br from-stone-900 to-stone-800 text-white">
                <div className="text-[10px] uppercase tracking-[0.15em] text-stone-400 font-semibold">Automações</div>
                <div className="text-sm mt-0.5">Reduza esforço mental</div>
              </div>
              {[
                { icon: Wand2, label: 'Descobrir receitas novas', desc: 'IA sugere 5 pratos inéditos', onClick: () => { setShowMenu(false); setShowDiscovery(true); } },
                { icon: DollarSign, label: 'Vale a pena comprar?', desc: 'Analisar preço de um produto', onClick: () => { setShowMenu(false); setShowPriceCheck(true); } },
                { icon: Bell, label: 'Lembretes e alertas', desc: `${activeReminders} ativos`, onClick: () => { setShowMenu(false); setShowReminders(true); } },
                { icon: Calendar, label: 'Google Calendar', desc: gcal.connected ? 'Conectado · sincronizar eventos' : 'Conectar e sincronizar plano', onClick: () => { setShowMenu(false); setShowGcalSync(true); } },
                { icon: Upload, label: 'Exportar dados (backup)', desc: 'JSON com tudo pra migração', onClick: async () => {
                  setShowMenu(false);
                  const keys = ['profile', 'results', 'consults', 'completed_catalog', 'modalities', 'workouts', 'workout_log', 'recipes', 'recipe_ratings', 'pantry', 'meal_plan', 'weekly_diet_plan', 'shopping_list', 'supplements', 'tasks', 'feed_items', 'master_plan', 'reminders', 'price_checks'];
                  const data = {};
                  for (const k of keys) {
                    try {
                      const r = await window.storage.get(k);
                      if (r) data[k] = JSON.parse(r.value);
                    } catch {}
                  }
                  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `vital-backup-${new Date().toISOString().slice(0, 10)}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                } },
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <button key={i} onClick={item.onClick} className="w-full px-3 py-2.5 flex items-center gap-3 hover:bg-stone-50 border-b border-stone-100 last:border-b-0 text-left">
                    <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center flex-shrink-0">
                      <Icon size={14} className="text-stone-700" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium">{item.label}</div>
                      <div className="text-[11px] text-stone-500">{item.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 pb-24">
        {view === 'dashboard' && <Dashboard store={store} onNav={setView} />}
        {view === 'health' && <HealthSection store={store} />}
        {view === 'training' && <TrainingSection store={store} />}
        {view === 'diet' && <DietSection store={store} />}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-stone-50/95 backdrop-blur-md border-t border-stone-200 z-20">
        <div className="max-w-2xl mx-auto grid grid-cols-4">
          {navItems.map(item => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button key={item.id} onClick={() => setView(item.id)} className={`flex flex-col items-center gap-1 py-3 transition ${active ? 'text-stone-900' : 'text-stone-400'}`}>
                <Icon size={18} />
                <span className="text-[10px] font-medium uppercase tracking-wider">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {showProfile && <ProfileModal store={store} onClose={() => setShowProfile(false)} />}
      {showReminders && <RemindersModal store={store} notifications={notifications} onClose={() => setShowReminders(false)} />}
      {showPriceCheck && <PriceAnalysisModal store={store} onClose={() => setShowPriceCheck(false)} />}
      {showDiscovery && <RecipeDiscoveryModal store={store} onClose={() => setShowDiscovery(false)} />}
      {showGcalSync && <GoogleCalendarSyncModal store={store} gcal={gcal} onClose={() => setShowGcalSync(false)} />}
    </div>
  );
}

// ============ MODAL: LEMBRETES ============
const RemindersModal = ({ store, notifications, onClose }) => {
  const { reminders } = store.state;
  const [showForm, setShowForm] = useState(false);
  const [f, setF] = useState({ title: '', body: '', when: '', type: 'general' });

  const active = reminders.filter(r => !r.fired && !r.dismissed).sort((a, b) => new Date(a.when) - new Date(b.when));
  const past = reminders.filter(r => r.fired || r.dismissed).sort((a, b) => new Date(b.when) - new Date(a.when)).slice(0, 10);

  const save = async () => {
    if (!f.title || !f.when) return;
    const newReminder = {
      id: crypto.randomUUID(),
      title: f.title,
      body: f.body,
      when: new Date(f.when).toISOString(),
      type: f.type,
      fired: false,
      dismissed: false,
      createdAt: new Date().toISOString(),
    };
    await store.setReminders([...reminders, newReminder]);
    setF({ title: '', body: '', when: '', type: 'general' });
    setShowForm(false);
    if (notifications.permission !== 'granted') await notifications.request();
  };

  const dismiss = async (id) => {
    await store.setReminders(reminders.map(r => r.id === id ? { ...r, dismissed: true } : r));
  };

  const remove = async (id) => {
    await store.setReminders(reminders.filter(r => r.id !== id));
  };

  const icons = { exam: FlaskConical, workout: Dumbbell, meal: UtensilsCrossed, consult: Stethoscope, shopping: ShoppingCart, general: Bell };

  return (
    <Modal onClose={onClose} title="Lembretes">
      {notifications.permission !== 'granted' && (
        <Card className="!p-3 bg-amber-50 !border-amber-200">
          <div className="flex items-start gap-2 mb-2">
            <BellRing size={14} className="text-amber-700 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-amber-900 leading-relaxed">
              Ative notificações pra receber avisos mesmo com o app fechado.
            </div>
          </div>
          <button onClick={() => notifications.request()} className="w-full py-2 bg-amber-900 text-white rounded-lg text-xs font-medium">
            Ativar notificações
          </button>
        </Card>
      )}

      {!showForm ? (
        <button onClick={() => setShowForm(true)} className="w-full py-3 bg-stone-900 text-white rounded-xl text-sm font-medium flex items-center justify-center gap-2">
          <Plus size={14} /> Novo lembrete
        </button>
      ) : (
        <Card className="!p-3 space-y-3 bg-stone-50">
          <FormField label="Título"><input value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="Ex: Tomar vitamina D" className="input" /></FormField>
          <FormField label="Quando"><input type="datetime-local" value={f.when} onChange={e => setF({ ...f, when: e.target.value })} className="input" /></FormField>
          <FormField label="Tipo">
            <select value={f.type} onChange={e => setF({ ...f, type: e.target.value })} className="input">
              <option value="general">Geral</option>
              <option value="exam">Exame</option>
              <option value="workout">Treino</option>
              <option value="meal">Refeição</option>
              <option value="consult">Consulta</option>
              <option value="shopping">Compras</option>
            </select>
          </FormField>
          <FormField label="Nota (opcional)"><input value={f.body} onChange={e => setF({ ...f, body: e.target.value })} placeholder="Detalhe adicional" className="input" /></FormField>
          <div className="flex gap-2">
            <button onClick={() => setShowForm(false)} className="flex-1 py-2 bg-stone-200 rounded-lg text-sm">Cancelar</button>
            <button onClick={save} disabled={!f.title || !f.when} className="flex-1 py-2 bg-stone-900 text-white rounded-lg text-sm disabled:opacity-40">Salvar</button>
          </div>
        </Card>
      )}

      {active.length > 0 && (
        <div className="space-y-2">
          <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold">Agendados ({active.length})</div>
          {active.map(r => {
            const Icon = icons[r.type] || Bell;
            const when = new Date(r.when);
            return (
              <Card key={r.id} className="!p-3">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center flex-shrink-0">
                    <Icon size={14} className="text-stone-700" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm">{r.title}</div>
                    {r.body && <div className="text-[11px] text-stone-600 mt-0.5">{r.body}</div>}
                    <div className="text-[11px] text-stone-500 font-mono mt-1">{when.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })} · {when.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                  <button onClick={() => remove(r.id)} className="text-stone-400 hover:text-rose-600"><Trash2 size={12} /></button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {past.length > 0 && (
        <div className="space-y-2 pt-2">
          <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold">Histórico</div>
          {past.map(r => {
            const Icon = icons[r.type] || Bell;
            return (
              <div key={r.id} className="flex items-center gap-2.5 px-3 py-2 opacity-60">
                <Icon size={12} className="text-stone-500" />
                <div className="flex-1 text-xs line-through">{r.title}</div>
                <button onClick={() => remove(r.id)} className="text-stone-400 hover:text-rose-600"><X size={12} /></button>
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
};

// ============ MODAL: ANÁLISE DE PREÇO ============
const PriceAnalysisModal = ({ store, onClose }) => {
  const { priceChecks, profile } = store.state;
  const [product, setProduct] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const analyze = async () => {
    if (!product || !price) return;
    setLoading(true);
    setError(null);
    try {
      const res = await analyzePrice(product, price, quantity, { objetivo: profile.objetivoPrincipal, restricoes: profile.restricoesAlimentares });
      if (!res) {
        setError('Não consegui analisar. Tente reformular.');
      } else {
        setResult(res);
        const check = {
          id: crypto.randomUUID(),
          product, price: parseFloat(price), quantity,
          ...res,
          date: new Date().toISOString(),
        };
        await store.setPriceChecks([check, ...priceChecks].slice(0, 50));
      }
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  const reset = () => { setResult(null); setProduct(''); setPrice(''); setQuantity(''); };

  const badges = {
    barato: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    justo: 'bg-blue-100 text-blue-800 border-blue-200',
    caro: 'bg-amber-100 text-amber-800 border-amber-200',
    abusivo: 'bg-rose-100 text-rose-800 border-rose-200',
  };

  return (
    <Modal onClose={onClose} title="Vale a pena comprar?">
      {!result ? (
        <>
          <Card className="!p-3 bg-blue-50 !border-blue-200">
            <div className="flex items-start gap-2">
              <Info size={14} className="text-blue-700 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-blue-900 leading-relaxed">Digite um produto e o preço que você viu. A IA compara com preço médio do Brasil e avalia se vale a pena.</div>
            </div>
          </Card>
          <FormField label="Produto"><input value={product} onChange={e => setProduct(e.target.value)} placeholder="Ex: Whey protein 900g Growth" className="input" /></FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Preço (R$)"><input type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} placeholder="89.90" className="input" /></FormField>
            <FormField label="Embalagem (opcional)"><input value={quantity} onChange={e => setQuantity(e.target.value)} placeholder="Ex: 900g, 1kg" className="input" /></FormField>
          </div>
          <button onClick={analyze} disabled={loading || !product || !price} className="w-full py-3 bg-stone-900 text-white rounded-xl font-medium disabled:opacity-40 flex items-center justify-center gap-2">
            {loading ? <><Loader2 size={14} className="animate-spin" /> Analisando...</> : <><DollarSign size={14} /> Analisar preço</>}
          </button>
          {error && <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">{error}</div>}

          {priceChecks.length > 0 && (
            <div className="pt-3 border-t border-stone-200 space-y-2">
              <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold">Últimas análises</div>
              {priceChecks.slice(0, 5).map(c => (
                <div key={c.id} className="flex items-center justify-between px-3 py-2 bg-white border border-stone-200 rounded-lg">
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium truncate">{c.product}</div>
                    <div className="text-[10px] text-stone-500">R$ {c.price.toFixed(2)}{c.quantity ? ` · ${c.quantity}` : ''}</div>
                  </div>
                  <Tag className={`${badges[c.avaliacao]} text-[10px]`}>{c.avaliacao}</Tag>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <Card className={`!p-4 ${badges[result.avaliacao].replace('text-', 'border-').replace('bg-', 'bg-')}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="font-serif text-lg">{product}</div>
              <Tag className={badges[result.avaliacao]}>{result.avaliacao}</Tag>
            </div>
            <div className="text-xs text-stone-700 mb-3">R$ {parseFloat(price).toFixed(2)} {quantity && `· ${quantity}`}</div>
            <div className="text-sm text-stone-800 leading-relaxed">{result.analise}</div>
          </Card>

          {result.preco_medio_esperado && (
            <div>
              <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold mb-1.5">Preço médio esperado</div>
              <div className="text-sm font-mono font-medium">{result.preco_medio_esperado}</div>
            </div>
          )}

          {result.alternativas_mais_baratas?.length > 0 && (
            <div>
              <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold mb-1.5">Alternativas mais em conta</div>
              <div className="space-y-1">
                {result.alternativas_mais_baratas.map((a, i) => <div key={i} className="text-xs text-stone-700 flex gap-2"><span className="text-stone-400">•</span>{a}</div>)}
              </div>
            </div>
          )}

          {result.dica && (
            <Card className="!p-3 bg-amber-50 !border-amber-200">
              <div className="text-xs text-amber-900 leading-relaxed">💡 {result.dica}</div>
            </Card>
          )}

          <div className="flex gap-2 pt-2">
            <button onClick={reset} className="flex-1 py-2.5 bg-stone-200 rounded-lg text-sm font-medium">Analisar outro</button>
            <button onClick={onClose} className="flex-1 py-2.5 bg-stone-900 text-white rounded-lg text-sm font-medium">Fechar</button>
          </div>
        </>
      )}
    </Modal>
  );
};

// ============ MODAL: DESCOBERTA DE RECEITAS ============
const RecipeDiscoveryModal = ({ store, onClose }) => {
  const [direction, setDirection] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const discover = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await discoverRecipes(store.state, direction || null);
      if (!res?.receitas?.length) {
        setError('Não consegui gerar receitas. Tente novamente.');
      } else {
        setResults(res.receitas);
      }
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  useEffect(() => { discover(); }, []);

  const addRecipe = async (r) => {
    const { preparo, por_que_voce_vai_gostar, usa_despensa, ...rest } = r;
    const newRecipe = { ...rest, id: crypto.randomUUID(), steps: preparo };
    await store.setRecipes([newRecipe, ...store.state.recipes]);
    // Marca como adicionada
    setResults(prev => prev.map(x => x.name === r.name ? { ...x, _added: true } : x));
  };

  return (
    <Modal onClose={onClose} title="Descobrir receitas novas">
      <Card className="!p-3 bg-gradient-to-br from-amber-50 to-rose-50 !border-amber-200">
        <div className="flex items-start gap-2">
          <Wand2 size={14} className="text-rose-700 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-stone-800 leading-relaxed">
            IA descobre 5 receitas novas baseadas em: seu perfil, objetivo, despensa, receitas curtidas e que você não gostou.
          </div>
        </div>
      </Card>

      <div className="flex gap-2">
        <input value={direction} onChange={e => setDirection(e.target.value)} placeholder="Direção (opcional): ex: mais proteína, culinária asiática..." className="input flex-1" />
        <button onClick={discover} disabled={loading} className="px-4 py-2 bg-stone-900 text-white rounded-lg text-sm font-medium disabled:opacity-50 flex items-center gap-1.5">
          {loading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
        </button>
      </div>

      {loading && (
        <div className="py-8 text-center">
          <Loader2 size={24} className="animate-spin text-stone-700 mx-auto mb-2" />
          <div className="text-sm text-stone-600">IA pensando em receitas pra você...</div>
        </div>
      )}

      {error && (
        <Card className="!p-3 bg-rose-50 !border-rose-200">
          <div className="text-xs text-rose-900">{error}</div>
        </Card>
      )}

      {results && !loading && (
        <div className="space-y-2">
          {results.map((r, i) => (
            <Card key={i} className="!p-3">
              <div className="flex items-start justify-between gap-2 mb-1">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{r.name}</div>
                  <div className="text-[11px] text-stone-500 mt-0.5">{r.meal} · {r.time}min · {r.kcal}kcal · P{r.protein}g</div>
                </div>
                {r._added ? (
                  <div className="px-2 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-medium rounded flex items-center gap-1">
                    <Check size={10} /> Salva
                  </div>
                ) : (
                  <button onClick={() => addRecipe(r)} className="px-2.5 py-1 bg-stone-900 text-white text-[11px] font-medium rounded-md flex items-center gap-1">
                    <Plus size={10} /> Salvar
                  </button>
                )}
              </div>
              {r.por_que_voce_vai_gostar && (
                <div className="text-[11px] text-stone-700 bg-stone-50 p-2 rounded-md mt-1.5 italic">
                  "{r.por_que_voce_vai_gostar}"
                </div>
              )}
              {r.usa_despensa?.length > 0 && (
                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                  <span className="text-[9px] uppercase text-emerald-700 font-semibold">Da despensa:</span>
                  {r.usa_despensa.map((d, j) => <Tag key={j} className="bg-emerald-50 text-emerald-800 border-emerald-200 text-[10px]">{d}</Tag>)}
                </div>
              )}
              {r.ingredients?.length > 0 && (
                <details className="mt-2">
                  <summary className="text-[11px] text-stone-500 cursor-pointer">Ver ingredientes e preparo</summary>
                  <div className="mt-2 space-y-2">
                    <div>
                      <div className="text-[10px] uppercase text-stone-500 font-semibold mb-1">Ingredientes</div>
                      <div className="space-y-0.5">
                        {r.ingredients.map((ing, j) => <div key={j} className="text-[11px] text-stone-700">• {ing}</div>)}
                      </div>
                    </div>
                    {r.preparo?.length > 0 && (
                      <div>
                        <div className="text-[10px] uppercase text-stone-500 font-semibold mb-1">Preparo</div>
                        <div className="space-y-1">
                          {r.preparo.map((p, j) => (
                            <div key={j} className="flex gap-1.5 text-[11px] text-stone-700">
                              <span className="font-mono text-stone-400 flex-shrink-0">{j+1}.</span>{p}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </details>
              )}
            </Card>
          ))}
        </div>
      )}
    </Modal>
  );
};

// ============ MODAL: SYNC COM GOOGLE CALENDAR ============
const GoogleCalendarSyncModal = ({ store, gcal, onClose }) => {
  const [events, setEvents] = useState(() => buildWeekEventsFromPlan(store.state));
  const [selected, setSelected] = useState(new Set(events.map((_, i) => i)));
  const [syncing, setSyncing] = useState(false);
  const [result, setResult] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [connError, setConnError] = useState(null);

  const toggle = (idx) => {
    const ns = new Set(selected);
    if (ns.has(idx)) ns.delete(idx); else ns.add(idx);
    setSelected(ns);
  };

  const toggleAll = () => {
    if (selected.size === events.length) setSelected(new Set());
    else setSelected(new Set(events.map((_, i) => i)));
  };

  const handleConnect = async () => {
    setConnecting(true);
    setConnError(null);
    try {
      await gcal.connect();
    } catch (e) {
      setConnError(e.message);
    }
    setConnecting(false);
  };

  const handleSync = async () => {
    setSyncing(true);
    const toSync = events.filter((_, i) => selected.has(i));
    const r = await gcal.createManyEvents(toSync);
    setResult(r);
    setSyncing(false);
  };

  const totalEvents = events.length;
  const groupedByType = {
    'Treinos': events.filter(e => e._label?.startsWith('Treino')),
    'Consultas': events.filter(e => e._label?.startsWith('Consulta')),
    'Lembretes': events.filter(e => e._label?.startsWith('Lembrete')),
  };

  return (
    <Modal onClose={onClose} title="Google Calendar">
      {/* Estado: Client ID não configurado */}
      {!gcal.clientIdConfigured && (
        <Card className="!p-3 bg-amber-50 !border-amber-200">
          <div className="flex items-start gap-2">
            <AlertCircle size={14} className="text-amber-700 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-amber-900 leading-relaxed">
              Client ID do Google não configurado. Vá em <span className="font-semibold">Perfil → Integrações</span> e cole seu Client ID.
            </div>
          </div>
        </Card>
      )}

      {/* Estado: configurado mas desconectado */}
      {gcal.clientIdConfigured && !gcal.connected && (
        <Card className="!p-4">
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-blue-50 flex items-center justify-center">
              <Calendar size={20} className="text-blue-700" />
            </div>
            <div className="font-serif text-lg mb-1">Conectar sua conta Google</div>
            <div className="text-xs text-stone-600 mb-4 leading-relaxed">
              Eventos do Vital (treinos, consultas, lembretes) serão criados direto no seu calendário.
            </div>
            <button
              onClick={handleConnect}
              disabled={connecting || !gcal.ready}
              className="w-full py-2.5 bg-stone-900 text-white rounded-xl text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {connecting ? <><Loader2 size={14} className="animate-spin" /> Abrindo login...</> : <>Conectar com Google</>}
            </button>
            {connError && <div className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded p-2 mt-2 text-left">{connError}</div>}
            {!gcal.ready && !connError && <div className="text-[10px] text-stone-500 mt-2">Carregando Google Identity Services...</div>}
          </div>
        </Card>
      )}

      {/* Estado: conectado */}
      {gcal.connected && (
        <>
          <Card className="!p-3 bg-emerald-50 !border-emerald-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Check size={14} className="text-emerald-700" />
                <div className="text-xs text-emerald-900 font-medium">Conectado ao Google Calendar</div>
              </div>
              <button onClick={gcal.disconnect} className="text-[11px] text-stone-600 hover:text-rose-700 underline">Desconectar</button>
            </div>
          </Card>

          {/* Resultado de sync */}
          {result && (
            <Card className={`!p-3 ${result.failed.length === 0 ? 'bg-emerald-50 !border-emerald-200' : 'bg-amber-50 !border-amber-200'}`}>
              <div className="flex items-start gap-2">
                <Check size={14} className={`mt-0.5 flex-shrink-0 ${result.failed.length === 0 ? 'text-emerald-700' : 'text-amber-700'}`} />
                <div className="flex-1">
                  <div className={`text-sm font-medium mb-1 ${result.failed.length === 0 ? 'text-emerald-900' : 'text-amber-900'}`}>
                    {result.created.length} evento{result.created.length !== 1 ? 's' : ''} criado{result.created.length !== 1 ? 's' : ''}
                    {result.failed.length > 0 && `, ${result.failed.length} falhou${result.failed.length !== 1 ? 'ram' : ''}`}
                  </div>
                  {result.failed.length > 0 && (
                    <div className="mt-1.5 space-y-0.5">
                      {result.failed.map((f, i) => (
                        <div key={i} className="text-[10px] text-amber-800">
                          • {f.event.summary}: <span className="italic">{f.error}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          )}

          {/* Lista de eventos */}
          {!result && totalEvents === 0 && (
            <Card className="!p-6 text-center">
              <Calendar size={24} className="text-stone-300 mx-auto mb-2" />
              <div className="text-sm text-stone-600">Nenhum evento pra sincronizar</div>
              <div className="text-xs text-stone-500 mt-1">Registre treinos, consultas ou crie lembretes primeiro</div>
            </Card>
          )}

          {!result && totalEvents > 0 && (
            <>
              <div className="flex items-center justify-between">
                <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold">
                  {selected.size} de {totalEvents} selecionado{totalEvents !== 1 ? 's' : ''}
                </div>
                <button onClick={toggleAll} className="text-[11px] text-stone-700 hover:text-stone-900 underline">
                  {selected.size === totalEvents ? 'Desmarcar todos' : 'Marcar todos'}
                </button>
              </div>

              {Object.entries(groupedByType).map(([group, items]) => {
                if (items.length === 0) return null;
                return (
                  <div key={group}>
                    <div className="text-[10px] uppercase tracking-wider text-stone-500 font-semibold mb-1.5">{group} · {items.length}</div>
                    <div className="space-y-1.5">
                      {items.map(item => {
                        const idx = events.indexOf(item);
                        const isSelected = selected.has(idx);
                        const start = new Date(item.start.dateTime);
                        return (
                          <button
                            key={idx}
                            onClick={() => toggle(idx)}
                            className={`w-full text-left p-2.5 rounded-lg border transition flex items-center gap-2.5 ${isSelected ? 'bg-white border-stone-400' : 'bg-stone-50 border-stone-200'}`}
                          >
                            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${isSelected ? 'bg-stone-900 border-stone-900' : 'border-stone-300'}`}>
                              {isSelected && <Check size={12} className="text-white" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium truncate">{item.summary}</div>
                              <div className="text-[11px] text-stone-500 font-mono">
                                {start.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' })} · {start.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              <button
                onClick={handleSync}
                disabled={syncing || selected.size === 0}
                className="w-full py-3 bg-stone-900 text-white rounded-xl font-medium disabled:opacity-40 flex items-center justify-center gap-2"
              >
                {syncing ? (
                  <><Loader2 size={14} className="animate-spin" /> Sincronizando {selected.size}...</>
                ) : (
                  <><Calendar size={14} /> Criar {selected.size} evento{selected.size !== 1 ? 's' : ''} no Google Calendar</>
                )}
              </button>
            </>
          )}

          {result && (
            <button onClick={onClose} className="w-full py-3 bg-stone-100 rounded-xl text-sm font-medium">Fechar</button>
          )}
        </>
      )}
    </Modal>
  );
};

// Modal de perfil do usuário
const ProfileModal = ({ store, onClose }) => {
  const [f, setF] = useState(store.state.profile);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await store.setProfile(f);
      onClose();
    } catch (e) {
      console.error('Erro ao salvar perfil:', e);
      setSaving(false);
    }
  };

  return (
    <Modal onClose={onClose} title="Meu perfil" onSave={handleSave} saveLabel={saving ? 'Salvando...' : 'Salvar perfil'} disabled={saving}>
      <Card className="!p-3 bg-blue-50 !border-blue-200">
        <div className="flex items-start gap-2">
          <Info size={14} className="text-blue-700 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-blue-900 leading-relaxed">Esses dados alimentam todos os geradores de IA — quanto mais preciso, melhor o resultado.</div>
        </div>
      </Card>

      <div className="space-y-4">
        <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold">Dados básicos</div>
        <FormField label="Nome">
          <input value={f.nome || ''} onChange={e => setF({ ...f, nome: e.target.value })} placeholder="Como você prefere ser chamado" className="input" />
        </FormField>
        <div className="grid grid-cols-3 gap-3">
          <FormField label="Idade">
            <input type="number" value={f.idade || ''} onChange={e => setF({ ...f, idade: e.target.value ? +e.target.value : null })} className="input" />
          </FormField>
          <FormField label="Peso (kg)">
            <input type="number" step="0.1" value={f.peso || ''} onChange={e => setF({ ...f, peso: e.target.value ? +e.target.value : null })} className="input" />
          </FormField>
          <FormField label="Altura (cm)">
            <input type="number" value={f.altura || ''} onChange={e => setF({ ...f, altura: e.target.value ? +e.target.value : null })} className="input" />
          </FormField>
        </div>
        <FormField label="Sexo biológico">
          <select value={f.sexo || 'masculino'} onChange={e => setF({ ...f, sexo: e.target.value })} className="input">
            <option value="masculino">Masculino</option>
            <option value="feminino">Feminino</option>
          </select>
        </FormField>
      </div>

      <div className="space-y-4 pt-2">
        <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold">Objetivo</div>
        <FormField label="Objetivo principal">
          <VoiceTextarea value={f.objetivoPrincipal || ''} onChange={v => setF({ ...f, objetivoPrincipal: v })} rows={2} placeholder="Ex: emagrecimento + longevidade" />
        </FormField>
      </div>

      <div className="space-y-3 pt-2">
        <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold">Acompanhamento profissional</div>
        <label className="flex items-center gap-2.5 cursor-pointer p-3 rounded-lg border border-stone-200 bg-white hover:border-stone-400 transition">
          <input type="checkbox" checked={!!f.temPersonal} onChange={e => setF({ ...f, temPersonal: e.target.checked })} className="w-4 h-4" />
          <span className="text-sm font-medium">Tenho personal trainer ou nutricionista</span>
        </label>
        {f.temPersonal && (
          <FormField label="Instruções do profissional" hint="Cole ou dite as orientações. A IA vai priorizar isso ao gerar fichas e dieta.">
            <VoiceTextarea value={f.personalInstrucoes || ''} onChange={v => setF({ ...f, personalInstrucoes: v })} rows={4} placeholder="Ex: treinar 4x semana, ABC, foco em hipertrofia..." />
          </FormField>
        )}
      </div>

      <div className="space-y-4 pt-2">
        <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold">Saúde e restrições</div>
        <FormField label="Restrições alimentares">
          <input value={f.restricoesAlimentares || ''} onChange={e => setF({ ...f, restricoesAlimentares: e.target.value })} placeholder="Ex: sem lactose, vegetariano" className="input" />
        </FormField>
        <FormField label="Alergias">
          <input value={f.alergias || ''} onChange={e => setF({ ...f, alergias: e.target.value })} placeholder="Ex: amendoim, frutos do mar" className="input" />
        </FormField>
        <FormField label="Medicações e suplementos atuais">
          <VoiceTextarea value={f.medicacoesSuplementos || ''} onChange={v => setF({ ...f, medicacoesSuplementos: v })} rows={3} placeholder="Ex: vitamina D 2000 UI, creatina 5g" />
        </FormField>
      </div>

      <div className="space-y-4 pt-3 border-t border-stone-200">
        <div className="text-[10px] uppercase tracking-[0.15em] text-stone-500 font-semibold">Integrações</div>

        <Card className="!p-3 bg-blue-50 !border-blue-200">
          <div className="flex items-start gap-2">
            <Info size={14} className="text-blue-700 mt-0.5 flex-shrink-0" />
            <div className="text-[11px] text-blue-900 leading-relaxed">
              <div className="font-semibold mb-1">Como conectar Google Calendar:</div>
              <div>1. Acesse <span className="font-mono">console.cloud.google.com</span></div>
              <div>2. Crie um projeto e habilite "Google Calendar API"</div>
              <div>3. Em "Credenciais" → "Criar OAuth 2.0 Client ID"</div>
              <div>4. Tipo: "Aplicativo Web"; origens autorizadas: URL onde você abre o Vital</div>
              <div>5. Cole o Client ID abaixo</div>
            </div>
          </div>
        </Card>

        <FormField label="Google Calendar Client ID">
          <input
            value={f.googleCalendarClientId || ''}
            onChange={e => setF({ ...f, googleCalendarClientId: e.target.value })}
            placeholder="123456-abc...apps.googleusercontent.com"
            className="input font-mono text-xs"
          />
        </FormField>
      </div>
    </Modal>
  );
};

// Export com Error Boundary pra evitar tela branca
export default function App() {
  return (
    <ErrorBoundary>
      <AppInner />
    </ErrorBoundary>
  );
}
