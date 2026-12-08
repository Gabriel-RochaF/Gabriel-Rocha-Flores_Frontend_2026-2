import { produtos } from "../data/produtos.js";
import { criptografarSenha } from "./auth.js";
import { aplicarCupom, atualizarCarrinhoVisual } from "./carrinho.js";
import { formatarData, getValorTotal } from "./utils.js";

export async function salvarDadosCliente(dados){
    try{
        let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
        let id = gerarID()
        const usuario = {
            id : id,
            perfil : "cliente",
            nome : dados.get("nome"),
            cpf : dados.get("cpf"),
            email : dados.get("email"),
            telefone : dados.get("telefone"),
            senha : await criptografarSenha(dados.get("senha"),id)
        }
        let emailJaCadastrado = usuarios.some(element => element.email === usuario.email)

        if (emailJaCadastrado){
            return "email"
        }
        let cpfJaCadastrado = usuarios.some(element => element.cpf === usuario.cpf)

        if (cpfJaCadastrado){
            return "cpf"
        }
        usuarios.push(usuario)
        localStorage.setItem("usuarios", JSON.stringify(usuarios))
        setUsuarioLogado(usuario)
        return true
    } catch (error){
        console.log("ERRO:" + error)
        return false
    }
}

export async function atualizarDadosClientes(dados) {
    try{
        const usuarios = JSON.parse(localStorage.getItem("usuarios"))
        const usuariosAtualizado = await Promise.all(usuarios.map(async (usuario) => {
            if (usuario.id === getUsuarioLogado().id){
                let usuarioEditado
                if(dados.get("senha").trim() !== ""){
                    usuarioEditado = {
                        ...usuario,
                        nome : dados.get("nome"),
                        cpf : dados.get("cpf"),
                        email : dados.get("email"),
                        telefone : dados.get("telefone"),
                        senha : await criptografarSenha(dados.get("senha"),getUsuarioLogado().id)
                    }
                } else {
                    usuarioEditado = {
                        ...usuario,
                        nome : dados.get("nome"),
                        cpf : dados.get("cpf"),
                        email : dados.get("email"),
                        telefone : dados.get("telefone")
                    } 
                }
                setUsuarioLogado(usuarioEditado);
                return usuarioEditado;
            }
            return usuario;
        }))

        localStorage.setItem("usuarios",JSON.stringify(usuariosAtualizado))
        return true
    } catch (error){
        console.log("ERRO:" + error)
        return false
    }
}
export function setUsuarioLogado(usuario){
    try {
        localStorage.setItem("usuario",JSON.stringify(usuario))
        return true
    } catch (error){
        return false
    }   
}

export function getUsuarioLogado(){
    return JSON.parse(localStorage.getItem("usuario"))
}
export function getUsuarios(){
    let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
    return usuarios
}
export function setFimTimer(){
    let fimTimer = localStorage.getItem("fimTimer")

    if (!fimTimer) {
        fimTimer = Date.now() + 60000
        localStorage.setItem("fimTimer", fimTimer)
    }
    return Number(fimTimer)
}
export function getFimTimer(){
    const fimTimer = localStorage.getItem("fimTimer")
    return fimTimer ? Number(fimTimer) : null
}

export function removeTimer(){
    localStorage.removeItem("fimTimer");
}
export function setTimerLogin(){
    let fimTimer = localStorage.getItem("fimTimerLogin")

    if (!fimTimer) {
        fimTimer = Date.now() + 1800000
        localStorage.setItem("fimTimerLogin", fimTimer)
    }
    return Number(fimTimer)
}

export function resetarTempoLogin(){
    let fimTimer = localStorage.getItem("fimTimerLogin")
    if (fimTimer && Date.now() < fimTimer) {
        fimTimer = Date.now() + 1800000
        localStorage.setItem("fimTimerLogin", fimTimer)
    } else {
        deslogar()
    }
}
export function getTimerLogin(){
    const fimTimer = localStorage.getItem("fimTimerLogin")
    return fimTimer ? Number(fimTimer) : null
}

export function removeTimerLogin(){
    localStorage.removeItem("fimTimerLogin");
}

export function verificaEmailNovoJaCadastrado(email){
    let usuarios = JSON.parse(localStorage.getItem("usuarios"))
    let emailJaCadastrado = false
    const usuariosAtualizado = usuarios.map(async (usuario) => {
        if (usuario.id !== getUsuarioLogado().id && usuario.email === email){
            emailJaCadastrado = true
        }
    })
    return emailJaCadastrado
}

