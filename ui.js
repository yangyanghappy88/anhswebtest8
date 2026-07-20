// ui.js

import { state } from "./state.js";

export function $(id){

    return document.getElementById(id);

}

export function showScreen(screen){

    document
        .querySelectorAll(".screen")
        .forEach(element=>{

            element.classList.remove("active");

        });

    $(screen).classList.add("active");

}

export function escapeHTML(text){

    return String(text)
        .replace(/&/g,"&amp;")
        .replace(/</g,"&lt;")
        .replace(/>/g,"&gt;");

}

export function getAvatar(user){

    if(user.photoURL){

        return user.photoURL;

    }

    return "https://ui-avatars.com/api/?background=720505&color=fff&name=" +
        encodeURIComponent(user.username);

}

export function updateChannelButtons(){

    document
        .querySelectorAll(".channel,.group")
        .forEach(button=>{

            button.classList.remove("active");

        });

    document
        .querySelectorAll("[data-channel]")
        .forEach(button=>{

            if(button.dataset.channel === state.currentChannel){

                button.classList.add("active");

            }

        });

}