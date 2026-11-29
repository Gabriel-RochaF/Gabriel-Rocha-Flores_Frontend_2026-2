import { getFimTimer, getUsuarios, removeTimer, setFimTimer, usuarioLogado } from "./storage.js";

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
window.onload = function login(){
    let formulariologin = document.querySelector("#formulario-login")
    let email = formulariologin.querySelector("#email-login")
    let senha = formulariologin.querySelector("#senha")
    let usuarios = getUsuarios();
    let avisosLogin = formulariologin.querySelector("#avisos-login")
    let tentativas = 0;    

    formulariologin.addEventListener('submit',async (event) =>{
        let fimTimer = getFimTimer();
        event.preventDefault();
        console.log(fimTimer)
        console.log(tentativas)
        if (fimTimer !== null && Date.now() < fimTimer ){
            avisosLogin.style.visibility = "visible"
            let tempoRestante = Math.trunc((fimTimer - Date.now()) /1000)
            avisosLogin.textContent = "Muitas tentativas incorretas. Tente novamente em " + tempoRestante + " s"
            return
        } else if (fimTimer !== null && Date.now() >= fimTimer){
            removeTimer()
            tentativas = 0
        }
        avisosLogin.style.visibility = "hidden"
        let usuarioCadastrado = usuarios.find(element => element.email === email.value)
        if (!usuarioCadastrado){
            console.log(usuarioCadastrado)
            email.setCustomValidity("Este email não foi cadastrado");
            email.reportValidity();
            return;
        }
        const senhaCriptografada = await criptografarSenha(senha.value,usuarioCadastrado.id)
        let senhaCorreta = usuarios.find(element =>{
            return element.email === email.value && element.senha === senhaCriptografada
        })
        if (!senhaCorreta) {
            avisosLogin.textContent = "Email ou senha inválidos"
            avisosLogin.style.visibility = "visible"
            tentativas ++
            if (tentativas >= 3){
                fimTimer = setFimTimer()
                avisosLogin.textContent = "Muitas tentativas incorretas. Tente novamente em 60 s"
            }
            return;
        }

        let logado = await usuarioLogado(usuarioCadastrado)
        if (logado) {
            window.location.href = "index.html"
        } else {
            alert("Ocorreu um erro, tente novamente mais tarde")
        }
    })
}

