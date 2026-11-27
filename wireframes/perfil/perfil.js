console.log("perfil.js conectado!\n")

function exibirFavoritosPerfil(favoritos) {
   const grid = document.querySelector(".grid_pokemons")
   grid.innerHTML = ""

   if (favoritos.length === 0) {
      grid.innerHTML = `<p class="sem_favoritos">Você ainda não favoritou nenhum Pokémon.</p>`
      return
   }

   favoritos.slice(0, 5).forEach((favorito) => {
      const cardElement = document.createElement("article")
      cardElement.classList.add("card")
      cardElement.innerHTML = `
         <div class="card_header">
            <p class="card_id">ID: ${favorito.id}</p>
            <div class="botoes">
               <button class="hearth_button favoritado">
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

      cardElement.querySelector(".hearth_button").onclick = () => {
         removerFavorito(favorito.id)
      }

      grid.appendChild(cardElement)
   })
}

function removerFavorito(id) {
   let favoritos = JSON.parse(localStorage.getItem("favoritos")) || []
   favoritos = favoritos.filter((favorito) => favorito.id !== id)
   localStorage.setItem("favoritos", JSON.stringify(favoritos))
   atualizarPerfil()
}

atualizarPerfil()

function atualizarPerfil() {
   const favoritos = JSON.parse(localStorage.getItem("favoritos")) || []
   const vistos = JSON.parse(localStorage.getItem("vistos")) || []
   const comparacoes = Number(localStorage.getItem("comparacoes")) || 0

   document.getElementById("stat_favoritos").textContent = favoritos.length
   document.getElementById("stat_vistos").textContent = vistos.length
   document.getElementById("stat_comparacoes").textContent = comparacoes

   exibirFavoritosPerfil(favoritos)
}

const popupEditar = document.getElementById("popup_editar")
const formPerfil = document.getElementById("form_perfil")

const perfilPadrao = {
   nome: "João Vitor",
   usuario: "@jvperes",
   bio: "Explorando o mundo Pokémon, um dia de cada vez.",
   local: "Brasil",
}

function pegarPerfil() {
   const salvo = JSON.parse(localStorage.getItem("perfil")) || {}
   return { ...perfilPadrao, ...salvo }
}

function mostrarPerfil() {
   const perfil = pegarPerfil()
   document.getElementById("nome_perfil").textContent = perfil.nome
   document.getElementById("usuario_perfil").textContent = perfil.usuario
   document.getElementById("bio_perfil").textContent = perfil.bio
   document.getElementById("meta_local").textContent = perfil.local
}

document.getElementById("botao_editar").onclick = () => {
   const perfil = pegarPerfil()
   document.getElementById("input_nome").value = perfil.nome
   document.getElementById("input_usuario").value = perfil.usuario
   document.getElementById("input_bio").value = perfil.bio
   document.getElementById("input_local").value = perfil.local
   popupEditar.showModal()
}

document.getElementById("cancelar_edicao").onclick = () => popupEditar.close()

formPerfil.addEventListener("submit", (evento) => {

   let usuario = document.getElementById("input_usuario").value.trim()
   if (!usuario.startsWith("@")) usuario = "@" + usuario

   const perfil = {
      nome: document.getElementById("input_nome").value.trim(),
      usuario: usuario,
      bio: document.getElementById("input_bio").value.trim(),
      local: document.getElementById("input_local").value.trim(),
   }

   localStorage.setItem("perfil", JSON.stringify(perfil))
   mostrarPerfil()
   popupEditar.close()
})

mostrarPerfil()