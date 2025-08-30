let ws;
let wsRooms;
let chatRoomCodes = [];
const textBox = document.getElementById("log");
let selectedCode;



function timestamp() {
    let d = new Date(), minutes = d.getMinutes();
    if (minutes < 10) minutes = '0' + minutes;
    return d.getHours() + ':' + minutes;
}


async function fetchDataAndProcess() {
    let wsRooms = ("http://localhost:8080/WSChatServer-1.0-SNAPSHOT/chat-servlet?makeRoom=false");

    const result = await fetch(wsRooms);

    let data = await result.text();

    data = JSON.parse(data)
    let rooms = data.rooms;

    console.log(data);

    rooms.forEach(room => {
        chatRoomCodes.push(room);
    });

    updateRoomList()

    alert("Warning!!! You have to select a room before beginning, Just want to let you know. ");
}

fetchDataAndProcess();

console.log('chat',chatRoomCodes)


//Function to update the list of chat room codes
function updateRoomList() {
    const roomsList = document.getElementById("roomsList");
    roomsList.innerHTML = ""; // Clear the existing list

    chatRoomCodes.forEach(code => {
        const listItem = document.createElement("li");
        listItem.id = "list_item";
        const button = document.createElement("button");
        button.id = "room_button";
        button.textContent = code;
        button.addEventListener("click", function() {
            textBox.value = "";
            enterRoom(code); // Call enterRoom function with the clicked code
        });
        listItem.appendChild(button);
        roomsList.appendChild(listItem);
    });
}

function newRoom(){
    // calling the ChatServlet to retrieve a new room ID
    let callURL= "http://localhost:8080/WSChatServer-1.0-SNAPSHOT/chat-servlet?makeRoom=true";
    fetch(callURL, {
        method: 'GET',
        headers: {
            'Accept': 'application/json',
        },
    })
        .then(response => response.text())
        .then(response => JSON.parse(response))
        .then(response => {
            chatRoomCodes.push(response.code);
            updateRoomList();
            textBox.value = '';
            enterRoom(response); // enter the room with the code
        });
}
function enterRoom(code)
{
    ws = new WebSocket("ws://localhost:8080/WSChatServer-1.0-SNAPSHOT/ws/" + code);

    ws.onmessage = function (event) {
        console.log(event.data);
        let message = JSON.parse(event.data);
        document.getElementById("log").value += "[" + timestamp() + "] " + message.message + "\n";
    }

    document.getElementById("input").addEventListener("keyup", function (event) {
        if (event.key === "Enter") {
            let message = event.target.value.trim();
            if(message !== ""){
                let request = {"type": "chat", "msg": event.target.value};
                ws.send(JSON.stringify(request));
                event.target.value = "";
            }
        }
    });
}
