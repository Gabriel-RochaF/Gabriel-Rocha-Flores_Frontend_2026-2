# Projeto Parte 1 Frontend
## Aluno: Gabriel Rocha Flores
### Descrição da loja
Para este trabalho foi escolhido fazer um site de um supermercado. O site conta com uma pagina inicial, de cadastro, de login, uma loja com carrinho e filtros de pesquisa, uma pagina de perfil com uma tabela de ultimas compras e uma pagina de relatorios com tabelas de clientes cadastrados e compras feitas no site com ambas as tabelas tendo uma area de pesquisa com seletor de qual informação será pesquisada
### Navegando pelo Site
Em todas as paginas do site você encontrara uma barra amarela no topo da pagina para navegação no site
![Tela Principal](imagensREADME/index.png)

Ao clicar na logo do supermercado no canto superior esquerdo da pagina voce ira parar na pagina inicial(index.html)
![alt text](imagensREADME/logoLink.png)

No canto superior direito da pagina se encontra os links para as outras paginas

![alt text](imagensREADME/links.png)

O primeiro link da esquerda para direita leva para a pagina de cadastro(cadastro.html)
![alt text](imagensREADME/cadastro.png)

O segundo leva para a pagina de login(login.html)
![alt text](imagensREADME/login.png)

O terceiro leva para a pagina de perfil(perfil.html)
![alt text](imagensREADME/perfil.png)

O quarto leva para a pagina da loja(loja.html)
![alt text](imagensREADME/loja.png)

E o quinto e ultimo leva para a pagina de relatórios(relatorios.html)
![alt text](imagensREADME/relatorios.png)
### Visualizar Mensagem de compra
No arquivo Stylesheet.css dentro da pasta CSS apague a area da linha 505 a 508 destacado na seguinte imagem

![area para deletar](imagensREADME/AreaParaDeletar.png)


### Validações
validação cadastro.html
![validação cadastro.html](printsValidação/validação-cadastro.html.png)
validação Impressão.css
![validação Impressão.css](printsValidação/validação-Impressao.css.png)
validação index.html
![validação index.html](printsValidação/validação-index.html.png)
validação login.html
![validação login.html](printsValidação/validação-login.html.png)
validação loja.html
![validação loja.html](printsValidação/validação-loja.html.png)
validação perfil.html
![validação perfil.html](printsValidação/validação-perfil.html.png)
validação relatórios.html
![validação relatórios.html](printsValidação/validação-relatorios.html.png)
validação Stylesheet.css
![validação Stylesheet.css](printsValidação/validação-Stylesheet.css.png)

### Estrutura de pasta
```shell
  .
  ├── CSS
  │   ├── Impressao.css
  │   └── Stylesheet.css
  ├── imagens
  │   ├── icones
  │   │   ├── carrinhoDeCompras.png
  │   │   ├── lupa.png
  │   │   ├── perfil-de-usuario.png
  │   │   └── tabela.png
  │   ├── Produtos
  │   │   ├── alcatra.png
  │   │   ├── Arroz.png
  │   │   ├── batata.png
  │   │   ├── detergente.png
  │   │   ├── feijao.png
  │   │   ├── leite.png
  │   │   ├── manteiga.png
  │   │   ├── ovos.png
  │   │   ├── patinho.png
  │   │   ├── sabaoEmPo.png
  │   │   └── tomate.png
  │   └── variados
  │       ├── PreçoBaixoTodoDia.png
  │       ├── super-shoe-supermercados-seeklogo.png
  │       └── supermercado.png
  ├── printsValidação
  │       ├── validação-cadastro.html.png
  │       ├── validação-Impressao.css.png
  │       ├── validação-index.html.png
  │       ├── validação-login.html.png
  │       ├── validação-loja.html.png
  │       ├── validação-perfil.html.png
  │       ├── validação-relatorios.html.png
  │       └── validação-Stylesheet.css.png
  ├── imagensREADME
  ├── cadastro.html
  ├── index.html
  ├── login.html
  ├── loja.html
  ├── perfil.html
  ├── README.md
  └── relatorios.html
```
# Projeto Parte 2

