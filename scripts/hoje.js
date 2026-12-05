const $ = (s, r = document) => r.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ini = (n) => n.split(" ").filter(Boolean).map((p) => p[0]).join("").slice(0, 2).toUpperCase();

const I = {
    seta: '<svg viewBox="0 0 24 24"><path d="M5 12h14m-5-5 5 5-5 5"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><path d="M12 4c-4.4 0-8 3-8 7 0 2 1 3.800 2.500 5L5.500 20l4-1.800c.8.2 1.600.3 2.500.3 4.400 0 8-3 8-7s-3.600-7-8-7z"/></svg>',
    tel: '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
    pres: '<svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7M5 10v10h14V10M12 13v4m-2-2h4"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
};
const CANAIS = { wa: "WhatsApp", tel: "Telefone", pres: "Presencial" };

/* ---------- Dados da simulação ---------- */
const agora = Date.now();
let seq = 0;
const cli = (nome, msg, motivo, fone, n = 1) => ({ id: ++seq, nome, msg, motivo, fone, n, t0: Date.now() });

const fila = [
    cli("Viviane Rocha", "Qual o horário de vocês no sábado?", "Horário", "(92) 99211-4408", 0),
    cli("Priscila Andrade", "Boa tarde, quanto fica a vacina V10?", "Vacina", "(92) 97043-5766"),
];
const resp = [];                       // conversas esperando a resposta da recepção
const recentes = [
    { nome: "Ana Souza", canal: "wa", motivo: "Vacina", st: "ag" },
    { nome: "Carlos Oliveira", canal: "tel", motivo: "Agendamento", st: "em" },
    { nome: "Fernanda Lima", canal: "pres", motivo: "Consulta", st: "co" },
];
const STATUS = { ag: "Aguardando", em: "Em andamento", co: "Concluído" };
const num = { total: 10, wa: 7, tel: 2, pres: 1, comVoce: 7 };
const estado = { sel: 2 };

const chegadas = [
    ["Marcos Pinheiro", "Oi, vocês têm vaga para banho e tosa amanhã?", "Banho e tosa"],
    ["Larissa Duarte", "Bom dia! A vacina da Mel já está disponível?", "Vacina"],
    ["Tiago Farias", "Preciso remarcar a consulta do Thor.", "Consulta"],
    ["Renata Costa", "Quanto custa a consulta de retorno?", "Dúvida ou preço"],
];
let proxChegada = 0;

/* ---------- Utilidades ---------- */
const minutos = (t) => Math.floor((Date.now() - t) / 60000);
const espera = (t) => (minutos(t) < 1 ? "espera agora" : `espera há ${minutos(t)} min`);
const selecionado = () => fila.find((c) => c.id === estado.sel) || fila[0];

/* ---------- Renderização ---------- */
function render() {
    const h = new Date().getHours();
    $("#saud").textContent = `${h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"}, Júlia · recepção`;

    const n = fila.length;
    if (!n) {
        $("#titulo").innerHTML = '<span class="nome">Tudo em dia.</span> <span class="rust">Ninguém esperando.</span>';
    } else {
        const ult = fila.reduce((a, b) => (b.t0 > a.t0 ? b : a));
        const m = minutos(ult.t0);
        $("#titulo").innerHTML = `${n} ${n === 1 ? "cliente esperando" : "clientes esperando"}. <span class="nome">${esc(ult.nome.split(" ")[0])}</span> <span class="rust">${m < 2 ? "acabou de chegar." : `chegou há ${m} min.`}</span>`;
    }

    // cards de ação
    const p = fila[0];
    $("#cardFila").innerHTML = `<div class="row"><div><small>Fila da clínica</small><b>${p ? esc(p.nome) : "Fila vazia"}</b><small>${p ? espera(p.t0).replace("espera", "espera há").replace("há há", "há").replace("há agora", "há agora") : "ninguém esperando"}</small></div>
    <button class="pbtn" data-a="atender" data-id="${p ? p.id : ""}" ${p ? "" : "disabled"}>Atender ${I.seta}</button></div>
    <div class="barra"><i style="width:${p ? Math.min(100, Math.max(4, (minutos(p.t0) / 10) * 100)) : 0}%"></i></div>`;
    const r = resp[0];
    $("#cardResp").innerHTML = `<div class="row"><div><small>Esperando a sua resposta</small><b>${r ? esc(r.nome) : "Nenhuma conversa"}</b><small>${r ? "aguardando você" : "esperando você"}</small></div>
    <button class="pbtn ghost" data-a="responder" ${r ? "" : "disabled"}>Responder ${I.seta}</button></div>
    <div class="barra"><i style="width:${r ? 30 : 0}%"></i></div>`;

    // lista da fila
    $("#fila").innerHTML = n
        ? fila.map((c) => `<li><button class="fi" data-a="sel" data-id="${c.id}" aria-current="${c.id === selecionado().id}">
        <span class="av">${ini(c.nome)}</span>
        <span class="corpo-i"><span class="topo"><b>${esc(c.nome)}</b><time>${espera(c.t0)}${c.n ? `<span class="nl">${c.n}</span>` : ""}</time></span>
        <p>${esc(c.msg)}</p><span class="tg2 sa">sem atendente</span><span class="tg2">Novo cliente</span></span></button></li>`).join("")
        : '<li class="vazio-f">Nenhum cliente na fila. Bom trabalho!</li>';

    // ficha
    const s = selecionado();
    $("#ficha").innerHTML = s
        ? `<h3>Ficha</h3><div class="perfil2"><span class="av">${ini(s.nome)}</span><div><b>${esc(s.nome)}</b><small>${s.fone}</small></div></div>
       <div class="kv"><span>Esperando</span><b>${minutos(s.t0) < 1 ? "agora" : `há ${minutos(s.t0)} min`}</b></div>
       <div class="kv"><span>Atendente</span><b>ninguém ainda</b></div>
       <p class="lock2">${I.lock}Pets, último atendimento e agenda vêm do sistema da clínica com a Integração.</p>
       <button class="pbtn cheio" data-a="atender" data-id="${s.id}">Atender ${esc(s.nome.split(" ")[0])} ${I.seta}</button>`
        : '<h3>Ficha</h3><p class="lock2">Nenhum cliente selecionado.</p>';

    // central
    $("#central").innerHTML = `<div class="cent-h"><h3>Central de atendimentos</h3><span class="ativa">Equipe ativa</span></div>
    <p class="total"><strong>${num.total}</strong>em atendimento</p>
    <div class="canais3">${["wa", "tel", "pres"].map((k) => `<div class="c3"><b>${I[k]}${num[k]}</b>${CANAIS[k]}</div>`).join("")}</div>
    <div class="agora"><h4>Agora</h4>
      <div class="l"><span>Na fila, sem atendente</span><b>${fila.length}</b></div>
      <div class="l"><span>Com você</span><b>${num.comVoce}</b></div>
      <div class="l"><span>Esperando sua resposta</span><b>${resp.length}</b></div>
      <small>meta: 1ª resposta em até 10 min</small></div>
    <div class="rec"><h4>Atendimentos recentes</h4><ul>${recentes.slice(0, 5).map((x) => `<li>${I[x.canal]}<div><b>${esc(x.nome)}</b><small>${CANAIS[x.canal]} · ${esc(x.motivo)}</small></div><span class="st2 st-${x.st}">${STATUS[x.st]}</span></li>`).join("")}</ul></div>`;

    const badge = $("#navBadge");
    if (badge) badge.textContent = fila.length;
}

