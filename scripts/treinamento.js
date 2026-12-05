const $ = (s, r = document) => r.querySelector(s);
const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const agora = () => new Date().toTimeString().slice(0, 5);

/* ---------- Dados da simulação ---------- */
let uid = 0;
function conv(nome, dono, hora, texto, o = {}) {
    uid++;
    const msgs = [];
    if (o.out) msgs.push({ de: "out", texto: o.out, hora });
    msgs.push({ de: "in", texto, hora });
    return {
        id: uid, nome, dono, hora, msgs,
        ini: nome.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase(),
        cor: o.cor || "#1c3f47",
        fone: o.fone || `(92) 99${100 + ((uid * 83) % 900)}-${1000 + ((uid * 731) % 9000)}`,
        badge: o.badge || "", tags: o.tags || [], obs: "", hist: o.hist || [], passos: o.passos ? [...o.passos] : null, sia: o.sia || null, adapt: o.adapt || null,
    };
}

const conversas = [
    conv("Henrique Batista", "mine", "20:11", "Pode ser às 15h? Consigo sair mais cedo do trabalho.", {
        fone: "(92) 99102-3757", badge: "aguardando 14h", tags: ["retorno", "banho"], hist: [{ setor: "Recepção", data: "04/12" }],
        out: "Oi, Henrique! Tenho horário às 14h ou às 16h30 pro Bob. Qual fica melhor?",
        sia: "Oi, Henrique! Aqui é a recepção da Vet Modelo. Vou conferir a disponibilidade das 15h para o Bob e já te confirmo, pode ser?",
        adapt: {
            titulo: "Oportunidade acompanhada",
            texto: "O tutor pediu um horário diferente do oferecido. Confirme a agenda antes de enviar uma nova opção para o Bob.",
            chips: [["", "✓ Contexto preservado"], ["wait", "◷ Horário a confirmar"]],
            nota: "A SIA acompanha a conversa e ajusta a sugestão sem confirmar um horário indisponível.",
        },
    }),
    conv("Sofia Carvalho", "fila", "20:02", "Obrigada! Até amanhã então.", {
        sia: "Por nada, Sofia! Te esperamos amanhã. Qualquer dúvida, é só chamar.",
    }),
    conv("Gabriel Moura", "mine", "19:37", "Ele está comendo menos um pouco desde ontem. Devo me preocupar?", {
        cor: "#d24b35", hist: [{ setor: "Recepção", data: "28/11" }, { setor: "Veterinária", data: "15/10" }],
        sia: "Oi, Gabriel! Obrigada por avisar. Vou passar para a veterinária e já te retorno. Ele está bebendo água normalmente?",
        adapt: {
            titulo: "Oportunidade de retorno",
            texto: "Queda de apetite pode indicar necessidade de consulta. Ofereça um horário de retorno após a orientação da veterinária.",
            chips: [["", "✓ Histórico consultado"], ["wait", "◷ Aguardando veterinária"]],
            nota: "A SIA não dá orientação clínica: ela apenas lembra de registrar o retorno.",
        },
    }),
    conv("Viviane Rocha", "fila", "18:07", "Ótimo, muito obrigada!"),
    conv("Carla Menezes", "fila", "20:18", "Boa noite! Vocês atendem aos domingos?", {
        sia: "Boa noite, Carla! Aos domingos temos plantão até as 14h. Quer que eu reserve um horário?",
    }),
    conv("Pedro Lima", "mine", "20:15", "Boa noite! Queria um orçamento da castração da Nina. Vocês fazem parcelado?", {
        adapt: { dinamico: true },
        sia: "Boa noite, Pedro! Posso te passar o orçamento da castração da Nina. Ela é cachorra ou gata, e qual o peso aproximado?",
        passos: [{
            reply: "É uma cachorra, pesa uns 12 kg.",
            sia: "Obrigada, Pedro! Vou montar o orçamento da castração da Nina (cachorra, 12 kg) com as formas de pagamento e já te envio, pode ser?",
        }],
    }),
    conv("Aline Souza", "fila", "20:09", "A Luna precisa de jejum para o exame de sangue?", {
        sia: "Oi, Aline! Vou confirmar o preparo com a veterinária e já te respondo, tudo bem?",
    }),
    conv("Rafael Torres", "outras", "19:50", "Posso buscar o Max às 17h?"),
    conv("Bianca Alves", "outras", "19:12", "Recebi o resultado, obrigada!"),
    conv("Diego Ramos", "outras", "17:45", "Fechado, nos vemos na terça."),
];

