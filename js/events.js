// events.js
// Tudo que REAGE a ações do usuário (cliques, digitação) e guarda o estado
// dessas ações. Importa api.js, components.js e function.js.

import { buscarDetalhes, idsDoTipo } from "./api.js"
import {
   detalhes,
   aviso,
   comparar,
   montarDetalhes,
   montarComparacao,
} from "./components.js"
import {
   normalizar,
   alterar_tema,
   registrarVisto,
   ehFavorito,
   alternarFavorito,
   atualizarCoracao,
   idDoCard,
   marcarCard,
   desmarcarCard,
   registrarComparacao,
} from "./function.js"

/* ---------- Estado ---------- */
// Importante: uma variável importada NÃO pode ser reatribuída por quem importa.
// Por isso estas variáveis (que mudam) moram aqui, junto das funções que mudam elas.

let primeiro = null // primeira carta escolhida para comparar
let ultimaBusca = 0
const filtrosAtivos = new Set()

// Quem desenha a lista de pokémons (a home, os favoritos...) se registra aqui.
// Assim o events.js não precisa importar o scriptpokemons.js (evita import circular).
let fonteDaLista = null

export function definirFonteDaLista(fonte) {
   // fonte = { obterPokemons: () => array, exibir: (lista) => void }
   fonteDaLista = fonte
}

/* ---------- Pesquisa + filtros ---------- */

export async function atualizarLista() {
   if (!fonteDaLista) return

   const minhaBusca = ++ultimaBusca
   const mensagem = document.getElementById("sem_resultado")
   const termo = normalizar(
      document.getElementById("search_input")?.value ?? "",
   )

   try {
      const conjuntos = await Promise.all([...filtrosAtivos].map(idsDoTipo))

      if (minhaBusca !== ultimaBusca) return

      const resultado = fonteDaLista.obterPokemons().filter((pokemon) => {
         const temTodosOsTipos = conjuntos.every((conjunto) =>
            conjunto.has(pokemon.id),
         )
         const combinaComTexto =
            normalizar(pokemon.name).includes(termo) ||
            String(pokemon.id).includes(termo)

         return temTodosOsTipos && combinaComTexto
      })

      fonteDaLista.exibir(resultado)
      if (mensagem) mensagem.hidden = resultado.length > 0
   } catch (erro) {
      console.error("Falha ao atualizar a lista:", erro)
   }
}

/* ---------- Pop-up de detalhes ---------- */

export async function abrirDetalhes(pokemon) {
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

/* ---------- Comparação ---------- */

export function cancelarComparacao() {
   document.querySelectorAll(".card.selecionado").forEach(desmarcarCard)
   primeiro = null
   aviso.hidden = true
}

export function aoClicarEspada(card) {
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

export async function abrirComparacao(cardA, cardB) {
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

/* ---------- Ligação dos listeners ---------- */

// Fecha um <dialog> quando o clique foi fora da caixa (no fundo escurecido).
// Esse código aparecia igual duas vezes (detalhes e filtros).
function fecharAoClicarFora(dialog) {
   dialog.addEventListener("click", (evento) => {
      const caixa = dialog.getBoundingClientRect()
      const dentro =
         evento.clientX >= caixa.left &&
         evento.clientX <= caixa.right &&
         evento.clientY >= caixa.top &&
         evento.clientY <= caixa.bottom

      if (!dentro) dialog.close()
   })
}

function ligarPopupConfiguracoes() {
   const popup = document.querySelector(".popup")
   if (!popup) return

   document
      .querySelector(".more_options_button")
      ?.addEventListener("click", () => popup.showModal())

   popup
      .querySelector(".fechar_popup")
      ?.addEventListener("click", () => popup.close())

   popup.querySelector(".light_button")?.addEventListener("click", alterar_tema)
}

function ligarDetalhes() {
   if (detalhes) fecharAoClicarFora(detalhes)
}

function ligarComparacao() {
   aviso
      .querySelector(".aviso_cancelar")
      .addEventListener("click", cancelarComparacao)

   comparar.addEventListener("click", (evento) => {
      if (evento.target.closest(".voltar")) comparar.close()
   })
   comparar.addEventListener("close", cancelarComparacao)

   // Fase de captura (o "true" no final): pega o clique da espada antes do
   // clique da carta, que abriria o pop-up de detalhes.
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
}

function ligarFiltros() {
   const botaoFiltro = document.getElementById("filter")
   const caixaFiltro = document.querySelector(".box_filter")
   if (!caixaFiltro) return

   botaoFiltro?.addEventListener("click", () => caixaFiltro.showModal())

   caixaFiltro
      .querySelector(".fechar_filter")
      ?.addEventListener("click", () => caixaFiltro.close())

   fecharAoClicarFora(caixaFiltro)

   caixaFiltro
      .querySelector(".limpar_filter")
      ?.addEventListener("click", () => {
         filtrosAtivos.clear()

         caixaFiltro
            .querySelectorAll(".toogle_filter ion-icon")
            .forEach((icone) => {
               icone.setAttribute("name", "ellipse-outline")
            })

         atualizarLista()
      })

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
}

function ligarPesquisa() {
   const searchbar = document.getElementById("searchbar")
   const inputPesquisa = document.getElementById("search_input")
   if (!searchbar || !inputPesquisa) return

   searchbar.addEventListener("click", () => inputPesquisa.focus())
   inputPesquisa.addEventListener("input", atualizarLista)
}

// O main.js chama só esta função depois de montar o HTML dos componentes.
export function iniciarEventos() {
   ligarPopupConfiguracoes()
   ligarDetalhes()
   ligarComparacao()
   ligarFiltros()
   ligarPesquisa()
}
