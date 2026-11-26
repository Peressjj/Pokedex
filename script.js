console.log(`script.js conectado!\n`) /*main */

const footer = document.getElementById("footer") /* components*/
footer.classList.add("footer")
footer.innerHTML = `
   <button class="github_button" onclick="window.open('https://github.com/Peressjj/pokedex', '_blank', 'noopener,noreferrer')">
      <ion-icon name="logo-github"></ion-icon>
   </button>
`

const raiz = document.currentScript.src.replace(/script\.js$/, "") /* main*/

const header = document.getElementById("header") /*componets */
if (header) {
   header.classList.add("header")
   header.innerHTML = `
      <div id="header-content">
         <button class="more_options_button">
            <ion-icon name="ellipsis-vertical-outline"></ion-icon>
         </button>

         <h1 class="title_pokedex">
            ${document.title}
         </h1>

         <button class="profile_button" onclick="window.location.href='${raiz}wireframes/perfil/perfil.html'">
            <ion-icon name="person-circle-outline"></ion-icon>
         </button>
      </div>

      <nav id="navbar">
         <button class="about_button" onclick="window.location.href='${raiz}wireframes/sobre/sobre.html'">
            Sobre
         </button>

         <button class="home_button" onclick="window.location.href='${raiz}index.html'">
            Início
         </button>

         <button class="favorites_button" onclick="window.location.href='${raiz}wireframes/favoritos/favoritos.html'">
            Favoritos
         </button>
      </nav>
   `
}

const popup = document.querySelector(".popup") /*components*/

if (popup) { /* components*/
   popup.innerHTML = `
      <h2 class="title_popup">Configurações:</h2>
      <div class="config_grid">
         <p class="config_text">Alterar tema:</p>
         <button class="light_button" aria-label="Alternar modo escuro">
            <ion-icon name="sunny-outline"></ion-icon>
         </button>
      </div>
      <button class="fechar_popup">Fechar</button>
   `

   document /* events*/
      .querySelector(".more_options_button")
      ?.addEventListener("click", () => popup.showModal())

   popup
      .querySelector(".fechar_popup")
      ?.addEventListener("click", () => popup.close())

   popup.querySelector(".light_button").addEventListener("click", alterar_tema)
}

function aplicar_tema(amarelo) { /*function*/
   document.body.classList.toggle("tema_amarelo", amarelo)

   document
      .querySelector(".light_button ion-icon")
      ?.setAttribute("name", amarelo ? "moon-outline" : "sunny-outline")
}

function alterar_tema() { /*function*/
   const amarelo = !document.body.classList.contains("tema_amarelo")

   localStorage.setItem("tema", amarelo ? "amarelo" : "roxo")
   aplicar_tema(amarelo)
}

aplicar_tema(localStorage.getItem("tema") === "amarelo") /*main*/

const detalhes = document.getElementById("detalhes") /*components*/

async function buscarJSON(url) { /*api*/
   const resposta = await fetch(url)
   if (!resposta.ok) throw new Error(`Erro ${resposta.status} em ${url}`)
   return resposta.json()
}

const idDaUrl = (url) => Number(url.split("/").filter(Boolean).pop()) /*main/function*/
const formatar = (texto) => texto.replace(/-/g, " ")  /*function*/


/* api / function */
const cacheDetalhes = {}

function extrairEvolucao(chain) {
   const etapas = []
   let nivel = [chain]

   while (nivel.length > 0) {
      etapas.push(
         nivel.map((no) => ({
            nome: no.species.name,
            id: idDaUrl(no.species.url),
         })),
      )
      nivel = nivel.flatMap((no) => no.evolves_to)
   }

   return etapas
}

function formatarGenero(taxa) {
   if (taxa === -1) return "Sem gênero"

   const femea = (taxa / 8) * 100
   const macho = 100 - femea
   return `♂ ${macho.toLocaleString("pt-BR")}% · ♀ ${femea.toLocaleString("pt-BR")}%`
}

