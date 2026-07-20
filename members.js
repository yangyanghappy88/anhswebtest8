// members.js

import { db } from "./firebase.js";
import { state } from "./state.js";
import { $, escapeHTML, getAvatar } from "./ui.js";

import {
    collection,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

/* members */

export function loadMembers(){

    if(state.unsubscribeMembers){

        state.unsubscribeMembers();

    }

    state.unsubscribeMembers = onSnapshot(

        collection(db,"users"),

        snapshot=>{

            const users = [];

            snapshot.forEach(docSnap=>{

                const user = docSnap.data();

                user.uid = docSnap.id;

                if(

                    state.currentChannelType === "group" &&

                    !state.currentGroup.members.includes(user.uid)

                ){

                    return;

                }

                users.push(user);

            });

            users.sort(sortMembers);

            $("members").innerHTML = "";

            users.forEach(renderMember);

        }

    );

}

/* render */

function renderMember(user){

    const card = document.createElement("div");

    card.className = "member";

    if(user.uid === state.currentUser.uid){

        card.classList.add("self");

    }

    const status =

        user.status === "online"

        ? "online"

        : "offline";

    card.innerHTML = `

        <div class="status ${status}"></div>

        <img
            class="avatar"
            src="${getAvatar(user)}">

        <div class="memberInfo">

            <div class="memberName">

                ${escapeHTML(user.username)}

            </div>

            <div class="memberRank">

                ${escapeHTML(user.rank || "Student")}

            </div>

        </div>

    `;

    card.onclick = ()=>{

        openProfile(user);

    };

    $("members").appendChild(card);

}

/* popup */

function openProfile(user){

    $("profileAvatar").src = getAvatar(user);

    $("profileName").textContent = user.username;

    $("profileEmail").textContent = user.email;

    $("profileRank").textContent =

        user.rank || "Student";

    $("profileStatus").textContent =

        user.status === "online"

        ? "Online"

        : "Offline";

    $("profilePopup").classList.add("active");

}

/* ui */

export function initializeMembers(){

    $("closeProfile").onclick = ()=>{

        $("profilePopup").classList.remove("active");

    };

    $("profilePopup").addEventListener(

        "click",

        event=>{

            if(event.target.id === "profilePopup"){

                $("profilePopup").classList.remove("active");

            }

        }

    );

}

/* sort */

function sortMembers(a,b){

    if(a.uid === state.currentUser.uid){

        return -1;

    }

    if(b.uid === state.currentUser.uid){

        return 1;

    }

    if(

        a.status === "online" &&

        b.status !== "online"

    ){

        return -1;

    }

    if(

        a.status !== "online" &&

        b.status === "online"

    ){

        return 1;

    }

    return a.username.localeCompare(b.username);

}