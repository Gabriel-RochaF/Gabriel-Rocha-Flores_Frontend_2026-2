import { getUsuarioLogado } from "./storage.js"
import { dialogoCheckout } from "./ui.js"
import { mascaraCartao, mascaraCEP, mascaraCPF, mascaraCVV, mascaraValidade } from "./utils.js"

export function checkout(){
    const botaoConfirma = document.querySelector("#confirmar-compra")
    botaoConfirma.addEventListener('click', () =>{
        if(!getUsuarioLogado()){
            window.location.href = "login.html"
        } else {
            dialogoCheckout()
        }
    })
    const campoCep = document.querySelector("#cep")
    campoCep.addEventListener('input', () =>{
        campoCep.value = mascaraCEP(campoCep.value)
    })

    const camposDadosCartao = document.querySelector("#dados-cartao")
    camposDadosCartao.style.display = "none"

    const campoCartao = document.querySelector("#numero-cartao")
    campoCartao.value = ""    
    
    const campoValidadeCartao = document.querySelector("#validade-cartao")
    campoValidadeCartao.value = ""    
    
    const campoCVVCartao = document.querySelector("#cvv-cartao")
    campoCVVCartao.value = ""    

    const opcaoPagamentoSelecionado = document.querySelector('input[name="pagamento"]:checked')?.value;
    if (opcaoPagamentoSelecionado === "cartao"){
        camposDadosCartao.style.display = ""
        campoCartao.addEventListener('input', () =>{
            campoCartao.value = mascaraCartao(campoCartao.value)            
        })
        
        campoValidadeCartao.addEventListener('input', () =>{
            campoValidadeCartao.value = mascaraValidade(campoValidadeCartao.value)            
        })
        
        campoCVVCartao.addEventListener('input', () =>{
            campoCVVCartao.value = mascaraCVV(campoCVVCartao.value)            
        })
    } 
}

