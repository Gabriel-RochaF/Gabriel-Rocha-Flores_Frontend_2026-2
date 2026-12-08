import { alternarBanido, calcularFaturamento, calcularTicketMedio, getBanidos, getCompras, getMensagensContato, getUsuarios, obterTop5ProdutosMaisVendidos, verificarBanido } from "./storage.js"
import { mostrarDetalhesCompra, protecaoLogin, renderizarGraficoVendas } from "./ui.js"
import { comparacaoParaPesquisar, desformatarData, destacarPesquisa, formatarMoeda } from "./utils.js"

window.onload = function(){
    organizarTabelaClientes("id")
    ordenarMesagemsCliente()
    ordenarComprasClientes()
    protecaoLogin()
    const totalClientes = document.querySelector("#total-clientes")
    totalClientes.innerText = getUsuarios().filter(user => user.perfil !== "administrador").length
    const pesquisarClientes = document.querySelector("#pesquisar-clientes")
    pesquisarClientes.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            organizarTabelaClientes("id", pesquisarClientes.value)
        }
    })
    pesquisarClientes.addEventListener("input", (event) => {
        organizarTabelaClientes()
    })
    const botaoAvancar = document.querySelector("#avancar")
    atualizarBotoes()
    botaoAvancar.addEventListener('click', () =>{
        paginaAtual ++
        paginarTabelaClientes()
        atualizarBotoes()
    })
    const botaoRetornar = document.querySelector("#retornar")
    botaoRetornar.addEventListener('click', () =>{
        paginaAtual --
        paginarTabelaClientes()
        atualizarBotoes()
    })

    const idTabelaCliente = document.querySelector("#idTabelaCliente")
    idTabelaCliente.addEventListener('click', () =>{
        organizarTabelaClientes("id")
    })
    const nomeTabelaCliente = document.querySelector("#nomeTabelaCliente")
    nomeTabelaCliente.addEventListener('click', () =>{
        organizarTabelaClientes("nome")
    })
    const emailTabelaCliente = document.querySelector("#emailTabelaCliente")
    emailTabelaCliente.addEventListener('click', () =>{
        organizarTabelaClientes("email")
    })
    const cpfTabelaCliente = document.querySelector("#cpfTabelaCliente")
    cpfTabelaCliente.addEventListener('click', () =>{
        organizarTabelaClientes("cpf")
    })

    const camposDePesquisa = document.querySelector("#campos-de-pesquisa")
    camposDePesquisa.addEventListener('input', (event) => {  
        ordenarComprasClientes()
    }) 
    camposDePesquisa.addEventListener('submit', (event) => {
        event.preventDefault()
        console.log("TESTE")
        let formData = new FormData(camposDePesquisa)  
        ordenarComprasClientes(formData)
    }) 
    
}

function organizarTabelaClientes(coluna, filtro){
    paginaAtual = 1
    const tabelaClientes = document.querySelector("#tabela-clientes")
    const tbody = tabelaClientes.querySelector('tbody')
    tbody.innerHTML = ""
    let numClientesPagina = 0
    let numPagina = 1
     const tipoFiltro = document.querySelector("#dado-cliente-pesquisado").value
    ordenarClientes(coluna, filtro).forEach(usuario => {
        if (usuario.perfil === "administrador"){
            return
        }
        const tr = document.createElement('tr')
        numClientesPagina ++
        if (numClientesPagina > 10){
            numPagina ++
        }
        tr.classList.add("paginasTabelaCliente")
        tr.classList.add("pagina" + numPagina)

        const tdIdCliente = document.createElement('td')
        tdIdCliente.innerHTML = (filtro && tipoFiltro === "id") ? destacarPesquisa(usuario.id, filtro) : usuario.id
        tr.appendChild(tdIdCliente)

        const tdNomeCliente = document.createElement('td')
        tdNomeCliente.innerHTML =  (filtro && tipoFiltro === "nome") ? destacarPesquisa(usuario.nome, filtro) : usuario.nome
        tr.appendChild(tdNomeCliente)

        const tdEmailCliente = document.createElement('td')
        tdEmailCliente.innerHTML =  (filtro && tipoFiltro === "email") ? destacarPesquisa(usuario.email, filtro) : usuario.email
        tr.appendChild(tdEmailCliente)

        const tdCpfCliente = document.createElement('td')
        tdCpfCliente.innerHTML = (filtro && tipoFiltro === "cpf") ? destacarPesquisa(usuario.cpf, filtro) : usuario.cpf
        tr.appendChild(tdCpfCliente)

        const thBotaoBanir = document.createElement('th')
        let botaoBanir = document.createElement('button')
        botaoBanir.innerText = "Banir"
        botaoBanir.classList.add("botao-banir")
        let banido = verificarBanido(usuario.email)
        if (banido){
            botaoBanir.classList.add("botao-banido")
            botaoBanir.innerText = "Desbanir"
        } else {
            botaoBanir.classList.remove("botao-banido")
            botaoBanir.innerText = "Banir"
        }
        botaoBanir.addEventListener('click', () => {
            alternarBanido(usuario.email)
            banido = verificarBanido(usuario.email)
            if (banido){
                botaoBanir.classList.add("botao-banido")
                botaoBanir.innerText = "Desbanir"
            } else {
                botaoBanir.classList.remove("botao-banido")
                botaoBanir.innerText = "Banir"
            }
        })
        thBotaoBanir.appendChild(botaoBanir)
        tr.appendChild(thBotaoBanir)
        
        tbody.appendChild(tr)
    });
    atualizarBotoes()
    paginarTabelaClientes()
}

