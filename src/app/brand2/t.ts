export default {
  meta: {
    title: { en: "Brand 2", pt: "Marca 2" },
    description: {
      en: "Three versions of the OSS House landing, each with the same thirteen real projects.",
      pt: "Três versões da landing da OSS House, cada uma com os mesmos treze projetos reais.",
    },
  },
  skip: { en: "Skip to content", pt: "Pular para o conteúdo" },
  index: {
    title: { en: "Brand 2: three versions", pt: "Marca 2: três versões" },
    lead: {
      en: "Three different worlds for the OSS House landing, each with the same thirteen real projects. Pick one; it becomes the site.",
      pt: "Três mundos diferentes pra landing da OSS House, cada um com os mesmos treze projetos reais. Escolha um; ele vira o site.",
    },
    open: { en: "Open", pt: "Abrir" },
  },
  versions: {
    nav: { en: "Versions", pt: "Versões" },
    drawing: {
      name: { en: "Drawing set", pt: "Prancha" },
      thesis: {
        en: "Drafting paper and title blocks. Each project is a sheet with its flow drawn and its commits measured.",
        pt: "Papel de desenho e carimbo. Cada projeto é uma folha, com o fluxo desenhado e os commits medidos.",
      },
    },
    label: {
      name: { en: "Label", pt: "Selo" },
      thesis: {
        en: "A record label in signal yellow. Each project is a release with a generated sleeve and a catalogue number.",
        pt: "Um selo de discos em amarelo sinal. Cada projeto é um lançamento com capa gerada e número de catálogo.",
      },
    },
    tube: {
      name: { en: "Tube", pt: "Válvula" },
      thesis: {
        en: "A cathode tube at night. Every name is there unlit; one burns orange at a time.",
        pt: "Uma válvula à noite. Todo nome está lá apagado; um acende em laranja por vez.",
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
    snapshot: {
      en: "GitHub numbers from 4 Dec 2026: stars, and commits on the main branch.",
      pt: "Números do GitHub em 4 dez 2026: estrelas e commits no branch principal.",
    },
    github: { en: "See it all on GitHub", pt: "Ver tudo no GitHub" },
    and: { en: "and", pt: "e" },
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
  drawing: {
    h1a: { en: "Software built", pt: "Software feito" },
    h1mark: { en: "in the open", pt: "à vista" },
    h1b: { en: ", sheet by sheet.", pt: ", folha por folha." },
    lead: {
      en: "OSS House builds software for other companies and keeps its own in the open. Thirteen projects by two people, each drawn here with its real numbers.",
      pt: "A OSS House faz software pra outras empresas e mantém o próprio aberto. Treze projetos de duas pessoas, cada um desenhado aqui com os números reais.",
    },
    cta: { en: "See the sheets", pt: "Ver as folhas" },
    markNote: {
      en: "same stroke since day one",
      pt: "mesmo traço desde o 1º dia",
    },
    sheet: { en: "Sheet", pt: "Folha" },
    project: { en: "Project", pt: "Projeto" },
    drawn: { en: "Drawn by", pt: "Desenho" },
    date: { en: "Date", pt: "Data" },
    scale: { en: "Scale", pt: "Escala" },
    lang: { en: "Language", pt: "Linguagem" },
    cover: { en: "Cover", pt: "Capa" },
    indexTitle: { en: "Sheet index", pt: "Índice de folhas" },
    indexLead: {
      en: "Every project is a sheet: what it does, how it flows, who drew it. Pick one.",
      pt: "Cada projeto é uma folha: o que faz, como flui, quem desenhou. Escolha uma.",
    },
    measure: { en: "commits measured", pt: "commits medidos" },
    closeTitle: {
      en: "Your project is the next sheet.",
      pt: "Seu projeto é a próxima folha.",
    },
    closeLead: {
      en: "We read the problem, draw it with you and build it where you can watch every commit.",
      pt: "A gente lê o problema, desenha junto com você e constrói onde dá pra ver cada commit.",
    },
    approved: { en: "approved?", pt: "aprovado?" },
  },
  label: {
    h1a: { en: "Thirteen releases,", pt: "Treze lançamentos," },
    h1b: { en: "two producers,", pt: "dois produtores," },
    h1c: { en: "one label.", pt: "um selo." },
    lead: {
      en: "OSS House is a software house: it builds for other companies and releases its own, in the open. This is the catalogue, in release order.",
      pt: "A OSS House é uma casa de software: faz pra outras empresas e lança o próprio, aberto. Este é o catálogo, em ordem de lançamento.",
    },
    deck: { en: "On the deck", pt: "No toca-discos" },
    side: { en: "Side A", pt: "Lado A" },
    crate: { en: "The crate", pt: "O caixote" },
    discography: { en: "Discography", pt: "Discografia" },
    discographyLead: {
      en: "Release order is the order the repos were created. Format is the language it is pressed in.",
      pt: "A ordem é a data em que cada repo nasceu. O formato é a linguagem em que foi prensado.",
    },
    cat: { en: "Cat. no.", pt: "Cat." },
    title: { en: "Title", pt: "Título" },
    artist: { en: "Artist", pt: "Artista" },
    format: { en: "Format", pt: "Formato" },
    released: { en: "Released", pt: "Lançado" },
    play: { en: "Put on the deck", pt: "Pôr pra tocar" },
    closeTitle: {
      en: "Got a project? Send the demo.",
      pt: "Tem um projeto? Manda a demo.",
    },
    closeLead: {
      en: "Client work goes out on the same label: same producers, same standards, the code in the open.",
      pt: "Trabalho de cliente sai pelo mesmo selo: mesmos produtores, mesmo padrão, o código à vista.",
    },
  },
  tube: {
    h1: {
      en: "Thirteen projects in the glass. One lit at a time.",
      pt: "Treze projetos no vidro. Um aceso por vez.",
    },
    lead: {
      en: "OSS House builds software for other companies and keeps its own open. Point at a name to light it.",
      pt: "A OSS House faz software pra outras empresas e mantém o próprio aberto. Aponte um nome pra acender.",
    },
    pause: { en: "Pause the tube", pt: "Pausar a válvula" },
    resume: { en: "Resume the tube", pt: "Retomar a válvula" },
    panelTitle: { en: "The panel", pt: "O painel" },
    panelLead: {
      en: "Every name is always there, unlit. Light one to read it.",
      pt: "Todo nome está sempre lá, apagado. Acenda um pra ler.",
    },
    closeTitle: { en: "Light the next one.", pt: "Acenda o próximo." },
    closeLead: {
      en: "Bring us the product. We build it in the open, with the same hands.",
      pt: "Traga o produto. A gente constrói aberto, com as mesmas mãos.",
    },
  },
};
