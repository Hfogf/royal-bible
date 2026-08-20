const sermons = [
{
title:"La foi qui déplace les montagnes",
content:"La foi est une ferme assurance des choses qu’on espère...",
theme:"Foi"
},
{
title:"Marcher avec Dieu",
content:"Noé marchait avec Dieu dans un monde corrompu...",
theme:"Obéissance"
},
{
title:"La puissance de la prière",
content:"Priez sans cesse, car la prière change les situations...",
theme:"Prière"
},
{
title:"Dieu est fidèle",
content:"Même quand nous sommes infidèles, Dieu reste fidèle...",
theme:"Espérance"
}
];

const container = document.getElementById("list");

sermons.forEach(s => {

const div = document.createElement("div");

div.classList.add("card");

div.innerHTML = `

<h3>${s.title}</h3>
<p>${s.theme}</p>

`;

div.onclick = () => {
  localStorage.setItem("selectedSermon", JSON.stringify(s));
  window.location = "sermons_view.html";
};

container.appendChild(div);

});