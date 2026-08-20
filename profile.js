const userEmail = localStorage.getItem("currentUser");

if(userEmail){

const user = JSON.parse(localStorage.getItem(userEmail));

document.getElementById("name").innerText = user.name;

document.getElementById("email").innerText = user.email;

}

// FAVORIS
const favs = JSON.parse(localStorage.getItem("favorites") || "[]");
document.getElementById("favCount").innerText = favs.length;

// NOTES
const notes = JSON.parse(localStorage.getItem("notes") || "[]");
document.getElementById("noteCount").innerText = notes.length;

// VERSETS LUS (simple compteur)
const read = JSON.parse(localStorage.getItem("readVerses") || "[]");
document.getElementById("verseCount").innerText = read.length;

// LOGOUT
document.getElementById("logout").onclick = () => {

localStorage.removeItem("currentUser");
localStorage.removeItem("guest");

window.location = "login.html";

};