async function buscarDetalhes(id) {
   if (cacheDetalhes[id]) return cacheDetalhes[id]

   const [pokemon, especie] = await Promise.all([
      buscarJSON(`https://pokeapi.co/api/v2/pokemon/${id}`),
      buscarJSON(`https://pokeapi.co/api/v2/pokemon-species/${id}`),
   ])

   const evolucao = await buscarJSON(especie.evolution_chain.url)

   const emIngles = (lista) => lista.find((item) => item.language.name === "en")

   const arte = pokemon.sprites.other["official-artwork"]

   const dados = {
      id: pokemon.id,
      nome: pokemon.name,
      tipos: pokemon.types.map(({ type }) => ({
         nome: type.name,
         id: idDaUrl(type.url),
      })),
      imagens: [
         arte.front_default,
         arte.front_shiny,
         pokemon.sprites.front_default,
         pokemon.sprites.back_default,
      ].filter(Boolean),
      descricao:
         emIngles(especie.flavor_text_entries)?.flavor_text.replace(
            /[\n\f]/g,
            " ",
         ) ?? "—",
      especie: emIngles(especie.genera)?.genus ?? "—",
      genero: formatarGenero(especie.gender_rate),
      altura: pokemon.height / 10,
      peso: pokemon.weight / 10,
      habilidades: pokemon.abilities
         .filter((a) => !a.is_hidden)
         .map((a) => formatar(a.ability.name)),
      oculta: pokemon.abilities
         .filter((a) => a.is_hidden)
         .map((a) => formatar(a.ability.name)),
      stats: pokemon.stats.map((s) => s.base_stat),
      total: pokemon.stats.reduce((soma, s) => soma + s.base_stat, 0),
      evolucao: extrairEvolucao(evolucao.chain),
   }

   cacheDetalhes[id] = dados
   return dados
}