const chegadas = [
    ["Marcos Pinheiro", "Oi, vocês têm vaga para banho e tosa amanhã?", "Oi, Marcos! Temos horários amanhã pela manhã e à tarde. Qual período prefere?"],
    ["Larissa Duarte", "Bom dia! A vacina da Mel já está disponível?", "Oi, Larissa! Vou conferir o estoque e já te respondo, tudo bem?"],
    ["Tiago Farias", "Preciso remarcar a consulta do Thor.", "Oi, Tiago! Sem problema. Qual dia e horário ficam melhores para você?"],
    ["Renata Costa", "Quanto custa a consulta de retorno?", "Oi, Renata! Vou confirmar o valor com a clínica e já te passo, pode ser?"],
];
const respostas = ["Perfeito, combinado!", "Ok, obrigado(a)! Fico no aguardo.", "Beleza, muito obrigado(a) pela atenção!"];

const TAGS = [
    { id: "orc", nome: "Orçamento", cls: "t-orc", desc: "Identificando quais tem o foco em orçamento" },
    { id: "aguard", nome: "Aguardando retorno", cls: "t-aguard", desc: "Quais esperam pelo retorno após o intervalo do lembrete" },
    { id: "agend", nome: "Agendado", cls: "t-agend", desc: "Quais já realizaram o agendamento" },
    { id: "nao", nome: "Não convertido", cls: "t-nao", desc: "Quais recusaram mesmo depois do tempo de espera" },
];
const INTENTS = [["consulta", "Consulta"], ["vacina", "Vacina"], ["exame", "Exame"], ["cirurgia", "Cirurgia"], ["retorno", "Retorno"], ["banho", "Banho e tosa"]]
    .map(([id, nome]) => ({ id, nome, cls: "t-int" }));
const TODAS = [...INTENTS, ...TAGS];
const tagChips = (c) => c.tags.map((id) => { const t = TODAS.find((x) => x.id === id); return `<span class="tg ${t.cls}">${t.nome}</span>`; }).join("");

const estado = { aba: "mine", busca: "", sel: 1, semSia: false, chegada: 0, painel: window.innerWidth > 1180, menuTag: false, verChat: false };
const atual = () => conversas.find((c) => c.id === estado.sel);
const ultima = (c) => c.msgs[c.msgs.length - 1];

/* ---------- Lista ---------- */
function renderLista() {
    const q = estado.busca.toLowerCase();
    const itens = conversas.filter(
        (c) => (estado.aba === "todas" || c.dono === estado.aba) && (c.nome.toLowerCase().includes(q) || c.fone.includes(q))
    );
    $("#items").innerHTML = itens.length
        ? itens.map((c) => `
      <li><button class="item" data-id="${c.id}" aria-current="${c.id === estado.sel}">
        <span class="av" style="background:${c.cor}">${c.ini}</span>
        <span class="body">
          <span class="top"><b>${esc(c.nome)}</b><time>${c.hora}</time></span>
          <p>${esc(ultima(c).texto)}</p>
          ${c.badge ? `<span class="pill">${esc(c.badge)}</span>` : ""}${tagChips(c)}
        </span></button></li>`).join("")
        : '<li class="empty">Nenhuma conversa encontrada.</li>';
    $("#cMine").textContent = conversas.filter((c) => c.dono === "mine").length;
    const fila = conversas.filter((c) => c.dono === "fila").length;
    $("#cFila").textContent = fila;
    $("#navBadge").textContent = fila;
    $("#cTodas").textContent = conversas.length;
}

/* ---------- Chat ---------- */
const I = {
    troca: '<svg viewBox="0 0 24 24"><path d="M4 8h15m-3-3 3 3-3 3M20 16H5m3-3-3 3 3 3"/></svg>',
    ok: '<svg viewBox="0 0 24 24"><path d="m4 12 5 5L20 6"/></svg>',
    painel: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v16"/></svg>',
    raio: '<svg viewBox="0 0 24 24"><path d="M13 3 6 14h5l-1 7 7-11h-5z"/></svg>',
    clip: '<svg viewBox="0 0 24 24"><path d="M20 11 12 19a5 5 0 0 1-7-7l8-8a3.500 3.500 0 0 1 5 5l-8 8a2 2 0 0 1-3-3l7-7"/></svg>',
    envia: '<svg viewBox="0 0 24 24"><path d="M3 12 21 3l-4 18-5-6z"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 1c1 6 4 9 11 11-7 2-10 5-11 11-1-6-4-9-11-11C8 10 11 7 12 1z"/></svg>',
};

