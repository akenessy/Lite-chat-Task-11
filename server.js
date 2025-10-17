const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 8080 });

// Список подключенных клиентов
const clients = []; 
const userNames = {}; 

let nextClientId = 1; 
wss.on('connection', (ws) => {
    console.log('Новое соединение');
    ws.send('Введите свой никнейм:'); 

    // Генерируем уникальный идентификатор
    const clientId = nextClientId++; 
    ws.clientId = clientId;  
    clients.push(ws);

    // Уведомляем всех клиентов о новом пользователе
    ws.on('message', (message) => {
        console.log(`Получено сообщение: ${message} от пользователя: ${userNames[clientId]}`);
        message = message.toString();

        // Проверяем, является ли сообщение типом nickname
        if (message.startsWith('nickname:')) { 
            const nickname = message.slice('nickname:'.length); 
            userNames[clientId] = nickname; 
            console.log(`${clientId} : ${nickname}`);

            // Уведомляем всех клиентов о новом пользователе
            clients.forEach(client => {
                if (client.readyState === WebSocket.OPEN) {
                    client.send(`${nickname} присоединился к чату.`);
                }
            });
        } else { 
            // Если данные - строка, отображаем их 
            clients.forEach(client => {
                if (client.readyState === WebSocket.OPEN && client !== ws) {
                    client.send(`${userNames[clientId]}: ${message}`); 
                }
            });
        } 
    });

    ws.on('close', () => {
        // Удаляем клиента из списка при отсоединении
        clients.splice(clients.indexOf(ws), 1);
        
        // Уведомляем всех клиентов о том, что пользователь отключился
        const nickname = userNames[clientId];
        if (nickname) {
            clients.forEach(client => {
                if (client.readyState === WebSocket.OPEN) {
                    client.send(`${nickname} покинул чат.`);
                }
            });
            delete userNames[clientId]; // Удаляем никнейм из списка
        }
    });
});

wss.on('error', (error) => {
    console.error("Ошибка соединения:", error);
});

console.log('Сервер запущен на ws://localhost:8080');