/* function / components*/
function montarDetalhes(d) {
   const tiposHTML = d.tipos
      .map(
         (tipo) => `
         <span class="detalhe-tipo">
            <img
               src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/types/generation-vii/lets-go-pikachu-lets-go-eevee/${tipo.id}.png"
               alt="${tipo.nome}"
               class="icone-tipo"
            >
         </span>`,
      )
      .join("")

   const miniaturasHTML = d.imagens
      .map(
         (src, i) => `
         <button class="detalhe-miniatura ${i === 0 ? "selecionada" : ""}" data-src="${src}">
            <img src="${src}" alt="Visualização ${i + 1}">
         </button>`,
      )
      .join("")

   const statusHTML = d.stats
      .map(
         (valor, i) => `
         <div class="detalhe-status">
            <span>${nomesStatus[i]}</span>
            <strong>${valor}</strong>
            <div class="detalhe-barra">
               <span style="width: ${Math.min(100, (valor / 120) * 100)}%"></span>
            </div>
         </div>`,
      )
      .join("")

   const naoEvolui = d.evolucao.length === 1 && d.evolucao[0].length === 1

   const evolucaoHTML = naoEvolui
      ? `<p>Este Pokémon não evolui.</p>`
      : d.evolucao
           .map(
              (etapa) => `
              <div class="detalhe-etapa">
                 ${etapa
                    .map(
                       (p) => `
                       <div>
                          <img
                             src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${p.id}.png"
                             alt="${p.nome}"
                          >
                          <small>${formatar(p.nome)}</small>
                       </div>`,
                    )
                    .join("")}
              </div>`,
           )
           .join(`<span>→</span>`)

   return `
      <div class="detalhe-cabecalho">
         <div class="detalhe-principal">
            <p class="detalhe-id">#${String(d.id).padStart(4, "0")}</p>
            <div class="detalhe-principal-info">
               <h2 class="detalhe-nome">${d.nome}</h2>
               ${tiposHTML}
            </div>
         </div>

         <div class="detalhe-botoes">
            <button class="hearth_button" aria-label="Favoritar pokémon">
               <ion-icon name="heart-outline"></ion-icon>
            </button>
            <button class="detalhe-fechar" aria-label="Fechar detalhes">X</button>
         </div>
      </div>

      <div class="detalhe-layout">
         <section class="detalhe-galeria">
            <div class="detalhe-imagem-container">

               <button class="detalhe-seta" data-direcao="-1" aria-label="Imagem anterior">‹</button>
               <img class="detalhe-imagem" src="${d.imagens[0]}" alt="${d.nome}">
               <button class="detalhe-seta" data-direcao="1" aria-label="Próxima imagem">›</button>
            
               </div>
            <div class="detalhe-miniaturas">${miniaturasHTML}</div>
         </section>

         <section class="detalhe-informacoes">
            <article class="detalhe-painel detalhe-descricao">
               <h3>Descrição</h3>
               <p>${d.descricao}</p>
            </article>

            <div class="detalhe-grade">
               <article class="detalhe-painel">
                  <h3>Informações Gerais</h3>
                  <div class="detalhe-linha"><span>♧ Altura</span><strong>${d.altura.toLocaleString("pt-BR")} m</strong></div>
                  <div class="detalhe-linha"><span>▣ Peso</span><strong>${d.peso.toLocaleString("pt-BR")} kg</strong></div>
                  <div class="detalhe-linha"><span>◎ Espécie</span><strong>${d.especie}</strong></div>
                  <div class="detalhe-linha"><span>♡ Gênero</span><strong>${d.genero}</strong></div>
                  <div class="detalhe-linha"><span>★ Habilidade(s)</span><strong>${d.habilidades.join(", ") || "—"}</strong></div>
                  <div class="detalhe-linha"><span>✦ Habilidade Oculta</span><strong>${d.oculta.join(", ") || "—"}</strong></div>
               </article>

               <article class="detalhe-painel">
                  <div class="detalhe-titulo-status">
                     <h3>Status Base</h3>
                     <span>Total: ${d.total}</span>
                  </div>
                  ${statusHTML}
               </article>
            </div>

            <div class="detalhe-grade detalhe-grade-inferior">
               <article class="detalhe-painel">
                  <h3>Evolução</h3>
                  <div class="detalhe-evolucao">${evolucaoHTML}</div>
               </article>
            </div>
         </section>
      </div>
   `
}

const nomesStatus = [
   "HP",
   "Ataque",
   "Defesa",
   "Ataque Esp.",
   "Defesa Esp.",
   "Velocidade",
]

/* function / main */
async function abrirDetalhes(pokemon) {
   registrarVisto(pokemon.id)

   detalhes.innerHTML = `<p>Carregando...</p>`
   detalhes.showModal()

   try {
      const dados = await buscarDetalhes(pokemon.id)
      detalhes.innerHTML = montarDetalhes(dados)
   } catch (erro) {
      console.error("Falha ao carregar os detalhes:", erro)
      detalhes.innerHTML = `
         <p>Não foi possível carregar os detalhes.</p>
         <button class="detalhe-fechar">Fechar</button>
      `
   }

   detalhes
      .querySelector(".detalhe-fechar")
      .addEventListener("click", () => detalhes.close())

   const botaoFavorito = detalhes.querySelector(".hearth_button")

   if (botaoFavorito) {
      atualizarCoracao(botaoFavorito, ehFavorito(pokemon.id))

      botaoFavorito.addEventListener("click", () => {
         const nome = detalhes.querySelector(".detalhe-nome").textContent
         const favoritado = alternarFavorito(pokemon.id, nome)
         atualizarCoracao(botaoFavorito, favoritado)
      })
   }

   const imagemPrincipal = detalhes.querySelector(".detalhe-imagem")
   const miniaturas = [...detalhes.querySelectorAll(".detalhe-miniatura")]
   let atual = 0

   function mostrarImagem(indice) {
      atual = (indice + miniaturas.length) % miniaturas.length
      imagemPrincipal.src = miniaturas[atual].dataset.src

      miniaturas.forEach((m, i) =>
         m.classList.toggle("selecionada", i === atual),
      )
   }

   miniaturas.forEach((m, i) =>
      m.addEventListener("click", () => mostrarImagem(i)),
   )

   detalhes.querySelectorAll(".detalhe-seta").forEach((seta) => {
      seta.addEventListener("click", () =>
         mostrarImagem(atual + Number(seta.dataset.direcao)),
      )
   })
}