// Adaptação assistida guiada pelas tags: o texto muda conforme o contexto marcado
function adaptDin(c) {
    const base = { seguindo: c.adapt.seguindo };
    if (c.tags.includes("agend"))
        return {
            ...base, titulo: "Passo 3 · Cliente já agendou",
            texto: "O agendamento foi feito nesta conversa. Não crie lembrete de retorno: o sistema já cria o lembrete automaticamente.",
            chips: [["", "✓ Agendado"], ["", "✓ Lembrete automático"]],
            nota: "Ao encerrar, escolha o assunto normalmente. Não há lembrete a definir."
        };
    if (c.tags.includes("orc"))
        return {
            ...base, titulo: "Passo 2 · Sem pressa para agendar",
            texto: "Orçamento identificado. Não cobre um agendamento imediato: o tutor ainda está avaliando o valor. Envie o orçamento e deixe a decisão com ele.",
            chips: [["", "✓ Orçamento identificado"], ["wait", "◷ Sem cobrança de agendamento"]],
            nota: "No próximo passo, ao encerrar o chamado, a SIA ajuda a marcar o dia do lembrete."
        };
    return {
        ...base, titulo: "Passo 1 · Defina o contexto",
        texto: "Selecione as tags que definem o contexto da conversa, em “+ tag” no painel do cliente. Exemplo: se o tutor pediu um valor, marque Orçamento.",
        chips: [["wait", "◷ Tags pendentes"]],
        nota: "A partir das tags, a SIA indica o próximo passo do atendimento.",
        btn: { label: "Marcar tag Orçamento (exemplo)", a: "addtag", t: "orc" }
    };
}

function painelCliente(c) {
    if (!estado.painel) return "";
    const livres = TODAS.filter((t) => !c.tags.includes(t.id));
    const chips = c.tags.map((id) => {
        const t = TODAS.find((x) => x.id === id);
        return `<span class="ctag ${t.cls}">${t.nome}<button data-a="rmtag" data-t="${id}" aria-label="Remover tag ${t.nome}">✕</button></span>`;
    }).join("");
    return `<aside class="cliente" aria-label="Dados do cliente">
    <div class="perfil"><span class="av" style="background:${c.cor}">${c.ini}</span><b>${esc(c.nome)}</b><small>${c.fone}</small></div>
    <section><h3>Sistema da clínica <span class="lock">🔒 upgrade</span></h3>
      <p class="d">Pets, último atendimento, vacinas e agenda aparecem aqui sem ninguém digitar, lidos do sistema que a clínica já usa.</p></section>
    <section><h3>Tags</h3>
      <div class="ctags">${chips}<button class="addtag" data-a="menutag" aria-expanded="${estado.menuTag}">+ tag</button></div>
      ${estado.menuTag ? `<div class="tmenu">${livres.length ? livres.map((t) => `<button class="tg ${t.cls}" data-a="addtag" data-t="${t.id}">${t.nome}</button>`).join("") : "<small>Todas as tags já foram aplicadas.</small>"}</div>` : ""}
      <p class="d dica">Marque o que o cliente quer com o atendimento. A equipe usa as tags para acompanhar orçamentos e retornos.</p></section>
    <section><h3>Observações</h3>
      <textarea class="obs" placeholder="Anotações sobre o cliente. Só a equipe vê." aria-label="Observações">${esc(c.obs)}</textarea></section>
    <section><h3>Histórico de chamados</h3>
      ${c.hist.length ? `<ul class="hist">${c.hist.map((h) => `<li><b>${h.setor}</b><span>${h.data}</span></li>`).join("")}</ul>` : '<p class="d">Nenhum chamado anterior.</p>'}</section>
  </aside>`;
}

