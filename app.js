const INTERVALO_RELOGIO_MS = 1000;
let timerRelogio = null;

function atualizarRelogioEStatus() {
  const agora = new Date();
  const elementoDataHora = document.getElementById("data-hora-atual");
  const elementoStatus = document.getElementById("status-atendimento");

  if (elementoDataHora) {
    elementoDataHora.innerHTML =
      agora.toLocaleDateString("pt-BR") + " — " + agora.toLocaleTimeString("pt-BR");
  }

  // CORREÇÃO: Comentário ajustado para 07h às 18h, alinhado com a lógica (horaAtual >= 7 && horaAtual < 18) e com o HTML
  // Segunda a sábado (dias 1 a 6), das 07h às 18h
  const diaSemana = agora.getDay();
  const horaAtual = agora.getHours();
  const estaAberto = diaSemana >= 1 && diaSemana <= 6 && horaAtual >= 7 && horaAtual < 18;

  if (elementoStatus) {
    if (estaAberto) {
      elementoStatus.innerHTML = "Atendimento aberto agora (Banho, Tosa e Tele-busca)";
      elementoStatus.className = "text-success fw-bold";
    } else {
      elementoStatus.innerHTML = "Atendimento encerrado no momento — agende pelo formulário";
      elementoStatus.className = "text-danger fw-bold";
    }
  }
}

function iniciarRelogio() {
  if (timerRelogio !== null) {
    clearInterval(timerRelogio);
  }
  atualizarRelogioEStatus();
  timerRelogio = setInterval(atualizarRelogioEStatus, INTERVALO_RELOGIO_MS);
}

function pausarRelogio() {
  if (timerRelogio !== null) {
    clearInterval(timerRelogio);
    timerRelogio = null;
  }
}

function atualizarModoAgendamento() {
  const modoSelecionado = document.querySelector('input[name="modo_agendamento"]:checked');
  const dicaModo = document.getElementById("dica-modo-agendamento");
  const campoEndereco = document.getElementById("endereco");
  const asteriscoEndereco = document.getElementById("asterisco-endereco");

  if (!modoSelecionado || !dicaModo) {
    return;
  }

  if (modoSelecionado.value === "tele-busca") {
    dicaModo.innerHTML =
      "Tele-busca selecionada: informe endereço completo e ponto de referência para retirada e devolução do pet.";
    if (campoEndereco) {
      campoEndereco.required = true;
    }
    // CORREÇÃO: Exibe visualmente o asterisco de obrigatório quando tele-busca está ativo
    if (asteriscoEndereco) {
      asteriscoEndereco.style.display = "inline";
    }
  } else {
    dicaModo.innerHTML =
      "Entrega no local selecionada: você levará e buscará o pet diretamente no PetShop Patinhas do Sul no dia e horário agendados.";
    if (campoEndereco) {
      campoEndereco.required = false;
    }
    if (asteriscoEndereco) {
      asteriscoEndereco.style.display = "none";
    }
  }
}

/**
 * CORREÇÃO: Formata data de AAAA-MM-DD para o padrão brasileiro DD/MM/AAAA.
 */
function formatarDataBR(dataISO) {
  if (!dataISO || !dataISO.includes("-")) {
    return "Não informada";
  }
  const partes = dataISO.split("-");
  return partes[2] + "/" + partes[1] + "/" + partes[0];
}

/**
 * Gera um resumo na tela com os dados preenchidos no formulário de agendamento.
 * CORREÇÃO: Inclui CPF, Raça, Idade, Sexo e formata a data em PT-BR.
 */
function gerarResumoAgendamento(confirmado = false) {
  const caixaResumo = document.getElementById("resumo-agendamento");
  if (!caixaResumo) {
    return;
  }

  const nomeCliente = document.getElementById("nome-cliente")?.value.trim() || "Não informado";
  const cpfCliente = document.getElementById("cpf-cliente")?.value.trim() || "Não informado";
  const sexoCliente = document.querySelector('input[name="sexo_cliente"]:checked')?.value || "Não informado";
  const nomePet = document.getElementById("nome-pet")?.value.trim() || "Não informado";
  const racaPet = document.getElementById("raca-pet")?.value.trim() || "Não informada";
  const idadePet = document.getElementById("idade-pet")?.value.trim() || "Não informada";
  const servico = document.getElementById("tipo-servico")?.value || "Não selecionado";
  const dataRaw = document.getElementById("data-agendamento")?.value || "";
  const dataFormatada = formatarDataBR(dataRaw);
  const hora = document.getElementById("hora-agendamento")?.value || "Não informada";
  const modo = document.querySelector('input[name="modo_agendamento"]:checked')?.value;
  const textoModo = modo === "tele-busca" ? "Tele-busca" : "Entrega no local";

  caixaResumo.classList.remove("d-none", "alert-info", "alert-success", "alert-danger");
  caixaResumo.classList.add(confirmado ? "alert-success" : "alert-info");

  const titulo = confirmado
    ? "✅ Agendamento Confirmado com Sucesso!"
    : "📋 Prévia do Agendamento:";

  caixaResumo.innerHTML =
    "<strong>" + titulo + "</strong><br>" +
    "<strong>Cliente:</strong> " + nomeCliente + " (CPF: " + cpfCliente + " | Sexo: " + sexoCliente + ")<br>" +
    "<strong>Pet:</strong> " + nomePet + " — Raça: " + racaPet + " (" + idadePet + " ano(s))<br>" +
    "<strong>Serviço:</strong> " + servico + " (" + textoModo + ")<br>" +
    "<strong>Data e horário:</strong> " + dataFormatada + " às " + hora;
}

/**
 * CORREÇÃO: Valida se a data escolhida não cai no domingo e confirma o agendamento na tela.
 */
function validarEConfirmarAgendamento(event) {
  event.preventDefault();

  const campoData = document.getElementById("data-agendamento");
  const caixaResumo = document.getElementById("resumo-agendamento");

  if (campoData && campoData.value) {
    // Adiciona T12:00:00 para evitar deslocamento de fuso horário ao checar o dia da semana
    const dataEscolhida = new Date(campoData.value + "T12:00:00");
    if (dataEscolhida.getDay() === 0) {
      if (caixaResumo) {
        caixaResumo.classList.remove("d-none", "alert-info", "alert-success");
        caixaResumo.classList.add("alert-danger");
        caixaResumo.innerHTML =
          "<strong>Atenção:</strong> O PetShop não funciona aos domingos. Selecione uma data de segunda a sábado.";
      }
      campoData.focus();
      return false;
    }
  }

  gerarResumoAgendamento(true);
  return false;
}

/**
 * Impede a escolha de datas anteriores ao dia atual no campo de calendário.
 */
function configurarDataMinimaAgendamento() {
  const campoData = document.getElementById("data-agendamento");
  if (!campoData) {
    return;
  }
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  campoData.min = `${ano}-${mes}-${dia}`;
}

document.addEventListener("DOMContentLoaded", function () {
  iniciarRelogio();
  atualizarModoAgendamento();
  configurarDataMinimaAgendamento();