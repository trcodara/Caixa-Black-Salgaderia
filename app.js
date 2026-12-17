// ==========================================================================
// 🏢 CENTRAL DE CLIENTES E LICENÇAS (TRCODARA PDV & GESTÃO)
// ==========================================================================
const CONFIG_CLIENTES = {
    "RECANTOBAIANO2026": {
        nome: "Recanto Baiano",
        plano: "gestao", 
        urlPlanilha: "https://script.google.com/macros/s/AKfycbxesDgfZW6hLLTeaRgbHikoHVgxtsX05SSDwWyTYTIDrAnNkhBV8nQFH_k3aM_hHA6i/exec"
    },
    "TRCODARATESTE": {
        nome: "TR CODARA",
        plano: "gestao",
        urlPlanilha: "https://script.google.com/macros/s/AKfycbyElI5zH64FcYTCsgMthi3wbmVsoNaBDo8MZbPkKFpTdKsCJyFehwNNcZoDI9dAeLDk/exec"
    }
};

// ==========================================================================
// 🚀 ESTADO GLOBAL DA APLICAÇÃO (STATE MANAGEMENT)
// ==========================================================================
let PRODUTOS = JSON.parse(localStorage.getItem('produtos_trcodara')) || [
    { codigo: '101', nome: 'Açaí 500ml Tradicional', preco: 25.0, categoria: 'Açaí', perdaPct: 3.0 },
    { codigo: '102', nome: 'Açaí 300ml Tradicional', preco: 18.0, categoria: 'Açaí', perdaPct: 3.0 },
    { codigo: '103', nome: 'X-Burguer Especial', preco: 28.0, categoria: 'Lanches', perdaPct: 2.0 },
    { codigo: '104', nome: 'Refrigerante Lata 350ml', preco: 7.0, categoria: 'Bebidas', perdaPct: 0.0 }
];

let INGREDIENTES = JSON.parse(localStorage.getItem('ingredientes_trcodara')) || [
    { id: 1, nome: 'PAO BRIOCHE', categoria: 'Lanches', valorPago: 1.85, qtdComprada: 1, unidade: 'un', perdaPct: 0, custoUnitario: 1.85 },
    { id: 2, nome: 'BLEND CARNE 150G', categoria: 'Lanches', valorPago: 6.50, qtdComprada: 1, unidade: 'un', perdaPct: 0, custoUnitario: 6.50 },
    { id: 3, nome: 'AÇAÍ POLPA DE 1KG', categoria: 'Açaí', valorPago: 22.00, qtdComprada: 1, unidade: 'kg', perdaPct: 0, custoUnitario: 22.00 },
    { id: 4, nome: 'GRANOLA 500G', categoria: 'Complementos', valorPago: 12.00, qtdComprada: 0.5, unidade: 'kg', perdaPct: 0, custoUnitario: 24.00 },
    { id: 5, nome: 'LEITE EM PÓ 400G', categoria: 'Complementos', valorPago: 16.00, qtdComprada: 0.4, unidade: 'kg', perdaPct: 0, custoUnitario: 40.00 },
    { id: 6, nome: 'ALFACE AMERICANA', categoria: 'Hortifruti', valorPago: 4.00, qtdComprada: 1, unidade: 'un', perdaPct: 30.0, custoUnitario: 5.7143 }
];

let COMPRAS_HISTORICO = JSON.parse(localStorage.getItem('compras_historico_trcodara')) || [];

let FICHAS_TECNICAS = JSON.parse(localStorage.getItem('fichas_trcodara')) || {
    '101': {
        ingredientes: [
            { ingredienteId: 3, quantidade: 0.4, unidade: 'kg' },
            { ingredienteId: 4, quantidade: 0.03, unidade: 'kg' },
            { ingredienteId: 5, quantidade: 0.02, unidade: 'kg' }
        ],
        embalagens: [
            { nome: 'Copo 500ml + Tampa', custo: 0.85 },
            { nome: 'Colher / Guardanapo', custo: 0.20 }
        ]
    }
};

let PRECOS_PLATAFORMA_MANUAIS = JSON.parse(localStorage.getItem('precos_plat_manuais_trcodara')) || {};

let DESPESAS = JSON.parse(localStorage.getItem('despesas_trcodara')) || [];
let CAIXA_MOVIMENTACOES = JSON.parse(localStorage.getItem('caixa_mov_trcodara')) || [];
let SALDO_INICIAL_CAIXA = parseFloat(localStorage.getItem('saldo_inicial_caixa_trcodara')) || 0.00;

let carrinho = [];
let historicoVendas = JSON.parse(localStorage.getItem('historicoVendas')) || [];
let vendasPendentes = JSON.parse(localStorage.getItem('vendasPendentes')) || [];
let caixasFechadosAnteriores = JSON.parse(localStorage.getItem('caixasFechadosAnteriores')) || [];
let USUARIOS = JSON.parse(localStorage.getItem('usuarios_trcodara')) || [];

let CONFIGURACOES = JSON.parse(localStorage.getItem('configuracoes_trcodara')) || {
    proLabore: 0,
    aluguel: 0,
    agua: 0,
    luz: 0,
    gas: 0,
    funcionarios: 0,
    encargos: 0,
    provisoes: 0,
    transporte: 0,
    sistema: 0,
    marketing: 0,
    contabilidade: 0,
    taxaCartaoPct: 3.95,
    impostoPct: 4.0,
    lucroDesejadoPct: 18.0,
    estimativaPedidosMes: 200,
    taxaIfoodPct: 22.0,
    taxaBrendiPct: 5.0,
    taxa99FoodPct: 12.0,
    taxaOutraPct: 10.0
};

let indexBaixaSelecionado = null;
let vendaTemporariaDinheiro = null;

// Instâncias Globais Chart.js
let ChartInstancia = null;
let ChartRoscaInstancia = null;
let ChartHorarioInstancia = null;
let ChartMiniMovInstancia = null;
let ChartEvolucaoRealInstancia = null;

// Vendas do turno atual = ainda não fechadas (o histórico completo é mantido)
function vendasDoTurnoAtual() {
    return historicoVendas.filter(v => !v.fechado);
}

// ELEMENTOS DOM
const inputCodigo = document.getElementById('codigo-barras');
const tabelaCarrinhoBody = document.querySelector('#tabela-carrinho tbody');
const txtValorTotal = document.getElementById('valor-total');
const listaUltimasVendas = document.getElementById('lista-ultimas-vendas');
const divHistoricoGeral = document.getElementById('historico-vendas-geral');
const modalPagamento = document.getElementById('modal-pagamento');
const modalTroco = document.getElementById('modal-troco');
const modalBaixaPendente = document.getElementById('modal-baixa-pendente');
const modalCupom = document.getElementById('modal-cupom');
const containerSugestoes = document.getElementById('sugestoes-container');
const divListaPendentes = document.getElementById('lista-vendas-pendentes');
const inputDinheiroRecebido = document.getElementById('input-dinheiro-recebido');
const txtTrocoResultado = document.getElementById('troco-valor-resultado');
const txtTrocoValorConta = document.getElementById('troco-valor-conta');
const divConteudoCupom = document.getElementById('conteudo-cupom-termico');
const toastContainer = document.getElementById('toast-container');
const tabelaUsuariosBody = document.querySelector('#tabela-usuarios tbody');

// ==========================================================================
// 🔑 SEGURANÇA E BLOQUEIO DE LICENÇA
// ==========================================================================
function verificarStatusBloqueio() {
    const appAtivado = localStorage.getItem('trcodara_ativado');
    const chaveAtiva = localStorage.getItem('trcodara_chave_ativa');
    const telaBloqueio = document.getElementById('tela-bloqueio');
    const badgeCadeado = document.getElementById('cadeado-dashboard');

    if (appAtivado === 'true' && chaveAtiva && CONFIG_CLIENTES[chaveAtiva]) {
        if (telaBloqueio) telaBloqueio.classList.add('hidden');
        const plano = CONFIG_CLIENTES[chaveAtiva].plano;
        if (badgeCadeado) {
            if (plano === 'start') badgeCadeado.innerText = '🔒';
            else if (plano === 'controle') badgeCadeado.innerText = '✨ [Controle]';
            else if (plano === 'gestao') badgeCadeado.innerText = '💎 [Gestão Pro]';
        }
    } else {
        localStorage.removeItem('trcodara_ativado');
        localStorage.removeItem('trcodara_chave_ativa');
        if (telaBloqueio) telaBloqueio.classList.remove('hidden');
    }
}

function verificarChaveAtivacao() {
    const inputChave = document.getElementById('input-chave-licenca');
    if (!inputChave) return;
    const chaveDigitada = inputChave.value.trim().toUpperCase();

    if (CONFIG_CLIENTES[chaveDigitada]) {
        const dadosCliente = CONFIG_CLIENTES[chaveDigitada];
        localStorage.setItem('trcodara_ativado', 'true');
        localStorage.setItem('trcodara_chave_ativa', chaveDigitada);
        document.getElementById('tela-bloqueio').classList.add('hidden');
        verificarStatusBloqueio();
        mostrarToast(`Sistema Ativado! Bem-vindo(a), ${dadosCliente.nome}. 🚀`);
        setTimeout(() => { if (inputCodigo) inputCodigo.focus(); }, 200);
    } else {
        mostrarToast("Chave de licença inválida! Tente novamente.", "erro");
        inputChave.value = "";
        inputChave.focus();
    }
}