let colunaAtual = "";
let ordemCrescente = true;

function ordenarClientes(coluna, filtro) {
    let dados = getUsuarios()
    if (filtro){
        const tipoFiltro = document.querySelector("#dado-cliente-pesquisado").value
        switch (tipoFiltro) {
            case "nome":
                dados = dados.filter(dado => comparacaoParaPesquisar(dado.nome, filtro))
                break;
            case "id":
                dados = dados.filter(dado => comparacaoParaPesquisar(dado.id, filtro))
                break;
            case "email":
                dados = dados.filter(dado => comparacaoParaPesquisar(dado.email, filtro))
                break
            case "cpf":
                dados = dados.filter(dado => comparacaoParaPesquisar(dado.cpf, filtro))
                break
            default:
                break;
        }
    }
    if (coluna){
        if (colunaAtual === coluna) {
            ordemCrescente = !ordemCrescente;
        } else {
            colunaAtual = coluna;
            ordemCrescente = true;
        }
    }
    return [...dados].sort((a, b) => {
        let valorA = a[colunaAtual];
        let valorB = b[colunaAtual];

        if (colunaAtual === "cpf") {
        valorA = valorA.replace(/\D/g, "");
        valorB = valorB.replace(/\D/g, "");
        }

        const comparacao = valorA.localeCompare(valorB, "pt-BR", { numeric: true });

        return ordemCrescente ? comparacao : -comparacao;
    });
}
let paginaAtual = 1
function paginarTabelaClientes(){
    const paginas = document.querySelectorAll(".paginasTabelaCliente")
    paginas.forEach(element => {
        element.style.display = "none"
    });
    const paginasSelecionadas = document.querySelectorAll(".pagina" + paginaAtual)
    paginasSelecionadas.forEach(element => {
        element.style.display = ""
    });
}

function atualizarBotoes(){
    const botaoAvancar = document.querySelector("#avancar")
    const botaoRetornar = document.querySelector("#retornar")
    if (!document.querySelector(".pagina" + (paginaAtual + 1))){
        botaoAvancar.disabled = true
        botaoAvancar.innerText = "Avançar"
    } else {
        botaoAvancar.disabled = false
        botaoAvancar.innerText = "Pagina " + (paginaAtual + 1)
    }
    if (!document.querySelector(".pagina" + (paginaAtual - 1))){
        botaoRetornar.disabled = true
        botaoRetornar.innerText = "Retornar"
    } else {
        botaoRetornar.disabled = false
        botaoRetornar.innerText = "Pagina " + (paginaAtual - 1)
    }
}