export function verificaCPFNovoJaCadastrado(cpf){
    let usuarios = JSON.parse(localStorage.getItem("usuarios"))
    let cpfJaCadastrado = false
    const usuariosAtualizado = usuarios.map(async (usuario) => {
        if (usuario.id !== getUsuarioLogado().id && usuario.cpf === cpf){
            cpfJaCadastrado = true
        }
    })
    return cpfJaCadastrado
}

export function dadosDiferentes(dados){
    if (getUsuarioLogado().nome !== dados.get("nome")){
        return true
    } else if (getUsuarioLogado().cpf !== dados.get("cpf")){
        return true
    } else if (getUsuarioLogado().email !== dados.get("email")){
        return true
    } else if (getUsuarioLogado().senha !== dados.get("senha") && dados.get("senha").trim() !== ""){
        return true
    } else if (getUsuarioLogado().telefone !== dados.get("telefone")){
        return true
    }
    return false
}

export function deletarConta(){
    let usuario = getUsuarioLogado()
    let usuarios = getUsuarios();

    let usuariosAtualizados = usuarios.filter((u) => u.id !== usuario.id)

    localStorage.setItem("usuarios",JSON.stringify(usuariosAtualizados))
    localStorage.removeItem("usuario")
    return usuario
}

export function deslogar(){
    localStorage.removeItem("usuario")
    removeTimerLogin();
}

export async function criarAdministrador(){
    const emailAdministrador = "SuperShow@admin.com.br"
    const usuarios = getUsuarios()
    if (!usuarios.some(usuario => usuario.email === emailAdministrador)){
        const id = gerarID()
        const usuario = {
            id : id,
            perfil : "administrador",
            nome : "Administrador site",
            cpf : "198.701.171-63",
            email : emailAdministrador,
            telefone : "(48) 98412-3759",
            senha : await criptografarSenha("12345678",id)
        }
        usuarios.push(usuario)
        localStorage.setItem("usuarios", JSON.stringify(usuarios))
    };
}

function gerarID(){
    const usuarios = getUsuarios()
    let id;
    for (let index = 0; index <= usuarios.length; index++) {            
        const idTestado = "C" + String(index + 1).padStart(4,"0")
        if (!usuarios.some(usuario => usuario.id === idTestado)){
            id = idTestado
            break
        }
    }
    return id
}

export function getCarrinhoCliente(idCliente){
    const carrinhos = JSON.parse(localStorage.getItem("carrinhos")) || []
    return carrinhos.find(carrinho => carrinho.idCliente === idCliente) || null
}

