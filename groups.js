// groups.js

import { db, serverTimestamp } from "./firebase.js";
import { state } from "./state.js";
import { $, escapeHTML } from "./ui.js";
import { switchChannel } from "./channels.js";

import {
    collection,
    addDoc,
    getDocs,
    query,
    where
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

/* groups */

export async function loadGroups(){

    $("groupList").innerHTML = "";

    const q = query(

        collection(db,"groups"),

        where(
            "members",
            "array-contains",
            state.currentUser.uid
        )

    );

    const snapshot = await getDocs(q);

    snapshot.forEach(docSnap=>{

        renderGroup(
            docSnap.id,
            docSnap.data()
        );

    });

}

/* render */

function renderGroup(id,group){

    const button = document.createElement("button");

    button.className = "group";

    button.dataset.channel = id;

    button.textContent = "💬 " + group.name;

    button.onclick = ()=>{

        switchChannel(
            id,
            "group",
            group
        );

    };

    $("groupList").appendChild(button);

}

/* popup */

export function initializeGroups(){

    $("newGroupBtn").onclick = ()=>{

        state.selectedGroupMembers = [];

        $("groupName").value = "";

        $("groupMembers").innerHTML = "";

        $("groupPopup").classList.add("active");

        loadSelectableMembers();

    };

    $("cancelGroupBtn").onclick = ()=>{

        $("groupPopup").classList.remove("active");

    };

    $("createGroupBtn").onclick = createGroup;

}

/* members */

async function loadSelectableMembers(){

    const snapshot = await getDocs(

        collection(db,"users")

    );

    $("groupMembers").innerHTML = "";

    snapshot.forEach(docSnap=>{

        const user = docSnap.data();

        user.uid = docSnap.id;

        if(user.uid === state.currentUser.uid){

            return;

        }

        renderSelectableMember(user);

    });

}

function renderSelectableMember(user){

    const row = document.createElement("label");

    row.className = "groupMember";

    row.innerHTML = `

        <input type="checkbox">

        <span>

            ${escapeHTML(user.username)}

        </span>

    `;

    const checkbox = row.querySelector("input");

    checkbox.onchange = ()=>{

        if(checkbox.checked){

            state.selectedGroupMembers.push(user.uid);

        }

        else{

            state.selectedGroupMembers =

                state.selectedGroupMembers.filter(

                    uid=>uid!==user.uid

                );

        }

    };

    $("groupMembers").appendChild(row);

}

/* create */

async function createGroup(){

    const name = $("groupName").value.trim();

    if(name===""){

        alert("Enter a group name.");

        return;

    }

    const members = [

        state.currentUser.uid,

        ...state.selectedGroupMembers

    ];

    const ref = await addDoc(

        collection(db,"groups"),

        {

            name,

            owner:state.currentUser.uid,

            members,

            createdAt:serverTimestamp()

        }

    );

    $("groupPopup").classList.remove("active");

    await loadGroups();

    switchChannel(

        ref.id,

        "group",

        {

            name,

            members

        }

    );

}