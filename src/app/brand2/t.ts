export default {
  meta: {
    title: { en: "Brand 2", pt: "Marca 2" },
    description: {
      en: "Three proposals for the OSS House landing, built from the owner's references, each with the same thirteen real projects.",
      pt: "Três propostas pra landing da OSS House, feitas a partir das referências do dono, cada uma com os mesmos treze projetos reais.",
    },
  },
  skip: { en: "Skip to content", pt: "Pular para o conteúdo" },
  board: {
    title: { en: "Landing · three proposals", pt: "Landing · três propostas" },
    problem: {
      en: "The first round invented metaphors (drawing set, record label, tube) and ignored the references. These three follow them: real product shots, tight sans headlines, rounded cards, numbers with dividers.",
      pt: "A primeira rodada inventou metáforas (prancha, disco, válvula) e ignorou as referências. Estas três seguem as refs: print real dos produtos, headline sans apertada, cards arredondados, números com divisórias.",
    },
    recommended: {
      en: "Recommended: A, because it leads with the products running, which is the proof a company hiring needs, and it is the closest to cal.com and chatwoot.",
      pt: "Recomendo a A: abre com os produtos rodando, que é a prova que uma empresa contratando precisa, e é a mais próxima de cal.com e chatwoot.",
    },
    current: { en: "Current: /brand", pt: "Atual: /brand" },
    open: { en: "Open full page", pt: "Abrir página inteira" },
    good: { en: "Good at", pt: "Bom em" },
    cost: { en: "Costs", pt: "Custa" },
    shared: {
      en: "All three share: the same 13 projects, real screenshots, GitHub numbers from 4 Dec 2026, en + pt.",
      pt: "As três têm: os mesmos 13 projetos, prints reais, números do GitHub de 4 dez 2026, en + pt.",
    },
    options: {
      a: {
        name: { en: "A · Showcase", pt: "A · Vitrine" },
        refs: {
          en: "cal.com + chatwoot + kitesurf",
          pt: "cal.com + chatwoot + kitesurf",
        },
        idea: {
          en: "Light. Centred headline with chips between the words, a browser window with the real product inside a gradient panel, tabs to switch projects, a bento of cards.",
          pt: "Claro. Headline centralizada com chips no meio, janela de navegador com o produto real dentro de um painel em degradê, abas pra trocar de projeto, grade de cards.",
        },
        good: {
          en: "Shows the work in the first viewport; familiar to anyone who buys software.",
          pt: "Mostra o trabalho já na primeira dobra; familiar pra quem compra software.",
        },
        cost: {
          en: "The most conventional of the three.",
          pt: "A mais convencional das três.",
        },
      },
      b: {
        name: { en: "B · Night", pt: "B · Noite" },
        refs: { en: "0.security + Apple", pt: "0.security + Apple" },
        idea: {
          en: "Dark. Headline beside the particle mark, numbers with dividers, a carousel of large rounded cards, every project in a findings-style list.",
          pt: "Escuro. Headline ao lado do logo de partículas, números com divisórias, carrossel de cards grandes arredondados, todos os projetos numa lista estilo achados.",
        },
        good: {
          en: "Keeps the particle mark and the dark brand; feels technical and premium.",
          pt: "Mantém o logo de partículas e a marca escura; parece técnico e premium.",
        },
        cost: {
          en: "Screenshots of light sites stand out against the black.",
          pt: "Prints de sites claros saltam no preto.",
        },
      },
      c: {
        name: { en: "C · Notebook (bolder)", pt: "C · Caderno (mais ousada)" },
        refs: { en: "FreeHand + chatwoot", pt: "FreeHand + chatwoot" },
        idea: {
          en: "Graph paper. Handwritten title with a red circle, highlighter headings, a hatched chart of commits per project, each project as a case with its screenshot.",
          pt: "Papel quadriculado. Título à mão com círculo vermelho, títulos com marca-texto, gráfico hachurado de commits por projeto, cada projeto como um caso com print.",
        },
        good: {
          en: "Nobody else in the category looks like this; the numbers become the story.",
          pt: "Ninguém da categoria parece com isso; os números viram a história.",
        },
        cost: {
          en: "Playful tone; a serious buyer may read it as less corporate.",
          pt: "Tom brincalhão; um comprador mais sério pode achar pouco corporativo.",
        },
      },
    },
  },
  common: {
    groups: {
      house: { en: "OSS House", pt: "OSS House" },
      pair: { en: "Made by both", pt: "Feito a dois" },
      solo: { en: "Solo", pt: "Solo" },
    },
    private: { en: "Private for now", pt: "Privado por enquanto" },
    serverless: { en: "No server in the middle", pt: "Sem servidor no meio" },
    source: { en: "Source", pt: "Código" },
    site: { en: "Site", pt: "Site" },
    stars: { en: "Stars", pt: "Estrelas" },
    commits: { en: "Commits", pt: "Commits" },
    projects: { en: "Projects", pt: "Projetos" },
    people: { en: "People", pt: "Pessoas" },
    rust: { en: "In Rust", pt: "Em Rust" },
    open: { en: "Open source", pt: "Código aberto" },
    snapshot: {
      en: "GitHub numbers from 4 Dec 2026: stars, and commits on the main branch.",
      pt: "Números do GitHub em 4 dez 2026: estrelas e commits no branch principal.",
    },
    github: { en: "GitHub", pt: "GitHub" },
    contact: { en: "Talk to us", pt: "Fale com a gente" },
    seeProjects: { en: "See the projects", pt: "Ver os projetos" },
    madeWith: { en: "Built with", pt: "Feito com" },
    and: { en: "and", pt: "e" },
    pill: {
      en: "13 projects · 12 open source",
      pt: "13 projetos · 12 com código aberto",
    },
    h1a: { en: "We build", pt: "A gente constrói" },
    h1b: { en: "software and leave the", pt: "software e deixa o" },
    h1c: { en: "code in the open.", pt: "código à vista." },
    lead: {
      en: "OSS House is a two-person software house. We build products for other companies and keep our own in the open, so you can read the code before you hire us.",
      pt: "A OSS House é uma casa de software de duas pessoas. Fazemos produto pra outras empresas e mantemos o nosso aberto: dá pra ler o código antes de contratar.",
    },
    projectsTitle: {
      en: "Everything we have built, running.",
      pt: "Tudo o que a gente já fez, rodando.",
    },
    projectsLead: {
      en: "Thirteen projects, from typed i18n to remote desktop with no server. Each with its code, its authors and its real numbers.",
      pt: "Treze projetos, de i18n tipado a acesso remoto sem servidor. Cada um com código, autores e números reais.",
    },
    closeTitle: {
      en: "Your product could be the next one.",
      pt: "Seu produto pode ser o próximo.",
    },
    closeLead: {
      en: "Tell us what you need to build. The code stays in the open from the first commit to the deploy.",
      pt: "Conta o que você precisa construir. O código fica à vista do primeiro commit ao deploy.",
    },
    serverlessCount: {
      en: "with no server in the middle",
      pt: "sem servidor no meio",
    },
    tabs: { en: "Projects with a site", pt: "Projetos com site" },
  },
  projects: {
    "better-intl": {
      what: {
        en: "Typed, file-based i18n for Next.js. This page speaks two languages through it.",
        pt: "i18n tipado, em arquivos, para Next.js. Esta página fala duas línguas por ele.",
      },
      flow: {
        a: { en: "t.ts", pt: "t.ts" },
        ab: { en: "typed at build", pt: "tipado no build" },
        b: { en: "t.app.brand2", pt: "t.app.brand2" },
        bc: { en: "per request", pt: "por requisição" },
        c: { en: "en · pt", pt: "en · pt" },
      },
    },
    echo: {
      what: {
        en: "The note taker that learns with you. Offline, no account, no AI key.",
        pt: "O bloco de notas que aprende com você. Offline, sem conta, sem chave de IA.",
      },
      flow: {
        a: { en: "Notes", pt: "Notas" },
        ab: { en: "stay on the machine", pt: "ficam na máquina" },
        b: { en: "offline-first", pt: "offline-first" },
        bc: { en: "no account", pt: "sem conta" },
        c: { en: "Tauri · PWA", pt: "Tauri · PWA" },
      },
    },
    "converter-hub": {
      what: {
        en: "File converters that run entirely in your browser. Nothing is uploaded.",
        pt: "Conversores de arquivo que rodam inteiros no navegador. Nada sobe pra servidor.",
      },
      flow: {
        a: { en: "SQL dump · SQLite", pt: "SQL dump · SQLite" },
        ab: { en: "in the browser", pt: "no navegador" },
        b: { en: "Tables", pt: "Tabelas" },
        bc: { en: "export", pt: "exporta" },
        c: { en: "CSV · JSON · YAML", pt: "CSV · JSON · YAML" },
      },
    },
    "garden-log": {
      what: {
        en: "A garden log that tells each bed how many liters it needs today.",
        pt: "Um diário da horta que diz quantos litros cada canteiro precisa hoje.",
      },
      flow: {
        a: { en: "Open-Meteo", pt: "Open-Meteo" },
        ab: { en: "ET0 · rain", pt: "ET0 · chuva" },
        b: { en: "(ET0 × Kc − rain) × area", pt: "(ET0 × Kc − chuva) × área" },
        bc: { en: "today", pt: "hoje" },
        c: { en: "Liters per bed", pt: "Litros por canteiro" },
      },
    },
    "cd-ui": {
      what: {
        en: "Accessible React components on Base UI and Tailwind CSS v4, shipped as editable source.",
        pt: "Componentes React acessíveis em Base UI e Tailwind CSS v4, entregues como código editável.",
      },
      flow: {
        a: { en: "Base UI + Tailwind v4", pt: "Base UI + Tailwind v4" },
        ab: { en: "components", pt: "componentes" },
        b: { en: "shadcn registry", pt: "registry shadcn" },
        bc: { en: "copied as source", pt: "copiado como código" },
        c: { en: "Your repo", pt: "Seu repo" },
      },
    },
    "cd-skills": {
      what: {
        en: "An AI coding skill for the smallest correct, safe, scoped change.",
        pt: "Uma skill de IA pra mudança mínima, correta, segura e dentro do escopo.",
      },
      flow: {
        a: { en: "Request", pt: "Pedido" },
        ab: { en: "scoped", pt: "no escopo" },
        b: { en: "Smallest diff", pt: "Menor diff" },
        bc: { en: "checks kept", pt: "validação mantida" },
        c: { en: "Merge", pt: "Merge" },
      },
    },
    "oss-house": {
      what: {
        en: "This site. Next.js 16, two languages, built in the open.",
        pt: "Este site. Next.js 16, duas línguas, feito às claras.",
      },
      flow: {
        a: { en: "Next.js 16", pt: "Next.js 16" },
        ab: { en: "better-intl", pt: "better-intl" },
        b: { en: "en · pt", pt: "en · pt" },
        bc: { en: "in the open", pt: "aberto" },
        c: { en: "/brand2", pt: "/brand2" },
      },
    },
    oss: {
      what: {
        en: "A fast, realtime kanban for small teams who live on the keyboard. Private while it is a demo.",
        pt: "Um kanban rápido e em tempo real pra times pequenos que vivem no teclado. Privado enquanto é demo.",
      },
      flow: {
        a: { en: "OSS-12", pt: "OSS-12" },
        ab: { en: "drag", pt: "arrasta" },
        b: { en: "Done", pt: "Done" },
        bc: { en: "realtime", pt: "tempo real" },
        c: { en: "Every open tab", pt: "Toda aba aberta" },
      },
    },
    partyline: {
      what: {
        en: "A party game show in your terminal. Friends join over LAN or the internet.",
        pt: "Um game show de festa no terminal. Os amigos entram pela LAN ou pela internet.",
      },
      flow: {
        a: { en: "Host a room", pt: "Abre a sala" },
        ab: { en: "LAN · internet", pt: "LAN · internet" },
        b: { en: "Friends join", pt: "Amigos entram" },
        bc: { en: "no server", pt: "sem servidor" },
        c: { en: "Terminal", pt: "Terminal" },
      },
    },
    deskline: {
      what: {
        en: "Remote desktop with no server to run: type a code, they accept, you see and control their screen.",
        pt: "Acesso remoto sem servidor pra manter: você digita um código, a pessoa aceita, você vê e controla a tela.",
      },
      flow: {
        a: { en: "Code", pt: "Código" },
        ab: { en: "they accept", pt: "a pessoa aceita" },
        b: { en: "Their screen", pt: "A tela dela" },
        bc: { en: "control", pt: "controle" },
        c: { en: "You", pt: "Você" },
      },
    },
    sightline: {
      what: {
        en: "Your screen as a link, live in the browser with sound, no server in the middle.",
        pt: "Sua tela vira link, ao vivo no navegador e com som, sem servidor no meio.",
      },
      flow: {
        a: { en: "Your screen", pt: "Sua tela" },
        ab: { en: "with sound", pt: "com som" },
        b: { en: "Link", pt: "Link" },
        bc: { en: "live", pt: "ao vivo" },
        c: { en: "Any browser", pt: "Qualquer navegador" },
      },
    },
    hostline: {
      what: {
        en: "Your localhost as a link, opened in any browser, no account and no tunnel server.",
        pt: "Seu localhost vira link, abre em qualquer navegador, sem conta e sem servidor de túnel.",
      },
      flow: {
        a: { en: "localhost:3000", pt: "localhost:3000" },
        ab: { en: "no tunnel", pt: "sem túnel" },
        b: { en: "Link", pt: "Link" },
        bc: { en: "no account", pt: "sem conta" },
        c: { en: "Any browser", pt: "Qualquer navegador" },
      },
    },
    facet: {
      what: {
        en: "One desktop window for Claude Code, Codex, Gemini, Grok, Cursor and OpenCode, on your own plans.",
        pt: "Uma janela no desktop pra Claude Code, Codex, Gemini, Grok, Cursor e OpenCode, nos seus próprios planos.",
      },
      flow: {
        a: { en: "6 official CLIs", pt: "6 CLIs oficiais" },
        ab: { en: "your plans", pt: "seus planos" },
        b: { en: "One window", pt: "Uma janela" },
        bc: { en: "lean defaults", pt: "padrões enxutos" },
        c: { en: "Fewer tokens", pt: "Menos tokens" },
      },
    },
  },
  a: {
    nav: { en: "Projects", pt: "Projetos" },
  },
  b: {
    h1: { en: "Two people.", pt: "Duas pessoas." },
    h1b: {
      en: "Thirteen projects in the open.",
      pt: "Treze projetos à vista.",
    },
    statement: {
      en: "From typed i18n to remote desktop with no server, built and kept by the same two hands.",
      pt: "De i18n tipado a acesso remoto sem servidor, feitos e mantidos pelas mesmas duas mãos.",
    },
    highlights: {
      en: "Start with the highlights.",
      pt: "Comece pelos destaques.",
    },
    prev: { en: "Previous project", pt: "Projeto anterior" },
    next: { en: "Next project", pt: "Próximo projeto" },
    goto: { en: "Go to", pt: "Ir para" },
    list: { en: "Every project", pt: "Todos os projetos" },
    clone: { en: "Copy", pt: "Copiar" },
    copied: { en: "Copied", pt: "Copiado" },
  },
  c: {
    title: { en: "From sketch to", pt: "Do rascunho ao" },
    titleCircle: { en: "ship", pt: "deploy" },
    subtitle: {
      en: "OSS House: two people, thirteen projects, all in the open",
      pt: "OSS House: duas pessoas, treze projetos, código à vista",
    },
    affiliation: {
      en: "OSS House · December 2026",
      pt: "OSS House · Dezembro de 2026",
    },
    numbers: { en: "The numbers", pt: "Os números" },
    chartTitle: { en: "Commits per project", pt: "Commits por projeto" },
    chartLegendPair: { en: "made by both", pt: "feito a dois" },
    chartLegendOther: { en: "house and solo", pt: "da casa e solo" },
    chartNote: {
      en: "Commits on the main branch, in the order the repos were created.",
      pt: "Commits no branch principal, na ordem em que os repos nasceram.",
    },
    chartCallout: { en: "171 commits, in 6 days", pt: "171 commits em 6 dias" },
    cases: { en: "The projects, up close", pt: "Os projetos, de perto" },
    closeTitle: { en: "Shall we draw yours?", pt: "Bora desenhar o seu?" },
  },
};
