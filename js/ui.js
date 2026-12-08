import { iniciarContagemLogado } from "./auth.js"
import { ordenarComprasClientes } from "./relatorios.js"
import { alternarTema, atualizarStatusCompra, criarAdministrador, criarCarrinho, criarCarrinhoVisitante, definirProdutos, deletarConta, deslogar, getCarrinhoCliente, getCompraPorId, getProdutos, getTimerLogin, getToast, getUsuarioLogado, obterVendasPorPeriodo, removeTimerLogin, removeToast, resetarTempoLogin, salvarMensagemContato, salvarToast, setTema } from "./storage.js"
import { formatarMoeda, getValorTotal } from "./utils.js"

export async function protecaoLogin(){
    await criarAdministrador()
    configurarAreaContato()
    
    setTema()
    const btnTema = document.querySelector("#btn-tema")
    btnTema.addEventListener('click', () => {
        alternarTema(btnTema)
    })

    const linkCadastro = document.querySelector("#link-cadastro")
    const linkLogin = document.querySelector("#link-login")
    const linkPerfil = document.querySelector("#link-perfil")
    const linkLoja = document.querySelector("#link-loja")
    const linkRelatorios = document.querySelector("#link-relatorios")
    const olaCliente = document.querySelector("#ola-cliente")
    const sairDaConta = document.querySelector("#sair-da-conta")
    linkRelatorios.style.display = "none"
    resetarTempoLogin()
    iniciarContagemLogado(getTimerLogin())
    if (!getUsuarioLogado()){
        linkPerfil.style.display = "none"
        sairDaConta.style.display = "none"
    } else {
        sairDaConta.addEventListener("click", () =>{
            deslogar()
            window.location.href = "index.html"
        })
        olaCliente.style.visibility = "visible"
        olaCliente.innerText = "Olá " + getUsuarioLogado().nome.trim().split(/\s+/)[0]
        if(getUsuarioLogado().perfil === "administrador"){
            linkRelatorios.style.display = ""
        }
        linkLogin.style.display = "none"
        linkCadastro.style.display = "none"
    } 

}
export function botãoDeletar(){
    const botaoDeletarConta = document.querySelector("#botao-deletar-conta")
    const dialogoDeletarConta = document.querySelector("#dialogo-deletar-conta")
    const botaoConfirmarDeletar = document.querySelector("#confirmar-deletar")
    const botaoCancelarDeletar = document.querySelector("#cancelar-deletar")
    if (botaoDeletarConta){
        botaoDeletarConta.addEventListener('click',() =>{
            dialogoDeletarConta.showModal();
        })
    }
    if (botaoCancelarDeletar){
        botaoCancelarDeletar.addEventListener('click',()=>{
            dialogoDeletarConta.close()
        })
    }
    if (botaoConfirmarDeletar){
        botaoConfirmarDeletar.addEventListener('click',()=>{
            let contaDeletada = deletarConta()
            removeTimerLogin()
            if (contaDeletada){
                window.location.href = "index.html"
            }
        })
    }
    if (dialogoDeletarConta){
        dialogoDeletarConta.addEventListener('click', (evento)=>{
            if (evento.target === dialogoDeletarConta){
                dialogoDeletarConta.close()
            }
        })
    }
}

