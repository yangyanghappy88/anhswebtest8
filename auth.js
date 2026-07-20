// auth.js

import { auth, db, provider, serverTimestamp } from "./firebase.js";
import { state } from "./state.js";
import { $, showScreen } from "./ui.js";

import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signInWithPopup,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {
    doc,
    getDoc,
    setDoc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

/* login */

export function initializeAuth(){

    $("loginBtn").onclick = login;

    $("googleBtn").onclick = googleLogin;

    $("continueBtn").onclick = finishRegistration;

    $("logoutBtn").onclick = logout;

    $("password").addEventListener("keydown", event=>{

        if(event.key === "Enter"){

            login();

        }

    });

    $("usernameInput").addEventListener("keydown", event=>{

        if(event.key === "Enter"){

            finishRegistration();

        }

    });

}

/* email log */

async function login(){

    const email = $("email").value.trim();

    const password = $("password").value;

    if(!email || !password){

        alert("Please enter your email and password.");

        return;

    }

    try{

        await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

    }

    catch{

        try{

            await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

        }

        catch(error){

            alert(error.message);

        }

    }

}

/* google log */

async function googleLogin(){

    try{

        await signInWithPopup(auth, provider);

    }

    catch(error){

        alert(error.message);

    }

}

/* username */

async function finishRegistration(){

    const username = $("usernameInput").value.trim();

    if(username === ""){

        $("usernameError").textContent =
            "Choose a username.";

        return;

    }

    const usernameRef = doc(
        db,
        "usernames",
        username.toLowerCase()
    );

    const usernameDoc = await getDoc(usernameRef);

    if(usernameDoc.exists()){

        $("usernameError").textContent =
            "Username already taken.";

        return;

    }

    const profile = {

        username,

        email: state.currentUser.email,

        photoURL: state.currentUser.photoURL || "",

        rank: "Student",

        status: "online",

        typing: {

            channel: "",

            active: false

        },

        createdAt: serverTimestamp()

    };

    await setDoc(

        doc(db,"users",state.currentUser.uid),

        profile

    );

    await setDoc(

        usernameRef,

        {

            uid: state.currentUser.uid

        }

    );

    state.profile = profile;

    showScreen("chatScreen");

}

/* logout */

async function logout(){

    if(state.currentUser){

        await updateDoc(

            doc(db,"users",state.currentUser.uid),

            {

                status:"offline",

                lastSeen:serverTimestamp()

            }

        );

    }

    await signOut(auth);

}

/* auth */

export function watchAuth(onReady){

    onAuthStateChanged(auth, async(user)=>{

        if(!user){

            state.currentUser = null;

            state.profile = null;

            showScreen("loginScreen");

            return;

        }

        state.currentUser = user;

        const profileRef = doc(

            db,

            "users",

            user.uid

        );

        const profileDoc = await getDoc(profileRef);

        if(!profileDoc.exists()){

            showScreen("usernameScreen");

            return;

        }

        state.profile = profileDoc.data();

        await updateDoc(

            profileRef,

            {

                status:"online",

                lastSeen:serverTimestamp()

            }

        );

        showScreen("chatScreen");

        if(onReady){

            onReady();

        }

    });

}