// ==========================================================================
// 🔔 NOTIFICAÇÕES TOAST
// ==========================================================================
function mostrarToast(mensagem, tipo = 'sucesso') {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast ${tipo}`;
    let icone = '✅';
    if (tipo === 'erro') icone = '❌';
    if (tipo === 'alerta') icone = '⚠️';
    toast.innerHTML = `<span>${icone}</span> <span>${mensagem}</span>`;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 50);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ==========================================================================
// 📐 REGRAS E FÓRMULAS DA PLANILHA (BUSINESS LOGIC ENGINE)
// ==========================================================================

// 1. Custo Unitário do Ingrediente com Fator de Correção/Perda (Fórmula 🧾 Ingredientes = Valor Pago / Qtd / Fator)
function calcularCustoUnitarioIngrediente(valorPago, qtdComprada, perdaPct) {
    if (!qtdComprada || qtdComprada <= 0) return 0;
    const fatorCorrecao = (100 - (perdaPct || 0)) / 100;
    const fatorReal = fatorCorrecao > 0 ? fatorCorrecao : 1;
    return valorPago / (qtdComprada * fatorReal);
}

// 2. Conversor de Unidade de Medida (kg <-> g, l <-> ml, un)
function converterUnidade(quantidade, unidadeOrigem, unidadeDestino) {
    if (unidadeOrigem === unidadeDestino) return quantidade;
    if (unidadeOrigem === 'g' && unidadeDestino === 'kg') return quantidade / 1000;
    if (unidadeOrigem === 'kg' && unidadeDestino === 'g') return quantidade * 1000;
    if (unidadeOrigem === 'ml' && unidadeDestino === 'l') return quantidade / 1000;
    if (unidadeOrigem === 'l' && unidadeDestino === 'ml') return quantidade * 1000;
    return quantidade;
}

// 3. Somatório de Custos Fixos Mensais (⚙️ Config. C7:C32)
function calcularTotalCustosFixos() {
    const c = CONFIGURACOES;
    return (parseFloat(c.proLabore) || 0) +
           (parseFloat(c.aluguel) || 0) +
           (parseFloat(c.agua) || 0) +
           (parseFloat(c.luz) || 0) +
           (parseFloat(c.gas) || 0) +
           (parseFloat(c.funcionarios) || 0) +
           (parseFloat(c.encargos) || 0) +
           (parseFloat(c.provisoes) || 0) +
           (parseFloat(c.transporte) || 0) +
           (parseFloat(c.sistema) || 0) +
           (parseFloat(c.marketing) || 0) +
           (parseFloat(c.contabilidade) || 0);
}

// 4. Markup Ideal (=IFERROR(1/(1-(Lucro + Imposto + Cartão)), 1.5))
function calcularMarkupIdeal() {
    const c = CONFIGURACOES;
    const lucro = (parseFloat(c.lucroDesejadoPct) || 18.0) / 100;
    const imposto = (parseFloat(c.impostoPct) || 4.0) / 100;
    const cartao = (parseFloat(c.taxaCartaoPct) || 3.95) / 100;
    
    const totalVarPct = lucro + imposto + cartao;
    if (totalVarPct >= 1) return 1.5;
    return 1 / (1 - totalVarPct);
}

// 5. Custo Fixo Unitário por Pedido (=IFERROR(Custos Fixos / Nº itens mês, 0))
function calcularCustoFixoPorPedido() {
    const totalFixos = calcularTotalCustosFixos();
    const estimativa = parseInt(CONFIGURACOES.estimativaPedidosMes) || 200;
    return totalFixos / (estimativa > 0 ? estimativa : 200);
}

// 6. Cálculo Completo da Ficha Técnica de um Produto
function calcularCustoFichaTecnica(codigoProduto) {
    const prod = PRODUTOS.find(p => p.codigo === codigoProduto);
    const perdaProdPct = prod ? (parseFloat(prod.perdaPct) || 0) : 0;

    const ficha = FICHAS_TECNICAS[codigoProduto];
    if (!ficha) return { custoInsumos: 0, custoEmbalagens: 0, custoBase: 0, custoComPerda: 0, custoTotal: 0 };

    let custoInsumos = 0;
    (ficha.ingredientes || []).forEach(item => {
        const ingObj = INGREDIENTES.find(i => i.id === item.ingredienteId);
        if (ingObj) {
            const qtdConvertida = converterUnidade(item.quantidade, item.unidade, ingObj.unidade);
            custoInsumos += ingObj.custoUnitario * qtdConvertida;
        }
    });

    let custoEmbalagens = 0;
    (ficha.embalagens || []).forEach(emb => {
        custoEmbalagens += (parseFloat(emb.custo) || 0);
    });

    const custoBase = custoInsumos + custoEmbalagens;
    const custoComPerda = custoBase * (1 + (perdaProdPct / 100));

    return {
        custoInsumos,
        custoEmbalagens,
        custoBase,
        custoComPerda,
        custoTotal: custoComPerda
    };
}

// ==========================================================================
// ⌨️ TECLAS DE ATALHO & NAVEGAÇÃO
// ==========================================================================
document.addEventListener('keydown', function(e) {
    if (localStorage.getItem('trcodara_ativado') !== 'true') return;
    if (e.key === 'F2') { e.preventDefault(); alternarTela('caixa'); }
    if (e.key === 'F3') { e.preventDefault(); alternarTela('produtos'); }
    if (e.key === 'F4') { e.preventDefault(); alternarTela('vendas'); }
    if (e.key === 'F7') { e.preventDefault(); alternarTela('pendentes'); }
    if (e.key === 'F8') {
        e.preventDefault();
        const telaCaixa = document.getElementById('tela-caixa');
        if (telaCaixa && !telaCaixa.classList.contains('hidden') && modalPagamento.classList.contains('hidden')) {
            abrirModalPagamento();
        }
    }
});

if (inputCodigo) {
    inputCodigo.addEventListener('input', function() {
        let termo = inputCodigo.value.toLowerCase().trim();
        if (termo.includes('*')) { termo = termo.split('*')[1] || ''; }
        containerSugestoes.innerHTML = '';
        if (termo.length < 2 || /^\d{5,}$/.test(termo)) {
            containerSugestoes.classList.add('hidden');
            return;
        }
        const filtrados = PRODUTOS.filter(p => p.nome.toLowerCase().includes(termo) || p.codigo.includes(termo));
        if (filtrados.length > 0) {
            filtrados.forEach(produto => {
                const div = document.createElement('div');
                div.className = 'sugestao-item';
                div.innerHTML = `<span>${produto.nome}</span><span class="preco-tag">R$ ${produto.preco.toFixed(2)}</span>`;
                div.addEventListener('click', () => {
                    const valorAtual = inputCodigo.value.trim();
                    if (valorAtual.includes('*')) {
                        const qtd = valorAtual.split('*')[0];
                        adicionarAoCarrinho(`${qtd}*${produto.codigo}`);
                    } else {
                        adicionarAoCarrinho(produto.codigo);
                    }
                    inputCodigo.value = '';
                    containerSugestoes.classList.add('hidden');
                });
                containerSugestoes.appendChild(div);
            });
            containerSugestoes.classList.remove('hidden');
        } else {
            containerSugestoes.classList.add('hidden');
        }
    });

    inputCodigo.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            const termoDigitado = inputCodigo.value.trim();
            if (termoDigitado !== '') { adicionarAoCarrinho(termoDigitado); }
            inputCodigo.value = '';
            containerSugestoes.classList.add('hidden');
        }
    });
}

// ==========================================================================
// 🛒 PDV E CARRINHO DE COMPRAS
// ==========================================================================
function adicionarAoCarrinho(termoBusca) {
    let qtd = 1;
    let termo = termoBusca.toLowerCase().trim();
    if (termo.includes('*')) {
        const partes = termo.split('*');
        qtd = parseInt(partes[0]) || 1;
        termo = partes[1] || '';
    }
    if (termo === '') return;
    const produto = PRODUTOS.find(p => p.codigo === termo || p.nome.toLowerCase().includes(termo));
    if (produto) {
        const somBip = document.getElementById('som-bip');
        if (somBip) somBip.play().catch(() => {});
        
        const itemExistente = carrinho.find(item => item.codigo === produto.codigo);
        if (itemExistente) { itemExistente.quantidade += qtd; } 
        else {
            carrinho.push({
                codigo: produto.codigo,
                nome: produto.nome,
                preco: produto.preco,
                quantidade: qtd
            });
        }
        atualizarCarrinhoUI();
        mostrarToast(`${qtd}x ${produto.nome} no carrinho!`);
    } else {
        mostrarToast("Produto não encontrado no catálogo!", "erro");
    }
}

function atualizarCarrinhoUI() {
    if (!tabelaCarrinhoBody) return;
    tabelaCarrinhoBody.innerHTML = '';
    let totalGeral = 0;

    carrinho.forEach((item, index) => {
        const totalItem = item.preco * item.quantidade;
        totalGeral += totalItem;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.nome}</td>
            <td>${item.quantidade}x</td>
            <td>R$ ${item.preco.toFixed(2)}</td>
            <td>R$ ${totalItem.toFixed(2)}</td>
            <td><button class="btn-remover" onclick="removerItemCarrinho('${item.codigo}')">❌</button></td>
        `;
        tabelaCarrinhoBody.appendChild(tr);
    });

    if (txtValorTotal) txtValorTotal.innerText = `R$ ${totalGeral.toFixed(2)}`;
}

function removerItemCarrinho(codigo) {
    const itemIndex = carrinho.findIndex(item => item.codigo === codigo);
    if (itemIndex > -1) {
        if (carrinho[itemIndex].quantidade > 1) {
            carrinho[itemIndex].quantidade--;
        } else {
            carrinho.splice(itemIndex, 1);
        }
    }
    atualizarCarrinhoUI();
}

// ==========================================================================
// 💵 MODAIS, PAGAMENTOS E EMISSÃO DE CUPOM
// ==========================================================================
function abrirModalPagamento() {
    if (carrinho.length === 0) { mostrarToast("O carrinho está vazio!", "alerta"); return; }
    if (modalPagamento) modalPagamento.classList.remove('hidden');
}

function fecharModalPagamento() {
    if (modalPagamento) modalPagamento.classList.add('hidden');
    setTimeout(() => { if (inputCodigo) inputCodigo.focus(); }, 100);
}

function abrirModalTroco(totalVenda) {
    if (txtTrocoValorConta) txtTrocoValorConta.innerText = `R$ ${totalVenda.toFixed(2)}`;
    if (inputDinheiroRecebido) inputDinheiroRecebido.value = "";
    if (txtTrocoResultado) txtTrocoResultado.innerText = "R$ 0,00";
    if (modalTroco) modalTroco.classList.remove('hidden');
    setTimeout(() => { if (inputDinheiroRecebido) inputDinheiroRecebido.focus(); }, 150);
}

function fecharModalTroco() {
    if (modalTroco) modalTroco.classList.add('hidden');
    vendaTemporariaDinheiro = null;
    abrirModalPagamento();
}

if (inputDinheiroRecebido) {
    inputDinheiroRecebido.addEventListener('input', function() {
        if (!vendaTemporariaDinheiro) return;
        let recebido = parseFloat(inputDinheiroRecebido.value) || 0;
        let totalConta = vendaTemporariaDinheiro.total;
        if (recebido >= totalConta) {
            txtTrocoResultado.innerText = `R$ ${(recebido - totalConta).toFixed(2)}`;
        } else {
            txtTrocoResultado.innerText = `R$ 0,00`;
        }
    });

    inputDinheiroRecebido.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') { finalizarDinheiroComTroco(); }
    });
}

function confirmarVendaComPagamento(formaPagamento) {
    let totalFinal = carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);
    const novaVenda = {
        id: Date.now(),
        dataHora: new Date().toLocaleString('pt-BR'),
        dataMilisegundos: Date.now(),
        itens: [...carrinho],
        total: totalFinal,
        formaPagamento: formaPagamento
    };

    if (formaPagamento === 'Pendente') {
        const cliente = prompt("Digite o nome do cliente para pendurar a conta:");
        if (!cliente || cliente.trim() === "") {
            mostrarToast("Nome obrigatório para fiado!", "erro");
            return;
        }
        novaVenda.cliente = cliente.trim();
        vendasPendentes.push(novaVenda);
        localStorage.setItem('vendasPendentes', JSON.stringify(vendasPendentes));
        carrinho = [];
        atualizarCarrinhoUI();
        fecharModalPagamento();
        renderBreakdownCupom(novaVenda);
        mostrarToast(`Conta de ${novaVenda.cliente} pendurada! 📝`, 'alerta');
    } else if (formaPagamento === 'Dinheiro') {
        vendaTemporariaDinheiro = novaVenda;
        fecharModalPagamento();
        abrirModalTroco(totalFinal);
    } else {
        historicoVendas.unshift(novaVenda);
        localStorage.setItem('historicoVendas', JSON.stringify(historicoVendas));
        
        CAIXA_MOVIMENTACOES.unshift({
            id: Date.now(),
            data: new Date().toLocaleString('pt-BR'),
            dataMilisegundos: Date.now(),
            tipo: 'Entrada',
            descricao: `Venda PDV #${novaVenda.id.toString().slice(-4)}`,
            pagamento: formaPagamento,
            valor: totalFinal
        });
        localStorage.setItem('caixa_mov_trcodara', JSON.stringify(CAIXA_MOVIMENTACOES));

        carrinho = [];
        atualizarCarrinhoUI();
        fecharModalPagamento();
        renderBreakdownCupom(novaVenda);
        mostrarToast(`Venda finalizada no ${formaPagamento}! 💸`);
    }
    atualizarFaturamentoDoDia();
}