/* ---------- Ações ---------- */
function atender(id) {
    const i = fila.findIndex((c) => c.id === +id);
    if (i < 0) return;
    const [c] = fila.splice(i, 1);
    resp.push(c);
    num.comVoce++; num.total++; num.wa++;
    recentes.unshift({ nome: c.nome, canal: "wa", motivo: c.motivo, st: "em" });
    if (estado.sel === c.id) estado.sel = fila[0] ? fila[0].id : null;
    render();
    toast(`Você assumiu o atendimento de ${c.nome.split(" ")[0]}.`);
}

$("main").addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]");
    if (!b) return;
    if (b.dataset.a === "sel") { estado.sel = +b.dataset.id; render(); }
    if (b.dataset.a === "atender") atender(b.dataset.id);
    if (b.dataset.a === "responder") { toast("Abrindo a conversa…"); location.href = "treinamento.html"; }
});

$("#chegar").addEventListener("click", () => {
    const [nome, msg, motivo] = chegadas[proxChegada++ % chegadas.length];
    const c = cli(nome, msg, motivo, `(92) 99${100 + ((seq * 83) % 900)}-${1000 + ((seq * 731) % 9000)}`);
    fila.push(c);
    render();
    toast(`${nome} chegou na fila.`);
});

document.querySelectorAll(".seg button").forEach((b) =>
    b.addEventListener("click", () => {
        document.querySelectorAll(".seg button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        $("#brandRole").textContent = `${b.dataset.role} · Vet Modelo`;
    })
);

/* ---------- Modal: novo atendimento ---------- */
const ov = $("#overlay"), nome = $("#nome"), motivo = $("#motivo"), fone = $("#fone");
let canal = "tel";

function validar() { $("#mRegistrar").disabled = !(nome.value.trim() && motivo.value); }
function abrir() {
    ["#nome", "#fone", "#pet", "#obs"].forEach((s) => ($(s).value = ""));
    motivo.value = ""; canal = "tel"; marcarCanal(); validar();
    ov.hidden = false; nome.focus();
}
const fechar = () => { ov.hidden = true; };
function marcarCanal() { document.querySelectorAll(".canal").forEach((b) => b.setAttribute("aria-pressed", b.dataset.canal === canal)); }

$("#novo").addEventListener("click", abrir);
document.querySelectorAll(".canal").forEach((b) => b.addEventListener("click", () => { canal = b.dataset.canal; marcarCanal(); }));
[nome, motivo].forEach((el) => el.addEventListener("input", validar));
fone.addEventListener("input", (e) => {
    const d = e.target.value.replace(/\D/g, "").slice(0, 11);
    e.target.value = d.length > 7 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d ? `(${d}` : "";
});
$("#mRegistrar").addEventListener("click", () => {
    if ($("#mRegistrar").disabled) return;
    const nm = nome.value.trim();
    num[canal]++; num.total++; num.comVoce++;
    recentes.unshift({ nome: nm, canal, motivo: motivo.value, st: "em" });
    fechar(); render();
    toast(`Atendimento de ${nm.split(" ")[0]} registrado (${CANAIS[canal].toLowerCase()}).`);
});
$("#mCancelar").addEventListener("click", fechar);
$("#mFechar").addEventListener("click", fechar);
ov.addEventListener("click", (e) => e.target === ov && fechar());
document.addEventListener("keydown", (e) => e.key === "Escape" && !ov.hidden && fechar());

document.querySelectorAll("[data-toast]").forEach((a) =>
    a.addEventListener("click", (e) => { e.preventDefault(); toast(a.dataset.toast); })
);

let timer;
function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.classList.add("on");
    clearTimeout(timer);
    timer = setTimeout(() => t.classList.remove("on"), 2400);
}

render();
setInterval(render, 30000);   // atualiza os tempos de espera