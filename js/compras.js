import { aplicarCupom, calcularFrete, verificarCupom, verificarValidadeCupom } from "./carrinho.js"
import { getCarrinhoCliente, getComprasCliente, getUsuarioLogado, registrarCompra } from "./storage.js"
import { dialogoCheckout, esconderSecoesCheckout, fecharDialogCheckout, mostrarDialogCompraRealisada } from "./ui.js"
import { formatarMoeda, getValorTotal, mascaraCartao, mascaraCEP, mascaraCPF, mascaraCVV, mascaraValidade, obterUltimos4Digitos, processarCartao, validarCEP, validarCPF, validarNome, validarPix } from "./utils.js"

export function checkout(){
    const botaoConfirma = document.querySelector("#confirmar-compra")
    if (!botaoConfirma){
        return
    }
    let valorTotalConfirmacao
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

    const campoRua = document.querySelector("#rua")
    const campoNumero = document.querySelector("#numero")
    const campoBairro = document.querySelector("#bairro")
    const campoCidade = document.querySelector("#cidade")
    const seletorEstado = document.querySelector("#estado")

    const botaoAvancar2 = document.querySelector("#avancar-checkout-2")
    botaoAvancar2.addEventListener('click', () => {
        if (!validarCEP(campoCep.value)){
            campoCep.setCustomValidity("Cep invalido");
            campoCep.reportValidity();
            return
        }
        if (campoRua.value.length < 3){
            campoRua.setCustomValidity("Rua deve ter no minimo 3 caracteres");
            campoRua.reportValidity();
            return
        }
        if (campoNumero.value.length < 1){
            campoNumero.setCustomValidity("Prencha o campo");
            campoNumero.reportValidity();
            return
        }
        if (campoBairro.value.length < 3){
            campoBairro.setCustomValidity("Bairro deve ter no minimo 3 caracteres");
            campoBairro.reportValidity();
            return
        }
        if (campoCidade.value.length < 2){
            campoCidade.setCustomValidity("Cidade deve ter no minimo 2 caracteres");
            campoCidade.reportValidity();
            return
        }
        if (seletorEstado.value === ""){
            seletorEstado.setCustomValidity("Selecione um estado");
            seletorEstado.reportValidity();
            return
        }

        esconderSecoesCheckout()
        document.querySelector("#pagamento").style.display = "block"
    })

    let precoFreteFinal 
    let descontoCupomFinal
    const botaoAvancar3 = document.querySelector("#avancar-checkout-3")
    botaoAvancar3.addEventListener('click', () => {
        let opcaoPagamento = document.querySelector('input[name="pagamento"]:checked')?.value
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
        const listaItensConfirmacao = document.querySelector("#lista-itens-confirmacao")
        listaItensConfirmacao.innerHTML = ""
        getCarrinhoCliente(getUsuarioLogado().id).produtosCarrinho.forEach(produto => {
            let li = document.createElement("li")
            li.textContent = produto.quantidade + "x " + produto.nome + " : " + formatarMoeda(produto.quantidade * produto.preco)
            listaItensConfirmacao.appendChild(li)
        });
        const enderecoConfirmacao = document.querySelector("#endereco-confirmacao")
        const campoComplemento = document.querySelector("#complemento")
        if(campoComplemento.value){
            enderecoConfirmacao.innerText = campoRua.value + ", " + campoNumero.value + " - " + campoComplemento.value + ", " + campoCidade.value + " - " + seletorEstado.value
        } else {
            enderecoConfirmacao.innerText = campoRua.value + ", " + campoNumero.value + ", " + campoCidade.value + " - " + seletorEstado.value
        }
        const pagamentoConfimacao = document.querySelector("#pagamento-confirmacao")
        let opcaoPagamentoSelecionada = document.querySelector('input[name="pagamento"]:checked')?.value
        switch (opcaoPagamentoSelecionada) {
            case "pix":
                pagamentoConfimacao.innerText = "Pix - " + document.querySelector("#chave-pix").value
                break;
            case "cartao":
                pagamentoConfimacao.innerHTML = "Cartão de Credito - &bull;&bull;&bull;&bull;" + obterUltimos4Digitos(campoCartao.value)
                break;
            case "boleto":
                pagamentoConfimacao.innerText = "Boleto - " + document.querySelector("#nome-boleto").value + ", " + document.querySelector("#cpf-boleto").value
                break;
            default:
                break;
        }
        const subtotal = document.querySelector("#subtotal-confirmacao")
        valorTotalConfirmacao = 0;
        let valorSubtotal = getValorTotal(getUsuarioLogado().id)
        valorTotalConfirmacao += valorSubtotal
        subtotal.innerText = formatarMoeda(valorSubtotal)
        const frete = document.querySelector("#frete-confirmacao")
        let valorFreteConfirmacao = calcularFrete(campoCep.value,valorSubtotal)
        
        const descontoCupom = document.querySelector("#desconto-confirmacao")
        if (cupomAplicado){
            if (cupomAplicado.tipo === "frete_gratis"){
                descontoCupom.innerText = "Frete Gratis"
                valorFreteConfirmacao.valor = 0
                valorFreteConfirmacao.freteGratis = true
            } else {
                if (cupomAplicado.tipo === "fixo"){
                    descontoCupom.innerText = formatarMoeda(cupomAplicado.valor)
                } else {
                    descontoCupom.innerText = cupomAplicado.valor + "%"
                }
                valorTotalConfirmacao = aplicarCupom(valorTotalConfirmacao,cupomAplicado)
                descontoCupomFinal = cupomAplicado
            }
        } else {
            descontoCupom.innerText = "Nenhm Cupom Aplicado"
        }
        precoFreteFinal = valorFreteConfirmacao.valor
        if (valorFreteConfirmacao.freteGratis){
            frete.innerText = "Gratis"
        } else {
            frete.innerText = formatarMoeda(valorFreteConfirmacao.valor)
        }
        valorTotalConfirmacao += valorFreteConfirmacao.valor

        const totalFinalConfirmacao = document.querySelector("#total-final-confirmacao")
        totalFinalConfirmacao.innerText = formatarMoeda(valorTotalConfirmacao)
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
    let cupomAplicado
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
                            cupomAplicado = cupomVerificado
                            if (cupomVerificado.tipo === "frete_gratis" && frete.freteGratis) {
                                cupom.setCustomValidity("Cupom de frete gratis não pode ser aplicado quando o frete ja é gratis");
                                cupom.reportValidity();
                                cupomAplicado = cupomVerificado
                                document.querySelector("#cupom-valido").style.visibility = "hidden"
                            }
                            atualizarTotal(cupomVerificado)
                        } else {
                            cupom.setCustomValidity("Valor total dos Produtos não atinge o minimo do cupom : " + formatarMoeda(verificarCupom(cupom.value).valorMinimo));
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
        cupomAplicado = undefined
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
                valorFrete.innerText = "Frete: " + formatarMoeda(frete.valor)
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
        valorFrete.innerText = "Frete: " + formatarMoeda(frete.valor)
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
            valorTotalComFrete.innerText = "Total: " + formatarMoeda(valor)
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
        let numeroPedido = registrarCompra(descontoCupomFinal,precoFreteFinal,document.querySelector('input[name="pagamento"]:checked')?.value)             
        fecharDialogCheckout()
        mostrarDialogCompraRealisada(numeroPedido,valorTotalConfirmacao)
    })
}