function finalizarDinheiroComTroco() {
    if (!vendaTemporariaDinheiro) return;
    let recebido = parseFloat(inputDinheiroRecebido.value) || 0;
    if (recebido < vendaTemporariaDinheiro.total && inputDinheiroRecebido.value !== "") {
        mostrarToast("Valor recebido é menor que o total!", "erro");
        return;
    }
    
    historicoVendas.unshift(vendaTemporariaDinheiro);
    localStorage.setItem('historicoVendas', JSON.stringify(historicoVendas));

    CAIXA_MOVIMENTACOES.unshift({
        id: Date.now(),
        data: new Date().toLocaleString('pt-BR'),
        dataMilisegundos: Date.now(),
        tipo: 'Entrada',
        descricao: `Venda PDV #${vendaTemporariaDinheiro.id.toString().slice(-4)}`,
        pagamento: 'Dinheiro',
        valor: vendaTemporariaDinheiro.total
    });
    localStorage.setItem('caixa_mov_trcodara', JSON.stringify(CAIXA_MOVIMENTACOES));

    const vendaFeita = vendaTemporariaDinheiro;
    if (modalTroco) modalTroco.classList.add('hidden');
    carrinho = [];
    atualizarCarrinhoUI();
    atualizarFaturamentoDoDia();
    renderBreakdownCupom(vendaFeita);
    mostrarToast("Venda em Dinheiro concluída! 💵");
}

function renderBreakdownCupom(venda) {
    if (!divConteudoCupom) return;
    let linesItens = venda.itens.map(i => {
        let nomeLimpo = i.nome.split(' (')[0];
        let nomeCortado = nomeLimpo.substring(0, 18).padEnd(18);
        let qtdStr = `${i.quantidade}x`.padStart(4);
        let totalItem = (i.preco * i.quantidade).toFixed(2).padStart(8);
        return `${nomeCortado} ${qtdStr}  R$${totalItem}`;
    }).join('\n');

    divConteudoCupom.innerHTML = `
======================================
           DELIVERY & CAIXA           
======================================
DATA/HORA: ${venda.dataHora}
CUPOM: #${venda.id.toString().slice(-4)}
${venda.cliente ? `CLIENTE: ${venda.cliente}\n` : ''}--------------------------------------
PRODUTO            QTD       TOTAL(R$)
--------------------------------------
${linesItens}
--------------------------------------
FORMA PGTO: ${venda.formaPagamento}
TOTAL GERAL: R$ ${venda.total.toFixed(2)}
======================================
      Obrigado pela Preferência!      
======================================`;
    if (modalCupom) modalCupom.classList.remove('hidden');
}

function dispararImpressaoTermica() { window.print(); }
function fecharModalCupom() { if (modalCupom) modalCupom.classList.add('hidden'); setTimeout(() => { if (inputCodigo) inputCodigo.focus(); }, 100); }

function atualizarFaturamentoDoDia() {
    const hoje = new Date().toLocaleDateString('pt-BR');
    const totalHoje = historicoVendas.reduce((total, venda) => venda.dataHora.startsWith(hoje) ? total + venda.total : total, 0);
    const badge = document.getElementById('faturamento-dia-badge');
    if (badge) badge.innerText = `Hoje: R$ ${totalHoje.toFixed(2)}`;
}

// ==========================================================================
// 🧪 MÓDULO INGREDIENTES & HISTÓRICO DE COMPRAS (RECOMPRA AUTO-UPDATE)
// ==========================================================================
function abrirModalIngrediente() {
    document.getElementById('form-ingrediente').reset();
    document.getElementById('modal-ingrediente').classList.remove('hidden');
}

function fecharModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
}

function salvarIngrediente(e) {
    e.preventDefault();
    const nome = document.getElementById('ing-nome').value.trim();
    const categoria = document.getElementById('ing-categoria').value.trim() || 'Geral';
    const valorPago = parseFloat(document.getElementById('ing-valor').value) || 0;
    const qtdComprada = parseFloat(document.getElementById('ing-quantidade').value) || 1;
    const unidade = document.getElementById('ing-unidade').value;
    const perdaPct = parseFloat(document.getElementById('ing-perda').value) || 0;

    const novoCustoUnitario = calcularCustoUnitarioIngrediente(valorPago, qtdComprada, perdaPct);

    // Salvar no Histórico de Compras
    COMPRAS_HISTORICO.unshift({
        id: Date.now(),
        data: new Date().toLocaleDateString('pt-BR'),
        nome, categoria, valorPago, qtdComprada, unidade, perdaPct, custoUnitario: novoCustoUnitario
    });
    localStorage.setItem('compras_historico_trcodara', JSON.stringify(COMPRAS_HISTORICO));

    const ingExistente = INGREDIENTES.find(i => i.nome.toLowerCase() === nome.toLowerCase());

    if (ingExistente) {
        const custoAntigo = ingExistente.custoUnitario;
        ingExistente.valorPago = valorPago;
        ingExistente.qtdComprada = qtdComprada;
        ingExistente.unidade = unidade;
        ingExistente.perdaPct = perdaPct;
        ingExistente.custoUnitario = novoCustoUnitario;

        if (novoCustoUnitario > custoAntigo && custoAntigo > 0) {
            verificarImpactoDeCusto(ingExistente, custoAntigo, novoCustoUnitario);
        }
    } else {
        INGREDIENTES.push({
            id: Date.now(),
            nome, categoria, valorPago, qtdComprada, unidade, perdaPct, custoUnitario: novoCustoUnitario
        });
    }

    localStorage.setItem('ingredientes_trcodara', JSON.stringify(INGREDIENTES));
    renderizarTabelaIngredientes();
    popularSelectProdutosPrecificacao();
    fecharModal('modal-ingrediente');
    mostrarToast(`Compra de [${nome}] registrada e custo atualizado!`);
}

function verificarImpactoDeCusto(ingrediente, custoAntigo, novoCusto) {
    const produtosAfetados = [];
    Object.keys(FICHAS_TECNICAS).forEach(codigoProd => {
        const ficha = FICHAS_TECNICAS[codigoProd];
        const usaIng = (ficha.ingredientes || []).some(i => i.ingredienteId === ingrediente.id);
        if (usaIng) {
            const prod = PRODUTOS.find(p => p.codigo === codigoProd);
            if (prod) produtosAfetados.push(prod.nome);
        }
    });

    if (produtosAfetados.length > 0) {
        const aumentoPct = (((novoCusto - custoAntigo) / custoAntigo) * 100).toFixed(1);
        const box = document.getElementById('box-alerta-impacto-custo');
        if (box) {
            box.classList.remove('hidden');
            box.innerHTML = `
                <div style="font-size:14px; font-weight:700; color:var(--laranja-alerta);">⚠️ ALERTA DE IMPACTO DE CUSTO!</div>
                <p style="font-size:13px; color:#fff; margin-top:4px;">O custo do ingrediente <strong>${ingrediente.nome}</strong> aumentou <strong>${aumentoPct}%</strong> (de R$ ${custoAntigo.toFixed(4)} para R$ ${novoCusto.toFixed(4)}).</p>
                <div style="font-size:12px; color:var(--texto-mutado); margin-top:4px;"><strong>${produtosAfetados.length} produto(s) afetados:</strong> ${produtosAfetados.join(', ')}</div>
                <button class="saas-btn-primary" style="margin-top:10px; padding:6px 12px; font-size:12px;" onclick="alternarTela('precificacao')">🏷️ Re-precificar Produtos Afetados</button>
            `;
        }
    }
}

function renderizarTabelaIngredientes() {
    const tbody = document.getElementById('tabela-ingredientes-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    INGREDIENTES.forEach(ing => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${ing.nome}</strong></td>
            <td>${ing.categoria}</td>
            <td>R$ ${ing.valorPago.toFixed(2)}</td>
            <td>${ing.qtdComprada} ${ing.unidade}</td>
            <td>${ing.unidade}</td>
            <td>${ing.perdaPct}%</td>
            <td><strong>R$ ${ing.custoUnitario.toFixed(4)}</strong> / ${ing.unidade}</td>
            <td><button class="btn-remover" onclick="excluirIngrediente(${ing.id})">🗑️</button></td>
        `;
        tbody.appendChild(tr);
    });
}

function excluirIngrediente(id) {
    if (confirm("Deseja excluir este ingrediente?")) {
        INGREDIENTES = INGREDIENTES.filter(i => i.id !== id);
        localStorage.setItem('ingredientes_trcodara', JSON.stringify(INGREDIENTES));
        renderizarTabelaIngredientes();
        mostrarToast("Ingrediente excluído.", "alerta");
    }
}

// ==========================================================================
// 📦 MÓDULO PRODUTOS
// ==========================================================================
function abrirModalNovoProdutoCatalogo() {
    document.getElementById('form-produto-novo').reset();
    document.getElementById('modal-novo-produto-catalogo').classList.remove('hidden');
}

function salvarProdutoCatalogo(e) {
    e.preventDefault();
    const codigo = document.getElementById('prod-codigo').value.trim();
    const nome = document.getElementById('prod-nome').value.trim();
    const preco = parseFloat(document.getElementById('prod-preco').value) || 0;

    const indexExiste = PRODUTOS.findIndex(p => p.codigo === codigo);
    if (indexExiste > -1) {
        PRODUTOS[indexExiste] = { codigo, nome, preco, categoria: 'Geral', perdaPct: 3.0 };
    } else {
        PRODUTOS.push({ codigo, nome, preco, categoria: 'Geral', perdaPct: 3.0 });
    }

    localStorage.setItem('produtos_trcodara', JSON.stringify(PRODUTOS));
    renderizarProdutosCadastrados();
    popularSelectProdutosPrecificacao();
    fecharModal('modal-novo-produto-catalogo');
    mostrarToast(`Produto [${nome}] cadastrado!`);
}

function renderizarProdutosCadastrados() {
    const tbody = document.querySelector('#tabela-produtos-cadastrados tbody');
    if (!tbody) return;
    tbody.innerHTML = '';

    PRODUTOS.forEach(prod => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><code>${prod.codigo}</code></td>
            <td><strong>${prod.nome}</strong></td>
            <td>${prod.categoria || 'Geral'}</td>
            <td>R$ ${prod.preco.toFixed(2)}</td>
            <td><button class="btn-remover" onclick="excluirProdutoDoEstoque('${prod.codigo}')">🗑️</button></td>
        `;
        tbody.appendChild(tr);
    });
}

function excluirProdutoDoEstoque(codigo) {
    if (confirm("Deseja excluir este produto do catálogo?")) {
        PRODUTOS = PRODUTOS.filter(p => p.codigo !== codigo);
        localStorage.setItem('produtos_trcodara', JSON.stringify(PRODUTOS));
        renderizarProdutosCadastrados();
        popularSelectProdutosPrecificacao();
        mostrarToast("Produto removido.", "alerta");
    }
}

// ==========================================================================
// 📄 MÓDULO FICHA TÉCNICA
// ==========================================================================
function carregarFichaTecnicaProduto() {
    const select = document.getElementById('select-produto-ficha');
    if (!select || !select.value) return;

    const codigoProd = select.value;
    const prod = PRODUTOS.find(p => p.codigo === codigoProd);
    if (!prod) return;

    document.getElementById('painel-ficha-conteudo').classList.remove('hidden');
    document.getElementById('ficha-resumo-titulo').innerText = `Ficha Técnica: ${prod.nome}`;

    const ficha = FICHAS_TECNICAS[codigoProd] || { ingredientes: [], embalagens: [] };

    const divIng = document.getElementById('ficha-linhas-ingredientes');
    divIng.innerHTML = '';
    (ficha.ingredientes || []).forEach(item => {
        adicionarLinhaIngredienteFicha(item.ingredienteId, item.quantidade, item.unidade);
    });

    const divEmb = document.getElementById('ficha-linhas-embalagens');
    divEmb.innerHTML = '';
    (ficha.embalagens || []).forEach(item => {
        adicionarLinhaEmbalagemFicha(item.nome, item.custo);
    });

    calcularFichaUI();
}