export function criarCarrinho(idCliente,idproduto){
    idproduto = Number(idproduto)
    const carrinhos = JSON.parse(localStorage.getItem("carrinhos")) || []
    const carrinhoExistente = carrinhos.find(c => c.idCliente === idCliente);

    let produtosCarrinho = carrinhoExistente?.produtosCarrinho || []
    let produtoJaNoCarrinho = produtosCarrinho.find(produto => produto.id === idproduto) || null
    
    let produtoCadastrado = getProdutos().find(p => p.id === idproduto)
    
    if (!produtoCadastrado){
        return
    }
    if(produtoJaNoCarrinho){
        produtoJaNoCarrinho.quantidade += 1
    } else {
        const produto = {
            ...produtoCadastrado,
            quantidade : 1,
        }
        produtosCarrinho.push(produto)
    }
    
    const carrinho = {
        idCliente : idCliente,
        produtosCarrinho :  produtosCarrinho
    }
    let carrinhosAtualizados
    if (carrinhoExistente){
        carrinhosAtualizados = carrinhos.map(c => {
            if (c.idCliente === idCliente){
                c = carrinho        
            }
            return c
        })
    } else {
        carrinhosAtualizados = carrinhos
        carrinhosAtualizados.push(carrinho)
    }
    localStorage.setItem("carrinhos",JSON.stringify(carrinhosAtualizados))
    atualizarCarrinhoVisual()
}
export function diminuirProdutoCarrinho(idCliente,idproduto){
    idproduto = Number(idproduto)
    const carrinhos = JSON.parse(localStorage.getItem("carrinhos")) || []
    const carrinhoExistente = carrinhos.find(c => c.idCliente === idCliente);

    let produtosCarrinho = carrinhoExistente?.produtosCarrinho || []
    let produtoJaNoCarrinho = produtosCarrinho.find(produto => produto.id === idproduto) || null
    
    let produtoCadastrado = getProdutos().find(p => p.id === idproduto)
    
    if (!produtoCadastrado){
        return
    }
    if (produtoJaNoCarrinho.quantidade - 1 > 0){
        produtoJaNoCarrinho.quantidade -= 1
    } else {
        removerProdutoCarrinho(idproduto)
        return
    }
   
    
    const carrinho = {
        idCliente : idCliente,
        produtosCarrinho :  produtosCarrinho
    }
    let carrinhosAtualizados
    if (carrinhoExistente){
        carrinhosAtualizados = carrinhos.map(c => {
            if (c.idCliente === idCliente){
                c = carrinho        
            }
            return c
        })
    } else {
        carrinhosAtualizados = carrinhos
        carrinhosAtualizados.push(carrinho)
    }
    localStorage.setItem("carrinhos",JSON.stringify(carrinhosAtualizados))
    atualizarCarrinhoVisual()
}
export function getCarrinhos(){
    return JSON.parse(localStorage.getItem("carrinhos")) || []
}
export function removerProdutoCarrinho(idproduto){
    let carrinho = getCarrinhoCliente(getUsuarioLogado().id);
    let carrinhos = getCarrinhos()

    let produtosCarrinhoAtualizados = carrinho.produtosCarrinho.filter((p) => p.id !== Number(idproduto))
    let carrinhoAtualizado = carrinho;
    carrinhoAtualizado.produtosCarrinho = produtosCarrinhoAtualizados
    let carrinhosAtualizados = carrinhos.filter((c) => c.idCliente !== getUsuarioLogado().id)
    if (produtosCarrinhoAtualizados.length !== 0){
        carrinhosAtualizados.push(carrinhoAtualizado)
    }
    localStorage.setItem("carrinhos",JSON.stringify(carrinhosAtualizados))
    atualizarCarrinhoVisual()
}

export function definirProdutos(produtos){
    localStorage.setItem("produtos",JSON.stringify(produtos))
}

export function getProdutos(){
    let p = JSON.parse(localStorage.getItem("produtos"))
    if (p){
        return p
    } else {
        definirProdutos(produtos)
        return getProdutos()
    }
}

export function criarCarrinhoVisitante(idproduto){
    idproduto = Number(idproduto)
    const carrinhoVisitante = JSON.parse(localStorage.getItem("carrinhoVisitante")) || []

    let produtoJaNoCarrinho = carrinhoVisitante.find(produto => produto.id === idproduto) || null
    
    let produtoCadastrado = getProdutos().find(p => p.id === idproduto)
    
    if (!produtoCadastrado){
        return
    }
    if(produtoJaNoCarrinho){
        produtoJaNoCarrinho.quantidade += 1
    } else {
        const produto = {
            ...produtoCadastrado,
            quantidade : 1,
        }
        carrinhoVisitante.push(produto)
    }
    
    localStorage.setItem("carrinhoVisitante",JSON.stringify(carrinhoVisitante))
    atualizarCarrinhoVisual()
}

export function getCarrinhoVisitante(){
    return JSON.parse(localStorage.getItem("carrinhoVisitante"))
}

export function removerProdutoCarrinhoVisitante(idproduto){
    let carrinho = getCarrinhoVisitante()

    carrinho = carrinho.filter((p) => p.id !== Number(idproduto))
    
    localStorage.setItem("carrinhoVisitante",JSON.stringify(carrinho))
    if (getCarrinhoVisitante().length < 1){
        localStorage.removeItem("carrinhoVisitante")
    }
    atualizarCarrinhoVisual()
}

export function diminuirProdutoCarrinhoVisitante(idproduto){
    idproduto = Number(idproduto)
    const carrinhoVisitante = JSON.parse(localStorage.getItem("carrinhoVisitante")) || []

    let produtoJaNoCarrinho = carrinhoVisitante.find(produto => produto.id === idproduto) || null
    
    let produtoCadastrado = getProdutos().find(p => p.id === idproduto)
    
    if (!produtoCadastrado){
        return
    }
    if (produtoJaNoCarrinho.quantidade - 1 > 0){
        produtoJaNoCarrinho.quantidade -= 1
    } else {
        removerProdutoCarrinhoVisitante(idproduto)
        return
    }
   
    localStorage.setItem("carrinhoVisitante",JSON.stringify(carrinhoVisitante))
    atualizarCarrinhoVisual()
}