/* events*/
detalhes?.addEventListener("click", (evento) => {
   const caixa = detalhes.getBoundingClientRect()
   const dentro =
      evento.clientX >= caixa.left &&
      evento.clientX <= caixa.right &&
      evento.clientY >= caixa.top &&
      evento.clientY <= caixa.bottom

   if (!dentro) detalhes.close()
})

/*components*/
const searchbar = document.getElementById("searchbar")

if (searchbar) {
   searchbar.classList.add("searchbar")
   searchbar.innerHTML = `
      <input type="search" id="search_input" class="search_input"
         placeholder="Pesquisar..." autocomplete="off" aria-label="Pesquisar Pokémon">
      <span class="search_icon">🔍</span>
   `

   const inputPesquisa = document.getElementById("search_input")

   searchbar.addEventListener("click", () => inputPesquisa.focus())

   inputPesquisa.addEventListener("input", atualizarLista)
}

/*function*/
function registrarVisto(id) {
   const vistos = JSON.parse(localStorage.getItem("vistos")) || []

   if (!vistos.includes(id)) {
      vistos.push(id)
      localStorage.setItem("vistos", JSON.stringify(vistos))
   }
}

/*function*/
function lerFavoritos() {
   return JSON.parse(localStorage.getItem("favoritos")) || []
}

function ehFavorito(id) {
   return lerFavoritos().some((fav) => fav.id === id)
}

function alternarFavorito(id, nome) {
   const favoritos = lerFavoritos()
   const existe = favoritos.some((fav) => fav.id === id)

   const novaLista = existe
      ? favoritos.filter((fav) => fav.id !== id)
      : [...favoritos, { id, name: nome }]

   localStorage.setItem("favoritos", JSON.stringify(novaLista))
   return !existe
}

function atualizarCoracao(botao, favoritado) {
   botao.classList.toggle("favoritado", favoritado)
   botao
      .querySelector("ion-icon")
      .setAttribute("name", favoritado ? "heart" : "heart-outline")
}

/*function / components*/
let primeiro = null
const aviso = document.createElement("div")
aviso.className = "aviso_comparar"
aviso.hidden = true
aviso.innerHTML = `
   <span>Selecione outro Pokémon para comparar</span>
   <button class="aviso_cancelar">Cancelar</button>
`
document.body.append(aviso)
aviso
   .querySelector(".aviso_cancelar")
   .addEventListener("click", cancelarComparacao)

/*components*/
const comparar = document.createElement("dialog")
comparar.id = "comparar"
comparar.className = "duel"
document.body.append(comparar)

/*events*/
comparar.addEventListener("click", (evento) => {
   if (evento.target.closest(".voltar")) comparar.close()
})
comparar.addEventListener("close", cancelarComparacao)

/*function*/
function idDoCard(card) {
   return Number(card.querySelector(".card_id").textContent.replace(/\D/g, ""))
}

function marcarCard(card, numero) {
   card.classList.add("selecionado")

   const bolinha = document.createElement("span")
   bolinha.className = "card_ordem"
   bolinha.textContent = numero
   card.append(bolinha)
}

function desmarcarCard(card) {
   card.classList.remove("selecionado")
   card.querySelector(".card_ordem")?.remove()
}

function cancelarComparacao() {
   document.querySelectorAll(".card.selecionado").forEach(desmarcarCard)
   primeiro = null
   aviso.hidden = true
}

function aoClicarEspada(card) {
   if (!primeiro) {
      primeiro = card
      marcarCard(card, 1)
      aviso.hidden = false
      return
   }

   if (primeiro === card) {
      cancelarComparacao()
      return
   }

   abrirComparacao(primeiro, card)
}

