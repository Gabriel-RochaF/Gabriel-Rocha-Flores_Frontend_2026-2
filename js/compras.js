import { getUsuarioLogado } from "./storage.js"
import { dialogoCheckout } from "./ui.js"
import { mascaraCartao, mascaraCEP, mascaraCPF, mascaraCVV, mascaraValidade, processarCartao, validarCPF, validarNome, validarPix } from "./utils.js"

export function checkout(){
    const botaoConfirma = document.querySelector("#confirmar-compra")
    if (!botaoConfirma){
        return
    }
    botaoConfirma.addEventListener('click', () =>{
        if(!getUsuarioLogado()){
            window.location.href = "login.html"
        } else {
            dialogoCheckout()
            const radioPix = document.querySelector('input[name="pagamento"][value="pix"]')
            if (radioPix) {
                radioPix.checked = true
                // Dispara o evento 'change' para atualizar a exibição dos campos na tela
                radioPix.dispatchEvent(new Event('change'))
            }
        }
    })
    const campoCep = document.querySelector("#cep")
    campoCep.addEventListener('input', () =>{
        campoCep.value = mascaraCEP(campoCep.value)
    })
    const campoCpf = document.querySelector("#cpf-boleto")
    campoCpf.addEventListener('input', () =>{
        campoCpf.value = mascaraCPF(campoCpf.value)
    })


    const campoCartao = document.querySelector("#numero-cartao")
    campoCartao.value = ""    
    campoCartao.addEventListener('input', () =>{
        campoCartao.value = mascaraCartao(campoCartao.value)            
    })
    
    const campoValidadeCartao = document.querySelector("#validade-cartao")
    campoValidadeCartao.value = ""    
    campoValidadeCartao.addEventListener('input', () =>{
        campoValidadeCartao.value = mascaraValidade(campoValidadeCartao.value)            
    })
    
    const campoCVVCartao = document.querySelector("#cvv-cartao")
    campoCVVCartao.value = ""    
    campoCVVCartao.addEventListener('input', () =>{
        campoCVVCartao.value = mascaraCVV(campoCVVCartao.value)            
    })

    const camposDadosCartao = document.querySelector("#dados-cartao")
    camposDadosCartao.style.display = "none"

    const camposDadosPix = document.querySelector("#dados-pix")
    camposDadosPix.checked = true

    const camposDadosBoleto = document.querySelector("#dados-boleto")
    camposDadosBoleto.style.display = "none"

    const opcoesPagamento = document.querySelectorAll('input[name="pagamento"]')

    opcoesPagamento.forEach((opcao) => {
    opcao.addEventListener('change', () => {
        if (opcao.value === "cartao" && opcao.checked) {
        camposDadosCartao.style.display = ""
        } else {
        camposDadosCartao.style.display = "none"
        }

        if (opcao.value === "pix" && opcao.checked) {
        camposDadosPix.style.display = ""
        } else {
        camposDadosPix.style.display = "none"
        }

        if (opcao.value === "boleto" && opcao.checked) {
        camposDadosBoleto.style.display = ""
        } else {
        camposDadosBoleto.style.display = "none"
        }
    })
    })
    
    const botaoFinalizar = document.querySelector("#btn-finalizar")
    botaoFinalizar.addEventListener('click', event => {
        event.preventDefault()
        let opcaoPagamento = document.querySelector('input[name="pagamento"]:checked')?.value
        console.log(opcaoPagamento)
        switch (opcaoPagamento) {
            case "pix":
                let chavepix = document.querySelector("#chave-pix")
                if (!validarPix(chavepix.value)){
                    chavepix.setCustomValidity("Chave pix invalida");
                    chavepix.reportValidity();
                    return;
                }
                break;
            case "cartao":
                let cartaoprocessado = processarCartao(campoCartao.value, campoValidadeCartao.value,campoCVVCartao.value)
                if (!cartaoprocessado.valido){
                    switch (cartaoprocessado.erro) {
                        case "Número de cartão inválido.":
                            campoCartao.setCustomValidity(cartaoprocessado.erro);
                            campoCartao.reportValidity();
                            return   
                        case "Cartão vencido ou data inválida.":
                            campoValidadeCartao.setCustomValidity(cartaoprocessado.erro);
                            campoValidadeCartao.reportValidity();
                            return 
                        case "CVV inválido.":
                            campoCVVCartao.setCustomValidity(cartaoprocessado.erro);
                            campoCVVCartao.reportValidity();
                            return                       
                        default:
                            break;
                    }
                }
                break;
            case "boleto":
                let nomeBoleto = document.querySelector("#nome-boleto")
                let nomeinvalido = validarNome(nomeBoleto)
                if (nomeinvalido){
                    nomeBoleto.setCustomValidity(nomeinvalido);
                    nomeBoleto.reportValidity();
                    nomeinvalido = ""
                    return;
                }
                let cpfBoleto = document.querySelector("#cpf-boleto")
                if (!validarCPF(cpfBoleto.value)){
                    cpfBoleto.setCustomValidity("CPF invalido");
                    cpfBoleto.reportValidity();
                    return;
                }
                break;
            default:
                break;
        }
        
    })
}

