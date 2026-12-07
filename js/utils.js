import { aplicarCupom, verificarCupom } from "./carrinho.js";
import { getCarrinhoCliente, getCarrinhoVisitante } from "./storage.js";

export function validarEmail(email){
    let regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regexEmail.test(email);
}

export function validarCPF(cpf){
    let regexCPF = /^[0-9]{3}.[0-9]{3}.[0-9]{3}-[0-9]{2}$/;
    let regexNumerosRepetidos = /^(\d)\1{10}$/;

    if (!regexCPF.test(cpf)){
        return false
    }

    const digitos = cpf.replace(/\D/g,"");
    if (regexNumerosRepetidos.test(digitos)){
        return false;
    }
    for (let t = 9; t < 11; t++){
        let soma = 0;
        for (let i = 0; i < t; i++){
            soma += Number(digitos[i]) * (t + 1 - i);
        }
        let resto = 11 - (soma % 11);
        if (resto === 10 || resto === 11){
            resto = 0
        }
        if (resto !== Number(digitos[t])){
            return false;
        }
    }
    return true
}

export function validarTelefone(telefone){
    let regexTelefone = /^\([0-9][1-9]\)\s9[0-9]{4}-[0-9]{4}/
    if (!regexTelefone.test(telefone)){
        return false
    }
    let ddd = telefone.replace(/\((\d{2})\)/, "$1")
    const dddsInvalidos = [23,25,26,29,36,39,52,56,57,58,59,72,76,78]
    dddsInvalidos.forEach(d => {
        if(Number(ddd) === d){
            return false
        }
    });
    return true
}

export function mascaraCPF(cpf){
    let cpfFormatado = cpf.replace(/\D/g,"")
    cpfFormatado = cpfFormatado.replace(/(\d{3})(\d)/,"$1.$2")
    cpfFormatado = cpfFormatado.replace(/(\d{3})(\d)/,"$1.$2")
    cpfFormatado = cpfFormatado.replace(/(\d{3})(\d{1,2})/,"$1-$2")
    cpfFormatado = cpfFormatado.replace(/(\d{3})(\d)/,"$1.$2")
    cpfFormatado = cpfFormatado.replace(/(-\d{2})\d+?$/,"$1")
    return cpfFormatado
}

export function mascaraTelefone(telefone){
    let telefoneFormatado = telefone.replace(/\D/g,"")
    telefoneFormatado = telefoneFormatado.replace(/(\d{2})(\d)/, "($1) $2")
    telefoneFormatado = telefoneFormatado.replace(/(\d{5})(\d)/, "$1-$2")
    telefoneFormatado = telefoneFormatado.replace(/(-\d{4})\d+?$/, "$1")
    return telefoneFormatado
}

function validarNumeroCartao(numero) {
  const limpo = String(numero).replace(/\D/g, '');

  if (limpo.length < 13 || limpo.length > 19) return false;

  let soma = 0;
  let dobrar = false;

  for (let i = limpo.length - 1; i >= 0; i--) {
    let digito = parseInt(limpo[i], 10);

    if (dobrar) {
      digito *= 2;
      if (digito > 9) digito -= 9;
    }

    soma += digito;
    dobrar = !dobrar;
  }

  return soma % 10 === 0;
}

function validarValidadeCartao(validade) {
  const match = String(validade).trim().match(/^(0[1-9]|1[0-2])\/(\d{2}|\d{4})$/);
  if (!match) return false;

  const mes = parseInt(match[1], 10);
  let ano = parseInt(match[2], 10);

  
  if (ano < 100) {
    ano += 2000;
  }

  const hoje = new Date();
  const anoAtual = hoje.getFullYear();
  const mesAtual = hoje.getMonth() + 1; 

  if (ano < anoAtual) return false;
  if (ano === anoAtual && mes < mesAtual) return false;

  return true;
}

function validarCVV(cvv) {
  return /^\d{3,4}$/.test(String(cvv).trim());
}

export function obterUltimos4Digitos(numero) {
  const limpo = String(numero).replace(/\D/g, '');
  if (limpo.length < 4) return null;
  
  return limpo.slice(-4);
}

