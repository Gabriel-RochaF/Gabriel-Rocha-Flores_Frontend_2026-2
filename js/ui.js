import { iniciarContagemLogado } from "./auth.js"
import { criarAdministrador, deletarConta, deslogar, getTimerLogin, getUsuarioLogado, removeTimerLogin, resetarTempoLogin } from "./storage.js"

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
    const dialogoprecoProduto = document.querySelector("#dialog-preço-produto")

    elemento.addEventListener('click', event => {
        if(event.target.closest('button')){
            return
        }
        console.log("teste")
        dialogoImgProduto.src = produto.imagem
        dialogoImgProduto.alt = produto.nome
        dialogoNomeProduto.innerText = produto.nome
        dialogoCategoriaProduto.innerText = "Categoria: "+ produto.categoria
        dialogoDescricaoProduto.innerText = produto.descricao
        dialogoprecoProduto.innerText =  "R$ " + produto.preco.toFixed(2);
        dialogoProduto.showModal()
    })
    if (dialogoProduto){
        dialogoProduto.addEventListener('click', (evento)=>{
            if (evento.target === dialogoProduto){
                dialogoProduto.close()
            }
        })
    }
}