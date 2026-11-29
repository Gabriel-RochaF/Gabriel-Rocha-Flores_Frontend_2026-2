import { criptografarSenha } from "./auth.js";


export async function salvarDadosCliente(dados){
    try{
        let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
    
        const id = Date.now()
        const usuario = {
            id,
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
        usuarioLogado(usuario)
        return true
    } catch (error){
        console.log("ERRO:" + error)
        return false
    }
}
export function usuarioLogado(usuario){
    try {
        localStorage.setItem("usuario",JSON.stringify(usuario))
        return true
    } catch (error){
        return false
    }
    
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
    return fimTimer
}
export function getFimTimer(){
    return localStorage.getItem("fimTimer")
}

export function removeTimer(){
    localStorage.removeItem("fimTimer");
}