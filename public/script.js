let avaliacaoEditando = null

const gruposMusculares = {

"MEMBROS SUPERIORES":[
"Bíceps",
"Tríceps",
"Deltoide anterior",
"Deltoide lateral",
"Deltoide posterior",
"Antebraço flexor",
"Antebraço extensor"
],

"TRONCO":[
"Peitoral superior",
"Peitoral médio",
"Peitoral inferior",
"Dorsal (Latíssimo)",
"Trapézio superior",
"Trapézio médio",
"Trapézio inferior",
"Lombar",
"Serrátil",
"Abdômen superior",
"Abdômen inferior",
"Oblíquo"
],

"MEMBROS INFERIORES":[
"Glúteo máximo",
"Glúteo médio",
"Glúteo mínimo",
"Quadríceps",
"Vasto lateral",
"Vasto medial",
"Reto femoral",
"Posterior de coxa",
"Adutor",
"Abdutor",
"Panturrilha gastrocnêmio",
"Panturrilha sóleo",
"Tibial anterior"
]

}

const tabela = document.getElementById("tabelaMusculos")

Object.entries(gruposMusculares).forEach(([grupo,musculos])=>{

const trGrupo = document.createElement("tr")
trGrupo.innerHTML=`<td colspan="3" class="grupo">${grupo}</td>`
tabela.appendChild(trGrupo)

musculos.forEach(m=>{

const tr = document.createElement("tr")

tr.innerHTML=`
<td>${m}</td>
<td><input type="text" class="direito"></td>
<td><input type="text" class="esquerdo"></td>
`

tabela.appendChild(tr)

})

})

document.getElementById("data").valueAsDate = new Date()

document.getElementById("form").addEventListener("submit", async e => {

e.preventDefault()

const nome = document.getElementById("nome").value
const data = document.getElementById("data").value

const dados = []

const linhas = tabela.querySelectorAll("tr")

linhas.forEach(tr => {

const inputs = tr.querySelectorAll("input")

if(inputs.length){

dados.push({

musculo:tr.children[0].innerText,
direito:inputs[0].value,
esquerdo:inputs[1].value

})

}

})

let url="/salvar"
let method="POST"

if(avaliacaoEditando){

url="/avaliacao/"+avaliacaoEditando
method="PUT"

}

await fetch(url,{
method,
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({nome,data,dados})
})

alert("Avaliação salva com sucesso")

limparFormulario()

carregar()

avaliacaoEditando = null

})

async function carregar(){

const r = await fetch("/listar")
const dados = await r.json()

const tbody = document.querySelector("#tabelaAvaliacoes tbody")

tbody.innerHTML=""

dados.forEach((a,i)=>{

const tr = document.createElement("tr")

tr.innerHTML = `

<td>${a.nome}</td>
<td>${formatarDataBR(a.data)}</td>

<td>

<button class="btn btn-warning btn-sm"
onclick="editar(${i})">
Editar
</button>

<button class="btn btn-danger btn-sm"
onclick="deletar(${a.id})">
Excluir
</button>

<button class="btn btn-success btn-sm"
onclick="gerarPDF(${i})">
PDF
</button>

</td>

`

tbody.appendChild(tr)

})

window.avaliacoes=dados

}

function editar(index){

const avaliacao = window.avaliacoes[index]

avaliacaoEditando = avaliacao.id

document.getElementById("nome").value = avaliacao.nome
document.getElementById("data").value = avaliacao.data

const linhas = tabela.querySelectorAll("tr")

linhas.forEach(tr=>{

const inputs = tr.querySelectorAll("input")

if(inputs.length){

const musculo = tr.children[0].innerText

const encontrado = avaliacao.musculos.find(m=>m.musculo===musculo)

if(encontrado){

inputs[0].value=encontrado.direito
inputs[1].value=encontrado.esquerdo

}

}

})

window.scrollTo({top:0,behavior:"smooth"})

}

async function deletar(id){

if(!confirm("Deseja excluir?")) return

await fetch("/avaliacao/"+id,{
method:"DELETE"
})

carregar()

}

function verMusculos(index){

const avaliacao = window.avaliacoes[index]

let html="<h3>Músculos</h3>"

html+="<table>"
html+="<tr><th>Músculo</th><th>Direito</th><th>Esquerdo</th></tr>"

avaliacao.musculos.forEach(m=>{

html+=`
<tr>
<td>${m.musculo}</td>
<td>${m.direito}</td>
<td>${m.esquerdo}</td>
</tr>
`

})

html+="</table>"

document.getElementById("resultado").innerHTML=html

}
function gerarPDF(index){

const { jsPDF } = window.jspdf

const avaliacao = window.avaliacoes[index]

const doc = new jsPDF()

let y = 20

doc.setFontSize(18)
doc.text("Ficha de Avaliação Física",105,y,{align:"center"})

y += 15

doc.setFontSize(12)

doc.text(`Aluno: ${avaliacao.nome}`,20,y)
y += 8

doc.text(`Data: ${formatarDataBR(avaliacao.data)}`,20,y)

y += 12


Object.entries(gruposMusculares).forEach(([grupo,musculos])=>{

if(y > 260){

doc.addPage()
y = 20

}

doc.setFontSize(13)
doc.text(grupo,20,y)

y += 6

doc.setFontSize(11)

doc.text("Músculo",20,y)
doc.text("Direito",130,y)
doc.text("Esquerdo",165,y)

y += 2
doc.line(20,y,190,y)

y += 6

musculos.forEach(nomeMusculo=>{

const m = avaliacao.musculos.find(x=>x.musculo === nomeMusculo)

if(y > 270){

doc.addPage()
y = 20

}

doc.text(nomeMusculo,20,y)

doc.text(String(m?.direito || "-"),135,y)
doc.text(String(m?.esquerdo || "-"),170,y)

y += 7

})

y += 6

})

doc.save(`avaliacao-${avaliacao.nome}.pdf`)

}

function formatarDataBR(data){

if(!data) return ""

const d = new Date(data)

return d.toLocaleDateString("pt-BR")

}

function limparFormulario(){

document.getElementById("nome").value=""

document.getElementById("data").valueAsDate = new Date()

const inputs = tabela.querySelectorAll("input")

inputs.forEach(i => i.value="")

}

carregar()