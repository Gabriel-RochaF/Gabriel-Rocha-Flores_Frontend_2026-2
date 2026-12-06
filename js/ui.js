import { iniciarContagemLogado } from "./auth.js"
import { criarAdministrador, criarCarrinho, criarCarrinhoVisitante, deletarConta, deslogar, getCarrinhoCliente, getTimerLogin, getToast, getUsuarioLogado, removeTimerLogin, removeToast, resetarTempoLogin, salvarToast } from "./storage.js"
import { formatarMoeda, getValorTotal } from "./utils.js"

export async function protecaoLogin(){
    await criarAdministrador()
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