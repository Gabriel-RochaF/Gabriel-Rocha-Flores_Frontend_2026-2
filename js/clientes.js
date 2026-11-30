import { criptografarSenha, iniciarContagemLogado } from "./auth.js";
import {atualizarDadosClientes, dadosDiferentes, getTimerLogin, getUsuarioLogado, resetarTempoLogin, salvarDadosCliente, setTimerLogin, verificaCPFNovoJaCadastrado, verificaEmailNovoJaCadastrado} from "./storage.js";
import { botãoDeletar, protecaoLogin } from "./ui.js";
import {mascaraCPF, mascaraTelefone, validarCPF, validarEmail, validarTelefone} from "./utils.js";

window.onload = function(){
    
    let formulario = document.querySelector("#formulario-cadastro")
    if (!formulario){
        formulario = document.querySelector("#formulario-perfil")
        const id = formulario.querySelector("#id")
    }
    const nome = formulario.querySelector("#nome-cadastro") 
    const cpf = formulario.querySelector("#cpf")
    const email = formulario.querySelector("#email-cadastro")
    const telefone = formulario.querySelector("#telefone")
    const senha = formulario.querySelector("#senha")
    const senhaConfirmacao = formulario.querySelector("#senha-confirmacao")
    const barraForcaSenha = document.querySelector("#nivel-forca-senha")
    const botoesVisibilidade = document.querySelectorAll(".botao-visibilidade")
    
    let visualizarSenha = false
    botãoDeletar()
    protecaoLogin()
    if (formulario === document.querySelector("#formulario-perfil")){
        id.value = getUsuarioLogado().id
        nome.value = getUsuarioLogado().nome
        cpf.value = getUsuarioLogado().cpf
        email.value = getUsuarioLogado().email
        telefone.value = getUsuarioLogado().telefone
    }
    botoesVisibilidade.forEach(botao => {        
        let areaSenha = botao.previousElementSibling
        let img = botao.querySelector('img')
        botao.addEventListener('click',(event)=>{
            if (!visualizarSenha) {
                img.src = "imagens/icones/olhoFechado.png"
                visualizarSenha = !visualizarSenha
                areaSenha.type = "text"
            } else {
                img.src = "imagens/icones/olhoAberto.png"
                visualizarSenha = !visualizarSenha
                areaSenha.type = "password"
            }
        })
    });
    cpf.addEventListener('input',(event) =>{
        event.target.value = mascaraCPF(event.target.value) 
    })
    
    telefone.addEventListener('input',(event) =>{
        event.target.value = mascaraTelefone(event.target.value) 
    })

    formulario.addEventListener('input', (event) => {
        event.target.setCustomValidity("")
    })

    
    senha.addEventListener('input', (event) =>{
        
        if (event.target.value.length < 8){
            barraForcaSenha.style.visibility = "hidden"
            return
        }
        let s = event.target.value
        let forcaSenha = 0;

        forcaSenha += Math.min(s.length - 8, 8)
                
        let caracteresEspeciais = s.match(/[^a-zA-Z0-9\s]/);
        if (caracteresEspeciais) {
            forcaSenha += Math.min(caracteresEspeciais.length, 4)
        }
        
        let sequenciaNumerica = /(?:012|123|234|345|456|567|678|789)/
        if (sequenciaNumerica.test(s)){
            forcaSenha -=3
        }

        let sequenciaDeLetras = /(?:abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz)/i;
        if (sequenciaDeLetras.test(s)){
            forcaSenha -=3
        } 
        barraForcaSenha.style.visibility = "visible"
        if (forcaSenha < 0){
            barraForcaSenha.style.color = "rgb(229, 2, 2)"
            barraForcaSenha.style.borderTopColor = "rgb(229, 2, 2)"
            barraForcaSenha.textContent = "Senha fraca"
        } else if (forcaSenha <=5){
            barraForcaSenha.style.color = "yellow"
            barraForcaSenha.style.borderTopColor = "yellow"
            barraForcaSenha.textContent = "Senha moderada"
        } else {
            barraForcaSenha.style.color = "rgb(2, 229, 2)"
            barraForcaSenha.style.borderTopColor = "rgb(2, 229, 2)"
            barraForcaSenha.textContent = "Senha forte"
        }        
        event.target.value = event.target.value.trim();
    })
    formulario.addEventListener('submit',async (event) => {
        event.preventDefault()
        if (nome.value.trim().split(" ")[0].length< 3){
            nome.setCustomValidity("O Nome deve ter no minimo 3 caracteres");
            nome.reportValidity();
            return;
        }
        if (nome.value.trim().split(" ")[1]== undefined){
            nome.setCustomValidity("Coloque nome e sobrenome");
            nome.reportValidity();
            return;
        }
        if (nome.value.trim().split(" ")[1].length< 3){
            nome.setCustomValidity("Sobrenome deve ter no minimo 3 caracteres");
            nome.reportValidity();
            return;
        }
        if (!validarCPF(cpf.value)){
            cpf.setCustomValidity("CPF invalido");
            cpf.reportValidity();
            return;
        }
        if (!validarEmail(email.value)){
            email.setCustomValidity("Email com formato invalido");
            email.reportValidity();
            return;
        }
        if (!validarTelefone(telefone.value)){
            telefone.setCustomValidity("Telefone invalido");
            telefone.reportValidity();
            return;
        }

        event.preventDefault
        if (formulario !== document.querySelector("#formulario-perfil")){
            if (senha.value.length < 8){
                senha.setCustomValidity("A senha deve ter no minimo 8 caracteres");
                senha.reportValidity();
                return;
            }
            if (senha.value !== senhaConfirmacao.value){
                senhaConfirmacao.setCustomValidity("As senhas não coincidem");
                senhaConfirmacao.reportValidity();
                return;
            } else{
                let salvouComSucesso = await salvarDadosCliente(new FormData(formulario))
                if (salvouComSucesso === true){
                    window.location.href = "index.html"
                    setTimerLogin()
                } else if (salvouComSucesso === "email"){
                    email.setCustomValidity("Email ja cadastrado");
                    email.reportValidity();
                    return;
                } else if (salvouComSucesso === "cpf"){
                    cpf.setCustomValidity("CPF ja cadastrado");
                    cpf.reportValidity();
                    return;
                } else {
                    alert("Ocorreu um erro, tente novamente mais tarde")
                }
            }
        } else {
            if (verificaEmailNovoJaCadastrado(email.value)){
                email.setCustomValidity("Email ja cadastrado");
                email.reportValidity();
                return;
            } else if (verificaCPFNovoJaCadastrado(cpf.value)){
                cpf.setCustomValidity("CPF ja cadastrado");
                cpf.reportValidity();
                return;
            }
            if (senhaConfirmacao.value.trim() !== "" || senha.value.trim() !== ""){
                if (senhaConfirmacao.value.length < 8){
                    senhaConfirmacao.setCustomValidity("A senha deve ter no minimo 8 caracteres");
                    senhaConfirmacao.reportValidity();
                    return;
                }
                if (senha.value.length < 8){
                    senha.setCustomValidity("A senha deve ter no minimo 8 caracteres");
                    senha.reportValidity();
                    return;
                }
                if (await criptografarSenha(senhaConfirmacao.value, getUsuarioLogado().id) !== getUsuarioLogado().senha){
                    senhaConfirmacao.setCustomValidity("Senha Incorreta");
                    senhaConfirmacao.reportValidity();
                    return;
                }
            }
            if (dadosDiferentes(new FormData(formulario))){
                await atualizarDadosClientes(new FormData(formulario))
                senhaConfirmacao.value = ""
                senha.value = ""
                barraForcaSenha.style.visibility = "hidden"
                document.querySelector("#aviso-senha").style.visibility = "visible"
                setTimeout(() => {
                    document.querySelector("#aviso-senha").style.visibility = "hidden";
                }, 3000);                
            }
            
        }    
    })
    
}