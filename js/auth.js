import { getFimTimer, getTimerLogin, getUsuarios, removeTimer, removeTimerLogin, setFimTimer, setTimerLogin, setUsuarioLogado,resetarTempoLogin, deslogar, getUsuarioLogado, getCarrinhoVisitante, criarCarrinho, excluirCarrinhoVisitante, verificarBanido } from "./storage.js";
import { mostrarToast, protecaoLogin } from "./ui.js";
async function gerarSaltPorId(id) {
    const codificador = new TextEncoder();
    const idComPrefixo = `super-show-supermercados-cripto-v1:cliente${String(id)}`;

    const hashBuffer = await globalThis.crypto.subtle.digest(
        "SHA-256",
        codificador.encode(idComPrefixo)
    );
    return new Uint8Array(hashBuffer).slice(0,16);
}

export async function criptografarSenha(senha,idCliente) {
    const codificador = new TextEncoder();
    const salt = await gerarSaltPorId(idCliente);

    const keyMaterial = await globalThis.crypto.subtle.importKey(
        "raw",
        codificador.encode(senha),
        { name: "PBKDF2"},
        false,
        ["deriveBits"]
    );

    const derivedBits = await globalThis.crypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            salt: salt,
            iterations: 600000,
            hash: "SHA-256"
        },
        keyMaterial,
        256
    );

    const hashArray = Array.from(new Uint8Array(derivedBits));
    return hashArray.map(b => b.toString(16).padStart(2,"0")).join("");

}
window.onload = async function login(){
    await protecaoLogin()
    const params = new URLSearchParams(window.location.search);
    const paginaRetorno = params.get("redirect");
    const mensagem = params.get("msg");

    if (mensagem === "login_necessario") {
        mostrarToast("Você precisa fazer login para Finalizar a compra.");
    }
    let formulariologin = document.querySelector("#formulario-login")
    if (!formulariologin){
        return
    }
    let email = formulariologin.querySelector("#email-login")
    let senha = formulariologin.querySelector("#senha")
    let usuarios = getUsuarios();
    let avisosLogin = formulariologin.querySelector("#avisos-login")
    let tentativas = 0;    
    let intervaloTimer = null;
    const botoesVisibilidade = document.querySelectorAll(".botao-visibilidade")
    let visualizarSenha = false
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
    
    let timerLogado = getTimerLogin();
    if (timerLogado !== null && Date.now() < timerLogado){
        iniciarContagemLogado(timerLogado);
    }

    function iniciarContagem(fimTimer) {
        clearInterval(intervaloTimer);

        const atualizarTela = () => {
            let tempoRestante = Math.trunc(((fimTimer - Date.now()) / 1000));
            if (tempoRestante > 0){
                avisosLogin.style.visibility = "visible";
                avisosLogin.textContent = "Muitas tentativas incorretas. Tente novamente em " + tempoRestante + " s"
            } else {
                clearInterval(intervaloTimer);
                avisosLogin.style.visibility = "hidden";
                avisosLogin.textContent = "";
                removeTimer();
                tentativas = 0;
            }

        }
        atualizarTela();
        intervaloTimer = setInterval(atualizarTela,1000);
    }

    let timerInicial = getFimTimer();
    if (timerInicial !== null && Date.now() < timerInicial){
        iniciarContagem(timerInicial);
    }
    formulariologin.addEventListener('submit',async (event) =>{
        let fimTimer = getFimTimer();
        event.preventDefault();
        console.log(fimTimer)
        console.log(tentativas)
        if (fimTimer !== null && Date.now() < fimTimer ){
            iniciarContagem(fimTimer)
            return
        } else if (fimTimer !== null && Date.now() >= fimTimer){
            removeTimer()
            tentativas = 0
        }
        avisosLogin.style.visibility = "hidden"
        let usuarioCadastrado = usuarios.find(element => element.email === email.value)
        console.log(usuarioCadastrado)
        if (!usuarioCadastrado){
            tentativas ++
            if (tentativas >= 3){
                fimTimer = setFimTimer()
                iniciarContagem(fimTimer)
            } else {
                avisosLogin.textContent = "Email ou senha inválidos"
                avisosLogin.style.visibility = "visible"
            }
            return;
        }
        
        const senhaCriptografada = await criptografarSenha(senha.value,usuarioCadastrado.id)
        let senhaCorreta = usuarios.find(element =>{
            return element.email === email.value && element.senha === senhaCriptografada
        })
        if (!senhaCorreta) {
            tentativas ++
            if (tentativas >= 3){
                fimTimer = setFimTimer()
                iniciarContagem(fimTimer)
            } else {
                avisosLogin.textContent = "Email ou senha inválidos"
                avisosLogin.style.visibility = "visible"
            }
            return;
        }

        if (verificarBanido(email.value)){
            avisosLogin.textContent = "Usuario Banido"
            avisosLogin.style.visibility = "visible"
            return
        }

        let logado = await setUsuarioLogado(usuarioCadastrado)
        const params = new URLSearchParams(window.location.search);
        const paginaRetorno = params.get("redirect");

        if (logado) {
            let carrinhoVisitante = getCarrinhoVisitante()
            if (carrinhoVisitante){
                carrinhoVisitante.forEach(produto => {
                    criarCarrinho(getUsuarioLogado().id, produto.id)
                    excluirCarrinhoVisitante()
                });
            }
            setTimerLogin()
            if(paginaRetorno){
                window.location.href = paginaRetorno
            } else {
                window.location.href = "index.html"
            }
        } else {
            mostrarToast("Ocorreu um erro, tente novamente mais tarde")
        }
    })

    
}

export function iniciarContagemLogado(fimTimer) {
        let intervaloTimer = null;
        const tempoLogado = document.querySelector("#tempo-restante-logado")
        clearInterval(intervaloTimer);

        const atualizarTela = () => {
            let tempoRestante = Math.trunc(((fimTimer - Date.now()) / 1000));
            if (tempoRestante > 0){
                const minutos = Math.floor(tempoRestante / 60);
                const segundos = tempoRestante % 60;

                tempoLogado.style.visibility = "visible";
                tempoLogado.textContent = "Tempo restante Logado: " + String(minutos).padStart(2, '0') +":" + String(segundos).padStart(2, '0')
            } else {
                clearInterval(intervaloTimer);
                tempoLogado.style.visibility = "hidden";
                if (getUsuarioLogado()){
                    mostrarToast("Login expirou")
                    window.location.href = "index.html"
                }
                deslogar()
            }

        }
        atualizarTela();
        intervaloTimer = setInterval(atualizarTela,1000);
    }