export function processarCartao(numero, validade, cvv) {
  if (!validarNumeroCartao(numero)) {
    return { valido: false, erro: "Número de cartão inválido." };
  }
  if (!validarValidadeCartao(validade)) {
    return { valido: false, erro: "Cartão vencido ou data inválida." };
  }
  if (!validarCVV(cvv)) {
    return { valido: false, erro: "CVV inválido." };
  }

  return {
    valido: true,
    ultimosDigitos: obterUltimos4Digitos(numero) 
  };
}

export function mascaraCEP(valor) {
  return valor
    .replace(/\D/g, "") 
    .slice(0, 8)        
    .replace(/^(\d{5})(\d)/, "$1-$2"); 
}

export function mascaraCartao(valor) {
  return valor
    .replace(/\D/g, "") 
    .slice(0, 16) 
    .replace(/(\d{4})(?=\d)/g, "$1 "); 
}

export function mascaraValidade(valor) {
  return valor
    .replace(/\D/g, '') 
    .replace(/^(\d{2})(\d)/, '$1/$2') 
    .slice(0, 5); 
}

export function mascaraCVV(valor, maxDigitos = 3) {
  return valor
    .replace(/\D/g, "") 
    .slice(0, maxDigitos); 
}

export function validarPix(pix){
  if (!validarEmail(pix) && !validarCPF(pix)){
    return false
  } else {
    return true
  }
}

export function validarNome(campoNome){
  if (campoNome.value.trim().split(" ")[0].length< 3){      
      return "O Nome deve ter no minimo 3 caracteres";
  }
  if (campoNome.value.trim().split(" ")[1]== undefined){      
      return "Coloque nome e sobrenome";
  }
  if (campoNome.value.trim().split(" ")[1].length< 3){      
      return "Sobrenome deve ter no minimo 3 caracteres";
  }
  return false
}

export function getValorTotal(idCliente, cupom) {
  let carrinho
  if (idCliente){
    carrinho = getCarrinhoCliente(idCliente).produtosCarrinho;
  } else {
    carrinho = getCarrinhoVisitante()
  }
  
  if (!carrinho) {
    return 0;
  }
  
  const valorTotal = carrinho.reduce((total, produto) => {
    const preco = produto.preco || 0;
    const quantidade = produto.quantidade || 1;

    return total + (preco * quantidade);
  }, 0);
  if (cupom){
    const cupomVerificado = verificarCupom(cupom);

    if (cupomVerificado) {
      return aplicarCupom(valorTotal, cupomVerificado);
    }
  }

  return valorTotal;
}

export function formatarMoeda(valor){
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(valor);
}

export function formatarData(data){
  return new Intl.DateTimeFormat('pt-BR',{
    dateStyle:"short",
    timeStyle:"short"
  }).format(data)
}
export function desformatarData(texto) {
  const [dataParte, horaParte] = texto.replace(/"/g, '').split(', ');
  const [dia, mes, ano] = dataParte.split('/');
  const [hora, minuto] = horaParte.split(':');

  return new Date(ano, mes - 1, dia, hora, minuto);
}

export function validarCEP(cep) {
  const cepLimpo = String(cep).replace(/\D/g, "");
  return /^\d{8}$/.test(cepLimpo);
}

export function comparacaoParaPesquisar(comparado,pesquisa){
  comparado = comparado.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, "")
  pesquisa = pesquisa.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, "")

  return comparado.includes(pesquisa)
}

export function destacarPesquisa(textoOriginal, pesquisa) {
  const textoStr = String(textoOriginal);
  if (!pesquisa || !pesquisa.trim()) return textoStr;

  const normalizar = (str) =>
    String(str).toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, "");

  const textoNorm = normalizar(textoStr);
  const pesquisaNorm = normalizar(pesquisa);

  let resultado = "";
  let ultimoIndice = 0;
  let indice = textoNorm.indexOf(pesquisaNorm);

  while (indice !== -1) {
    resultado += textoStr.slice(ultimoIndice, indice);
    const trechoOriginal = textoStr.slice(indice, indice + pesquisaNorm.length);
    resultado += `<mark>${trechoOriginal}</mark>`;

    ultimoIndice = indice + pesquisaNorm.length;
    indice = textoNorm.indexOf(pesquisaNorm, ultimoIndice);
  }

  resultado += textoStr.slice(ultimoIndice);
  return resultado;
}