/*events*/
document.getElementById("section")?.addEventListener(
   "click",
   (evento) => {
      const botao = evento.target.closest(".sword_button")
      if (!botao) return

      evento.stopPropagation()
      aoClicarEspada(botao.closest(".card"))
   },
   true,
)

/*api*/
async function abrirComparacao(cardA, cardB) {
   marcarCard(cardB, 2)
   aviso.hidden = true

   comparar.innerHTML = `<p>Carregando...</p>`
   comparar.showModal()

   try {
      const [a, b] = await Promise.all([
         buscarDetalhes(idDoCard(cardA)),
         buscarDetalhes(idDoCard(cardB)),
      ])
      comparar.innerHTML = montarComparacao(a, b)
      registrarComparacao()
   } catch (erro) {
      console.error("Falha ao carregar a comparação:", erro)
      comparar.innerHTML = `
         <div class="cima"><button class="voltar" aria-label="Fechar">X</button></div>
         <p>Não foi possível carregar a comparação.</p>
      `
   }
}

/*components*/
function montarMiniCard(d) {
   const tipos = d.tipos
      .map(
         (t) => `
         <img class="icone-tipo" alt="${t.nome}"
            src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/types/generation-vii/lets-go-pikachu-lets-go-eevee/${t.id}.png">`,
      )
      .join("")

   return `
      <div class="mini_card">
         <p class="mini_card_id">#${String(d.id).padStart(4, "0")}</p>
         <img class="mini_card_img" src="${d.imagens[0]}" alt="${d.nome}">
         <h3 class="mini_card_nome">${d.nome}</h3>
         <div class="mini_card_tipos">${tipos}</div>
      </div>`
}

/*function*/
function montarColunaAtributos(d, outro) {
   const classe = (x, y) => (x > y ? "maior" : x < y ? "menor" : "")

   const linhas = d.stats
      .map(
         (valor, i) => `
         <div class="detalhe-status ${classe(valor, outro.stats[i])}">
            <span>${nomesStatus[i]}</span>
            <strong>${valor}</strong>
            <div class="detalhe-barra">
               <span style="width: ${Math.min(100, (valor / 255) * 100)}%"></span>
            </div>
         </div>`,
      )
      .join("")

   return `
      ${linhas}
      <div class="atribute_total ${classe(d.total, outro.total)}">
         <span>Total</span>
         <strong>${d.total}</strong>
      </div>`
}

/*components / function*/
function montarComparacao(a, b) {
   return `
      <div class="cima">
         <button class="voltar" aria-label="Fechar comparação">X</button>
      </div>

      <div class="two_cards">
         ${montarMiniCard(a)}
         ${montarMiniCard(b)}
      </div>

      <div class="two_atributes">
         <div class="atribute">${montarColunaAtributos(a, b)}</div>
         <div class="atribute">${montarColunaAtributos(b, a)}</div>
      </div>`
}

/*function*/
function montarColunaAtributos(d, outro) {
   const classe = (x, y) => (x > y ? "maior" : x < y ? "menor" : "")
   const destaque = (x, y) => (x > y ? "destaque" : "")

   const linhas = d.stats
      .map(
         (valor, i) => `
         <div class="detalhe-status ${classe(valor, outro.stats[i])}">
            <span>${nomesStatus[i]}</span>
            <strong>${valor}</strong>
            <div class="detalhe-barra">
               <span style="width: ${Math.min(100, (valor / 255) * 100)}%"></span>
            </div>
         </div>`,
      )
      .join("")

   const infos = [
      [
         "Altura",
         `${d.altura.toLocaleString("pt-BR")} m`,
         destaque(d.altura, outro.altura),
      ],
      [
         "Peso",
         `${d.peso.toLocaleString("pt-BR")} kg`,
         destaque(d.peso, outro.peso),
      ],
      ["Habilidade(s)", d.habilidades.join(", ") || "—", ""],
      ["Habilidade oculta", d.oculta.join(", ") || "—", ""],
   ]
      .map(
         ([nome, valor, extra]) => `
         <div class="atribute_info ${extra}">
            <span>${nome}</span>
            <strong>${valor}</strong>
         </div>`,
      )
      .join("")

   return `
      ${linhas}
      <div class="atribute_total ${classe(d.total, outro.total)}">
         <span>Total</span>
         <strong>${d.total}</strong>
      </div>
      <div class="atribute_infos">${infos}</div>`
}