export function detalhesProdutos(produto, elemento){
    
    const dialogoProduto = document.querySelector("#dialog-produto")
    const dialogoImgProduto = document.querySelector("#dialog-img-produto")
    const dialogoNomeProduto = document.querySelector("#dialog-nome-produto")
    const dialogoCategoriaProduto = document.querySelector("#dialog-categoria-produto")
    const dialogoDescricaoProduto = document.querySelector("#dialog-descricao-produto")
    const dialogoEstoque = document.querySelector("#dialog-estoque")
    const dialogoprecoProduto = document.querySelector("#dialog-preço-produto")
    const dialogoAdicionarProduto = document.querySelector("#Adicionar-produto-dialog")
    elemento.addEventListener('click', event => {
        if(event.target !== elemento && event.target.tagName !== 'IMG'){
            return
        }
        dialogoProduto.showModal()
        dialogoImgProduto.src = produto.imagem
        dialogoImgProduto.alt = produto.nome
        dialogoNomeProduto.innerText = produto.nome
        dialogoCategoriaProduto.innerText = "Categoria: "+ produto.categoria
        dialogoDescricaoProduto.innerText = produto.descricao
        dialogoEstoque.innerText = "Estoque: " + produto.estoque
        dialogoprecoProduto.innerText = formatarMoeda(produto.preco);
        dialogoAdicionarProduto.onclick = () =>{
            let usuarioLogado = getUsuarioLogado()
            if(usuarioLogado){
                criarCarrinho(usuarioLogado.id, produto.id)
            }else{
                criarCarrinhoVisitante(produto.id)
            }
            dialogoProduto.close()
        }
    })
   
    if (dialogoProduto){
        dialogoProduto.addEventListener('click', (evento)=>{
            if (evento.target === dialogoProduto){
                dialogoProduto.close()
            }
        })
    }
}

export function dialogoCheckout() {
    const dialogoCheckout = document.querySelector("#dialog-checkout")
    const produtosCheckout = document.querySelector("#produtos-checkout")
    const TotalCheckout = document.querySelector("#total-checkout")
    produtosCheckout.innerHTML = ""
    let valorTotal = getValorTotal(getUsuarioLogado().id)
    const camposCheckout = dialogoCheckout.querySelectorAll(".campos-checkout")
    camposCheckout.forEach(element => {
        element.value = ""
    });
    document.querySelector("#estado").value = ""
    document.querySelector("#frete").innerText = "Frete: insira um cep valido"
    document.querySelector("#total-checkout-mais-frete").innerText = "Total:"
    
    document.querySelector("#cupom-valido").style.visibility = "hidden"

    esconderSecoesCheckout()
    document.querySelector("#resumo-do-pedido").style.display = "block"

    getCarrinhoCliente(getUsuarioLogado().id).produtosCarrinho.forEach(produto => {
        let li = document.createElement("li")
        li.textContent = produto.quantidade + "x " + produto.nome + " : " + formatarMoeda(produto.quantidade * produto.preco)
        produtosCheckout.appendChild(li)
    });
    TotalCheckout.innerText = "Total Produtos: " + formatarMoeda(valorTotal)
    dialogoCheckout.showModal()

    const botaoFechar = document.querySelector("#fechar-checkout")
    if (botaoFechar){
        botaoFechar.addEventListener('click', (evento)=>{
            dialogoCheckout.close()
        })
    }
}

export function mostrarToast(mensagem){
    let duracao = 3000
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = mensagem;
    document.body.appendChild(toast);
    salvarToast(mensagem)
    setTimeout(() => toast.classList.add('show'), 10);

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
      removeToast()
    }, duracao);
}

export function mostrarToastPendente(){
    let toastPendente = getToast()
    if (toastPendente){
        mostrarToast(toastPendente)
    }
}


export function esconderSecoesCheckout(){
    const secoesCheckout = document.querySelectorAll(".secao-checkout")
    secoesCheckout.forEach(element => {
        element.style.display = "none"
    });
}

export function fecharDialogCheckout(){
    const dialogoCheckout = document.querySelector("#dialog-checkout")
    dialogoCheckout.close()
}

export function mostrarDialogCompraRealisada(numeroPedido,total){
    const dialogoCompraRealizada = document.querySelector("#mensagem-compra")
    dialogoCompraRealizada.showModal()
    const numeroDoPedido = document.querySelector("#numero-do-pedido-finalizado")
    numeroDoPedido.innerText = numeroPedido
    const totalPedido = document.querySelector("#total-pedido-finalizado")
    totalPedido.innerText = formatarMoeda(total)
    const botaoOk = document.querySelector("#ok-compra-finalizada")
    botaoOk.addEventListener('click',() => {
        dialogoCompraRealizada.close()
    })

}

