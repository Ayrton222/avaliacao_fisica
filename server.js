const express = require("express")
const sqlite3 = require("sqlite3").verbose()

const app = express()

app.use(express.json())
app.use(express.static("public"))

const db = new sqlite3.Database("banco.db")

db.serialize(()=>{

db.run(`
CREATE TABLE IF NOT EXISTS avaliacoes(
id INTEGER PRIMARY KEY AUTOINCREMENT,
nome TEXT,
data TEXT
)
`)

db.run(`
CREATE TABLE IF NOT EXISTS avaliacao_musculos(
id INTEGER PRIMARY KEY AUTOINCREMENT,
avaliacao_id INTEGER,
musculo TEXT,
direito TEXT,
esquerdo TEXT
)
`)

})

app.post("/salvar",(req,res)=>{

const {nome,data,dados} = req.body

db.run(
`INSERT INTO avaliacoes (nome,data) VALUES (?,?)`,
[nome,data],
function(){

const avaliacaoId = this.lastID

const stmt = db.prepare(`
INSERT INTO avaliacao_musculos
(avaliacao_id,musculo,direito,esquerdo)
VALUES (?,?,?,?)
`)

dados.forEach(item=>{

stmt.run(
avaliacaoId,
item.musculo,
item.direito,
item.esquerdo
)

})

stmt.finalize()

res.json({success:true})

})

})

app.put("/avaliacao/:id",(req,res)=>{

const id = req.params.id
const {nome,data,dados} = req.body

db.run(
"UPDATE avaliacoes SET nome=?, data=? WHERE id=?",
[nome,data,id]
)

db.run(
"DELETE FROM avaliacao_musculos WHERE avaliacao_id=?",
[id],
()=>{

const stmt = db.prepare(`
INSERT INTO avaliacao_musculos
(avaliacao_id,musculo,direito,esquerdo)
VALUES (?,?,?,?)
`)

dados.forEach(item=>{

stmt.run(
id,
item.musculo,
item.direito,
item.esquerdo
)

})

stmt.finalize()

res.json({success:true})

})

})

app.delete("/avaliacao/:id",(req,res)=>{

const id = req.params.id

db.run("DELETE FROM avaliacao_musculos WHERE avaliacao_id=?", [id])
db.run("DELETE FROM avaliacoes WHERE id=?", [id])

res.json({success:true})

})

app.get("/listar",(req,res)=>{

db.all(`
SELECT
a.id as avaliacao_id,
a.nome,
a.data,
m.musculo,
m.direito,
m.esquerdo
FROM avaliacoes a
LEFT JOIN avaliacao_musculos m
ON m.avaliacao_id = a.id
ORDER BY a.id DESC
`,(err,rows)=>{

const resultado = {}

rows.forEach(r=>{

if(!resultado[r.avaliacao_id]){

resultado[r.avaliacao_id] = {
id:r.avaliacao_id,
nome:r.nome,
data:r.data,
musculos:[]
}

}

resultado[r.avaliacao_id].musculos.push({
musculo:r.musculo,
direito:r.direito,
esquerdo:r.esquerdo
})

})

res.json(Object.values(resultado))

})

})

app.listen(3000,()=>{
console.log("Servidor rodando em http://localhost:3000")
})