export function excluirCarrinhoVisitante(){
    localStorage.removeItem("carrinhoVisitante")
}

export function salvarToast(mensagem){
    localStorage.setItem("toastPendente",JSON.stringify(mensagem))
}
export function getToast(){
    return JSON.parse(localStorage.getItem("toastPendente"))
}
export function removeToast(){
    localStorage.removeItem("toastPendente")
}

export function registrarCompra(Cupom,valorFrete, formaDePagamento){
    let compras = JSON.parse(localStorage.getItem("compras")) || []
    let produtosComprados = getCarrinhoCliente(getUsuarioLogado().id).produtosCarrinho
    let informacoesProdutos = []
    let subtotal = getValorTotal(getUsuarioLogado().id)
    let frete = valorFrete
    let produtosNoSistema = getProdutos()
    produtosComprados.forEach(produtoComprado => {
        produtosNoSistema.forEach(produto => {
            if(produto.id === produtoComprado.id){
                produto.estoque -= produtoComprado.quantidade
            }
        });
        const p = {
            idproduto : produtoComprado.id,
            nomeProduto : produtoComprado.nome,
            precoUnitario : produtoComprado.preco,
            quantidade : produtoComprado.quantidade
        }
        removerProdutoCarrinho(produtoComprado.id)
        informacoesProdutos.push(p)
    });
    let idCompra = "CP" + String(compras.length + 1).padStart(3,"0")
    let valorTotal = aplicarCupom(subtotal,Cupom) + frete
    const compraDoCliente = {
        idCompra : idCompra,
        cliente : {
            idCliente : getUsuarioLogado().id,
            nome : getUsuarioLogado().nome,
            email : getUsuarioLogado().email
        },
        itens : informacoesProdutos,
        subtotal : subtotal,
        desconto : Number(((subtotal + frete) - valorTotal).toFixed(2)),
        frete : frete,
        valorTotal : valorTotal,
        formaDePagamento : formaDePagamento,
        data : formatarData(Date.now()),
        status : "pago"
    }
    compras.push(compraDoCliente)
    localStorage.setItem("compras",JSON.stringify(compras))
    definirProdutos(produtosNoSistema)
    return idCompra
}
export function getCompras(){
    return JSON.parse(localStorage.getItem("compras"))
}
export function getComprasCliente(){
    let idCliente = getUsuarioLogado().id
    let compras = getCompras()
    if (!compras){
        return
    }
    let comprasCliente = compras.filter(compra => compra.cliente.idCliente === idCliente) 
    if (comprasCliente.length > 0) {
        return comprasCliente
    }
    return 
}

export function getCompraPorId(idCompra) {
    const compras = getCompras() || [];
    return compras.find(compra => compra.idCompra === idCompra) || null;
}

export function atualizarStatusCompra(idCompra, novoStatus) {
    const compras = getCompras() || [];
    let compraEncontrada = false;

    const comprasAtualizadas = compras.map(compra => {
        if (compra.idCompra === idCompra) {
            compraEncontrada = true;
            return {
                ...compra,
                status: novoStatus
            };
        }
        return compra;
    });

    if (compraEncontrada) {
        localStorage.setItem("compras", JSON.stringify(comprasAtualizadas));
        return true;
    }

    return false;
}

export function definirBanidos(banidos) {
    localStorage.setItem("banidos", JSON.stringify(banidos));
}

export function getBanidos() {
    return JSON.parse(localStorage.getItem("banidos")) || [];
}

export function alternarBanido(email) {
    const banidos = getBanidos();
    const index = banidos.indexOf(email);

    if (index === -1) {
        banidos.push(email);
        definirBanidos(banidos);
        return true;
    } else {
        banidos.splice(index, 1);
        definirBanidos(banidos);
        return false;
    }
}

export function verificarBanido(email) {
    const banidos = getBanidos();
    return banidos.includes(email);
}

export function calcularFaturamento() {
    const compras = getCompras() || [];
    
    const faturamento = compras
        .filter(compra => compra.status !== "cancelado")
        .reduce((acumulador, compra) => acumulador + Number(compra.valorTotal), 0);

    return Number(faturamento.toFixed(2));
}

