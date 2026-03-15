const MIN = 61
const MAX = 274

let people=[]
let history=[]
let redoStack=[]
let personCount=1
let editingIndex=-1 // -1 means adding new, >=0 means editing that person

const scale=document.getElementById("scale")
const grid=document.getElementById("grid")
const peopleDiv=document.getElementById("people")

function buildScale(){

scale.innerHTML=""
grid.innerHTML=""

// Add vertical divider line between ft and cm
let divider=document.createElement("div")
divider.className="scaleDivider"
scale.appendChild(divider)

for(let inches=24; inches<=108; inches+=6){

let feet=Math.floor(inches/12)
let inch=inches%12
let cm=Math.round(inches*2.54)

let pos=((cm-MIN)/(MAX-MIN))*100

let mark=document.createElement("div")
mark.className="scaleMark"
mark.style.bottom=pos+"%"

// ft on left, cm on right with tick marks
mark.innerHTML='<span class="scaleFt">'+feet+"'"+(inch?inch:"0")+"\"</span>"
  +'<span class="scaleLine"></span>'
  +'<span class="scaleCm">'+cm+" cm</span>"

scale.appendChild(mark)

let line=document.createElement("div")
line.className="gridLine"
line.style.bottom=pos+"%"

grid.appendChild(line)

}

// Build background ruler — will be repositioned in render()
let ruler=document.getElementById("ruler")
ruler.innerHTML=""
for(let cm=MIN;cm<=MAX;cm+=1){
let pos=((cm-MIN)/(MAX-MIN))*100
let tick=document.createElement("div")
tick.className="rulerTick"
if(cm%10===0) tick.classList.add("rulerMajor")
else if(cm%5===0) tick.classList.add("rulerMid")
tick.style.bottom=pos+"%"
ruler.appendChild(tick)
}

function repositionRuler(){
// Move ruler behind tallest person
if(people.length>0){
let chartW=document.querySelector(".chart").offsetWidth
let sw=120
let aw=chartW-sw
let pw=100,g=20
let sorted2=[...people].sort((a,b)=>b.height-a.height)
let tpw=sorted2.length*pw+(sorted2.length-1)*g
let sx=sw+(aw-tpw)/2
ruler.style.left=(sx+pw/2)+"px"
ruler.style.transform="translateX(-50%)"
} else {
ruler.style.left="50%"
ruler.style.transform="translateX(-50%)"
}
}

}

buildScale()

const unit=document.getElementById("unit")
const cmBox=document.getElementById("cmBox")
const ftBox=document.getElementById("ftBox")

unit.onchange=()=>{

if(unit.value==="cm"){
cmBox.style.display="block"
ftBox.style.display="none"
}
else{
cmBox.style.display="none"
ftBox.style.display="block"
}

}

// slider sync is handled in index.html inline script

document.querySelectorAll(".avatar").forEach(a=>{
a.onclick=()=>{
document.querySelectorAll(".avatar").forEach(x=>x.classList.remove("selected"))
a.classList.add("selected")
}
})

document.getElementById("addBtn").onclick=()=>{

let name=document.getElementById("name").value
if(name==="" && editingIndex===-1) name="Person "+personCount++
if(name==="") name=people[editingIndex].name

let height

if(unit.value==="cm"){
height=parseFloat(document.getElementById("heightCm").value)
}
else{
let ft=parseFloat(document.getElementById("feet").value)
let inch=parseFloat(document.getElementById("inch").value)
height=Math.round((ft*30.48)+(inch*2.54))
}

let file=document.getElementById("photo").files[0]
let img=null
if(file) img=URL.createObjectURL(file)

// Get selected avatar type
let avatarType="male"
let activeTab=document.querySelector(".avatar-tab.active")
if(activeTab) avatarType=activeTab.dataset.tab

history.push(people.map(p=>({...p})))
redoStack=[]

if(editingIndex>=0){
// EDIT existing person
people[editingIndex].name=name
people[editingIndex].height=height
people[editingIndex].avatarType=avatarType
if(img) people[editingIndex].img=img
cancelEdit()
} else {
// ADD new person
people.push({name,height,img,avatarType})
}

document.getElementById("name").value=""
document.getElementById("photo").value=""
render()

}

