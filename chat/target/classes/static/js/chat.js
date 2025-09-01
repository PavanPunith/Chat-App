var stompClient = null;
var senderName = "";

function connect() {
    var socket = new SockJS('/chat-websocket');
    stompClient = Stomp.over(socket);
    stompClient.connect({}, function (frame) {
        stompClient.subscribe('/topic/messages', function (messageOutput) {
            showMessage(JSON.parse(messageOutput.body));
        });
    });
}

function sendMessage() {
    senderName = document.getElementById("sender").value;
    var content = document.getElementById("message").value;

    if (content.trim() === "") return; // prevent empty messages

    stompClient.send("/app/sendMessage", {}, JSON.stringify({
        'sender': senderName,
        'content': content,
        'timestamp': new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
    }));

    document.getElementById("message").value = "";
    autoResize(document.getElementById("message"));
}

function showMessage(message) {
    var chat = document.getElementById("chat");

    var wrapper = document.createElement("div");
    wrapper.classList.add("message");
    wrapper.classList.add(message.sender === senderName ? "self" : "other");

    var bubble = document.createElement("div");
    bubble.classList.add("bubble");
    bubble.textContent = message.sender + ": " + message.content;

    var timestamp = document.createElement("div");
    timestamp.classList.add("timestamp");
    timestamp.textContent = message.timestamp || new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

    wrapper.appendChild(bubble);
    wrapper.appendChild(timestamp);
    chat.appendChild(wrapper);

    chat.scrollTop = chat.scrollHeight; // auto-scroll
}

/* Auto-resize input box */
function autoResize(textarea) {
    textarea.style.height = "auto";
    textarea.style.height = (textarea.scrollHeight) + "px";
}

document.addEventListener("DOMContentLoaded", function() {
    var textarea = document.getElementById("message");
    textarea.addEventListener("input", function() {
        autoResize(textarea);
    });
});

connect();