function adicionarLinhaIngredienteFicha(ingId = '', qtd = '', un = 'g') {
    const container = document.getElementById('ficha-linhas-ingredientes');
    const div = document.createElement('div');
    div.className = 'form-grid linha-ing-ficha';
    div.style.marginBottom = '10px';

    let optionsIng = INGREDIENTES.map(i => `<option value="${i.id}" ${i.id === ingId ? 'selected':''}>${i.nome} (R$ ${i.custoUnitario.toFixed(4)}/${i.unidade})</option>`).join('');

    div.innerHTML = `
        <div class="form-group" style="margin:0;">
            <select class="sel-ing-id" onchange="calcularFichaUI()">${optionsIng}</select>
        </div>
        <div class="form-group" style="margin:0; display:flex; gap:6px;">
            <input type="number" class="ipt-ing-qtd" value="${qtd}" placeholder="Qtd" step="0.001" oninput="calcularFichaUI()">
            <select class="sel-ing-un" onchange="calcularFichaUI()" style="width:80px;">
                <option value="g" ${un==='g'?'selected':''}>g</option>
                <option value="kg" ${un==='kg'?'selected':''}>kg</option>
                <option value="ml" ${un==='ml'?'selected':''}>ml</option>
                <option value="l" ${un==='l'?'selected':''}>l</option>
                <option value="un" ${un==='un'?'selected':''}>un</option>
            </select>
            <button type="button" class="btn-remover" onclick="this.parentElement.parentElement.remove(); calcularFichaUI();">❌</button>
        </div>
    `;
    container.appendChild(div);
}

function adicionarLinhaEmbalagemFicha(nome = '', custo = '') {
    const container = document.getElementById('ficha-linhas-embalagens');
    const div = document.createElement('div');
    div.className = 'form-grid linha-emb-ficha';
    div.style.marginBottom = '10px';

    div.innerHTML = `
        <div class="form-group" style="margin:0;">
            <input type="text" class="ipt-emb-nome" value="${nome}" placeholder="Nome (ex: Copo, Tampa)" oninput="calcularFichaUI()">
        </div>
        <div class="form-group" style="margin:0; display:flex; gap:6px;">
            <input type="number" class="ipt-emb-custo" value="${custo}" placeholder="Custo R$" step="0.01" oninput="calcularFichaUI()">
            <button type="button" class="btn-remover" onclick="this.parentElement.parentElement.remove(); calcularFichaUI();">❌</button>
        </div>
    `;
    container.appendChild(div);
}

function calcularFichaUI() {
    const select = document.getElementById('select-produto-ficha');
    if (!select) return;

    let custoIngredientes = 0;
    document.querySelectorAll('.linha-ing-ficha').forEach(linha => {
        const ingId = parseInt(linha.querySelector('.sel-ing-id').value);
        const qtd = parseFloat(linha.querySelector('.ipt-ing-qtd').value) || 0;
        const un = linha.querySelector('.sel-ing-un').value;

        const ingObj = INGREDIENTES.find(i => i.id === ingId);
        if (ingObj && qtd > 0) {
            const qtdConv = converterUnidade(qtd, un, ingObj.unidade);
            custoIngredientes += ingObj.custoUnitario * qtdConv;
        }
    });

    let custoEmbalagens = 0;
    document.querySelectorAll('.linha-emb-ficha').forEach(linha => {
        const c = parseFloat(linha.querySelector('.ipt-emb-custo').value) || 0;
        custoEmbalagens += c;
    });

    const total = custoIngredientes + custoEmbalagens;

    document.getElementById('ficha-resumo-sub').innerText = `Insumos: R$ ${custoIngredientes.toFixed(2)} | Embalagens: R$ ${custoEmbalagens.toFixed(2)}`;
    document.getElementById('ficha-custo-total-val').innerText = `R$ ${total.toFixed(2)}`;
}

function salvarFichaTecnicaCompleta() {
    const select = document.getElementById('select-produto-ficha');
    if (!select || !select.value) return;

    const codigoProd = select.value;
    let ingredientes = [];
    document.querySelectorAll('.linha-ing-ficha').forEach(linha => {
        const ingId = parseInt(linha.querySelector('.sel-ing-id').value);
        const qtd = parseFloat(linha.querySelector('.ipt-ing-qtd').value) || 0;
        const un = linha.querySelector('.sel-ing-un').value;
        if (ingId && qtd > 0) {
            ingredientes.push({ ingredienteId: ingId, quantidade: qtd, unidade: un });
        }
    });

    let embalagens = [];
    document.querySelectorAll('.linha-emb-ficha').forEach(linha => {
        const nome = linha.querySelector('.ipt-emb-nome').value.trim();
        const custo = parseFloat(linha.querySelector('.ipt-emb-custo').value) || 0;
        if (nome) embalagens.push({ nome, custo });
    });

    FICHAS_TECNICAS[codigoProd] = { ingredientes, embalagens };
    localStorage.setItem('fichas_trcodara', JSON.stringify(FICHAS_TECNICAS));
    mostrarToast("Ficha Técnica salva com sucesso!");
}

// ==========================================================================
// 🏷️ MÓDULO PRECIFICAÇÃO (REPRODUÇÃO DA ABA 🍔 PRODUTOS DA PLANILHA)
// ==========================================================================
function popularSelectProdutosPrecificacao() {
    const selPrecif = document.getElementById('select-produto-precificacao');
    const selFicha = document.getElementById('select-produto-ficha');

    const opts = PRODUTOS.map(p => `<option value="${p.codigo}">${p.nome} (Preço Atual: R$ ${p.preco.toFixed(2)})</option>`).join('');

    if (selPrecif) selPrecif.innerHTML = opts;
    if (selFicha) selFicha.innerHTML = opts;
}

function carregarPrecificacaoProduto(codigoProd) {
    if (!codigoProd) return;
    const prod = PRODUTOS.find(p => p.codigo === codigoProd);
    if (!prod) return;

    document.getElementById('precif-categoria-produto').value = prod.categoria || 'Geral';
    document.getElementById('precif-perda-produto').value = prod.perdaPct !== undefined ? prod.perdaPct : 3.0;

    const tbody = document.getElementById('precif-ingredientes-body');
    tbody.innerHTML = '';

    const ficha = FICHAS_TECNICAS[codigoProd] || { ingredientes: [], embalagens: [] };

    (ficha.ingredientes || []).forEach(item => {
        adicionarLinhaIngredientePrecificacao(item.ingredienteId, item.quantidade, item.unidade);
    });

    (ficha.embalagens || []).forEach(emb => {
        adicionarLinhaEmbalagemPrecificacao(emb.nome, emb.custo);
    });

    recalcularPrecificacaoTotal();
}

function adicionarLinhaIngredientePrecificacao(ingId = '', qtd = '', un = 'g') {
    const tbody = document.getElementById('precif-ingredientes-body');
    if (!tbody) return;

    const tr = document.createElement('tr');
    let optionsIng = INGREDIENTES.map(i => `<option value="${i.id}" ${i.id === ingId ? 'selected':''}>${i.nome}</option>`).join('');

    const ingObj = INGREDIENTES.find(i => i.id === ingId) || (INGREDIENTES.length > 0 ? INGREDIENTES[0] : null);
    const codIng = ingObj ? ingObj.id : '-';
    const cUnit = ingObj ? ingObj.custoUnitario : 0;
    const cTotal = ingObj && qtd ? (cUnit * converterUnidade(parseFloat(qtd)||0, un, ingObj.unidade)) : 0;

    tr.innerHTML = `
        <td><code>${codIng}</code></td>
        <td>
            <select class="select-ingrediente-id saas-select-periodo" style="width:100%;" onchange="recalcularPrecificacaoTotal()">${optionsIng}</select>
        </td>
        <td>
            <input type="number" class="input-ingrediente-qtd" value="${qtd}" placeholder="Qtd" step="0.001" style="width:100px; padding:6px;" oninput="recalcularPrecificacaoTotal()">
        </td>
        <td>
            <select class="select-ingrediente-un saas-select-periodo" style="width:70px;" onchange="recalcularPrecificacaoTotal()">
                <option value="g" ${un==='g'?'selected':''}>g</option>
                <option value="kg" ${un==='kg'?'selected':''}>kg</option>
                <option value="ml" ${un==='ml'?'selected':''}>ml</option>
                <option value="l" ${un==='l'?'selected':''}>l</option>
                <option value="un" ${un==='un'?'selected':''}>un</option>
            </select>
        </td>
        <td class="val-c-unit">R$ ${cUnit.toFixed(4)}</td>
        <td class="val-c-total"><strong>R$ ${cTotal.toFixed(2)}</strong></td>
        <td><button class="btn-remover" onclick="this.parentElement.parentElement.remove(); recalcularPrecificacaoTotal();">❌</button></td>
    `;
    tbody.appendChild(tr);
    recalcularPrecificacaoTotal();
}

function adicionarLinhaEmbalagemPrecificacao(nome = '', custo = '') {
    const tbody = document.getElementById('precif-ingredientes-body');
    if (!tbody) return;

    const tr = document.createElement('tr');
    tr.className = 'linha-emb-precif';
    tr.innerHTML = `
        <td><code>EMB</code></td>
        <td>
            <input type="text" class="input-emb-nome" value="${String(nome).replace(/"/g, '&quot;')}" placeholder="Nome embalagem (ex: Copo, Caixa)" style="width:100%; padding:6px;" oninput="recalcularPrecificacaoTotal()">
        </td>
        <td><span style="color:var(--texto-mutado)">1</span></td>
        <td>un</td>
        <td><input type="number" class="input-emb-custo" value="${custo}" placeholder="0.00" step="0.01" min="0" style="width:110px; padding:6px;" oninput="recalcularPrecificacaoTotal()"></td>
        <td class="val-c-total"><strong>R$ ${(parseFloat(custo)||0).toFixed(2)}</strong></td>
        <td><button class="btn-remover" onclick="this.parentElement.parentElement.remove(); recalcularPrecificacaoTotal();">❌</button></td>
    `;
    tbody.appendChild(tr);
    recalcularPrecificacaoTotal();
}

