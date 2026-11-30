import { criarCarrinho, criarCarrinhoVisitante, diminuirProdutoCarrinho, diminuirProdutoCarrinhoVisitante, getCarrinhoCliente, getCarrinhoVisitante, getUsuarioLogado, removerProdutoCarrinho, removerProdutoCarrinhoVisitante } from "./storage.js";
import { detalhesProdutos } from "./ui.js";

const cupomAceitos = [
        {
            codigo : "DESC10",
            tipo : "percentual",
            valor : 10,
            valorMinimo : 100.0,
            vencimento : Date.parse("2026-12-31T23:59:59")
        },
        {
            codigo : "MENOS20",
            tipo : "fixo",
            valor : 20.0,
            valorMinimo : 80.0,
            vencimento : Date.parse("2026-12-31T23:59:59")
        },
        {
            codigo : "FRETEZ3R0",
            tipo : "frete_gratis",
            valor : 0,
            valorMinimo : 150.0,
            vencimento : Date.parse("2026-11-15T23:59:59")
        }
    ]
export function verificarCupom(cupom){
    let dadosCupom = cupomAceitos.find(c => c.codigo === cupom)
    if (dadosCupom){
        return dadosCupom        
    }
}
function aplicarCupom(valor, cupom){
    switch (cupom.tipo) {
        case "percentual":
            if (valor >= cupom.valorMinimo){
                valor -= valor * (cupom.valor /100)
            }
            break;
        case "fixo":
            if (valor >= cupom.valorMinimo){
                valor -= cupom.valor
            }
            break;
        default:
            break;
    }
    atualizarCarrinhoVisual()
    return valor    
}
export function atualizarCarrinhoVisual(){
    const areaProdutosCarrinho = document.querySelector("#produtos-carrinho")
        if (areaProdutosCarrinho){
            areaProdutosCarrinho.innerHTML = "";
            const total = document.querySelector("#total")
            const cupom = document.querySelector("#cupom")
            
            let valorTotal = 0
            let carrinho;
            let carrinhoVisitante;
            if(getUsuarioLogado()){
                carrinho = getCarrinhoCliente(getUsuarioLogado().id)
            } else{
                carrinhoVisitante = getCarrinhoVisitante()
            }
            if (carrinho){
                document.querySelector("#carrinho").style.display = ""
                carrinho.produtosCarrinho.forEach(produto => {
                    let copiaTemplateCarrinho = document.querySelector("#tmplt-carrinho").content.cloneNode(true);
                    let h3 = copiaTemplateCarrinho.querySelector('h3');
                    h3.innerText = produto.nome;

                    let img = copiaTemplateCarrinho.querySelector('img');
                    img.src = produto.imagem;
                    img.alt = produto.nome;
                    let h4 = copiaTemplateCarrinho.querySelector('h4');
                    h4.innerText = "Preço unitario: R$ " + produto.preco.toFixed(2);
                    let input = copiaTemplateCarrinho.querySelector('input');
                    input.id = "quantidade-"+ produto.nome.replaceAll(" ", "-").toLocaleLowerCase()
                    input.value = produto.quantidade;
                    let div = copiaTemplateCarrinho.querySelector('div');
                    let botaoRemover = copiaTemplateCarrinho.querySelector(".botao-remover")
                    let botaoAumentar = copiaTemplateCarrinho.querySelector(".adicionar-um")
                    let botaoDiminuir = copiaTemplateCarrinho.querySelector(".remover-um")
                    let label = copiaTemplateCarrinho.querySelector('label')
                    label.insertAdjacentHTML('afterend', " R$" + (produto.quantidade * produto.preco).toFixed(2));
                    valorTotal += produto.quantidade * produto.preco
                    botaoRemover.addEventListener('click', event =>{
                        removerProdutoCarrinho(produto.id)
                    })
                    botaoAumentar.addEventListener('click', event =>{
                        criarCarrinho(getUsuarioLogado().id,produto.id)
                        
                    })
                    if (produto.quantidade + 1 > produto.estoque){
                        botaoAumentar.disabled = true
                    } else {
                        botaoAumentar.disabled = false
                    }
                    botaoDiminuir.addEventListener('click', event =>{
                        diminuirProdutoCarrinho(getUsuarioLogado().id,produto.id)
                    })
                    detalhesProdutos(produto,div)

                    areaProdutosCarrinho.appendChild(copiaTemplateCarrinho);
                });       
                total.innerText = "Total: R$" + valorTotal.toFixed(2)    
            } else if(carrinhoVisitante){
                document.querySelector("#carrinho").style.display = ""
                carrinhoVisitante.forEach(produto => {
                    let copiaTemplateCarrinho = document.querySelector("#tmplt-carrinho").content.cloneNode(true);
                    let h3 = copiaTemplateCarrinho.querySelector('h3');
                    h3.innerText = produto.nome;

                    let img = copiaTemplateCarrinho.querySelector('img');
                    img.src = produto.imagem;
                    img.alt = produto.nome;
                    let h4 = copiaTemplateCarrinho.querySelector('h4');
                    h4.innerText = "Preço unitario: R$ " + produto.preco.toFixed(2);
                    let input = copiaTemplateCarrinho.querySelector('input');
                    input.id = "quantidade-"+ produto.nome.replaceAll(" ", "-").toLocaleLowerCase()
                    input.value = produto.quantidade;
                    let div = copiaTemplateCarrinho.querySelector('div');
                    let botaoRemover = copiaTemplateCarrinho.querySelector(".botao-remover")
                    let botaoAumentar = copiaTemplateCarrinho.querySelector(".adicionar-um")
                    let botaoDiminuir = copiaTemplateCarrinho.querySelector(".remover-um")
                    let label = copiaTemplateCarrinho.querySelector('label')
                    label.insertAdjacentHTML('afterend', " R$" + (produto.quantidade * produto.preco).toFixed(2));
                    valorTotal += produto.quantidade * produto.preco
                    botaoRemover.addEventListener('click', event =>{
                        removerProdutoCarrinhoVisitante(produto.id)
                    })
                    botaoAumentar.addEventListener('click', event =>{
                        criarCarrinhoVisitante(produto.id)
                        
                    })
                    if (produto.quantidade + 1 > produto.estoque){
                        botaoAumentar.disabled = true
                    } else {
                        botaoAumentar.disabled = false
                    }
                    botaoDiminuir.addEventListener('click', event =>{
                        diminuirProdutoCarrinhoVisitante(produto.id)
                    })
                    detalhesProdutos(produto,div)

                    areaProdutosCarrinho.appendChild(copiaTemplateCarrinho);
                });
                let cupomVerificado;
                cupom.addEventListener('keydown', function(event) {
                    let valorTotalComCupom
                    if (event.key === 'Enter') {
                        event.preventDefault(); 
                        cupomVerificado = verificarCupom(cupom.value)
                    }
                    if(cupomVerificado){
                        valorTotalComCupom = aplicarCupom(valorTotal,cupomVerificado)
                        total.innerText = "Total: R$" + valorTotalComCupom.toFixed(2)
                        document.querySelector("#cupom-valido").style.visibility = "visible"
                    } else {
                        total.innerText = "Total: R$" + valorTotal.toFixed(2)
                        document.querySelector("#cupom-valido").style.visibility = "hidden"
                    }
                    
                })
                
                total.innerText = "Total: R$" + valorTotal.toFixed(2)
            } else {
                document.querySelector("#carrinho").style.display = "none"
            }
        }
}

export function calcularFrete(cep) {
  const cepLimpo = String(cep).replace(/\D/g, '');

  if (cepLimpo.length !== 8) {
    return { erro: true, mensagem: "CEP inválido. Digite 8 números." };
  }

  const cepNumero = Number(cepLimpo);
  let valorFrete = 0;
  let regiao = "";

  if (cepNumero >= 1000000 && cepNumero <= 39999999) {
    regiao = "Sudeste";
    valorFrete = 15.00;
  } else if (cepNumero >= 70000000 && cepNumero <= 99999999) {
    regiao = "Sul / Centro-Oeste";
    valorFrete = 25.00;
  } else {
    regiao = "Norte / Nordeste";
    valorFrete = 35.00;
  }

  return {
    erro: false,
    cep: cepLimpo,
    regiao: regiao,
    frete: valorFrete
  };
}