/*function*/
function registrarComparacao() {
   const total = Number(localStorage.getItem("comparacoes")) || 0
   localStorage.setItem("comparacoes", total + 1)
}

/* components*/
const box_filter = document.querySelector(".box_filter")
   box_filter.innerHTML = `
      <button class="fechar_filter">Fechar</button>
      <button class="limpar_filter">Limpar filtros</button>
      <div class="opcoes">
         <p class="name_filter">Normal</p>

         <button class="toogle_filter">
            <ion-icon name="ellipse-outline"></ion-icon>
         </button>
      </div>

      <div class="opcoes">
         <p class="name_filter">Fogo</p>
      
         <button class="toogle_filter">
            <ion-icon name="ellipse-outline"></ion-icon>
         </button>
      </div>

      <div class="opcoes">
         <p class="name_filter">Água</p>

         <button class="toogle_filter">
            <ion-icon name="ellipse-outline"></ion-icon>
         </button>
      </div>

      <div class="opcoes">
         <p class="name_filter">Elétrico</p>

         <button class="toogle_filter">
            <ion-icon name="ellipse-outline"></ion-icon>
         </button>
      </div>

      <div class="opcoes">
         <p class="name_filter">Grama</p>

         <button class="toogle_filter">
            <ion-icon name="ellipse-outline"></ion-icon>
         </button>
      </div>

      <div class="opcoes">
         <p class="name_filter">Gelo</p>

         <button class="toogle_filter">
            <ion-icon name="ellipse-outline"></ion-icon>
         </button>
      </div>

      <div class="opcoes">
         <p class="name_filter">Lutador</p>

         <button class="toogle_filter">
            <ion-icon name="ellipse-outline"></ion-icon>
         </button>
      </div>

      <div class="opcoes">
         <p class="name_filter">Veneno</p>

         <button class="toogle_filter">
            <ion-icon name="ellipse-outline"></ion-icon>
         </button>
      </div>

      <div class="opcoes">
         <p class="name_filter">Terra</p>

         <button class="toogle_filter">
            <ion-icon name="ellipse-outline"></ion-icon>
         </button>
      </div>

      <div class="opcoes">
         <p class="name_filter">Voador</p>

         <button class="toogle_filter">
            <ion-icon name="ellipse-outline"></ion-icon>
         </button>
      </div>

      <div class="opcoes">
         <p class="name_filter">Psíquico</p>

         <button class="toogle_filter">
            <ion-icon name="ellipse-outline"></ion-icon>
         </button>
      </div>

      <div class="opcoes">
         <p class="name_filter">Inseto</p>

         <button class="toogle_filter">
            <ion-icon name="ellipse-outline"></ion-icon>
         </button>
      </div>

      <div class="opcoes">
         <p class="name_filter">Pedra</p>

         <button class="toogle_filter">
            <ion-icon name="ellipse-outline"></ion-icon>
         </button>
      </div>

      <div class="opcoes">
         <p class="name_filter">Fantasma</p>

         <button class="toogle_filter">
            <ion-icon name="ellipse-outline"></ion-icon>
         </button>
      </div>

      <div class="opcoes">
         <p class="name_filter">Dragão</p>

         <button class="toogle_filter">
            <ion-icon name="ellipse-outline"></ion-icon>
         </button>
      </div>

      <div class="opcoes">
         <p class="name_filter">Sombrio</p>

         <button class="toogle_filter">
            <ion-icon name="ellipse-outline"></ion-icon>
         </button>
      </div>

      <div class="opcoes">
         <p class="name_filter">Aço</p>

         <button class="toogle_filter">
            <ion-icon name="ellipse-outline"></ion-icon>
         </button>
      </div>

      <div class="opcoes">
         <p class="name_filter">Fada</p>

         <button class="toogle_filter">
            <ion-icon name="ellipse-outline"></ion-icon>
         </button>
      </div>
   `

   /*elements*/