export function tabelasComprasPerfilUsuario(){
    const templatePedido = document.querySelector("#tmplt-pedido")
    if (!templatePedido){
        return
    }
    const divPedidos = document.querySelector("#div-pedidos")
    if (!getComprasCliente()){
        divPedidos.querySelector('h4').innerText = "Nenhuma Compra Realizada ainda"
        return
    }
    getComprasCliente().forEach(compra => {
        let copiaTemplate = templatePedido.content.cloneNode(true);

        copiaTemplate.querySelector(".numPedido").innerText = compra.idCompra

        copiaTemplate.querySelector(".dataPedido").innerText = compra.data

        copiaTemplate.querySelector(".totalPedido").innerText = formatarMoeda(compra.valorTotal)

        copiaTemplate.querySelector('caption').innerText = "pedido " + compra.idCompra
        const tbody = copiaTemplate.querySelector('tbody')
        compra.itens.forEach(produtoCompra => {
            const tr = document.createElement('tr')

            const tdProduto = document.createElement('td')
            tdProduto.innerText = produtoCompra.nomeProduto
            tr.appendChild(tdProduto)

            const tdQuantidadeProduto = document.createElement('td')
            tdQuantidadeProduto.innerText = produtoCompra.quantidade
            tr.appendChild(tdQuantidadeProduto)

            const tdValorUnitarioProduto = document.createElement('td')
            tdValorUnitarioProduto.innerText = formatarMoeda(produtoCompra.precoUnitario)
            tr.appendChild(tdValorUnitarioProduto)

            const tdValoTotalProduto = document.createElement('td')
            tdValoTotalProduto.innerText = formatarMoeda(produtoCompra.quantidade * produtoCompra.precoUnitario)
            tr.appendChild(tdValoTotalProduto)

            tbody.appendChild(tr)
        })

        copiaTemplate.querySelector(".desconto").innerText = formatarMoeda(compra.desconto)
        copiaTemplate.querySelector(".frete").innerText = formatarMoeda(compra.frete)
        copiaTemplate.querySelector(".subtotal").innerText = formatarMoeda(compra.subtotal)
        copiaTemplate.querySelector(".valor-total").innerText = formatarMoeda(compra.valorTotal)

        divPedidos.appendChild(copiaTemplate)
    }); 
}
