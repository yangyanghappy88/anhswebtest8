// typing.js

import { db } from "./firebase.js";
import { state } from "./state.js";
import { $ } from "./ui.js";

import {
    collection,
    doc,
    updateDoc,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

/* typing */

export async function setTyping(active){

    if(!state.currentUser){

        return;

    }

    await updateDoc(

        doc(db,"users",state.currentUser.uid),

        {

            typing:{

                channel:state.currentChannel,

                active

            }

        }

    );

}

/* input */

export function initializeTyping(){

    $("messageInput").addEventListener(

        "input",

        ()=>{

            setTyping(true);

            clearTimeout(state.typingTimeout);

            state.typingTimeout = setTimeout(

                ()=>{

                    setTyping(false);

                },

                2000

            );

        }

    );

}

/* watch */

export function loadTyping(){

    onSnapshot(

        collection(db,"users"),

        snapshot=>{

            const typingUsers = [];

            snapshot.forEach(docSnap=>{

                if(docSnap.id === state.currentUser.uid){

                    return;

                }

                const user = docSnap.data();

                if(

                    !user.typing ||

                    !user.typing.active ||

                    user.typing.channel !== state.currentChannel

                ){

                    return;

                }

                typingUsers.push(user.username);

            });

            if(typingUsers.length === 0){

                $("typingIndicator").textContent = "";

                return;

            }

            if(typingUsers.length === 1){

                $("typingIndicator").textContent =

                    `${typingUsers[0]} is typing...`;

                return;

            }

            $("typingIndicator").textContent =

                `${typingUsers.length} people are typing...`;

        }

    );

}

// channels.js

import { state } from "./state.js";
import { $, updateChannelButtons } from "./ui.js";
import { loadMessages } from "./chat.js";
import { loadMembers } from "./members.js";
import { loadTyping } from "./typing.js";

/* header */

function updateHeader(){

    if(state.currentChannelType === "group"){

        $("currentChannel").textContent =
            "💬 " + state.currentGroup.name;

        $("channelDescription").textContent =
            `${state.currentGroup.members.length} members`;

        return;

    }

    $("currentChannel").textContent =
        "#" + state.currentChannel;

    switch(state.currentChannel){

        case "general":

            $("channelDescription").textContent =
                "General discussion.";

            break;

        case "announcements":

            $("channelDescription").textContent =
                "Official school announcements.";

            break;

        case "cafeteria":

            $("channelDescription").textContent =
                "Talk about anything.";

            break;

        default:

            $("channelDescription").textContent = "";

    }

}

/* switch */

export function switchChannel(

    channel,

    type="public",

    group=null

){

    state.currentChannel = channel;

    state.currentChannelType = type;

    state.currentGroup = group;

    updateChannelButtons();

    updateHeader();

    loadMessages();

    loadMembers();

    loadTyping();

}

/* buttons */

export function initializeChannels(){

    document

        .querySelectorAll(".channel")

        .forEach(button=>{

            button.onclick = ()=>{

                switchChannel(

                    button.dataset.channel

                );

            };

        });

}