const etapas = [
    { titulo: "Visualizar a fila de atendimento", feito: true },
    { titulo: "Responder uma conversa", feito: true },
    { titulo: "Classificar um atendimento", feito: true },
    { titulo: "Identificar oportunidades de retorno", feito: false },
    { titulo: "Conhecer os recursos de gestão", feito: false },
];

const $ = (s) => document.querySelector(s);
const lista = $("#steps");
const check = '<svg viewBox="0 0 24 24" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>';

function renderEtapas() {
    lista.innerHTML = "";
    etapas.forEach((e, i) => {
        const li = document.createElement("li");
        li.innerHTML = `
      <button class="step" aria-pressed="${e.feito}" data-i="${i}">
        <span class="dot">${check}</span>
        <span><b>${e.titulo}</b><small>${e.feito ? "Concluído" : "Pendente"}</small></span>
      </button>`;
        lista.appendChild(li);
    });
    const feitas = etapas.filter((e) => e.feito).length;
    const pct = Math.round((feitas / etapas.length) * 100);
    $("#pct").textContent = pct + "%";
    $("#fill").style.width = pct + "%";
    $("#bar").setAttribute("aria-valuenow", pct);
    $("#count").textContent = `${feitas} de ${etapas.length} etapas concluídas`;
}

lista.addEventListener("click", (ev) => {
    const btn = ev.target.closest(".step");
    if (!btn) return;
    const e = etapas[+btn.dataset.i];
    e.feito = !e.feito;
    renderEtapas();
    if (etapas.every((x) => x.feito)) toast("Parabéns! Você concluiu a adaptação.");
});

// Ativar / desativar a Adaptação Assistida
$("#toggleSia").addEventListener("change", (ev) => {
    $("#siaCard").hidden = !ev.target.checked;
    $("#adaptHint").textContent = ev.target.checked ? "Desmarque para desativar." : "Marque para ativar.";
});

// Alternar papel (Recepção / Gestão)
document.querySelectorAll(".seg button").forEach((b) => {
    b.addEventListener("click", () => {
        document.querySelectorAll(".seg button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        const r = b.dataset.role;
        $("#papel").textContent = r;
        $("#fila").textContent = r;
        $("#brandRole").textContent = r + " · Vet Modelo";
    });
});

// Sair do SIA = desativa a adaptação
$("#sairSia").addEventListener("click", () => {
    const t = $("#toggleSia");
    t.checked = false;
    t.dispatchEvent(new Event("change"));
    toast("Você saiu do SIA.");
});
$("#sair").addEventListener("click", () => toast("Sessão encerrada (demonstração)."));

// Toasts simples
let timer;
function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(timer);
    timer = setTimeout(() => t.classList.remove("on"), 2200);
}
document.querySelectorAll("[data-toast]").forEach((b) =>
    b.addEventListener("click", () => toast(b.dataset.toast))
);
document.querySelectorAll("nav a").forEach((a) =>
    a.addEventListener("click", (e) => e.preventDefault())
);

renderEtapas();

// Ir para a Área de Treinamento
$("#treino").addEventListener("click", () => (location.href = "treinamento.html"));