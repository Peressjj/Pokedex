console.log("main.js conectado!");

// main.js
// Ponto de entrada: é o único arquivo que o HTML carrega.
// Ele só importa os outros e executa na ordem certa.

import { aplicar_tema } from "./function.js"
import {
   renderizarFooter,
   renderizarHeader,
   renderizarPopup,
   renderizarSearchbar,
   renderizarFiltros,
} from "./components.js"
import { iniciarEventos } from "./events.js"

// Em módulo, document.currentScript é null, então usamos import.meta.url
// (o endereço deste arquivo, .../JS/main.js). "../" sobe uma pasta e chega na raiz.
const raiz = new URL("../", import.meta.url).href

// 1) Primeiro monta o HTML...
renderizarFooter()
renderizarHeader(raiz)
renderizarPopup()
renderizarSearchbar()
renderizarFiltros()

// 2) ...depois liga os eventos (os elementos já precisam existir)
iniciarEventos()

// 3) Por fim aplica o tema salvo (precisa do botão do popup já criado)
aplicar_tema(localStorage.getItem("tema") === "amarelo")