## Credenciais do Administrador

O usuário administrador é criado automaticamente na inicialização do sistema caso ainda não exista no `localStorage`:

* **E-mail:** `SuperShow@admin.com.br`
* **Senha:** `12345678`

---

## Cupons de Desconto e Regras de Frete

### Cupons Cadastrados

| Código | Tipo | Valor / Benefício | Valor Mínimo do Pedido | Vencimento |
| :--- | :--- | :--- | :--- | :--- |
| `DESC10` | Percentual | 10% de desconto | R$ 100,00 | 31/12/2026 às 23:59:59 |
| `MENOS20` | Fixo | R$ 20,00 de desconto | R$ 80,00 | 31/12/2026 às 23:59:59 |
| `FRETEZ3R0` | Frete Grátis | Isenção de frete | R$ 150,00 | 15/11/2026 às 23:59:59 *(Expirado)* |
| `Z3R0FR3T3` | Frete Grátis | Isenção de frete | R$ 150,00 | 31/12/2026 às 23:59:59 |

### Faixas de CEP e Valores de Frete

O cálculo de frete valida o formato de 8 dígitos numéricos (`00000-000`) e aplica a tarifa conforme a faixa numérica do CEP:

| Região | Faixa Numérica de CEP | Valor do Frete |
| :--- | :--- | :--- |
| **Sudeste** | `01000-000` a `39999-999` (`1000000` a `39999999`) | R$ 15,00 |
| **Sul / Centro-Oeste** | `70000-000` a `99999-999` (`70000000` a `99999999`) | R$ 25,00 |
| **Norte / Nordeste** | Demais faixas válidas | R$ 35,00 |

---

## Mapa do `localStorage`

Abaixo estão todas as chaves utilizadas pelo sistema para armazenamento no navegador:

| Chave | Tipo | Descrição / Conteúdo Armazenado |
| :--- | :--- | :--- |
| `usuarios` | `Array<Object>` | Lista de todos os usuários cadastrados (clientes e administrador), contendo `id`, `perfil`, `nome`, `cpf`, `email`, `telefone` e `senha` criptografada. |
| `usuario` | `Object` | Dados do usuário atualmente autenticado na sessão. Removido ao deslogar ou excluir conta. |
| `fimTimerLogin` | `Number` (Timestamp) | Timestamp de expiração da sessão do usuário logado (duração de 30 minutos / `1800000 ms`, renovado a cada ação). |
| `fimTimer` | `Number` (Timestamp) | Timestamp de controle de temporizador auxiliar (duração de 1 minuto / `60000 ms`). |
| `produtos` | `Array<Object>` | Catálogo de produtos disponíveis na loja, incluindo preços e quantidades em estoque atualizadas após cada compra. |
| `carrinhos` | `Array<Object>` | Lista de carrinhos vinculados aos clientes logados (`idCliente` e array `produtosCarrinho`). |
| `carrinhoVisitante` | `Array<Object>` | Itens adicionados ao carrinho antes de o usuário realizar login. |
| `compras` | `Array<Object>` | Histórico de pedidos realizados (`idCompra`, dados do cliente, itens, subtotal, desconto, frete, valor total, forma de pagamento, data e status). |
| `banidos` | `Array<String>` | Lista de e-mails de usuários banidos pelo administrador. |
| `mensagensContato` | `Array<Object>` | Mensagens enviadas pelo formulário de contato (`id`, `nome`, `email`, `mensagem`, `data` e flag `visualizado`). |
| `toastPendente` | `String` | Mensagem de notificação temporária exibida após redirecionamento de página. |
| `tema` | `String` | Preferência visual do usuário (`"claro"` ou `"escuro"`). |