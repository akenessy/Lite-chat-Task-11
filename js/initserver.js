const socket = new WebSocket('ws://localhost:8080');

socket.addEventListener('open', function(event) {
    console.log('Соединение установлено');
    
});

socket.addEventListener('message', function(event) {
    const messageDiv = document.getElementById('messagesContainer');
    const NickDiv = document.getElementById('nickNames');
    const messageWrapper = document.querySelector('.message_wrapper');
   
    if (typeof event.data === 'string') {
        // Проверяем, нужно ли запрашивать никнейм
        if (event.data.startsWith('Введите свой никнейм:')) {
            const userName = prompt("Введите свой никнейм:");
            if (userName) {
                // Отправляем никнейм с типом сообщения
                NickDiv.innerHTML += `<h2><strong>Ваш ник:</strong> ${userName}</h2> <br>`;
                socket.send(`nickname:${userName}`); 
                setTimeout(() => {
                    messageWrapper.scrollTop = messageDiv.scrollHeight;
                }, 0);
            } else {
                console.log("Пользователь отменил ввод никнейма");
            }
        } else {
            // Если данные - строка, отображаем их 
            messageDiv.innerHTML += `<p>${event.data}</p><br>`; // Упрощаем отображение
            setTimeout(() => {
                messageWrapper.scrollTop = messageDiv.scrollHeight;
            }, 0);
        }
    } else if (event.data instanceof Blob) {
        const reader = new FileReader();
        reader.onload = function(e) {
            messageDiv.innerHTML += `<p><strong>Сервер:</strong> ${e.target.result}</p> <br>`;
        };
        reader.readAsText(event.data);  // Читаем Blob как текст
    }
});

document.getElementById('sendButton').addEventListener('click', function() {
    const messageInput = document.getElementById('messageInput');
    const message = messageInput.value; // берем текст из поля ввода
    const messageWrapper = document.querySelector('.message_wrapper');
    // Добавление сообщения пользователя в div
    const messageDiv = document.getElementById('messagesContainer');
    messageDiv.innerHTML += `<p class="your-messages"><strong>Вы:</strong> ${message}</p> <br>`; 
    setTimeout(() => {
        messageWrapper.scrollTop = messageDiv.scrollHeight;
    }, 0);
    socket.send(message); // отправляем текст
    messageInput.value = '';
});


// Обработчик события нажатия клавиши Enter
function sendMessage() {
    const messageInput = document.getElementById('messageInput');
    const message = messageInput.value.trim(); // убираем пробелы в начале и конце
    const messageWrapper = document.querySelector('.message_wrapper');
    if (message) {
        const messageDiv = document.getElementById('messagesContainer');
        messageDiv.innerHTML += `<p class="your-messages"><strong>Вы:</strong> ${message}</p> <br>`;
        setTimeout(() => {
            messageWrapper.scrollTop = messageDiv.scrollHeight;
        }, 0);

        socket.send(message); // отправляем текст
        messageInput.value = ''; // очищаем поле ввода
    }
}

// Обработчик события на кнопку "Отправить"
document.getElementById('sendButton').addEventListener('click', sendMessage);

// Обработчик события нажатия клавиши Enter
document.getElementById('messageInput').addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        event.preventDefault(); // предотвращаем переход на новую строку
        sendMessage(); // отправляем сообщение
    }
});