const rascunhos = {};
function renderChat() {
    const el = $("#chat");
    const c = atual();
    const antigo = $("#msg");
    if (antigo && estado.ultimo) rascunhos[estado.ultimo] = antigo.value;
    estado.ultimo = c ? c.id : null;
    if (!c) {
        estado.verChat = false;
        el.className = "chat vazio";
        el.innerHTML = "<p>Selecione uma conversa para começar o atendimento.</p>";
        return;
    }
    el.className = "chat" + (estado.semSia ? " sem-sia" : "") + (estado.painel ? " com-painel" : "");
    const A = c.adapt && (c.adapt.dinamico ? adaptDin(c) : c.adapt);
    const ticks = (m) => (m.de === "out" ? " ✓✓" : "");
    el.innerHTML = `
    <div class="ch">
    <button class="back" data-a="voltar" aria-label="Voltar para as conversas"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button>
      <span class="av" style="background:${c.cor}">${c.ini}</span>
      <div><div class="nm"><b>${esc(c.nome)}</b><span class="tag">WhatsApp Vet Modelo</span><span class="tag gray">${c.dono === "mine" ? "Você" : "Fila"}</span></div>
      <small>${c.fone}</small></div>
      <div class="acts">
        <button data-a="transferir" title="Transferir atendimento" aria-label="Transferir atendimento">${I.troca}</button>
        <button class="ok" data-a="concluir" title="Concluir atendimento" aria-label="Concluir atendimento">${I.ok}</button>
        <button data-a="painel" class="${estado.painel ? "on" : ""}" aria-pressed="${estado.painel}" title="Dados do cliente" aria-label="Mostrar ou ocultar os dados do cliente">${I.painel}</button>
      </div>
    </div>
    <div class="corpo"><div class="msgs" id="msgs">
      ${c.msgs.map((m) => `<div class="m ${m.de}">${esc(m.texto)}<small>${m.hora}${ticks(m)}</small></div>`).join("")}
      ${c.sia ? `
        <div class="sia-lbl">${I.star}SIA sugere</div>
        <div class="sug">${esc(c.sia)}
          <div class="row"><button class="use" data-a="usar">Usar e revisar</button>
          <button class="dismiss" data-a="dispensar">Dispensar · resposta coincide</button></div>
        </div>` : ""}
      ${A ? `
        <div class="adapt">
          <header>${I.star}<h3>Adaptação assistida</h3><span class="st">${A.seguindo ? "ACOMPANHANDO" : "EM ACOMPANHAMENTO"}</span></header>
          <h4>${esc(A.titulo)}</h4><p>${esc(A.texto)}</p>
          <div class="chips">${A.chips.map(([t, x]) => `<span class="chip ${t}">${x}</span>`).join("")}</div>
          <p class="note">${esc(A.nota)}</p>
          <div class="btns">
            ${A.btn ? `<button class="go" data-a="${A.btn.a}" data-t="${A.btn.t}">${A.btn.label}</button>` : `<button class="go" data-a="adaptar" ${A.seguindo ? "disabled" : ""}>${A.seguindo ? "✓ Acompanhando" : "Acompanhar e adaptar"}</button>`}
            <button class="adj" data-a="ajustar">Ajustar orientação</button>
          </div>
        </div>` : ""}
    </div>
    ${painelCliente(c)}
    </div>
    <div class="janela">Janela de 24h aberta · fecha em 22h10 · a resposta sai em seu custo</div>
    <div class="comp">
      <button class="ic" data-a="rapida" title="Respostas rápidas" aria-label="Respostas rápidas">${I.raio}</button>
      <button class="ic" data-a="anexo" title="Anexar" aria-label="Anexar">${I.clip}</button>
      <input id="msg" placeholder="Mensagem" autocomplete="off" aria-label="Mensagem">
      <button class="send" data-a="enviar" aria-label="Enviar mensagem">${I.envia}</button>
    </div>`;
    $("#msg").value = rascunhos[c.id] || "";
    const area = $("#msgs");
    area.scrollTop = area.scrollHeight;
    $("#msg").addEventListener("keydown", (e) => e.key === "Enter" && enviar());
}

