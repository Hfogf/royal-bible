const thoughts = [
{
title:"Dieu est amour",
text:"Car Dieu a tant aimé le monde qu’il a donné son Fils unique.",
ref:"Jean 3:16"
},
{
title:"Force dans les difficultés",
text:"L’Éternel est ma force et mon bouclier.",
ref:"Psaume 28:7"
},
{
title:"Ne crains pas",
text:"Ne crains rien, car je suis avec toi.",
ref:"Ésaïe 41:10"
},
{
title:"Paix intérieure",
text:"Je vous laisse la paix, je vous donne ma paix.",
ref:"Jean 14:27"
},
{
title:"Espérance",
text:"Tout concourt au bien de ceux qui aiment Dieu.",
ref:"Romains 8:28"
}
];

// 🔥 choix automatique selon le jour
const dayIndex = new Date().getDate() % thoughts.length;

const today = thoughts[dayIndex];

document.getElementById("title").innerText = today.title;

document.getElementById("text").innerText = today.text;

document.getElementById("ref").innerText = today.ref;