// SVG human figure generators
function makeMaleSVG(skin,shirt,pants){
return '<svg viewBox="0 0 100 260" xmlns="http://www.w3.org/2000/svg">'
+'<circle cx="50" cy="28" r="22" fill="'+skin+'"/>'
+'<ellipse cx="50" cy="12" rx="22" ry="8" fill="#5D4037"/>'
+'<circle cx="40" cy="28" r="2" fill="#333"/>'
+'<circle cx="60" cy="28" r="2" fill="#333"/>'
+'<path d="M45 38 Q50 42 55 38" stroke="#333" fill="none" stroke-width="1.5"/>'
+'<rect x="30" y="50" width="40" height="70" rx="8" fill="'+shirt+'"/>'
+'<rect x="22" y="55" width="16" height="50" rx="6" fill="'+shirt+'"/>'
+'<rect x="62" y="55" width="16" height="50" rx="6" fill="'+shirt+'"/>'
+'<rect x="14" y="100" width="12" height="8" rx="4" fill="'+skin+'"/>'
+'<rect x="74" y="100" width="12" height="8" rx="4" fill="'+skin+'"/>'
+'<rect x="32" y="118" width="16" height="90" rx="6" fill="'+pants+'"/>'
+'<rect x="52" y="118" width="16" height="90" rx="6" fill="'+pants+'"/>'
+'<rect x="28" y="205" width="20" height="12" rx="4" fill="#fff"/>'
+'<rect x="52" y="205" width="20" height="12" rx="4" fill="#fff"/>'
+'</svg>'
}

function makeFemaleSVG(skin,top,bottom){
return '<svg viewBox="0 0 100 260" xmlns="http://www.w3.org/2000/svg">'
+'<circle cx="50" cy="28" r="20" fill="'+skin+'"/>'
+'<ellipse cx="50" cy="14" rx="22" ry="10" fill="#5D4037"/>'
+'<path d="M28 20 Q26 50 30 60" stroke="#5D4037" fill="none" stroke-width="4"/>'
+'<path d="M72 20 Q74 50 70 60" stroke="#5D4037" fill="none" stroke-width="4"/>'
+'<circle cx="42" cy="28" r="2" fill="#333"/>'
+'<circle cx="58" cy="28" r="2" fill="#333"/>'
+'<path d="M46 37 Q50 40 54 37" stroke="#c0392b" fill="none" stroke-width="1.5"/>'
+'<path d="M30 50 L25 55 L35 120 L50 125 L65 120 L75 55 L70 50 Z" fill="'+top+'"/>'
+'<rect x="20" y="55" width="14" height="45" rx="5" fill="'+top+'"/>'
+'<rect x="66" y="55" width="14" height="45" rx="5" fill="'+top+'"/>'
+'<rect x="12" y="96" width="12" height="6" rx="3" fill="'+skin+'"/>'
+'<rect x="76" y="96" width="12" height="6" rx="3" fill="'+skin+'"/>'
+'<rect x="34" y="120" width="14" height="85" rx="5" fill="'+bottom+'"/>'
+'<rect x="52" y="120" width="14" height="85" rx="5" fill="'+bottom+'"/>'
+'<rect x="30" y="202" width="18" height="10" rx="4" fill="#fff"/>'
+'<rect x="52" y="202" width="18" height="10" rx="4" fill="#fff"/>'
+'</svg>'
}

function makeChildSVG(skin,shirt,pants){
return '<svg viewBox="0 0 80 220" xmlns="http://www.w3.org/2000/svg">'
+'<circle cx="40" cy="28" r="22" fill="'+skin+'"/>'
+'<ellipse cx="40" cy="12" rx="20" ry="8" fill="#5D4037"/>'
+'<circle cx="33" cy="28" r="2.5" fill="#333"/>'
+'<circle cx="47" cy="28" r="2.5" fill="#333"/>'
+'<path d="M36 38 Q40 42 44 38" stroke="#333" fill="none" stroke-width="1.5"/>'
+'<rect x="22" y="50" width="36" height="60" rx="8" fill="'+shirt+'"/>'
+'<rect x="14" y="55" width="14" height="40" rx="5" fill="'+shirt+'"/>'
+'<rect x="52" y="55" width="14" height="40" rx="5" fill="'+shirt+'"/>'
+'<rect x="8" y="90" width="10" height="7" rx="3" fill="'+skin+'"/>'
+'<rect x="62" y="90" width="10" height="7" rx="3" fill="'+skin+'"/>'
+'<rect x="24" y="108" width="14" height="70" rx="5" fill="'+pants+'"/>'
+'<rect x="42" y="108" width="14" height="70" rx="5" fill="'+pants+'"/>'
+'<rect x="20" y="175" width="18" height="10" rx="4" fill="#fff"/>'
+'<rect x="42" y="175" width="18" height="10" rx="4" fill="#fff"/>'
+'</svg>'
}

