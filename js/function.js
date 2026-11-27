// function.js
// Funções auxiliares. Este arquivo NÃO importa nada dos outros:
// ele é a base, e todos os demais podem depender dele sem criar ciclos.

/* ---------- Textos e dados simples ---------- */

export const idDaUrl = (url) => Number(url.split("/").filter(Boolean).pop())

export const formatar = (texto) => texto.replace(/-/g, " ")

export const normalizar = (texto) =>
   texto
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()

export const nomesStatus = [
   "HP",
   "Ataque",
   "Defesa",
   "Ataque Esp.",
   "Defesa Esp.",
   "Velocidade",
]

// Nome mostrado no popup + nome usado na PokeAPI (antes eram 18 blocos de HTML
// repetidos e o array tiposIngles separado; agora é uma lista só).
export const tipos = [
   { nome: "Normal", chave: "normal" },
   { nome: "Fogo", chave: "fire" },
   { nome: "Água", chave: "water" },
   { nome: "Elétrico", chave: "electric" },
   { nome: "Grama", chave: "grass" },
   { nome: "Gelo", chave: "ice" },
   { nome: "Lutador", chave: "fighting" },
   { nome: "Veneno", chave: "poison" },
   { nome: "Terra", chave: "ground" },
   { nome: "Voador", chave: "flying" },
   { nome: "Psíquico", chave: "psychic" },
   { nome: "Inseto", chave: "bug" },
   { nome: "Pedra", chave: "rock" },
   { nome: "Fantasma", chave: "ghost" },
   { nome: "Dragão", chave: "dragon" },
   { nome: "Sombrio", chave: "dark" },
   { nome: "Aço", chave: "steel" },
   { nome: "Fada", chave: "fairy" },
]

/* ---------- Transformação dos dados da API ---------- */

export function extrairEvolucao(chain) {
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

export function formatarGenero(taxa) {
   if (taxa === -1) return "Sem gênero"

   const femea = (taxa / 8) * 100
   const macho = 100 - femea
   return `♂ ${macho.toLocaleString("pt-BR")}% · ♀ ${femea.toLocaleString("pt-BR")}%`
}

/* ---------- Tema ---------- */

export function aplicar_tema(amarelo) {
   document.body.classList.toggle("tema_amarelo", amarelo)

   document
      .querySelector(".light_button ion-icon")
      ?.setAttribute("name", amarelo ? "moon-outline" : "sunny-outline")
}

export function alterar_tema() {
   const amarelo = !document.body.classList.contains("tema_amarelo")

   localStorage.setItem("tema", amarelo ? "amarelo" : "roxo")
   aplicar_tema(amarelo)
}

/* ---------- localStorage: vistos, favoritos, comparações ---------- */

export function registrarVisto(id) {
   const vistos = JSON.parse(localStorage.getItem("vistos")) || []

   if (!vistos.includes(id)) {
      vistos.push(id)
      localStorage.setItem("vistos", JSON.stringify(vistos))
   }
}

export function lerFavoritos() {
   return JSON.parse(localStorage.getItem("favoritos")) || []
}

export function ehFavorito(id) {
   return lerFavoritos().some((fav) => fav.id === id)
}

export function alternarFavorito(id, nome) {
   const favoritos = lerFavoritos()
   const existe = favoritos.some((fav) => fav.id === id)

   const novaLista = existe
      ? favoritos.filter((fav) => fav.id !== id)
      : [...favoritos, { id, name: nome }]

   localStorage.setItem("favoritos", JSON.stringify(novaLista))
   return !existe
}

export function atualizarCoracao(botao, favoritado) {
   botao.classList.toggle("favoritado", favoritado)
   botao
      .querySelector("ion-icon")
      .setAttribute("name", favoritado ? "heart" : "heart-outline")
}

export function registrarComparacao() {
   const total = Number(localStorage.getItem("comparacoes")) || 0
   localStorage.setItem("comparacoes", total + 1)
}

/* ---------- Cartas selecionadas para comparar ---------- */

export function idDoCard(card) {
   return Number(card.querySelector(".card_id").textContent.replace(/\D/g, ""))
}

export function marcarCard(card, numero) {
   card.classList.add("selecionado")

   const bolinha = document.createElement("span")
   bolinha.className = "card_ordem"
   bolinha.textContent = numero
   card.append(bolinha)
}

export function desmarcarCard(card) {
   card.classList.remove("selecionado")
   card.querySelector(".card_ordem")?.remove()
}
