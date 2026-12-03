import { calcularFrete, verificarCupom, verificarValidadeCupom } from "./carrinho.js"
import { getCarrinhoCliente, getUsuarioLogado } from "./storage.js"
import { dialogoCheckout, esconderSecoesCheckout } from "./ui.js"
import { getValorTotal, mascaraCartao, mascaraCEP, mascaraCPF, mascaraCVV, mascaraValidade, processarCartao, validarCPF, validarNome, validarPix } from "./utils.js"

export function checkout(){
    const botaoConfirma = document.querySelector("#confirmar-compra")
    if (!botaoConfirma){
        return
    }
    botaoConfirma.addEventListener('click', () =>{
        if(!getUsuarioLogado()){
            window.location.href = "login.html?redirect=loja.html&msg=login_necessario";
        } else {
            dialogoCheckout()
            const radioPix = document.querySelector('input[name="pagamento"][value="pix"]')
            if (radioPix) {
                radioPix.checked = true
                radioPix.dispatchEvent(new Event('change'))
            }
        }
    })
    const campoCep = document.querySelector("#cep")
    const valorFrete = document.querySelector("#frete")
    let cupom = document.querySelector("#cupom")
    let cep = false;
    let frete
    
    const botaoAvancar1 = document.querySelector("#avancar-checkout-1")
    botaoAvancar1.addEventListener('click', () => {
        esconderSecoesCheckout()
        document.querySelector("#endereco-entrega").style.display = "block"
    })

    
    const botaoAvancar2 = document.querySelector("#avancar-checkout-2")
    botaoAvancar2.addEventListener('click', () => {
        esconderSecoesCheckout()
        document.querySelector("#pagamento").style.display = "block"
    })

    const botaoAvancar3 = document.querySelector("#avancar-checkout-3")
    botaoAvancar3.addEventListener('click', () => {
        esconderSecoesCheckout()
        document.querySelector("#confimacao").style.display = "block"
    })

    const botaoRetornar1 = document.querySelector("#retornar-checkout-1")
    botaoRetornar1.addEventListener('click', () => {
        esconderSecoesCheckout()
        document.querySelector("#resumo-do-pedido").style.display = "block"
    })
    const botaoRetornar2 = document.querySelector("#retornar-checkout-2")
    botaoRetornar2.addEventListener('click', () => {
        esconderSecoesCheckout()
        document.querySelector("#endereco-entrega").style.display = "block"
    })

    const botaoRetornar3 = document.querySelector("#retornar-checkout-3")
    botaoRetornar3.addEventListener('click', () => {
        esconderSecoesCheckout()
        document.querySelector("#pagamento").style.display = "block"
    })

    cupom.addEventListener('keydown', (event) => {
        if (event.key === "Enter") {
            if (!cep){
                campoCep.setCustomValidity("Insira um cep primeiro");
                campoCep.reportValidity();
                return;
            } else {
                let cupomVerificado = verificarCupom(cupom.value)
                if (cupomVerificado){
                    if (verificarValidadeCupom(cupomVerificado)){
                        if (getValorTotal(getUsuarioLogado().id) >= cupomVerificado.valorMinimo) {
                            document.querySelector("#cupom-valido").style.visibility = "visible"
                            if (cupomVerificado.tipo === "frete_gratis" && frete.freteGratis) {
                                cupom.setCustomValidity("Cupom de frete gratis não pode ser aplicado quando o frete ja é gratis");
                                cupom.reportValidity();
                                document.querySelector("#cupom-valido").style.visibility = "hidden"
                            }
                            atualizarTotal(cupomVerificado)
                        } else {
                            cupom.setCustomValidity("Valor total dos Produtos não atinge o minimo do cupom : R$" + verificarCupom(cupom.value).valorMinimo.toFixed(2));
                            cupom.reportValidity();
                        }
                    } else {
                        cupom.setCustomValidity("Validade Cupom expirada");
                        cupom.reportValidity();
                    }
                } else {
                    document.querySelector("#cupom-valido").style.visibility = "hidden"
                    cupom.setCustomValidity("Cupom invalido");
                    cupom.reportValidity();
                }
            }
        }
    });
    cupom.addEventListener('input', (event) => {
        atualizarTotal()
        document.querySelector("#cupom-valido").style.visibility = "hidden"
    });
    
    campoCep.addEventListener('input', () =>{
        campoCep.value = mascaraCEP(campoCep.value)
        const cepValido = calcularFrete(campoCep.value,getValorTotal(getUsuarioLogado().id))
        frete = cepValido
        if (!cepValido.erro){
            if(cepValido.freteGratis === true){
                valorFrete.innerText = "Frete: GRATIS"
            } else {
                valorFrete.innerText = "Frete: R$" + frete.valor.toFixed(2)
            }
            atualizarTotal()
            cep = true
            frete = cepValido
        } else {
            valorFrete.innerText = "Frete: insira um cep valido"
            frete = null
            document.querySelector("#total-checkout-mais-frete").innerText = "Total:"
            cep = false
        }
    })
    const valorTotalComFrete = document.querySelector("#total-checkout-mais-frete")
    function atualizarTotal(cupomAceito){
        let valor
        
        valor = getValorTotal(getUsuarioLogado().id)
        frete = calcularFrete(campoCep.value,getValorTotal(getUsuarioLogado().id))
        valorFrete.innerText = "Frete: R$" + frete.valor.toFixed(2)
        if(cupomAceito){
            if (cupomAceito.tipo === "frete_gratis"){
                frete.valor = 0.0
                valorFrete.innerText = "Frete: GRATIS"
            }else{
                valor = getValorTotal(getUsuarioLogado().id,cupomAceito.codigo)
                
            }
        }

        if (frete.freteGratis){
            valorFrete.innerHTML = "Frete: GRATIS <br>(compra acima de R$200,00)"
        }
        
        if(frete !== null){
            valor = valor + frete.valor
            valorTotalComFrete.innerText = "Total: R$" + valor.toFixed(2)
        } else {
            valorTotalComFrete.innerText = "Total: "
        }
    }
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
        camposDadosCartao.style.display = "block"
        } else {
        camposDadosCartao.style.display = "none"
        }

        if (opcao.value === "pix" && opcao.checked) {
        camposDadosPix.style.display = "block"
        } else {
        camposDadosPix.style.display = "none"
        }

        if (opcao.value === "boleto" && opcao.checked) {
        camposDadosBoleto.style.display = "block"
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
        cepValido = calcularFrete(campoCep.value)
        if (!cepValido.valido){
            campoCep.setCustomValidity("Chave pix invalida");
            campoCep.reportValidity();
            return;
        }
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