// Color schemes for people
let figureStyles=[
{skin:"#F5D0A9",shirt:"#5B9BD5",pants:"#1B3A5C"},
{skin:"#F5D0A9",shirt:"#C0392B",pants:"#1B3A5C"},
{skin:"#E8C39E",shirt:"#E67E22",pants:"#2C3E50"},
{skin:"#F5D0A9",shirt:"#27AE60",pants:"#34495E"},
{skin:"#D4A574",shirt:"#9B59B6",pants:"#2C3E50"},
{skin:"#F5D0A9",shirt:"#F39C12",pants:"#7F8C8D"},
{skin:"#E8C39E",shirt:"#1ABC9C",pants:"#2C3E50"},
{skin:"#F5D0A9",shirt:"#E74C3C",pants:"#34495E"}
]

function render(){

peopleDiv.innerHTML=""

/* SORT FROM TALLEST TO SHORTEST */

let sorted=[...people].sort((a,b)=>b.height-a.height)

// Center people in chart area
let chartWidth=document.querySelector(".chart").offsetWidth
let scaleWidth=120
let availWidth=chartWidth-scaleWidth
let personWidth=100
let gap=50
let totalPeopleWidth=sorted.length*personWidth+(sorted.length-1)*gap
let startX=scaleWidth+(availWidth-totalPeopleWidth)/2

sorted.forEach((p,i)=>{

let pos=(p.height-MIN)/(MAX-MIN)*100
let style=figureStyles[i%figureStyles.length]

let div=document.createElement("div")
div.className="person"

div.style.left=(startX+i*(personWidth+gap))+"px"
div.style.width=personWidth+"px"
div.style.height=pos+"%"

// SVG human figure
let figDiv=document.createElement("div")
figDiv.className="personFigure"

let type=p.avatarType||"male"
if(type==="male") figDiv.innerHTML=makeMaleSVG(style.skin,style.shirt,style.pants)
else if(type==="female") figDiv.innerHTML=makeFemaleSVG(style.skin,style.shirt,style.pants)
else figDiv.innerHTML=makeChildSVG(style.skin,style.shirt,style.pants)

div.appendChild(figDiv)

// If user uploaded photo, show as face overlay
if(p.img){
let face=document.createElement("img")
face.className="personFace"
face.src=p.img
div.appendChild(face)
}

let totalIn=p.height/2.54
let lFt=Math.floor(totalIn/12)
let lIn=Math.round(totalIn%12)
if(lIn===12){lFt++;lIn=0}

// Height label
let label=document.createElement("span")
label.className="heightLabel"
label.innerHTML='<b>'+lFt+"'"+lIn+'" / '+Math.round(p.height)+' cm</b>'
div.appendChild(label)

// Name label
let nameTag=document.createElement("span")
nameTag.className="nameLabel"
nameTag.innerText=p.name
div.appendChild(nameTag)

// Click to select for editing
let origIndex=people.indexOf(p)
div.style.cursor="pointer"
if(origIndex===editingIndex) div.classList.add("personSelected")

div.onclick=()=>{
selectPerson(origIndex)
}

peopleDiv.appendChild(div)

})

showResults(sorted)
repositionRuler()

}

// Select a person and load their data into the form
function selectPerson(index){
editingIndex=index
let p=people[index]

// Load data into form
document.getElementById("name").value=p.name

// Convert cm to ft/inch
let totalInches=p.height/2.54
let ft=Math.floor(totalInches/12)
let inc=Math.round(totalInches%12)
if(inc===12){ft++;inc=0}

document.getElementById("feet").value=ft
document.getElementById("inch").value=inc
document.getElementById("heightCm").value=Math.round(p.height)
document.getElementById("slider").value=Math.round(p.height)
document.getElementById("sliderValue").textContent=Math.round(p.height)+' cm'

// Set avatar tab
let tabs=document.querySelectorAll(".avatar-tab")
tabs.forEach(t=>{
t.classList.remove("active")
if(t.dataset.tab===p.avatarType) t.classList.add("active")
})
document.getElementById("avatarMale").style.display="none"
document.getElementById("avatarFemale").style.display="none"
document.getElementById("avatarChild").style.display="none"
let tabName=p.avatarType||"male"
document.getElementById("avatar"+tabName.charAt(0).toUpperCase()+tabName.slice(1)).style.display="grid"

// Change button text
document.getElementById("addBtn").innerHTML='<i class="fa fa-save"></i> Save Changes'
document.getElementById("addBtn").classList.add("editing")

// Show cancel button
let cancelBtn=document.getElementById("cancelEditBtn")
if(!cancelBtn){
cancelBtn=document.createElement("button")
cancelBtn.id="cancelEditBtn"
cancelBtn.className="cancel-btn"
cancelBtn.innerHTML='<i class="fa fa-times"></i> Cancel'
cancelBtn.onclick=cancelEdit
document.getElementById("addBtn").parentNode.insertBefore(cancelBtn,document.getElementById("addBtn").nextSibling)
}
cancelBtn.style.display="block"

render()
}