export function ordenarComprasClientes(formData){
    const templatePedido = document.querySelector("#tmplt-pedido")    
    if (!templatePedido){
        return
    }
    const tabelasPedidos = document.querySelector("#tabelas-pedidos")
    tabelasPedidos.querySelector('form').style.display = ""
    document.querySelector("#total-de-compras").innerText = getCompras().length
    document.querySelector("#faturamento").innerText = formatarMoeda(calcularFaturamento())
    document.querySelector("#ticket-medio").innerText = formatarMoeda(calcularTicketMedio())
    const top5produtos = document.querySelector("#top-5-produtos")
    obterTop5ProdutosMaisVendidos().forEach(produto => {
        const li = document.createElement('li')
        li.innerText = produto.nomeProduto
        top5produtos.appendChild(li)
    });

    renderizarGraficoVendas()
    if (!getCompras()){
        tabelasPedidos.querySelector('h4').innerText = "Nenhuma Compra Realizada ainda"
        tabelasPedidos.querySelector('form').style.display = "none"
        return
    }

    let compras = getCompras()
    if (formData){
        if (formData.get("pesquisar-compras")){
            switch(formData.get("dado-compras-pesquisada")){
                case "id":
                    compras = compras.filter(compra => comparacaoParaPesquisar(compra.idCompra, formData.get("pesquisar-compras")))
                    break;
                case "cliente":
                    compras = compras.filter(compra => comparacaoParaPesquisar(compra.cliente.nome, formData.get("pesquisar-compras")))
                    break
            }
        }
        if (formData.get("pesquisar-produto-compras")){
            compras = compras.filter(compra => {
                return compra.itens.some(item => comparacaoParaPesquisar(item.nomeProduto, formData.get("pesquisar-produto-compras")))
            })
        }
        if (formData.get("data-inicial")){
            const dataInicialStr = formData.get("data-inicial")
            const [ano, mes, dia] = dataInicialStr.split('-')
            const dataInicial = new Date(ano, mes - 1, dia, 0, 0, 0)
            
            compras = compras.filter(compra => desformatarData(compra.data) >= dataInicial)    
        }
        if (formData.get("data-final")){
            const dataFinalStr = formData.get("data-final")
            const [ano, mes, dia] = dataFinalStr.split('-')
            const dataFinal = new Date(ano, mes - 1, dia, 23, 59, 59, 999)

            compras = compras.filter(compra => desformatarData(compra.data) <= dataFinal)    
        }
    }
    if (compras.length <= 0){
        tabelasPedidos.querySelector('h4').innerText = "Nenhuma Compra Encontrada"
    }
    const camposDePesquisa = document.querySelector("#campos-de-pesquisa")    

    const divPedidos = document.querySelector("#tabela-pedido")
    divPedidos.innerText = ""
    compras.forEach(compra => {
        let copiaTemplate = templatePedido.content.cloneNode(true);

        copiaTemplate.querySelector(".numPedido").innerText = compra.idCompra

        copiaTemplate.querySelector(".clientePedido").innerText = compra.cliente.nome

        copiaTemplate.querySelector(".dataPedido").innerText = compra.data

        copiaTemplate.querySelector(".totalPedido").innerText = formatarMoeda(compra.valorTotal)

        const botaoDetalhesCompra = copiaTemplate.querySelector(".botao-mostrar-detalhes")

        botaoDetalhesCompra.addEventListener('click', () => {
            mostrarDetalhesCompra(compra.idCompra)
        })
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

function ordenarMesagemsCliente() {
    const areaMensagems = document.querySelector("#area-mensagens")
    const templateMensagem = document.querySelector("#template-mensagem")
    if (getMensagensContato().length <= 0) {
        document.querySelector("#aviso-nenhuma-mensagem").innerText = "Nenhuma Mensagem"
    } else {
        document.querySelector("#aviso-nenhuma-mensagem").innerText = ""
    }
    getMensagensContato().forEach(mensagem => {
        const copiaTemplate = templateMensagem.content.cloneNode(true);
        copiaTemplate.querySelector(".nome-cliente").innerText = mensagem.nome
        copiaTemplate.querySelector(".data-mensagem").innerText = mensagem.data
        copiaTemplate.querySelector(".email-contato").innerText = mensagem.email
        copiaTemplate.querySelector(".mensagem-cliente").innerText = mensagem.mensagem
        areaMensagems.appendChild(copiaTemplate)
    });
}