export function calcularTicketMedio() {
    const compras = getCompras() || [];
    const comprasValidas = compras.filter(compra => compra.status !== "cancelado");

    if (comprasValidas.length === 0) {
        return 0;
    }

    const faturamentoTotal = calcularFaturamento();
    const ticketMedio = faturamentoTotal / comprasValidas.length;

    return Number(ticketMedio.toFixed(2));
}

export function obterTop5ProdutosMaisVendidos() {
    const compras = getCompras() || [];
    const vendasPorProduto = {};

    compras
        .filter(compra => compra.status !== "cancelado")
        .forEach(compra => {
            compra.itens.forEach(item => {
                if (!vendasPorProduto[item.idproduto]) {
                    vendasPorProduto[item.idproduto] = {
                        idproduto: item.idproduto,
                        nomeProduto: item.nomeProduto,
                        quantidadeTotal: 0
                    };
                }
                vendasPorProduto[item.idproduto].quantidadeTotal += Number(item.quantidade);
            });
        });

    return Object.values(vendasPorProduto)
        .sort((a, b) => b.quantidadeTotal - a.quantidadeTotal)
        .slice(0, 5);
}

export function obterVendasPorPeriodo(listaCompras = null) {
    const compras = listaCompras || getCompras() || [];
    const vendasAgrupadas = {};

    compras
        .filter(compra => compra.status !== "Cancelado" && compra.status !== "cancelado")
        .forEach(compra => {
            const dataLimpa = String(compra.data).split(" ")[0];
            vendasAgrupadas[dataLimpa] = (vendasAgrupadas[dataLimpa] || 0) + Number(compra.valorTotal);
        });

    const lista = Object.entries(vendasAgrupadas).map(([periodo, total]) => ({
        periodo,
        total: Number(total.toFixed(2))
    }));

    lista.sort((a, b) => {
        const [dA, mA, aA] = a.periodo.split("/");
        const [dB, mB, aB] = b.periodo.split("/");
        return new Date(`${aA}-${mA}-${dA}`) - new Date(`${aB}-${mB}-${dB}`);
    });

    const maiorValor = Math.max(...lista.map(item => item.total), 0);

    return lista.map(item => ({
        ...item,
        percentual: maiorValor > 0 ? Math.round((item.total / maiorValor) * 100) : 0
    }));
}

export function salvarMensagemContato(nome, email, mensagem) {
    try {
        const mensagens = JSON.parse(localStorage.getItem("mensagensContato")) || [];

        const novaMensagem = {
            id: "MSG" + String(mensagens.length + 1).padStart(3, "0"),
            nome: nome,
            email: email,
            mensagem: mensagem,
            data: formatarData(Date.now()),
            visualizado: false
        };

        mensagens.push(novaMensagem);
        localStorage.setItem("mensagensContato", JSON.stringify(mensagens));
        return true;
    } catch (error) {
        console.log("ERRO:" + error);
        return false;
    }
}

export function getMensagensContato() {
    return JSON.parse(localStorage.getItem("mensagensContato")) || [];
}

export function marcarMensagemComoVisualizada(id, status = true) {
    try {
        const mensagens = JSON.parse(localStorage.getItem("mensagensContato")) || [];
        const index = mensagens.findIndex(msg => msg.id === id);

        if (index !== -1) {
            mensagens[index].visualizado = status;
            localStorage.setItem("mensagensContato", JSON.stringify(mensagens));
            return true;
        }

        return false;
    } catch (error) {
        console.log("ERRO:" + error);
        return false;
    }
}

function salvarTema(tema) {
    localStorage.setItem('tema', tema);
}

export function alternarTema(btnTema) {
    document.body.classList.toggle('tema-escuro');
    
    if (document.body.classList.contains('tema-escuro')) {
        btnTema.innerHTML = '&#9728;';
        salvarTema('escuro');
    } else {
        btnTema.innerHTML = '&#9788;';
        salvarTema('claro');
    }
}

export function setTema(){
    const temaSalvo = localStorage.getItem('tema');
    const sistemaEscuro = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (temaSalvo === 'escuro' || (!temaSalvo && sistemaEscuro)) {
        document.body.classList.add('tema-escuro');
        document.getElementById('btn-tema').innerHTML = '&#9728;';
    }
}