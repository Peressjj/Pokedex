console.log("favoritos.js conectado!")

import { lerFavoritos } from "../../JS/function.js"
import { abrirDetalhes, cancelarComparacao } from "../../JS/events.js"
import { detalhes } from "../../JS/components.js"

let termoBusca = ""

function displayFavorito() {
   const favoritos = lerFavoritos()
   const cards = document.getElementById("section")
   const semResultado = document.getElementById("sem_resultado")

   cards.innerHTML = ""
   semResultado.hidden = true

   if (favoritos.length === 0) {
      cards.innerHTML = `
         <div class="centro">
            <p class="sem_favoritos">Você ainda não favoritou nenhum Pokémon.</p>
         </div>
      `
      return
   }

   const filtrados = favoritos.filter((fav) => {
      return (
         fav.name.toLowerCase().includes(termoBusca) ||
         String(fav.id) === termoBusca
      )
   })

   if (filtrados.length === 0) {
      semResultado.hidden = false
      return
   }

   filtrados.forEach((favorito) => {
      const cardElement = document.createElement("article")
      cardElement.classList.add("card")
      cardElement.innerHTML = `
         <div class="card_header">
            <p class="card_id">ID: ${favorito.id}</p>
            <div class="botoes">
               <button class="sword_button">⚔️</button>
               <button class="removeFavorito">
                  <ion-icon name="heart"></ion-icon>
               </button>
            </div>
         </div>
         <div class="card_main">
            <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${favorito.id}.png" alt="${favorito.name}" class="card_img">
         </div>
         <div class="card_footer">
            <p class="card_title">${favorito.name}</p>
         </div>
      `

      cardElement.addEventListener("click", () => {
         abrirDetalhes({ id: favorito.id })
      })

      cardElement
         .querySelector(".removeFavorito")
         .addEventListener("click", (evento) => {
            evento.stopPropagation()
            removeFavorito(favorito.id)
         })

      cards.appendChild(cardElement)
   })
}

function removeFavorito(id) {
   const novaLista = lerFavoritos().filter((fav) => fav.id !== id)
   localStorage.setItem("favoritos", JSON.stringify(novaLista))

   cancelarComparacao()
   displayFavorito()
}

document.addEventListener("input", (evento) => {
   if (evento.target.matches("#searchbar input")) {
      termoBusca = evento.target.value.trim().toLowerCase()
      displayFavorito()
   }
})

detalhes?.addEventListener("close", displayFavorito)

displayFavorito()