function recalcularPrecificacaoTotal() {
    const select = document.getElementById('select-produto-precificacao');
    if (!select || !select.value) return;

    const codigoProd = select.value;
    const prod = PRODUTOS.find(p => p.codigo === codigoProd);
    if (!prod) return;

    // 1. Somatório do Custo de Ingredientes (Custo Receita)
    let custoReceita = 0;
    const linhas = document.querySelectorAll('#precif-ingredientes-body tr');

    linhas.forEach(linha => {
        const selectIng = linha.querySelector('.select-ingrediente-id');
        const inputQtd = linha.querySelector('.input-ingrediente-qtd');
        const selectUn = linha.querySelector('.select-ingrediente-un');

        if (selectIng && inputQtd) {
            const ingId = parseInt(selectIng.value);
            const qtd = parseFloat(inputQtd.value) || 0;
            const un = selectUn ? selectUn.value : 'g';

            const ingObj = INGREDIENTES.find(i => i.id === ingId);
            if (ingObj) {
                const qtdConv = converterUnidade(qtd, un, ingObj.unidade);
                const custoTotalLinha = qtdConv * ingObj.custoUnitario;

                const elUnit = linha.querySelector('.val-c-unit');
                const elTot = linha.querySelector('.val-c-total');
                if (elUnit) elUnit.innerText = `R$ ${ingObj.custoUnitario.toFixed(4)}`;
                if (elTot) elTot.innerHTML = `<strong>R$ ${custoTotalLinha.toFixed(2)}</strong>`;

                custoReceita += custoTotalLinha;
            }
        } else if (linha.classList.contains('linha-emb-precif')) {
            const inputCusto = linha.querySelector('.input-emb-custo');
            const c = parseFloat(inputCusto ? inputCusto.value : 0) || 0;
            const elTotEmb = linha.querySelector('.val-c-total');
            if (elTotEmb) elTotEmb.innerHTML = `<strong>R$ ${c.toFixed(2)}</strong>`;
            custoReceita += c;
        }
    });

    // 2. Percentual de Perda do Produto
    const perdaPct = (parseFloat(document.getElementById('precif-perda-produto').value) || 0) / 100;
    const custoComPerda = custoReceita * (1 + perdaPct);

    // 3. Obter Parâmetros das Configurações Gerais
    const markupIdeal = calcularMarkupIdeal();
    const custoFixoPorPedido = calcularCustoFixoPorPedido();
    const impostoPct = (parseFloat(CONFIGURACOES.impostoPct) || 4.0) / 100;

    // 4. Preço Sugerido Base (Balcão)
    const precoSugeridoBalcao = custoComPerda * markupIdeal;

    // Atualizar UI de Resumo Custo
    document.getElementById('precif-val-custo-receita').innerText = `R$ ${custoReceita.toFixed(2)}`;
    document.getElementById('precif-val-custo-com-perda').innerText = `R$ ${custoComPerda.toFixed(2)}`;
    document.getElementById('precif-val-markup-ideal').innerText = `${markupIdeal.toFixed(2)}x`;
    document.getElementById('precif-val-preco-sugerido-balcao').innerText = `R$ ${precoSugeridoBalcao.toFixed(2)}`;

    // 5. Cálculos para Cada Plataforma de Delivery
    const plataformas = [
        { id: 'balcao', taxaPct: 0, inputEl: 'plat-praticado-balcao', sugEl: 'plat-sugerido-balcao', lucroEl: 'plat-lucro-balcao', cmvEl: 'plat-cmv-balcao' },
        { id: 'ifood', taxaPct: CONFIGURACOES.taxaIfoodPct || 22.0, inputEl: 'plat-praticado-ifood', sugEl: 'plat-sugerido-ifood', lucroEl: 'plat-lucro-ifood', cmvEl: 'plat-cmv-ifood' },
        { id: 'brendi', taxaPct: CONFIGURACOES.taxaBrendiPct || 5.0, inputEl: 'plat-praticado-brendi', sugEl: 'plat-sugerido-brendi', lucroEl: 'plat-lucro-brendi', cmvEl: 'plat-cmv-brendi' },
        { id: '99food', taxaPct: CONFIGURACOES.taxa99FoodPct || 12.0, inputEl: 'plat-praticado-99food', sugEl: 'plat-sugerido-99food', lucroEl: 'plat-lucro-99food', cmvEl: 'plat-cmv-99food' },
        { id: 'outra', taxaPct: CONFIGURACOES.taxaOutraPct || 10.0, inputEl: 'plat-praticado-outra', sugEl: 'plat-sugerido-outra', lucroEl: 'plat-lucro-outra', cmvEl: 'plat-cmv-outra' }
    ];

    plataformas.forEach(plat => {
        const taxaDec = plat.taxaPct / 100;

        const elTaxaPct = document.getElementById(`plat-taxa-${plat.id}-pct`);
        if (elTaxaPct) elTaxaPct.innerText = `${Number(plat.taxaPct).toFixed(2)}%`;

        const precoSugeridoPlat = taxaDec < 1 ? precoSugeridoBalcao / (1 - taxaDec) : precoSugeridoBalcao;
        
        const elSug = document.getElementById(plat.sugEl);
        if (elSug) elSug.innerText = `R$ ${precoSugeridoPlat.toFixed(2)}`;

        const inputPlatPraticado = document.getElementById(plat.inputEl);
        const precoPraticadoInput = parseFloat(inputPlatPraticado ? inputPlatPraticado.value : 0) || 0;
        const precoCobrado = precoPraticadoInput > 0 ? precoPraticadoInput : prod.preco;

        let lucroLiquido = 0;
        let cmvPct = 0;

        if (precoCobrado > 0) {
            const taxaAppValor = precoCobrado * taxaDec;
            const impostoValor = precoCobrado * impostoPct;
            lucroLiquido = precoCobrado - custoComPerda - taxaAppValor - impostoValor - custoFixoPorPedido;
            cmvPct = (custoComPerda / precoCobrado) * 100;
        }

        const elLucro = document.getElementById(plat.lucroEl);
        if (elLucro) {
            elLucro.innerHTML = `<strong>R$ ${lucroLiquido.toFixed(2)}</strong>`;
            elLucro.style.color = lucroLiquido > 0 ? 'var(--verde-sucesso)' : 'var(--vermelho-erro)';
        }

        const elCmv = document.getElementById(plat.cmvEl);
        if (elCmv) elCmv.innerText = `${cmvPct.toFixed(1)}%`;
    });
}

function salvarCategoriaProdutoAtual(categoria) {
    const select = document.getElementById('select-produto-precificacao');
    if (!select || !select.value) return;

    const codigoProd = select.value;
    const prod = PRODUTOS.find(p => p.codigo === codigoProd);
    if (prod) {
        prod.categoria = categoria;
        localStorage.setItem('produtos_trcodara', JSON.stringify(PRODUTOS));
    }
}

function salvarPerdaProdutoAtual(perda) {
    const select = document.getElementById('select-produto-precificacao');
    if (!select || !select.value) return;

    const codigoProd = select.value;
    const prod = PRODUTOS.find(p => p.codigo === codigoProd);
    if (prod) {
        prod.perdaPct = parseFloat(perda) || 0;
        localStorage.setItem('produtos_trcodara', JSON.stringify(PRODUTOS));
        recalcularPrecificacaoTotal();
    }
}

function salvarPrecificacaoProdutoAtual() {
    const select = document.getElementById('select-produto-precificacao');
    if (!select || !select.value) return;

    const codigoProd = select.value;
    const prod = PRODUTOS.find(p => p.codigo === codigoProd);
    if (!prod) return;

    const precoBalcao = parseFloat(document.getElementById('plat-praticado-balcao').value) || 0;
    if (precoBalcao > 0) {
        prod.preco = precoBalcao;
    }

    // Salvar Ficha Técnica de Ingredientes atualizada
    let ingredientes = [];
    document.querySelectorAll('#precif-ingredientes-body tr').forEach(linha => {
        const selectIng = linha.querySelector('.select-ingrediente-id');
        const inputQtd = linha.querySelector('.input-ingrediente-qtd');
        const selectUn = linha.querySelector('.select-ingrediente-un');

        if (selectIng && inputQtd) {
            const ingId = parseInt(selectIng.value);
            const qtd = parseFloat(inputQtd.value) || 0;
            const un = selectUn ? selectUn.value : 'g';
            if (ingId && qtd > 0) {
                ingredientes.push({ ingredienteId: ingId, quantidade: qtd, unidade: un });
            }
        }
    });

    let embalagens = [];
    document.querySelectorAll('#precif-ingredientes-body tr.linha-emb-precif').forEach(linha => {
        const nomeEmb = (linha.querySelector('.input-emb-nome') || {}).value || '';
        const custoEmb = parseFloat((linha.querySelector('.input-emb-custo') || {}).value) || 0;
        if (nomeEmb.trim() !== '' || custoEmb > 0) {
            embalagens.push({ nome: nomeEmb.trim(), custo: custoEmb });
        }
    });

    FICHAS_TECNICAS[codigoProd] = { ingredientes, embalagens };

    localStorage.setItem('produtos_trcodara', JSON.stringify(PRODUTOS));
    localStorage.setItem('fichas_trcodara', JSON.stringify(FICHAS_TECNICAS));
    mostrarToast(`Precificação do produto [${prod.nome}] salva com sucesso!`);
}

// ==========================================================================
// 🚀 MÓDULO SIMULADOR IFOOD
// ==========================================================================
function executarSimulacaoiFood() {
    const cupomPct = (parseFloat(document.getElementById('simular-cupom-pct').value) || 20) / 100;
    const taxaIfoodPct = (parseFloat(document.getElementById('simular-taxa-ifood').value) || 22) / 100;
    const tbody = document.getElementById('tabela-simulador-body');

    if (!tbody) return;
    tbody.innerHTML = '';

    PRODUTOS.forEach(prod => {
        const resFicha = calcularCustoFichaTecnica(prod.codigo);
        const custoTotal = resFicha.custoTotal;
        const precoBase = prod.preco;

        const precoCupom = precoBase / (1 - cupomPct);
        const precoCampanhaFixo = precoBase + (5 / (1 - taxaIfoodPct));

        const lucroCupom = (precoCupom * (1 - cupomPct)) - (precoCupom * (1 - cupomPct) * taxaIfoodPct) - custoTotal;
        const lucroCampanha = precoCampanhaFixo - (precoCampanhaFixo * taxaIfoodPct) - 5 - custoTotal;

        let avaliacao = "🔴 Revise os preços";
        if (lucroCupom > 0 && lucroCampanha > 0) avaliacao = "✅ Vale a pena!";
        else if (lucroCupom > 0) avaliacao = "🏷️ Cupom ok";
        else if (lucroCampanha > 0) avaliacao = "🚀 Camp. ok";

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${prod.nome}</strong></td>
            <td>R$ ${precoBase.toFixed(2)}</td>
            <td>R$ ${precoCupom.toFixed(2)}</td>
            <td>R$ ${precoCampanhaFixo.toFixed(2)}</td>
            <td style="color:${lucroCupom > 0 ? '#30d158':'#ff453a'}">R$ ${lucroCupom.toFixed(2)}</td>
            <td style="color:${lucroCampanha > 0 ? '#30d158':'#ff453a'}">R$ ${lucroCampanha.toFixed(2)}</td>
            <td><strong>${avaliacao}</strong></td>
        `;
        tbody.appendChild(tr);
    });
}

// ==========================================================================
// 💸 MÓDULO DESPESAS
// ==========================================================================
function abrirModalDespesa() {
    document.getElementById('form-despesa').reset();
    document.getElementById('modal-despesa').classList.remove('hidden');
}

function salvarDespesa(e) {
    e.preventDefault();
    const descricao = document.getElementById('desp-descricao').value.trim();
    const valor = parseFloat(document.getElementById('desp-valor').value) || 0;
    const categoria = document.getElementById('desp-categoria').value;
    const pagamento = document.getElementById('desp-pagamento').value;

    const novaDespesa = {
        id: Date.now(),
        data: new Date().toLocaleDateString('pt-BR'),
        dataMilisegundos: Date.now(),
        descricao, valor, categoria, pagamento
    };

    DESPESAS.unshift(novaDespesa);
    localStorage.setItem('despesas_trcodara', JSON.stringify(DESPESAS));

    CAIXA_MOVIMENTACOES.unshift({
        id: Date.now(),
        data: new Date().toLocaleDateString('pt-BR'),
        dataMilisegundos: Date.now(),
        tipo: 'Saída',
        descricao: `[Despesa] ${descricao}`,
        pagamento, valor
    });
    localStorage.setItem('caixa_mov_trcodara', JSON.stringify(CAIXA_MOVIMENTACOES));

    renderizarTabelaDespesas();
    renderizarTabelaCaixa();
    fecharModal('modal-despesa');
    mostrarToast("Despesa registrada e lançada no Caixa!");
}

function renderizarTabelaDespesas() {
    const tbody = document.getElementById('tabela-despesas-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    DESPESAS.forEach(d => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${d.data}</td>
            <td><strong>${d.descricao}</strong></td>
            <td>${d.categoria}</td>
            <td>${d.pagamento}</td>
            <td style="color:var(--vermelho-erro)">R$ ${d.valor.toFixed(2)}</td>
            <td>-</td>
            <td><button class="btn-remover" onclick="excluirDespesa(${d.id})">🗑️</button></td>
        `;
        tbody.appendChild(tr);
    });
}