function cancelEdit(){
editingIndex=-1
document.getElementById("name").value=""
document.getElementById("feet").value=5
document.getElementById("inch").value=7
document.getElementById("heightCm").value=170
document.getElementById("slider").value=170
document.getElementById("sliderValue").textContent="170 cm"
document.getElementById("addBtn").innerHTML='<i class="fa fa-plus"></i> Add Person'
document.getElementById("addBtn").classList.remove("editing")
let cancelBtn=document.getElementById("cancelEditBtn")
if(cancelBtn) cancelBtn.style.display="none"
document.getElementById("photo").value=""
render()
}

function showResults(sorted){

const results=document.getElementById("results")

if(sorted.length<2){
results.innerHTML=""
return
}

let tallest=sorted[0]

let html="<b>"+tallest.name+" is the tallest</b><br><br>"

for(let i=1;i<sorted.length;i++){

let diff=tallest.height-sorted[i].height
let diffIn=diff/2.54
let diffFt=Math.floor(diffIn/12)
let diffInch=Math.round(diffIn%12)
let diffStr=diffFt>0 ? diffFt+"' "+diffInch+'"' : Math.round(diffIn)+' inches'

html+=tallest.name+" is <b>"+diffStr+" ("+Math.round(diff)+" cm)</b> taller than "+sorted[i].name+"<br>"

}

results.innerHTML=html

}

document.getElementById("undoBtn").onclick=()=>{
if(history.length){
redoStack.push([...people])
people=history.pop()
render()
}
}

document.getElementById("redoBtn").onclick=()=>{
if(redoStack.length){
history.push([...people])
people=redoStack.pop()
render()
}
}

document.getElementById("editBtn").onclick=()=>{
if(people.length && editingIndex===-1){
// Select first person if none selected
selectPerson(0)
} else if(editingIndex>=0){
cancelEdit()
}
}

document.getElementById("clearBtn").onclick=()=>{
people=[]
history=[]
redoStack=[]
peopleDiv.innerHTML=""
document.getElementById("results").innerHTML=""
}

// Generate share link with people data in URL
function generateShareLink(){
let data=people.map(p=>p.name+","+Math.round(p.height)).join(";")
let url=location.origin+location.pathname+"?data="+encodeURIComponent(data)
return url
}

// Download chart as image using html2canvas
document.getElementById("downloadBtn").onclick=()=>{
let chartEl=document.querySelector(".chart")
html2canvas(chartEl,{
useCORS:true,
backgroundColor:null,
scale:2
}).then(canvas=>{
let link=document.createElement("a")
link.download="height-comparison.png"
link.href=canvas.toDataURL()
link.click()
})
}

// Copy share link with data
document.getElementById("copyBtn").onclick=()=>{
let link=generateShareLink()
navigator.clipboard.writeText(link).then(()=>{
alert("Share link copied!")
})
}

function share(platform){

let url=encodeURIComponent(generateShareLink())
let text=encodeURIComponent("Check out this height comparison!")

if(platform==="facebook"){
window.open("https://www.facebook.com/sharer/sharer.php?u="+url)
}

if(platform==="twitter"){
window.open("https://twitter.com/intent/tweet?text="+text+"&url="+url)
}

if(platform==="whatsapp"){
window.open("https://api.whatsapp.com/send?text="+text+" "+url)
}

}

// Load people from URL if shared link
function loadFromURL(){
let params=new URLSearchParams(location.search)
let data=params.get("data")
if(data){
let entries=data.split(";")
entries.forEach(entry=>{
let parts=entry.split(",")
if(parts.length>=2){
let name=parts[0]
let height=parseFloat(parts[1])
if(name && !isNaN(height)){
people.push({name,height,img:null,avatarType:"male"})
}
}
})
if(people.length) render()
}
}

loadFromURL()







