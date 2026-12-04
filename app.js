
"use strict";

const $ = id => document.getElementById(id);
const DB_KEY = "yamennasra_studio_users_v1";
const SESSION_KEY = "yamennasra_studio_session_v1";

let mode = "login";
let currentUser = null;
let tool = "pen";
let drawing = false;
let start = null;
let snapshot = null;
let history = [];

const canvas = $("drawCanvas");
const ctx = canvas.getContext("2d");

function readUsers(){
  try{return JSON.parse(localStorage.getItem(DB_KEY)) || {}}
  catch{return {}}
}
function writeUsers(users){
  localStorage.setItem(DB_KEY,JSON.stringify(users));
}
function showMessage(message){
  $("authMessage").textContent = message;
}

function setMode(next){
  mode = next;
  $("loginTab").classList.toggle("active",mode==="login");
  $("registerTab").classList.toggle("active",mode==="register");
  $("submitAuth").textContent = mode==="login" ? "دخول إلى المشروع" : "إنشاء الحساب";
  $("password").autocomplete = mode==="login" ? "current-password" : "new-password";
  showMessage("");
}
$("loginTab").onclick = () => setMode("login");
$("registerTab").onclick = () => setMode("register");

$("authForm").addEventListener("submit",async event=>{
  event.preventDefault();
  const username = $("username").value.trim().toLowerCase();
  const password = $("password").value;

  if(!/^[a-z0-9_-]{3,20}$/i.test(username)){
    showMessage("استخدم 3 إلى 20 حرفاً أو رقماً لاسم المستخدم.");
    return;
  }
  if(password.length<4){
    showMessage("كلمة المرور قصيرة جداً.");
    return;
  }

  const users = readUsers();

  if(mode==="register"){
    if(users[username]){
      showMessage("اسم المستخدم موجود بالفعل.");
      return;
    }
    users[username] = {password,art:null};
    writeUsers(users);
  }else{
    if(!users[username] || users[username].password!==password){
      showMessage("اسم المستخدم أو كلمة المرور غير صحيحة.");
      return;
    }
  }

  localStorage.setItem(SESSION_KEY,username);
  enterStudio(username);
});

function enterStudio(username){
  currentUser = username;
  $("auth").hidden = true;
  $("studio").hidden = false;
  $("welcome").textContent = "مرحباً، "+username;
  loadDrawing();
}

function logout(){
  localStorage.removeItem(SESSION_KEY);
  currentUser = null;
  $("studio").hidden = true;
  $("auth").hidden = false;
  setMode("login");
}
$("logout").onclick = logout;

function saveHistory(){
  history.push(canvas.toDataURL());
  if(history.length>30) history.shift();
}
function restoreHistory(){
  const previous = history.pop();
  if(!previous)return;
  const img = new Image();
  img.onload=()=>{ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0)};
  img.src=previous;
}

function loadDrawing(){
  ctx.fillStyle="#ffffff";
  ctx.fillRect(0,0,canvas.width,canvas.height);
  const user = readUsers()[currentUser];
  if(user?.art){
    const img = new Image();
    img.onload=()=>ctx.drawImage(img,0,0);
    img.src=user.art;
  }
  history=[];
}

function saveDrawing(){
  const users=readUsers();
  if(!users[currentUser])return;
  users[currentUser].art=canvas.toDataURL("image/png");
  writeUsers(users);
  alert("تم حفظ رسمك بنجاح!");
}
$("save").onclick=saveDrawing;
$("undo").onclick=restoreHistory;
$("clear").onclick=()=>{
  saveHistory();
  ctx.fillStyle="#fff";
  ctx.fillRect(0,0,canvas.width,canvas.height);
};
$("download").onclick=()=>{
  const link=document.createElement("a");
  link.download="YAMENNASRA-artwork.png";
  link.href=canvas.toDataURL("image/png");
  link.click();
};

document.querySelectorAll("[data-tool]").forEach(button=>{
  button.onclick=()=>{
    tool=button.dataset.tool;
    document.querySelectorAll("[data-tool]").forEach(b=>b.classList.remove("selected"));
    button.classList.add("selected");
  };
});

function point(event){
  const rect=canvas.getBoundingClientRect();
  return {
    x:(event.clientX-rect.left)*canvas.width/rect.width,
    y:(event.clientY-rect.top)*canvas.height/rect.height
  };
}
function prepare(){
  ctx.lineWidth=Number($("size").value);
  ctx.lineCap="round";
  ctx.lineJoin="round";
  ctx.strokeStyle=tool==="eraser"?"#ffffff":$("color").value;
  ctx.fillStyle=$("color").value;
}
function drawShape(a,b){
  ctx.beginPath();
  if(tool==="line"){
    ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
  }else if(tool==="rect"){
    ctx.strokeRect(a.x,a.y,b.x-a.x,b.y-a.y);
  }else if(tool==="circle"){
    const rx=(b.x-a.x)/2,ry=(b.y-a.y)/2;
    ctx.ellipse(a.x+rx,a.y+ry,Math.abs(rx),Math.abs(ry),0,0,Math.PI*2);
    ctx.stroke();
  }
}

canvas.addEventListener("pointerdown",event=>{
  event.preventDefault();
  canvas.setPointerCapture(event.pointerId);
  saveHistory();
  drawing=true;
  start=point(event);
  snapshot=ctx.getImageData(0,0,canvas.width,canvas.height);
  prepare();
  if(tool==="pen"||tool==="eraser"){
    ctx.beginPath();ctx.moveTo(start.x,start.y);
  }
});
canvas.addEventListener("pointermove",event=>{
  if(!drawing)return;
  event.preventDefault();
  const p=point(event);
  prepare();
  if(tool==="pen"||tool==="eraser"){
    ctx.lineTo(p.x,p.y);ctx.stroke();
  }else{
    ctx.putImageData(snapshot,0,0);
    drawShape(start,p);
  }
});
function stopDrawing(){drawing=false;start=null;snapshot=null}
canvas.addEventListener("pointerup",stopDrawing);
canvas.addEventListener("pointercancel",stopDrawing);

const savedSession=localStorage.getItem(SESSION_KEY);
if(savedSession && readUsers()[savedSession]){
  enterStudio(savedSession);
}
