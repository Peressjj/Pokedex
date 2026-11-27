// components.js
// Tudo que MONTA HTML (innerHTML / elementos). Aqui não tem lógica de clique:
// os listeners ficam em events.js.
// Depende só de function.js.

import { formatar, nomesStatus, tipos } from "./function.js"

/* ---------- Elementos que outros arquivos precisam ---------- */

export const detalhes = document.getElementById("detalhes")

// Aviso fixo "Selecione outro Pokémon para comparar"
export const aviso = document.createElement("div")
aviso.className = "aviso_comparar"
aviso.hidden = true
aviso.innerHTML = `
   <span>Selecione outro Pokémon para comparar</span>
   <button class="aviso_cancelar">Cancelar</button>
`

// Pop-up de comparação
export const comparar = document.createElement("dialog")
comparar.id = "comparar"
comparar.className = "duel"

document.body.append(aviso, comparar)

/* ---------- Componentes fixos da página (header, footer, etc.) ---------- */

export function renderizarFooter() {
   const footer = document.getElementById("footer")
   if (!footer) return

   footer.classList.add("footer")
   footer.innerHTML = `
      <button class="github_button" onclick="window.open('https://github.com/Peressjj/pokedex', '_blank', 'noopener,noreferrer')">
         <ion-icon name="logo-github"></ion-icon>
      </button>
   `
}

// "raiz" chega por parâmetro: quem sabe onde o projeto está é o main.js
export function renderizarHeader(raiz) {
   const header = document.getElementById("header")
   if (!header) return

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

export function renderizarPopup() {
   const popup = document.querySelector(".popup")
   if (!popup) return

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
}

export function renderizarSearchbar() {
   const searchbar = document.getElementById("searchbar")
   if (!searchbar) return

   searchbar.classList.add("searchbar")
   searchbar.innerHTML = `
      <input type="search" id="search_input" class="search_input"
         placeholder="Pesquisar..." autocomplete="off" aria-label="Pesquisar Pokémon">
      <span class="search_icon">🔍</span>
   `
}

export function renderizarFiltros() {
   const caixa = document.querySelector(".box_filter")
   if (!caixa) return

   const opcoes = tipos
      .map(
         ({ nome, chave }) => `
         <div class="opcoes">
            <p class="name_filter">${nome}</p>

            <button class="toogle_filter" data-tipo="${chave}">
               <ion-icon name="ellipse-outline"></ion-icon>
            </button>
         </div>`,
      )
      .join("")

   caixa.innerHTML = `
      <button class="fechar_filter">Fechar</button>
      <button class="limpar_filter">Limpar filtros</button>
      ${opcoes}
   `
}

/* ---------- Pop-up de detalhes ---------- */

export function montarDetalhes(d) {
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

/* ---------- Pop-up de comparação ---------- */

export function montarMiniCard(d) {
   const tiposHTML = d.tipos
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
         <div class="mini_card_tipos">${tiposHTML}</div>
      </div>`
}

// No script.js original esta função aparecia DUAS vezes; o JavaScript usava
// só a última (a completa, com as infos de altura/peso). Esta é ela.
export function montarColunaAtributos(d, outro) {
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

export function montarComparacao(a, b) {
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
