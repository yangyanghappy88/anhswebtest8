// chat.js

import { db, serverTimestamp } from "./firebase.js";
import { state } from "./state.js";
import { $, escapeHTML, getAvatar } from "./ui.js";

import {
    collection,
    addDoc,
    query,
    orderBy,
    onSnapshot,
    updateDoc,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

/* ---------------- COLLECTION ---------------- */

function getMessageCollection(){

    if(state.currentChannelType === "group"){

        return collection(
            db,
            "groups",
            state.currentChannel,
            "messages"
        );

    }

    return collection(
        db,
        "channels",
        state.currentChannel,
        "messages"
    );

}

/* ---------------- SEND ---------------- */

export async function sendMessage(){

    const input = $("messageInput");

    const text = input.value.trim();

    if(text === "") return;

    try{

        await addDoc(
            getMessageCollection(),
            {

                uid: state.currentUser.uid,

                username: state.profile.username,

                photoURL: state.profile.photoURL || "",

                text,

                edited:false,

                time:serverTimestamp()

            }
        );

        input.value="";

    }

    catch(error){

        console.error(error);

        alert(error.message);

    }

}

/* ---------------- LOAD ---------------- */

export function loadMessages(){

    if(state.unsubscribeMessages){

        state.unsubscribeMessages();

    }

    const q = query(

        getMessageCollection(),

        orderBy("time")

    );

    state.unsubscribeMessages = onSnapshot(

        q,

        snapshot=>{

            const container = $("messages");

            container.innerHTML="";

            snapshot.forEach(message=>{

                renderMessage(

                    message.id,

                    message.data()

                );

            });

            container.scrollTop = container.scrollHeight;

        }

    );

}

/* ---------------- RENDER ---------------- */

function renderMessage(id,data){

    const card = document.createElement("div");

    card.className = "message";

    if(data.uid === state.currentUser.uid){

        card.classList.add("self");

    }

    const avatar = getAvatar(data);

    const time = data.time
        ? data.time.toDate().toLocaleTimeString([],{
            hour:"numeric",
            minute:"2-digit"
        })
        : "";

    card.innerHTML = `

    <img class="avatar" src="${avatar}">

    <div class="messageContent">

        <div class="messageHeader">

            <div class="messageInfo">

                <span class="username">

                    ${escapeHTML(data.username)}

                </span>

                <span class="timestamp">

                    ${time}

                </span>

            </div>

            ${
            data.uid === state.currentUser.uid
            ?
            `
            <div class="messageActions">

                <button class="edit">✏</button>

                <button class="delete">🗑</button>

            </div>
            `
            :
            ""
            }

        </div>

        <div class="messageText">

            ${escapeHTML(data.text)}

            ${
                data.edited
                ?
                "<span class='edited'> (edited)</span>"
                :
                ""
            }

        </div>

    </div>

    `;

    const edit = card.querySelector(".edit");

    if(edit){

        edit.onclick = ()=>editMessage(id,data);

    }

    const del = card.querySelector(".delete");

    if(del){

        del.onclick = ()=>deleteMessage(id);

    }

    $("messages").appendChild(card);

}

/* ---------------- EDIT ---------------- */

async function editMessage(id,data){

    const text = prompt(

        "Edit message",

        data.text

    );

    if(text === null) return;

    if(text.trim()==="") return;

    await updateDoc(

        doc(

            getMessageCollection(),

            id

        ),

        {

            text:text.trim(),

            edited:true

        }

    );

}

/* ---------------- DELETE ---------------- */

async function deleteMessage(id){

    if(!confirm("Delete this message?")){

        return;

    }

    await deleteDoc(

        doc(

            getMessageCollection(),

            id

        )

    );

}

/* ---------------- EVENTS ---------------- */

export function initializeChat(){

    $("sendBtn").onclick = sendMessage;

    $("messageInput").addEventListener(

        "keydown",

        event=>{

            if(event.key==="Enter"){

                event.preventDefault();

                sendMessage();

            }

        }

    );

}