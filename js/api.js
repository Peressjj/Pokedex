// api.js
// Tudo que fala com a PokeAPI (fetch + caches).
// Depende só de function.js.

import {
   idDaUrl,
   formatar,
   extrairEvolucao,
   formatarGenero,
} from "./function.js"

export async function buscarJSON(url) {
   const resposta = await fetch(url)
   if (!resposta.ok) throw new Error(`Erro ${resposta.status} em ${url}`)
   return resposta.json()
}

// O cache fica "privado" (sem export): só as funções deste arquivo mexem nele.
const cacheDetalhes = {}

export async function buscarDetalhes(id) {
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

const cacheTipos = {}

export async function idsDoTipo(tipo) {
   if (!cacheTipos[tipo]) {
      const dados = await buscarJSON(`https://pokeapi.co/api/v2/type/${tipo}`)
      cacheTipos[tipo] = new Set(
         dados.pokemon.map(({ pokemon }) => idDaUrl(pokemon.url)),
      )
   }
   return cacheTipos[tipo]
}
