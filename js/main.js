console.log("main.js conectado!");

import { aplicar_tema } from "./function.js"
import {
   renderizarFooter,
   renderizarHeader,
   renderizarPopup,
   renderizarSearchbar,
   renderizarFiltros,
} from "./components.js"
import { iniciarEventos } from "./events.js"

const raiz = new URL("../", import.meta.url).href

renderizarFooter()
renderizarHeader(raiz)
renderizarPopup()
renderizarSearchbar()
renderizarFiltros()

iniciarEventos()

aplicar_tema(localStorage.getItem("tema") === "amarelo")