function excluirDespesa(id) {
    if (confirm("Deseja excluir esta despesa?")) {
        DESPESAS = DESPESAS.filter(d => d.id !== id);
        localStorage.setItem('despesas_trcodara', JSON.stringify(DESPESAS));
        renderizarTabelaDespesas();
        mostrarToast("Despesa excluída.", "alerta");
    }
}

// ==========================================================================
// 💰 MÓDULO FLUXO DE CAIXA
// ==========================================================================
function salvarSaldoInicialCaixa() {
    const ipt = document.getElementById('caixa-saldo-inicial-ipt');
    if (!ipt) return;
    SALDO_INICIAL_CAIXA = parseFloat(ipt.value) || 0;
    localStorage.setItem('saldo_inicial_caixa_trcodara', SALDO_INICIAL_CAIXA.toString());
    renderizarTabelaCaixa();
    mostrarToast("Saldo Inicial do Caixa atualizado!");
}

function abrirModalEntradaCaixa() {
    document.getElementById('form-entrada-caixa').reset();
    document.getElementById('modal-entrada-caixa').classList.remove('hidden');
}

function salvarEntradaCaixa(e) {
    e.preventDefault();
    const descricao = document.getElementById('ent-descricao').value.trim();
    const valor = parseFloat(document.getElementById('ent-valor').value) || 0;
    const pagamento = document.getElementById('ent-pagamento').value;

    CAIXA_MOVIMENTACOES.unshift({
        id: Date.now(),
        data: new Date().toLocaleDateString('pt-BR'),
        dataMilisegundos: Date.now(),
        tipo: 'Entrada',
        descricao: `[Suprimento] ${descricao}`,
        pagamento, valor
    });
    localStorage.setItem('caixa_mov_trcodara', JSON.stringify(CAIXA_MOVIMENTACOES));

    renderizarTabelaCaixa();
    fecharModal('modal-entrada-caixa');
    mostrarToast("Entrada registrada no Caixa!");
}