const botaoFiltro = document.getElementById("filter")
const caixaFiltro = document.querySelector(".box_filter")

botaoFiltro?.addEventListener("click", () => caixaFiltro.showModal())

caixaFiltro
   ?.querySelector(".fechar_filter")
   ?.addEventListener("click", () => caixaFiltro.close())

caixaFiltro?.addEventListener("click", (evento) => {
   const caixa = caixaFiltro.getBoundingClientRect()
   const dentro =
      evento.clientX >= caixa.left &&
      evento.clientX <= caixa.right &&
      evento.clientY >= caixa.top &&
      evento.clientY <= caixa.bottom

   if (!dentro) caixaFiltro.close()
})

const tiposIngles = [
   "normal",
   "fire",
   "water",
   "electric",
   "grass",
   "ice",
   "fighting",
   "poison",
   "ground",
   "flying",
   "psychic",
   "bug",
   "rock",
   "ghost",
   "dragon",
   "dark",
   "steel",
   "fairy",
   ]

   /*events*/
caixaFiltro.querySelectorAll(".toogle_filter").forEach((botao, i) => {
   botao.dataset.tipo = tiposIngles[i]
})
 
   /*events*/
const filtrosAtivos = new Set()

/*events*/
caixaFiltro.querySelector(".limpar_filter").addEventListener("click", () => {
   filtrosAtivos.clear()

   caixaFiltro.querySelectorAll(".toogle_filter ion-icon").forEach((icone) => {
      icone.setAttribute("name", "ellipse-outline")
   })

   atualizarLista()
})

const cacheTipos = {}

/*api*/
async function idsDoTipo(tipo) {
   if (!cacheTipos[tipo]) {
      const dados = await buscarJSON(`https://pokeapi.co/api/v2/type/${tipo}`)
      cacheTipos[tipo] = new Set(
         dados.pokemon.map(({ pokemon }) => idDaUrl(pokemon.url)),
      )
   }
   return cacheTipos[tipo]
}

/*function*/
const normalizar = (texto) =>
   texto
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()

let ultimaBusca = 0

/*api*/
async function atualizarLista() {
   const minhaBusca = ++ultimaBusca
   const mensagem = document.getElementById("sem_resultado")
   const termo = normalizar(document.getElementById("search_input")?.value ?? "")

   try {
      const conjuntos = await Promise.all([...filtrosAtivos].map(idsDoTipo))

      if (minhaBusca !== ultimaBusca) return

      const resultado = pokedex.filter((pokemon) => {
         const temTodosOsTipos = conjuntos.every((conjunto) =>
            conjunto.has(pokemon.id),
         )
         const combinaComTexto =
            normalizar(pokemon.name).includes(termo) ||
            String(pokemon.id).includes(termo)

         return temTodosOsTipos && combinaComTexto
      })

      exibirLista(resultado)
      mensagem.hidden = resultado.length > 0
   } catch (erro) {
      console.error("Falha ao atualizar a lista:", erro)
   }
}

/*events*/
caixaFiltro.addEventListener("click", (evento) => {
   const botao = evento.target.closest(".toogle_filter")
   if (!botao) return

   const tipo = botao.dataset.tipo
   const ativo = !filtrosAtivos.has(tipo)

   if (ativo) filtrosAtivos.add(tipo)
   else filtrosAtivos.delete(tipo)

   botao
      .querySelector("ion-icon")
      .setAttribute("name", ativo ? "ellipse" : "ellipse-outline")

   atualizarLista()
})