export function mostrarDetalhesCompra(idCompra){
    const modalDetalhesCompra = document.querySelector("#modal-detalhes-compra")
    document.querySelector("#detalhe-id-compra").innerText = idCompra
    const compra = getCompraPorId(idCompra)
    document.querySelector("#detalhe-data").innerText = compra.data
    document.querySelector("#detalhe-cliente-nome").innerText = compra.cliente.nome
    document.querySelector("#detalhe-cliente-id").innerText = compra.cliente.idCliente
    document.querySelector("#detalhe-pagamento").innerText = compra.formaDePagamento
    const statusSelecionado = document.querySelector("#select-status-compra")
    statusSelecionado.value = compra.status
    
    const botaoSalvarStatus = document.querySelector("#btn-salvar-status")
    
    if (statusSelecionado.value === "cancelado"){
        botaoSalvarStatus.disabled = true
    }
    botaoSalvarStatus.addEventListener('click', () => {
        atualizarStatusCompra(idCompra,statusSelecionado.value)
        ordenarComprasClientes()
        if (statusSelecionado.value === "cancelado"){
            botaoSalvarStatus.disabled = true
            modalDetalhesCompra.close()
            let produtosNoSistema = getProdutos()
            compra.itens.forEach(produtoComprado => {
                produtosNoSistema.forEach(produto => {
                    if(produto.id === produtoComprado.idproduto){
                        produto.estoque += produtoComprado.quantidade
                    }
                });
            });
            definirProdutos(produtosNoSistema)
        }
    })
    
    
    let listaProdutos = document.querySelector("#detalhe-itens-pedido")
    listaProdutos.innerHTML = ""
    compra.itens.forEach(iten => {
        let li = document.createElement("li")
        li.textContent = iten.quantidade + "x " + iten.nomeProduto + " : " + formatarMoeda(iten.quantidade * iten.precoUnitario)
        listaProdutos.appendChild(li)
    });
    document.querySelector("#detalhe-subtotal").innerText = formatarMoeda(compra.subtotal)
    document.querySelector("#detalhe-desconto").innerText = formatarMoeda(compra.desconto)
    document.querySelector("#detalhe-frete").innerText = formatarMoeda(compra.frete)
    document.querySelector("#detalhe-valor-total").innerText = formatarMoeda(compra.valorTotal)
    modalDetalhesCompra.showModal()

    const botaoFecharModal = document.querySelector("#btn-fechar")
    botaoFecharModal.addEventListener('click', () => {
        modalDetalhesCompra.close()
    })
}

export function renderizarGraficoVendas(comprasFiltradas = null) {
    const container = document.getElementById("grafico-vendas-periodo");
    if (!container) return;

    const dados = obterVendasPorPeriodo(comprasFiltradas);

    if (dados.length === 0) {
        container.innerHTML = "<p>Nenhuma venda registrada no período.</p>";
        return;
    }

    container.innerHTML = dados.map(item => {
        const valorFormatado = item.total.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

        return `
            <div class="coluna-periodo">
                <span class="coluna-valor">${valorFormatado}</span>
                <div class="coluna-barra" style="--altura: ${item.percentual}%;" title="${item.periodo}: ${valorFormatado}"></div>
                <span class="coluna-data">${item.periodo.slice(0, 5)}</span>
            </div>
        `;
    }).join("");
}

function configurarAreaContato() {
    const formularioContato = document.querySelector("#mensagem-contato")
    if (!formularioContato){
        return
    }
    formularioContato.addEventListener('submit', (event) => {
        event.preventDefault()
        location.reload();
        const nome = formularioContato.querySelector("#nome").value
        const email = formularioContato.querySelector("#email").value
        const mensagem = formularioContato.querySelector("#mensagem").value
        salvarMensagemContato(nome,email,mensagem)
    })
}