function renderizarTabelaCaixa() {
    const tbody = document.getElementById('tabela-caixa-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    let entradas = 0;
    let saidas = 0;

    CAIXA_MOVIMENTACOES.filter(c => !c.fechado).forEach(c => {
        if (c.tipo === 'Entrada') entradas += c.valor;
        else saidas += c.valor;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${c.data}</td>
            <td><span class="premium-badge-plan" style="${c.tipo==='Entrada'?'background:rgba(48,209,88,0.1); border-color:var(--verde-sucesso); color:var(--verde-sucesso);':'background:rgba(255,69,58,0.1); border-color:var(--vermelho-erro); color:var(--vermelho-erro);'}">${c.tipo}</span></td>
            <td><strong>${c.descricao}</strong></td>
            <td>${c.pagamento}</td>
            <td style="color:${c.tipo==='Entrada'?'#30d158':'#ff453a'}">R$ ${c.valor.toFixed(2)}</td>
        `;
        tbody.appendChild(tr);
    });

    const saldoAtual = SALDO_INICIAL_CAIXA + entradas - saidas;

    const iptSaldoIni = document.getElementById('caixa-saldo-inicial-ipt');
    if (iptSaldoIni) iptSaldoIni.value = SALDO_INICIAL_CAIXA.toFixed(2);

    document.getElementById('caixa-entradas-val').innerText = `R$ ${entradas.toFixed(2)}`;
    document.getElementById('caixa-saidas-val').innerText = `R$ ${saidas.toFixed(2)}`;
    document.getElementById('caixa-saldo-val').innerText = `R$ ${saldoAtual.toFixed(2)}`;
}

// ==========================================================================
// 📉 HELPERS DE GRÁFICOS (Chart.js local, funciona offline)
// ==========================================================================
function criarGrafico(canvasId, config) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined') return null;
    return new Chart(canvas.getContext('2d'), config);
}

function opcoesGraficoEscuro(mostrarLegenda = false) {
    return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: mostrarLegenda, labels: { color: '#9aa1b5' } } },
        scales: {
            x: { ticks: { color: '#6f7688' }, grid: { color: 'rgba(255,255,255,0.04)' } },
            y: { ticks: { color: '#6f7688' }, grid: { color: 'rgba(255,255,255,0.04)' }, beginAtZero: true }
        }
    };
}

// Soma os valores de cada um dos últimos N dias (inclui hoje)
function agruparVendasPorDia(lista, dias) {
    const labels = [], valores = [];
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    for (let i = dias - 1; i >= 0; i--) {
        const ini = new Date(hoje); ini.setDate(hoje.getDate() - i);
        const fim = new Date(ini); fim.setDate(ini.getDate() + 1);
        const total = lista
            .filter(v => v.dataMilisegundos && v.dataMilisegundos >= ini.getTime() && v.dataMilisegundos < fim.getTime())
            .reduce((s, v) => s + (v.total || 0), 0);
        labels.push(ini.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }));
        valores.push(total);
    }
    return { labels, valores };
}

// ==========================================================================
// 📊 DASHBOARD REAL
// ==========================================================================
function atualizarDashboardReal() {
    const filtro = document.getElementById('dash-filtro-periodo') ? document.getElementById('dash-filtro-periodo').value : '30dias';
    let limiteMilis = 0;

    if (filtro === 'hoje') limiteMilis = new Date().setHours(0,0,0,0);
    else if (filtro === '7dias') limiteMilis = Date.now() - (7 * 24 * 60 * 60 * 1000);
    else if (filtro === '30dias') limiteMilis = Date.now() - (30 * 24 * 60 * 60 * 1000);

    const vendasFiltradas = historicoVendas.filter(v => filtro === 'tudo' || (v.dataMilisegundos && v.dataMilisegundos >= limiteMilis));
    const despesasFiltradas = DESPESAS.filter(d => filtro === 'tudo' || (d.dataMilisegundos && d.dataMilisegundos >= limiteMilis));

    const faturamento = vendasFiltradas.reduce((acc, v) => acc + v.total, 0);
    const despesas = despesasFiltradas.reduce((acc, d) => acc + d.valor, 0);
    const lucro = faturamento - despesas;
    const margem = faturamento > 0 ? ((lucro / faturamento) * 100).toFixed(1) : '0.0';
    const ticket = vendasFiltradas.length > 0 ? (faturamento / vendasFiltradas.length).toFixed(2) : '0.00';

    document.getElementById('real-dash-faturamento').innerText = `R$ ${faturamento.toFixed(2)}`;
    document.getElementById('real-dash-despesas').innerText = `R$ ${despesas.toFixed(2)}`;
    document.getElementById('real-dash-lucro').innerText = `R$ ${lucro.toFixed(2)}`;
    document.getElementById('real-dash-margem').innerText = `${margem}%`;
    document.getElementById('real-dash-ticket').innerText = `R$ ${ticket}`;

    // Evolução diária: faturamento x despesas x lucro
    const diasGrafico = filtro === '7dias' || filtro === 'hoje' ? 7 : 30;
    const serieFat = agruparVendasPorDia(historicoVendas, diasGrafico);
    const serieDesp = agruparVendasPorDia(DESPESAS.map(d => ({ total: d.valor, dataMilisegundos: d.dataMilisegundos })), diasGrafico);
    if (ChartEvolucaoRealInstancia) ChartEvolucaoRealInstancia.destroy();
    ChartEvolucaoRealInstancia = criarGrafico('graficoEvolucaoReal', {
        type: 'line',
        data: {
            labels: serieFat.labels,
            datasets: [
                { label: 'Faturamento', data: serieFat.valores, borderColor: '#0088ff', backgroundColor: 'rgba(0,136,255,0.1)', fill: true, tension: 0.3 },
                { label: 'Despesas', data: serieDesp.valores, borderColor: '#ff453a', backgroundColor: 'rgba(255,69,58,0.05)', fill: false, tension: 0.3 },
                { label: 'Lucro', data: serieFat.valores.map((v, i) => v - serieDesp.valores[i]), borderColor: '#30d158', fill: false, tension: 0.3 }
            ]
        },
        options: opcoesGraficoEscuro(true)
    });

    const totalCustosFixos = calcularTotalCustosFixos();
    const boxAlerta = document.getElementById('box-alerta-saude-financeira');
    if (boxAlerta) {
        if (totalCustosFixos === 0) {
            boxAlerta.innerHTML = `⚠️ <strong>Preencha seus Custos Fixos em Configurações</strong> para ver a análise de saúde financeira do delivery.`;
        } else {
            const pctFixos = faturamento > 0 ? (totalCustosFixos / faturamento) * 100 : 0;
            if (pctFixos > 40) {
                boxAlerta.innerHTML = `🔴 <strong>ATENÇÃO:</strong> Custos fixos representam <strong>${pctFixos.toFixed(1)}%</strong> do faturamento. A regra recomendada é abaixo de 25%. Revise seus custos nas Configurações!`;
            } else if (pctFixos > 25) {
                boxAlerta.innerHTML = `🟡 <strong>ATENÇÃO:</strong> Custos fixos entre 25-40% (<strong>${pctFixos.toFixed(1)}%</strong>). Há espaço para otimização do faturamento.`;
            } else {
                boxAlerta.innerHTML = `🟢 <strong>ÓTIMO ESTADO:</strong> Custos fixos abaixo de 25% (<strong>${pctFixos.toFixed(1)}%</strong>). Seu delivery apresenta alta saúde financeira!`;
            }
        }
    }
}

// ==========================================================================
// 📈 VENDAS & FECHAMENTO DE CAIXA
// ==========================================================================
function renderizarTabelaVendas() {
    const filtro = document.getElementById('filtro-vendas-periodo') ? document.getElementById('filtro-vendas-periodo').value : 'hoje';
    let limiteMilis = 0;

    if (filtro === 'hoje') limiteMilis = new Date().setHours(0,0,0,0);
    else if (filtro === '7dias') limiteMilis = Date.now() - (7 * 24 * 60 * 60 * 1000);
    else if (filtro === '30dias') limiteMilis = Date.now() - (30 * 24 * 60 * 60 * 1000);

    const filtradas = historicoVendas.filter(v => filtro === 'tudo' || (v.dataMilisegundos && v.dataMilisegundos >= limiteMilis));
    const totalAcumulado = filtradas.reduce((acc, v) => acc + v.total, 0);

    document.getElementById('vendas-kpi-total').innerText = `R$ ${totalAcumulado.toFixed(2)}`;
    document.getElementById('vendas-kpi-qtd').innerText = filtradas.length;
    document.getElementById('vendas-kpi-ticket').innerText = `R$ ${(filtradas.length > 0 ? totalAcumulado / filtradas.length : 0).toFixed(2)}`;

    renderHistoricosGerais();
}

function exportarEFecharCaixa() {
    const vendasTurno = vendasDoTurnoAtual();
    if (vendasTurno.length === 0) { mostrarToast("Nenhuma venda para fechar no turno atual!", "alerta"); return; }

    let nomeOperador = "Caixa Principal";
    if (USUARIOS.length > 0) {
        let lista = USUARIOS.map((u, i) => `${i + 1} - ${u.nome}`).join('\n');
        let escolha = prompt(`Selecione o Operador para Fechamento:\n${lista}`);
        let idx = parseInt(escolha) - 1;
        if (!isNaN(idx) && USUARIOS[idx]) nomeOperador = USUARIOS[idx].nome;
    }

    if (!confirm(`Deseja fechar o caixa do turno atual de ${nomeOperador}?`)) return;

    const fechamento = {
        dataFechamento: new Date().toLocaleDateString('pt-BR'),
        milisegundosFechamento: Date.now(),
        operador: nomeOperador,
        vendasDoTurno: vendasTurno.map(v => ({ ...v })),
        totalFaturado: vendasTurno.reduce((sum, v) => sum + v.total, 0)
    };

    // Fluxo de caixa: o saldo final do turno vira o saldo inicial do próximo
    const movsAbertos = CAIXA_MOVIMENTACOES.filter(m => !m.fechado);
    const entradasTurno = movsAbertos.filter(m => m.tipo === 'Entrada').reduce((s, m) => s + m.valor, 0);
    const saidasTurno = movsAbertos.filter(m => m.tipo !== 'Entrada').reduce((s, m) => s + m.valor, 0);
    fechamento.saldoInicial = SALDO_INICIAL_CAIXA;
    fechamento.saldoFinal = SALDO_INICIAL_CAIXA + entradasTurno - saidasTurno;

    caixasFechadosAnteriores.unshift(fechamento);
    localStorage.setItem('caixasFechadosAnteriores', JSON.stringify(caixasFechadosAnteriores));

    const chaveAtiva = localStorage.getItem('trcodara_chave_ativa');
    if (chaveAtiva && CONFIG_CLIENTES[chaveAtiva]) {
        fetch(CONFIG_CLIENTES[chaveAtiva].urlPlanilha, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(fechamento)
        }).catch(() => {});
    }

    // Marca as vendas como fechadas (NÃO apaga: Dashboard e Relatórios mantêm o histórico)
    historicoVendas.forEach(v => { if (!v.fechado) { v.fechado = true; v.fechamentoMilisegundos = fechamento.milisegundosFechamento; } });
    localStorage.setItem('historicoVendas', JSON.stringify(historicoVendas));

    movsAbertos.forEach(m => { m.fechado = true; });
    SALDO_INICIAL_CAIXA = fechamento.saldoFinal;
    localStorage.setItem('caixa_mov_trcodara', JSON.stringify(CAIXA_MOVIMENTACOES));
    localStorage.setItem('saldo_inicial_caixa_trcodara', SALDO_INICIAL_CAIXA.toString());

    renderHistoricosGerais();
    renderizarTabelaCaixa();
    atualizarFaturamentoDoDia();
    mostrarToast(`Caixa fechado com sucesso! 🔒`);
}

// ==========================================================================
// 📋 FIADOS / PENDENTES
// ==========================================================================
function renderizarPendentes() {
    if (!divListaPendentes) return;
    divListaPendentes.innerHTML = '';
    if (vendasPendentes.length === 0) {
        divListaPendentes.innerHTML = '<p style="color: var(--texto-mutado);">Nenhum fiado em aberto. 🙌</p>';
        return;
    }
    vendasPendentes.forEach((venda, index) => {
        const card = document.createElement('div');
        card.className = 'card-cliente-pendente';
        let itensStr = venda.itens.map(i => `${i.quantidade}x ${i.nome}`).join('<br>');
        card.innerHTML = `
            <div>
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <div style="font-weight:700; color:#fff;">👤 ${venda.cliente}</div>
                    <button class="btn-remover" onclick="excluirDividaToda(${index})">🗑️</button>
                </div>
                <div style="font-size:11px; color:var(--texto-mutado); margin-bottom:8px;">${venda.dataHora}</div>
                <div style="font-size:12px; color:var(--texto-mutado); background:rgba(0,0,0,0.2); padding:8px; border-radius:6px;">${itensStr}</div>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:12px;">
                <div style="font-size:18px; font-weight:800; color:var(--laranja-alerta)">R$ ${venda.total.toFixed(2)}</div>
                <button class="saas-btn-primary" onclick="abrirModalBaixa(${index})">💸 Dar Baixa</button>
            </div>
        `;
        divListaPendentes.appendChild(card);
    });
}

function abrirModalBaixa(index) {
    indexBaixaSelecionado = index;
    const v = vendasPendentes[index];
    document.getElementById('modal-baixa-info').innerText = `Receber R$ ${v.total.toFixed(2)} de ${v.cliente}`;
    document.getElementById('modal-baixa-pendente').classList.remove('hidden');
}

function fecharModalBaixa() {
    document.getElementById('modal-baixa-pendente').classList.add('hidden');
}

function processarBaixaReal(pagamento) {
    if (indexBaixaSelecionado === null) return;
    const v = vendasPendentes[indexBaixaSelecionado];
    v.formaPagamento = pagamento;
    v.dataHora = new Date().toLocaleString('pt-BR');
    v.dataMilisegundos = Date.now();

    vendasPendentes.splice(indexBaixaSelecionado, 1);
    localStorage.setItem('vendasPendentes', JSON.stringify(vendasPendentes));

    historicoVendas.unshift(v);
    localStorage.setItem('historicoVendas', JSON.stringify(historicoVendas));

    CAIXA_MOVIMENTACOES.unshift({
        id: Date.now(),
        data: new Date().toLocaleString('pt-BR'),
        dataMilisegundos: Date.now(),
        tipo: 'Entrada',
        descricao: `Baixa Fiado: ${v.cliente}`,
        pagamento, valor: v.total
    });
    localStorage.setItem('caixa_mov_trcodara', JSON.stringify(CAIXA_MOVIMENTACOES));

    fecharModalBaixa();
    renderizarPendentes();
    renderHistoricosGerais();
    atualizarFaturamentoDoDia();
    mostrarToast(`Baixa concluída no fiado de ${v.cliente}!`);
}

function excluirDividaToda(index) {
    if (confirm("Deseja apagar esta pendência?")) {
        vendasPendentes.splice(index, 1);
        localStorage.setItem('vendasPendentes', JSON.stringify(vendasPendentes));
        renderizarPendentes();
        mostrarToast("Fiado removido.", "alerta");
    }
}

// ==========================================================================
// ⚙️ CONFIGURAÇÕES
// ==========================================================================
function carregarConfiguracoesGerais() {
    const c = CONFIGURACOES;
    if (document.getElementById('cfg-pro-labore')) document.getElementById('cfg-pro-labore').value = c.proLabore || 0;
    if (document.getElementById('cfg-aluguel')) document.getElementById('cfg-aluguel').value = c.aluguel || 0;
    if (document.getElementById('cfg-agua')) document.getElementById('cfg-agua').value = c.agua || 0;
    if (document.getElementById('cfg-luz')) document.getElementById('cfg-luz').value = c.luz || 0;
    if (document.getElementById('cfg-gas')) document.getElementById('cfg-gas').value = c.gas || 0;
    if (document.getElementById('cfg-funcionarios')) document.getElementById('cfg-funcionarios').value = c.funcionarios || 0;
    if (document.getElementById('cfg-encargos')) document.getElementById('cfg-encargos').value = c.encargos || 0;
    if (document.getElementById('cfg-provisoes')) document.getElementById('cfg-provisoes').value = c.provisoes || 0;
    if (document.getElementById('cfg-transporte')) document.getElementById('cfg-transporte').value = c.transporte || 0;
    if (document.getElementById('cfg-sistema')) document.getElementById('cfg-sistema').value = c.sistema || 0;
    if (document.getElementById('cfg-marketing')) document.getElementById('cfg-marketing').value = c.marketing || 0;
    if (document.getElementById('cfg-contabilidade')) document.getElementById('cfg-contabilidade').value = c.contabilidade || 0;

    if (document.getElementById('cfg-taxa-cartao')) document.getElementById('cfg-taxa-cartao').value = c.taxaCartaoPct || 3.95;
    if (document.getElementById('cfg-imposto')) document.getElementById('cfg-imposto').value = c.impostoPct || 4.0;
    if (document.getElementById('cfg-lucro-desejado')) document.getElementById('cfg-lucro-desejado').value = c.lucroDesejadoPct || 18.0;
    if (document.getElementById('cfg-estimativa-pedidos')) document.getElementById('cfg-estimativa-pedidos').value = c.estimativaPedidosMes || 200;

    if (document.getElementById('cfg-taxa-ifood')) document.getElementById('cfg-taxa-ifood').value = c.taxaIfoodPct || 22.0;
    if (document.getElementById('cfg-taxa-brendi')) document.getElementById('cfg-taxa-brendi').value = c.taxaBrendiPct || 5.0;
    if (document.getElementById('cfg-taxa-99food')) document.getElementById('cfg-taxa-99food').value = c.taxa99FoodPct || 12.0;
    if (document.getElementById('cfg-taxa-outra')) document.getElementById('cfg-taxa-outra').value = c.taxaOutraPct || 10.0;
}

function salvarConfiguracoesGerais() {
    CONFIGURACOES.proLabore = parseFloat(document.getElementById('cfg-pro-labore').value) || 0;
    CONFIGURACOES.aluguel = parseFloat(document.getElementById('cfg-aluguel').value) || 0;
    CONFIGURACOES.agua = parseFloat(document.getElementById('cfg-agua').value) || 0;
    CONFIGURACOES.luz = parseFloat(document.getElementById('cfg-luz').value) || 0;
    CONFIGURACOES.gas = parseFloat(document.getElementById('cfg-gas').value) || 0;
    CONFIGURACOES.funcionarios = parseFloat(document.getElementById('cfg-funcionarios').value) || 0;
    CONFIGURACOES.encargos = parseFloat(document.getElementById('cfg-encargos').value) || 0;
    CONFIGURACOES.provisoes = parseFloat(document.getElementById('cfg-provisoes').value) || 0;
    CONFIGURACOES.transporte = parseFloat(document.getElementById('cfg-transporte').value) || 0;
    CONFIGURACOES.sistema = parseFloat(document.getElementById('cfg-sistema').value) || 0;
    CONFIGURACOES.marketing = parseFloat(document.getElementById('cfg-marketing').value) || 0;
    CONFIGURACOES.contabilidade = parseFloat(document.getElementById('cfg-contabilidade').value) || 0;

    CONFIGURACOES.taxaCartaoPct = parseFloat(document.getElementById('cfg-taxa-cartao').value) || 3.95;
    CONFIGURACOES.impostoPct = parseFloat(document.getElementById('cfg-imposto').value) || 4.0;
    CONFIGURACOES.lucroDesejadoPct = parseFloat(document.getElementById('cfg-lucro-desejado').value) || 18.0;
    CONFIGURACOES.estimativaPedidosMes = parseInt(document.getElementById('cfg-estimativa-pedidos').value) || 200;

    CONFIGURACOES.taxaIfoodPct = parseFloat(document.getElementById('cfg-taxa-ifood').value) || 22.0;
    CONFIGURACOES.taxaBrendiPct = parseFloat(document.getElementById('cfg-taxa-brendi').value) || 5.0;
    CONFIGURACOES.taxa99FoodPct = parseFloat(document.getElementById('cfg-taxa-99food').value) || 12.0;
    CONFIGURACOES.taxaOutraPct = parseFloat(document.getElementById('cfg-taxa-outra').value) || 10.0;

    localStorage.setItem('configuracoes_trcodara', JSON.stringify(CONFIGURACOES));
    recalcularPrecificacaoTotal();
}

function renderizarUsuarios() {
    if (!tabelaUsuariosBody) return;
    tabelaUsuariosBody.innerHTML = '';
    USUARIOS.forEach((u, idx) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>👤 ${u.nome}</strong></td>
            <td>${u.cargo}</td>
            <td><button class="btn-remover" onclick="excluirUsuario(${idx})">🗑️</button></td>
        `;
        tabelaUsuariosBody.appendChild(tr);
    });
}

function salvarUsuario(e) {
    e.preventDefault();
    const nome = document.getElementById('user-nome').value.trim();
    const cargo = document.getElementById('user-cargo').value.trim();
    if (nome) {
        USUARIOS.push({ nome, cargo });
        localStorage.setItem('usuarios_trcodara', JSON.stringify(USUARIOS));
        document.getElementById('form-usuario').reset();
        renderizarUsuarios();
        mostrarToast(`Funcionário [${nome}] salvo!`);
    }
}

function excluirUsuario(idx) {
    USUARIOS.splice(idx, 1);
    localStorage.setItem('usuarios_trcodara', JSON.stringify(USUARIOS));
    renderizarUsuarios();
}

// ==========================================================================
// 📊 RELATÓRIOS & INTELIGÊNCIA AVANÇADA
// ==========================================================================
function renderizarDashboardMetricas() {
    const faturamento = historicoVendas.reduce((s, v) => s + v.total, 0);
    const qtdVendas = historicoVendas.length;
    const ticket = qtdVendas > 0 ? faturamento / qtdVendas : 0;

    if (document.getElementById('new-stat-faturamento')) document.getElementById('new-stat-faturamento').innerText = `R$ ${faturamento.toFixed(2)}`;
    if (document.getElementById('new-stat-vendas')) document.getElementById('new-stat-vendas').innerText = qtdVendas;
    if (document.getElementById('new-stat-ticket')) document.getElementById('new-stat-ticket').innerText = `R$ ${ticket.toFixed(2)}`;

    let mapProd = {};
    let totalItens = 0;
    historicoVendas.forEach(v => {
        v.itens.forEach(i => {
            mapProd[i.nome] = (mapProd[i.nome] || 0) + i.quantidade;
            totalItens += i.quantidade;
        });
    });

    if (document.getElementById('new-stat-itens')) document.getElementById('new-stat-itens').innerText = totalItens;
    if (document.getElementById('new-stat-clientes')) document.getElementById('new-stat-clientes').innerText = qtdVendas;

    const ranking = Object.keys(mapProd).map(k => ({ nome: k, qtd: mapProd[k] })).sort((a,b) => b.qtd - a.qtd);
    const containerRanking = document.getElementById('lista-produtos-ranking-visual');
    if (containerRanking) {
        containerRanking.innerHTML = '';
        ranking.slice(0, 5).forEach((p, idx) => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span class="item-position">${idx + 1}</span>
                <span class="item-thumb-ico">🍔</span>
                <span class="item-name">${p.nome}</span>
                <span class="item-qty-tag">${p.qtd} un.</span>
            `;
            containerRanking.appendChild(li);
        });
    }

    let mapPgto = { 'Dinheiro': 0, 'Pix': 0, 'Crédito': 0, 'Débito': 0, 'Pendente': 0 };
    historicoVendas.forEach(v => { if (mapPgto[v.formaPagamento] !== undefined) mapPgto[v.formaPagamento] += v.total; });

    if (ChartRoscaInstancia) ChartRoscaInstancia.destroy();
    ChartRoscaInstancia = criarGrafico('graficoFormasPagamento', {
        type: 'doughnut',
        data: {
            labels: ['Dinheiro', 'Pix', 'Crédito', 'Débito', 'Fiado'],
            datasets: [{
                data: [mapPgto['Dinheiro'], mapPgto['Pix'], mapPgto['Crédito'], mapPgto['Débito'], mapPgto['Pendente']],
                backgroundColor: ['#30d158', '#5ac8fa', '#0088ff', '#a55eaf', '#ff9f0a']
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, cutout: '70%' }
    });

    // ---- Faturamento dos últimos 7 dias (dados reais)
    const serie7 = agruparVendasPorDia(historicoVendas, 7);
    if (ChartInstancia) ChartInstancia.destroy();
    ChartInstancia = criarGrafico('graficoFaturamento', {
        type: 'line',
        data: {
            labels: serie7.labels,
            datasets: [{
                label: 'Faturamento (R$)',
                data: serie7.valores,
                borderColor: '#0088ff',
                backgroundColor: 'rgba(0,136,255,0.1)',
                fill: true,
                tension: 0.3
            }]
        },
        options: opcoesGraficoEscuro()
    });

    // ---- Faturamento por horário (dados reais)
    const porHora = new Array(24).fill(0);
    const vendasPorHora = new Array(24).fill(0);
    historicoVendas.forEach(v => {
        if (!v.dataMilisegundos) return;
        const h = new Date(v.dataMilisegundos).getHours();
        porHora[h] += v.total;
        vendasPorHora[h] += 1;
    });
    const labelsHora = porHora.map((_, h) => `${String(h).padStart(2, '0')}h`);

    if (ChartHorarioInstancia) ChartHorarioInstancia.destroy();
    ChartHorarioInstancia = criarGrafico('graficoHorario', {
        type: 'bar',
        data: {
            labels: labelsHora,
            datasets: [{ label: 'Faturamento (R$)', data: porHora, backgroundColor: 'rgba(0,136,255,0.6)', borderRadius: 4 }]
        },
        options: opcoesGraficoEscuro()
    });

    // ---- Horário de maior movimento (2h consecutivas com mais vendas)
    let melhorJanela = -1, melhorQtd = 0;
    for (let h = 0; h < 23; h++) {
        const soma = vendasPorHora[h] + vendasPorHora[h + 1];
        if (soma > melhorQtd) { melhorQtd = soma; melhorJanela = h; }
    }
    const elPico = document.getElementById('horario-pico-texto');
    if (elPico) elPico.innerText = melhorJanela >= 0 ? `${String(melhorJanela).padStart(2, '0')}:00 às ${String(melhorJanela + 2).padStart(2, '0')}:00` : 'Sem dados ainda';

    if (ChartMiniMovInstancia) ChartMiniMovInstancia.destroy();
    ChartMiniMovInstancia = criarGrafico('miniGraficoMovimento', {
        type: 'line',
        data: {
            labels: labelsHora,
            datasets: [{ data: vendasPorHora, borderColor: '#bf5af2', backgroundColor: 'rgba(191,90,242,0.1)', fill: true, tension: 0.4, pointRadius: 0 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { enabled: true } },
            scales: { x: { display: false }, y: { display: false } }
        }
    });

    const containerAI = document.getElementById('container-insights-ia');
    if (containerAI) {
        containerAI.innerHTML = `
            <li>💳 <strong>PIX e Dinheiro</strong> são as formas mais rápidas de liquidez no seu caixa.</li>
            <li>📊 <strong>Ticket Médio Atual:</strong> R$ ${ticket.toFixed(2)} por atendimento.</li>
            <li>🏆 <strong>Líder de Vendas:</strong> ${ranking.length > 0 ? ranking[0].nome : 'Nenhum item'}.</li>
        `;
    }
}

// ==========================================================================
// 🔄 ROTEAMENTO DE TELAS
// ==========================================================================
function alternarTela(nomeTela) {
    document.querySelectorAll('.tela-section').forEach(sec => sec.classList.add('hidden'));
    document.querySelectorAll('.menu button').forEach(btn => btn.classList.remove('active'));

    const targetSec = document.getElementById(`tela-${nomeTela}`);
    const targetBtn = document.getElementById(`btn-${nomeTela}`);

    if (targetSec) targetSec.classList.remove('hidden');
    if (targetBtn) targetBtn.classList.add('active');

    if (nomeTela === 'caixa') { setTimeout(() => { if (inputCodigo) inputCodigo.focus(); }, 100); }
    else if (nomeTela === 'vendas') renderizarTabelaVendas();
    else if (nomeTela === 'controle-caixa') renderizarTabelaCaixa();
    else if (nomeTela === 'ingredientes') renderizarTabelaIngredientes();
    else if (nomeTela === 'produtos') renderizarProdutosCadastrados();
    else if (nomeTela === 'ficha-tecnica') { popularSelectProdutosPrecificacao(); carregarFichaTecnicaProduto(); }
    else if (nomeTela === 'precificacao') { popularSelectProdutosPrecificacao(); if (PRODUTOS.length > 0) carregarPrecificacaoProduto(PRODUTOS[0].codigo); }
    else if (nomeTela === 'simulador') executarSimulacaoiFood();
    else if (nomeTela === 'despesas') renderizarTabelaDespesas();
    else if (nomeTela === 'dashboard') atualizarDashboardReal();
    else if (nomeTela === 'relatorios') renderizarDashboardMetricas();
    else if (nomeTela === 'configuracoes') { carregarConfiguracoesGerais(); renderizarUsuarios(); }
}

function fecharModalUpgrade() {
    document.getElementById('modal-upgrade').classList.add('hidden');
    alternarTela('caixa');
}

function renderHistoricosGerais() {
    if (!listaUltimasVendas || !divHistoricoGeral) return;
    listaUltimasVendas.innerHTML = '';
    const vendasTurno = vendasDoTurnoAtual();
    vendasTurno.slice(0, 3).forEach(venda => {
        const li = document.createElement('li');
        li.className = 'item-venda-lista';
        li.innerHTML = `<div><strong>Venda #${venda.id.toString().slice(-4)}</strong> [${venda.formaPagamento}]<br><small>${venda.dataHora}</small></div><span>R$ ${venda.total.toFixed(2)}</span>`;
        listaUltimasVendas.appendChild(li);
    });

    divHistoricoGeral.innerHTML = '';
    if (vendasTurno.length > 0) {
        vendasTurno.forEach(venda => {
            const divVenda = document.createElement('div');
            divVenda.style.padding = '12px';
            divVenda.style.borderBottom = '1px solid var(--prata-detalhes)';
            let itensStr = venda.itens.map(i => `${i.quantidade}x ${i.nome}`).join(', ');
            divVenda.innerHTML = `<div style="display:flex; justify-content:space-between;"><strong>${venda.dataHora} | ${venda.formaPagamento}</strong><strong>R$ ${venda.total.toFixed(2)}</strong></div><span style="font-size: 12px; color: var(--texto-mutado)">${itensStr}</span>`;
            divHistoricoGeral.appendChild(divVenda);
        });
    } else {
        divHistoricoGeral.innerHTML = '<p style="color: var(--texto-mutado)">Nenhuma venda realizada neste turno.</p>';
    }
}

// ==========================================================================
// 🚀 STARTUP DA APLICAÇÃO
// ==========================================================================
verificarStatusBloqueio();
renderHistoricosGerais();
renderizarProdutosCadastrados();
renderizarTabelaIngredientes();
renderizarPendentes();
renderizarUsuarios();
carregarConfiguracoesGerais();
atualizarFaturamentoDoDia();
popularSelectProdutosPrecificacao();
if (inputCodigo) inputCodigo.focus();

// ==========================================================================
// 📲 PWA: REGISTRO DO SERVICE WORKER
// ==========================================================================
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(err => console.error('SW falhou:', err));
    });
}
