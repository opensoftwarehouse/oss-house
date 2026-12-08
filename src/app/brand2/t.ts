export default {
  meta: {
    title: { en: "OSS House", pt: "OSS House" },
    description: {
      en: "OSS House is a two-person software house. Thirteen projects, twelve of them open source.",
      pt: "A OSS House é uma casa de software de duas pessoas. Treze projetos, doze com código aberto.",
    },
  },
  skip: { en: "Skip to content", pt: "Pular para o conteúdo" },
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
  page: {
    h1: { en: "Two people.", pt: "Duas pessoas." },
    h1b: { en: "Thirteen projects", pt: "Treze projetos" },
    h1c: { en: "in the open.", pt: "à vista." },
    nav: {
      build: { en: "What we build", pt: "O que construímos" },
      projects: { en: "Projects", pt: "Projetos" },
      faq: { en: "FAQ", pt: "FAQ" },
    },
    facts: {
      open: {
        en: "projects you can read before you hire us",
        pt: "projetos que você pode ler antes de contratar",
      },
      commits: {
        en: "commits on main across our projects",
        pt: "commits no main dos nossos projetos",
      },
      serverless: {
        en: "projects with no server in the middle",
        pt: "projetos sem servidor no meio",
      },
    },
    how: {
      title: {
        en: "How we work with companies.",
        pt: "Como a gente trabalha com empresas.",
      },
      steps: {
        talk: {
          title: {
            en: "Talk through the problem",
            pt: "Conversar sobre o problema",
          },
          body: {
            en: "You tell us what has to exist and who it is for. We tell you plainly if we are the right fit.",
            pt: "Você conta o que precisa existir e pra quem. A gente diz com franqueza se faz sentido pra nós.",
          },
        },
        build: {
          title: {
            en: "Build in small, shipped steps",
            pt: "Construir em passos pequenos e entregues",
          },
          body: {
            en: "Work lands in the repository in small pieces you can follow, run and review as it happens.",
            pt: "O trabalho chega no repositório em pedaços pequenos que você acompanha, roda e revisa enquanto acontece.",
          },
        },
        own: {
          title: {
            en: "Hand over code you own",
            pt: "Entregar código que é seu",
          },
          body: {
            en: "The code and its history are yours, with nothing to untangle from us later.",
            pt: "O código e o histórico são seus, sem nada pra desamarrar da gente depois.",
          },
        },
      },
    },
    statement: {
      en: "From typed i18n to remote desktop with no server, built and kept by the same two hands.",
      pt: "De i18n tipado a acesso remoto sem servidor, feitos e mantidos pelas mesmas duas mãos.",
    },
    window: {
      title: {
        en: "From code to app, every day.",
        pt: "Do código ao app, todo dia.",
      },
      lead: {
        en: "Real captures of our products at work: web, desktop, terminal and realtime. Pick one and watch it run.",
        pt: "Capturas reais dos nossos produtos em uso: web, desktop, terminal e tempo real. Escolha um e veja rodando.",
      },
      play: { en: "Play demo", pt: "Reproduzir demo" },
      pick: { en: "Product demos", pt: "Demos dos produtos" },
    },
    tiles: {
      title: { en: "What we build.", pt: "O que a gente constrói." },
      lead: {
        en: "Web, desktop, terminal and realtime. Each front has a real project behind it.",
        pt: "Web, desktop, terminal e tempo real. Cada frente tem um projeto de verdade por trás.",
      },
      flip: {
        en: "Flip to see the project behind it",
        pt: "Vire para ver o projeto por trás",
      },
      behind: { en: "The project behind it", pt: "O projeto por trás" },
      back: { en: "Back to the card", pt: "Voltar ao card" },
      backShort: { en: "back", pt: "voltar" },
      libs: {
        title: { en: "Typed libraries", pt: "Bibliotecas tipadas" },
        body: {
          en: "File-based i18n for Next.js with types generated at build. It translates this site.",
          pt: "i18n em arquivos pro Next.js, com tipos gerados no build. É o que traduz este site.",
        },
      },
      desktop: {
        title: { en: "Desktop apps", pt: "Apps de desktop" },
        body: {
          en: "A Rust and Tauri client that runs six AI CLIs in one window, on your own plans.",
          pt: "Um cliente em Rust e Tauri que roda seis CLIs de IA numa janela, nos seus próprios planos.",
        },
      },
      realtime: {
        title: { en: "Realtime, no server", pt: "Tempo real sem servidor" },
        body: {
          en: "Remote desktop, screen sharing and localhost as a link, with no server of ours in the middle.",
          pt: "Acesso remoto, tela compartilhada e localhost como link, sem servidor nosso no meio.",
        },
        steps: {
          code: { en: "Type their code", pt: "Digite o código" },
          accept: { en: "They accept", pt: "A pessoa aceita" },
          see: { en: "See their screen", pt: "Veja a tela" },
          control: { en: "Take control", pt: "Assuma o controle" },
        },
      },
      terminal: {
        title: { en: "Games in the terminal", pt: "Jogos no terminal" },
        body: {
          en: "A party game show in Rust: one hosts, friends join over the LAN or the internet.",
          pt: "Um game show de festa em Rust: um abre a sala, os amigos entram pela LAN ou pela internet.",
        },
      },
      browser: {
        title: { en: "All in the browser", pt: "Tudo no navegador" },
        body: {
          en: "Converters for SQL dumps, spreadsheets, CSV, JSON and images that run in your browser. Nothing is uploaded.",
          pt: "Conversores de SQL, planilha, CSV, JSON e imagem que rodam no seu navegador. Nada sobe.",
        },
      },
      data: {
        title: { en: "Data you can act on", pt: "Dados que viram ação" },
        body: {
          en: "Today's weather becomes liters per bed: (ET0 × Kc − rain) × area.",
          pt: "O clima do dia vira litros por canteiro: (ET0 × Kc − chuva) × área.",
        },
      },
    },
    highlights: {
      en: "Start with the highlights.",
      pt: "Comece pelos destaques.",
    },
    desk: {
      plate: { en: "The house's browser", pt: "O navegador da casa" },
      desktop: { en: "The house's desktop", pt: "A área de trabalho da casa" },
      os: { en: "oss os", pt: "oss os" },
      dock: { en: "Apps", pt: "Aplicativos" },
      apps: {
        browser: { en: "Browser", pt: "Navegador" },
        terminal: { en: "Terminal", pt: "Terminal" },
        files: { en: "Files", pt: "Arquivos" },
      },
      minimize: { en: "Minimize", pt: "Minimizar" },
      maximize: { en: "Maximize", pt: "Maximizar" },
      restore: { en: "Restore", pt: "Restaurar" },
      terminalInput: { en: "Terminal command", pt: "Comando do terminal" },
      terminalOut: { en: "Terminal output", pt: "Saída do terminal" },
      fileList: { en: "List view", pt: "Ver em lista" },
      fileGrid: { en: "Grid view", pt: "Ver em grade" },
      fileFolders: { en: "Project folders", pt: "Pastas dos projetos" },
      preview: { en: "Preview", pt: "Pré-visualização" },
      previewEmpty: {
        en: "Select a project to preview it",
        pt: "Selecione um projeto para ver",
      },
      openInBrowser: { en: "Open in Browser", pt: "Abrir no Navegador" },
      icons: { en: "Desktop", pt: "Área de trabalho" },
      iconProjects: { en: "Projects", pt: "Projetos" },
      iconReadme: { en: "README", pt: "README" },
      tabs: { en: "Open projects", pt: "Projetos abertos" },
      newTab: { en: "New tab", pt: "Nova aba" },
      notFoundTab: { en: "Not found", pt: "Não encontrado" },
      close: { en: "Close", pt: "Fechar" },
      back: { en: "Back", pt: "Voltar" },
      forward: { en: "Forward", pt: "Avançar" },
      reload: { en: "Reload", pt: "Recarregar" },
      openReal: { en: "Open in a real tab", pt: "Abrir em uma aba de verdade" },
      address: { en: "Address", pt: "Endereço" },
      suggestions: { en: "Projects", pt: "Projetos" },
      search: { en: "Search our projects", pt: "Buscar nos nossos projetos" },
      searchHint: {
        en: "Search our projects or type an address",
        pt: "Busque nos nossos projetos ou digite um endereço",
      },
      notFound: {
        en: "We couldn't find that page",
        pt: "Não achamos essa página",
      },
      notFoundBody: {
        en: "is not one of our open projects. Try one of these:",
        pt: "não é um dos nossos projetos abertos. Tente um destes:",
      },
      blocked: {
        en: "This site can't be embedded",
        pt: "Este site não pode ser incorporado",
      },
      blockedBody: {
        en: "doesn't allow itself to be shown inside other pages. It works fine on its own.",
        pt: "não permite ser exibido dentro de outras páginas. Funciona normalmente por conta própria.",
      },
      open: { en: "Open it", pt: "Abrir" },
      viewSource: { en: "View source", pt: "Ver o código" },
      hint: {
        en: "This is live: scroll and click inside",
        pt: "Isto é ao vivo: role e clique aqui dentro",
      },
    },
    house: {
      title: { en: "One house, many fronts.", pt: "Uma casa, várias frentes." },
      lead: {
        en: "Two people covering web, desktop, terminal and realtime, always with the code in the open.",
        pt: "Duas pessoas cobrindo web, desktop, terminal e tempo real, sempre com o código à vista.",
      },
      chips: {
        open: { en: "Open source", pt: "Código aberto" },
        web: { en: "Web · Next.js", pt: "Web · Next.js" },
        desktop: { en: "Desktop · Tauri", pt: "Desktop · Tauri" },
        terminal: { en: "Terminal · Rust", pt: "Terminal · Rust" },
        realtime: { en: "Realtime · WebRTC", pt: "Tempo real · WebRTC" },
        local: { en: "Local-first", pt: "Local-first" },
        i18n: { en: "en + pt", pt: "en + pt" },
        a11y: { en: "Accessible", pt: "Acessível" },
      },
    },
    list: { en: "Every project", pt: "Todos os projetos" },
    all: { en: "All", pt: "Todos" },
    filter: { en: "Filter projects", pt: "Filtrar projetos" },
    faq: {
      lead: {
        en: "Short answers. For anything else, talk to us.",
        pt: "Respostas curtas. Pro resto, fala com a gente.",
      },
      title: {
        en: "Questions about OSS House",
        pt: "Perguntas sobre a OSS House",
      },
      what: {
        q: { en: "What is OSS House?", pt: "O que é a OSS House?" },
        a: {
          en: "A two-person software house, di0rio and luannzin. We build software for other companies and keep our own projects open source.",
          pt: "Uma casa de software de duas pessoas, di0rio e luannzin. A gente faz software pra outras empresas e mantém projetos próprios em código aberto.",
        },
      },
      code: {
        q: {
          en: "Can I read the code before hiring you?",
          pt: "Dá pra ver o código antes de contratar?",
        },
        a: {
          en: "Yes. 12 of the 13 projects are open on GitHub; the oss kanban stays private while it is a demo.",
          pt: "Sim. 12 dos 13 projetos estão abertos no GitHub; o kanban oss fica privado enquanto é demo.",
        },
      },
      stack: {
        q: {
          en: "What do you build with?",
          pt: "Com que tecnologia vocês trabalham?",
        },
        a: {
          en: "TypeScript, React and Next.js on the web; Rust and Tauri on the desktop and in the terminal; WebRTC for what is realtime.",
          pt: "TypeScript, React e Next.js na web; Rust e Tauri no desktop e no terminal; WebRTC no que é tempo real.",
        },
      },
      clients: {
        q: {
          en: "Do you build for other companies?",
          pt: "Vocês fazem projeto pra outras empresas?",
        },
        a: {
          en: "Yes, that is half of what we do. The other half is the projects on this page.",
          pt: "Sim, é metade do que a gente faz. A outra metade são os projetos desta página.",
        },
      },
      lang: {
        q: { en: "Is the site bilingual?", pt: "O site é bilíngue?" },
        a: {
          en: "Yes, English and Portuguese, through better-intl, which is also ours.",
          pt: "Sim, inglês e português, pelo better-intl, que também é nosso.",
        },
      },
      contact: {
        q: { en: "How do I reach you?", pt: "Como falo com vocês?" },
        a: {
          en: "For now, through the OSS House organization on GitHub.",
          pt: "Por enquanto, pela organização da OSS House no GitHub.",
        },
      },
    },
    ai: {
      title: { en: "Ask anything", pt: "Pergunte qualquer coisa" },
      label: { en: "Ask about OSS House", pt: "Pergunte sobre a OSS House" },
      placeholder: {
        en: "Ask about OSS House…",
        pt: "Pergunte sobre a OSS House…",
      },
      send: { en: "Ask", pt: "Perguntar" },
      thinking: { en: "Thinking…", pt: "Pensando…" },
      chips: {
        build: { en: "Can you build my app?", pt: "Vocês fazem meu app?" },
        stack: { en: "What stack do you use?", pt: "Que stack vocês usam?" },
        open: {
          en: "Is it really all open source?",
          pt: "É tudo código aberto mesmo?",
        },
        reach: { en: "How do I reach you?", pt: "Como falo com vocês?" },
      },
      unknown: {
        en: "I only know what is on this page, and I could not find that. Talk to us and a human will answer:",
        pt: "Eu só sei o que está nesta página e não achei isso. Fala com a gente que uma pessoa responde:",
      },
      talk: { en: "talk to us", pt: "fala com a gente" },
      local: {
        en: "Answers come from this page. Nothing leaves your browser.",
        pt: "As respostas vêm desta página. Nada sai do seu navegador.",
      },
      other: { en: "Ask in another AI", pt: "Pergunte em outra IA" },
      prompt: {
        en: "Tell me about OSS House (https://github.com/opensoftwarehouse), the two-person open source software house:",
        pt: "Me conte sobre a OSS House (https://github.com/opensoftwarehouse), a casa de software open source de duas pessoas:",
      },
    },
    proof: {
      stars: { en: "stars", pt: "estrelas" },
      commits: { en: "commits", pt: "commits" },
      open: { en: "open source", pt: "código aberto" },
      serverless: { en: "with no server", pt: "sem servidor" },
    },
    copied: { en: "Copied", pt: "Copiado" },
    foot: {
      people: { en: "People", pt: "Pessoas" },
      house: { en: "House", pt: "Casa" },
      organization: { en: "Organization", pt: "Organização" },
    },
  },
};