/* ---------- Ações ---------- */
function enviar() {
    const campo = $("#msg");
    const texto = campo.value.trim();
    if (!texto) return;
    campo.value = "";
    const c = atual();
    if (c.dono === "fila") { c.dono = "mine"; toast("Atendimento assumido por você."); }
    c.msgs.push({ de: "out", texto, hora: agora() });
    c.hora = agora(); c.badge = ""; c.sia = null;
    atualizar();
    setTimeout(() => {
        const passo = c.passos && c.passos.shift();
        c.msgs.push({ de: "in", texto: passo ? passo.reply : respostas[Math.floor(Math.random() * respostas.length)], hora: agora() });
        if (passo && passo.sia) c.sia = passo.sia;
        c.hora = agora();
        atualizar();
    }, 1600);
}

function addtag(b) {
    const c = atual(), id = b.dataset.t;
    if (c.tags.includes(id)) return;
    c.tags.push(id);
    if (id === "orc" && !c.adapt) {
        // marcar "Orçamento" integra a adaptação assistida a esta conversa
        c.adapt = { dinamico: true };
        toast("Adaptação assistida ativada para este orçamento.");
    }
    atualizar();
}
function rmtag(b) { const c = atual(); c.tags = c.tags.filter((t) => t !== b.dataset.t); atualizar(); }

function finalizar() {
    const c = atual();
    conversas.splice(conversas.indexOf(c), 1);
    const prox = conversas.find((x) => estado.aba === "todas" || x.dono === estado.aba);
    estado.sel = prox ? prox.id : null;
    estado.verChat = false;
    atualizar();
    return true;
}

const acoes = {
    usar() { const i = $("#msg"); i.value = atual().sia; i.focus(); toast("Sugestão inserida. Revise antes de enviar."); },
    dispensar() { atual().sia = null; atualizar(); toast("Sugestão dispensada."); },
    adaptar() { atual().adapt.seguindo = true; atualizar(); toast("A SIA vai acompanhar esta conversa."); },
    ajustar() { toast("Orientação ajustada para este atendimento."); },
    transferir() { toast("Atendimento transferido para a Gestão."); },
    voltar() { estado.verChat = false; vista(); },
    painel() { estado.painel = !estado.painel; renderChat(); },
    rapida() { const i = $("#msg"); i.value = "Olá! Tudo bem? Como posso ajudar?"; i.focus(); },
    anexo() { toast("Anexos não estão disponíveis na simulação."); },
    concluir: abrirModal, addtag, rmtag, enviar,
    menutag() { estado.menuTag = !estado.menuTag; renderChat(); },
};

// No celular a tela mostra a lista OU o chat (o CSS usa a classe em-chat)
function vista() { $(".app").classList.toggle("em-chat", estado.verChat && !!atual()); }
function atualizar() { renderLista(); renderChat(); vista(); }

/* ---------- Eventos ---------- */
$("#chat").addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]");
    if (b) acoes[b.dataset.a](b);
});

$("#items").addEventListener("click", (e) => {
    const b = e.target.closest(".item");
    if (!b) return;
    estado.sel = +b.dataset.id;
    estado.verChat = true;
    atualizar();
});

$("#tabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]");
    if (!b) return;
    estado.aba = b.dataset.tab;
    document.querySelectorAll("#tabs button").forEach((x) => x.setAttribute("aria-selected", x === b));
    renderLista();
});

$("#busca").addEventListener("input", (e) => { estado.busca = e.target.value.trim(); renderLista(); });

document.querySelectorAll(".seg button").forEach((b) =>
    b.addEventListener("click", () => {
        document.querySelectorAll(".seg button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        $("#brandRole").textContent = `${b.dataset.role} · Vet Modelo`;
    })
);

$("#chegar").addEventListener("click", () => {
    const [nome, texto, sia] = chegadas[estado.chegada++ % chegadas.length];
    const c = conv(nome, "fila", agora(), texto, { sia });
    conversas.unshift(c);
    estado.aba = "fila";
    document.querySelectorAll("#tabs button").forEach((x) => x.setAttribute("aria-selected", x.dataset.tab === "fila"));
    estado.sel = c.id;
    atualizar();
    toast(`Novo cliente na fila: ${nome}.`);
});

document.querySelectorAll("[data-toast]").forEach((a) =>
    a.addEventListener("click", (e) => { e.preventDefault(); toast(a.dataset.toast); })
);
document.querySelector('nav a[aria-current="page"]').addEventListener("click", (e) => e.preventDefault());

let timer;
function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(timer);
    timer = setTimeout(() => t.classList.remove("on"), 2400);
}

