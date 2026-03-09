const boardElement = document.getElementById("board")
const turnText = document.getElementById("turn")

let board
let turn="white"
let selected=null
let legalMoves=[]

const pieces={
r:{white:"♖",black:"♜"},
n:{white:"♘",black:"♞"},
b:{white:"♗",black:"♝"},
q:{white:"♕",black:"♛"},
k:{white:"♔",black:"♚"},
p:{white:"♙",black:"♟"}
}

function resetGame(){

board=[
[
{type:"r",color:"black"},
{type:"n",color:"black"},
{type:"b",color:"black"},
{type:"q",color:"black"},
{type:"k",color:"black"},
{type:"b",color:"black"},
{type:"n",color:"black"},
{type:"r",color:"black"}
],

Array(8).fill().map(()=>({type:"p",color:"black"})),

Array(8).fill(null),
Array(8).fill(null),
Array(8).fill(null),
Array(8).fill(null),

Array(8).fill().map(()=>({type:"p",color:"white"})),

[
{type:"r",color:"white"},
{type:"n",color:"white"},
{type:"b",color:"white"},
{type:"q",color:"white"},
{type:"k",color:"white"},
{type:"b",color:"white"},
{type:"n",color:"white"},
{type:"r",color:"white"}
]
]

turn="white"
selected=null
legalMoves=[]
drawBoard()

}

function drawBoard(){

boardElement.innerHTML=""

for(let r=0;r<8;r++){
for(let c=0;c<8;c++){

const square=document.createElement("div")

square.classList.add("square")
square.classList.add((r+c)%2?"dark":"light")

square.onclick=()=>handleClick(r,c)

let piece=board[r][c]

if(piece){
square.textContent=pieces[piece.type][piece.color]
square.classList.add(piece.color==="white"?"white":"black")
}

if(selected && selected.r===r && selected.c===c){
square.classList.add("selected")
}

if(legalMoves.some(m=>m.r===r && m.c===c)){
square.classList.add("move")
}

boardElement.appendChild(square)

}
}

turnText.textContent="Turn: "+(turn==="white"?"White":"Black")

highlightCheck()

}

function handleClick(r,c){

let piece=board[r][c]

if(selected){

if(legalMoves.some(m=>m.r===r && m.c===c)){
movePiece(selected.r,selected.c,r,c)
selected=null
legalMoves=[]
drawBoard()
return
}

}

if(piece && piece.color===turn){
selected={r,c}
legalMoves=getLegalMoves(r,c)
}else{
selected=null
legalMoves=[]
}

drawBoard()

}

function movePiece(sr,sc,tr,tc){

let piece=board[sr][sc]

board[tr][tc]=piece
board[sr][sc]=null

if(piece.type==="p"){
if((piece.color==="white" && tr===0)||(piece.color==="black" && tr===7)){
board[tr][tc]={type:"q",color:piece.color}
}
}

turn=turn==="white"?"black":"white"

if(isCheckmate(turn)){
setTimeout(()=>{
alert("Checkmate! "+(turn==="white"?"Black":"White")+" wins!")
},100)
}

}

function getLegalMoves(r,c){

let moves=getRawMoves(r,c)

return moves.filter(move=>{

let copy=JSON.parse(JSON.stringify(board))

copy[move.r][move.c]=copy[r][c]
copy[r][c]=null

return !kingInCheck(copy,board[r][c].color)

})

}

function getRawMoves(r,c){

let piece=board[r][c]
let moves=[]

if(piece.type==="p"){

let dir=piece.color==="white"?-1:1
let start=piece.color==="white"?6:1

if(!board[r+dir]?.[c]){
moves.push({r:r+dir,c})
}

if(r===start && !board[r+dir]?.[c] && !board[r+dir*2]?.[c]){
moves.push({r:r+dir*2,c})
}

if(board[r+dir]?.[c+1] && board[r+dir][c+1].color!==piece.color){
moves.push({r:r+dir,c:c+1})
}

if(board[r+dir]?.[c-1] && board[r+dir][c-1].color!==piece.color){
moves.push({r:r+dir,c:c-1})
}

}

if(piece.type==="n"){

const knight=[[2,1],[1,2],[-1,2],[-2,1],[-2,-1],[-1,-2],[1,-2],[2,-1]]

knight.forEach(m=>{
let nr=r+m[0]
let nc=c+m[1]

if(nr>=0&&nr<8&&nc>=0&&nc<8){
if(!board[nr][nc]||board[nr][nc].color!==piece.color){
moves.push({r:nr,c:nc})
}
}

})

}

if(piece.type==="k"){

for(let dr=-1;dr<=1;dr++){
for(let dc=-1;dc<=1;dc++){

if(dr===0&&dc===0)continue

let nr=r+dr
let nc=c+dc

if(nr>=0&&nr<8&&nc>=0&&nc<8){
if(!board[nr][nc]||board[nr][nc].color!==piece.color){
moves.push({r:nr,c:nc})
}
}

}
}

}

if(["r","b","q"].includes(piece.type)){

let directions=[]

if(piece.type==="r"||piece.type==="q"){
directions.push([1,0],[-1,0],[0,1],[0,-1])
}

if(piece.type==="b"||piece.type==="q"){
directions.push([1,1],[1,-1],[-1,1],[-1,-1])
}

directions.forEach(d=>{

let nr=r+d[0]
let nc=c+d[1]

while(nr>=0 && nr<8 && nc>=0 && nc<8){

if(!board[nr][nc]){
moves.push({r:nr,c:nc})
}else{

if(board[nr][nc].color!==piece.color){
moves.push({r:nr,c:nc})
}

break
}

nr+=d[0]
nc+=d[1]

}

})

}

return moves

}

function findKing(boardState,color){

for(let r=0;r<8;r++){
for(let c=0;c<8;c++){

let p=boardState[r][c]

if(p && p.type==="k" && p.color===color){
return {r,c}
}

}
}

}

function kingInCheck(boardState,color){

let king=findKing(boardState,color)

for(let r=0;r<8;r++){
for(let c=0;c<8;c++){

let p=boardState[r][c]

if(p && p.color!==color){

let moves=getRawMoves(r,c)

if(moves.some(m=>m.r===king.r && m.c===king.c)){
return true
}

}

}
}

return false

}

function isCheckmate(color){

if(!kingInCheck(board,color)) return false

for(let r=0;r<8;r++){
for(let c=0;c<8;c++){

let p=board[r][c]

if(p && p.color===color){

let moves=getLegalMoves(r,c)

if(moves.length>0){
return false
}

}

}
}

return true

}

function highlightCheck(){

let white=findKing(board,"white")
let black=findKing(board,"black")

if(kingInCheck(board,"white")){
boardElement.children[white.r*8+white.c].classList.add("check")
}

if(kingInCheck(board,"black")){
boardElement.children[black.r*8+black.c].classList.add("check")
}

}

resetGame()