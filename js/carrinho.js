import { criarCarrinho, criarCarrinhoVisitante, diminuirProdutoCarrinho, diminuirProdutoCarrinhoVisitante, getCarrinhoCliente, getCarrinhoVisitante, getUsuarioLogado, removerProdutoCarrinho, removerProdutoCarrinhoVisitante } from "./storage.js";
import { detalhesProdutos } from "./ui.js";
import { formatarMoeda, getValorTotal } from "./utils.js";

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
        },
        {
            codigo : "Z3R0FR3T3",
            tipo : "frete_gratis",
            valor : 0,
            valorMinimo : 150.0,
            vencimento : Date.parse("2026-12-31T23:59:59")
        }
    ]
export function verificarCupom(cupom){
    let dadosCupom = cupomAceitos.find(c => c.codigo === cupom)
    if (dadosCupom){
        return dadosCupom        
    }
}
export function verificarValidadeCupom(cupomVerificado){
    if (Date.now() <= cupomVerificado.vencimento){
        return true
    } else {
        return false
    }
}
export function aplicarCupom(valor, cupom){
    if (!cupom){
        return valor
    }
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
            
            let valorTotal;
            let carrinho;
            let usuarioLogado = getUsuarioLogado()
            if(usuarioLogado){
                let temCarrinho = getCarrinhoCliente(getUsuarioLogado().id)
                if (temCarrinho) {
                    carrinho = temCarrinho.produtosCarrinho
                    valorTotal = getValorTotal(getUsuarioLogado().id)
                }
            } else{
                carrinho = getCarrinhoVisitante()
                valorTotal = getValorTotal()
            }
            if (carrinho){
                document.querySelector("#carrinho").style.display = ""
                carrinho.forEach(produto => {
                    let copiaTemplateCarrinho = document.querySelector("#tmplt-carrinho").content.cloneNode(true);
                    let h3 = copiaTemplateCarrinho.querySelector('h3');
                    h3.innerText = produto.nome;

                    let img = copiaTemplateCarrinho.querySelector('img');
                    img.src = produto.imagem;
                    img.alt = produto.nome;
                    let h4 = copiaTemplateCarrinho.querySelector('h4');
                    h4.innerText = "Preço unitario: " + formatarMoeda(produto.preco);
                    let input = copiaTemplateCarrinho.querySelector('input');
                    input.id = "quantidade-"+ produto.nome.replaceAll(" ", "-").toLocaleLowerCase()
                    input.value = produto.quantidade;
                    let div = copiaTemplateCarrinho.querySelector('div');
                    let botaoRemover = copiaTemplateCarrinho.querySelector(".botao-remover")
                    let botaoAumentar = copiaTemplateCarrinho.querySelector(".adicionar-um")
                    let botaoDiminuir = copiaTemplateCarrinho.querySelector(".remover-um")
                    let label = copiaTemplateCarrinho.querySelector('label')
                    label.insertAdjacentHTML('afterend', formatarMoeda(produto.quantidade * produto.preco));
                    if (usuarioLogado){
                        botaoRemover.addEventListener('click', event =>{
                            removerProdutoCarrinho(produto.id)
                        })
                        botaoAumentar.addEventListener('click', event =>{
                            criarCarrinho(getUsuarioLogado().id,produto.id)
                        })
                        botaoDiminuir.addEventListener('click', event =>{
                            diminuirProdutoCarrinho(getUsuarioLogado().id,produto.id)
                        })
                    } else {
                        botaoRemover.addEventListener('click', event =>{
                            removerProdutoCarrinhoVisitante(produto.id)
                        })
                        botaoAumentar.addEventListener('click', event =>{
                            criarCarrinhoVisitante(produto.id)                            
                        })
                        botaoDiminuir.addEventListener('click', event =>{
                            diminuirProdutoCarrinhoVisitante(produto.id)
                        })
                    }
                    
                    if (produto.quantidade + 1 > produto.estoque){
                        botaoAumentar.disabled = true
                    } else {
                        botaoAumentar.disabled = false
                    }
                    
                    detalhesProdutos(produto,div)

                    areaProdutosCarrinho.appendChild(copiaTemplateCarrinho);
                });       
                total.innerText = "Total: " + formatarMoeda(valorTotal)
            } else {
                document.querySelector("#carrinho").style.display = "none"
            }
        }
}

export function calcularFrete(cep, valorCompra) {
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

  const VALOR_MINIMO_GRATIS = 200.00;

  if (valorCompra >= VALOR_MINIMO_GRATIS) {
    valorFrete = 0;
  }

  return {
    erro: false,
    cep: cepLimpo,
    regiao: regiao,
    valor: valorFrete,
    freteGratis: valorFrete === 0
  };
}