atualizar();

/* ---------- Modal: encerrar chamado ---------- */
const ov = $("#overlay"), selAssunto = $("#assunto");
$("#legend").innerHTML = TAGS.map((t) => `<div class="r"><b>Nova tag:</b><span class="t ${t.cls}">${t.nome}</span><em>${t.desc}</em></div>`).join("") +
    "<p>Identifica tutores que receberam um orçamento, quais esperam algum retorno, os agendados e os que recusaram após o intervalo de tempo do lembrete.</p>";

function renderSide() {
    const c = atual(), side = $("#mSide");
    if (!c || !c.adapt || !c.adapt.dinamico) { side.hidden = true; return; }
    const ag = c.tags.includes("agend"), duv = selAssunto.value === "duvida";
    let texto, chips;
    if (ag) {
        texto = "O cliente já agendou nesta conversa. Não precisa criar lembrete de retorno: o sistema já cria o lembrete automaticamente.";
        chips = [["", "✓ Agendado"], ["", "✓ Lembrete automático"]];
    } else if (duv) {
        texto = "Defina o dia do próximo lembrete para ver se o tutor quer ou não realizar o agendamento, sem cobrar uma resposta na hora.";
        chips = [["", "✓ Dúvida ou preço"], ["wait", "◷ Defina o prazo"]];
    } else {
        texto = "O tutor pediu um valor e ainda não agendou? Selecione “Dúvida ou preço” para marcar o dia do próximo lembrete.";
        chips = [["wait", "◷ Aguardando o assunto"]];
    }
    side.hidden = false;
    side.innerHTML = `<header>${I.star}<h3>Adaptação assistida</h3><span class="st">PASSO 3</span></header>
    <h4>Próximo lembrete</h4><p>${texto}</p>
    <div class="chips">${chips.map(([t, x]) => `<span class="chip ${t}">${x}</span>`).join("")}</div>
    <p class="note">A SIA sugere, a recepção decide.</p>`;
}

function sincronizarLembrete() {
    const c = atual(), ag = c.tags.includes("agend"), duv = selAssunto.value === "duvida";
    const box = $("#lembrete");
    box.disabled = ag;
    if (ag) box.checked = false;
    else if (duv && c.adapt && c.adapt.dinamico && !box.dataset.tocado) box.checked = true;
    $("#quando").hidden = !box.checked;
    $("#hintLembrete").textContent = ag
        ? "Já agendado nesta conversa: o lembrete foi criado automaticamente pelo sistema."
        : "Defina quando a recepção deverá retomar o contato com o tutor.";
    renderSide();
}

function abrirModal() {
    selAssunto.value = ""; $("#resumo").value = ""; $("#lembrete").checked = false;
    $("#extra").hidden = true; $("#quando").hidden = true; $("#mConfirma").disabled = true;
    delete $("#lembrete").dataset.tocado;
    renderSide();
    ov.hidden = false;
    selAssunto.focus();
}
const fecharModal = () => { ov.hidden = true; };

selAssunto.addEventListener("change", () => {
    $("#extra").hidden = selAssunto.value !== "duvida";   // acompanhamento só em "Dúvida ou preço"
    $("#mConfirma").disabled = !selAssunto.value;
    sincronizarLembrete();
});
$("#lembrete").addEventListener("change", (e) => { e.target.dataset.tocado = "1"; $("#quando").hidden = !e.target.checked; });
$("#mConfirma").addEventListener("click", () => {
    const assunto = selAssunto.options[selAssunto.selectedIndex].text;
    const lembrete = selAssunto.value === "duvida" && $("#lembrete").checked ? ` Lembrete: ${$("#intervalo").value.toLowerCase()}.` : "";
    fecharModal();
    finalizar();
    toast(`Chamado encerrado · ${assunto}.${lembrete}`);
});
$("#mVoltar").addEventListener("click", fecharModal);
$("#mFechar").addEventListener("click", fecharModal);
ov.addEventListener("click", (e) => e.target === ov && fecharModal());
document.addEventListener("keydown", (e) => e.key === "Escape" && !ov.hidden && fecharModal());

$("#chat").addEventListener("input", (e) => { if (e.target.classList.contains("obs")) atual().obs = e.target.value; });