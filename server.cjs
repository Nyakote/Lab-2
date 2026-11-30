const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

const API_URL =
    'https://university-api-alpha.vercel.app/api/planets';

app.use(cors());
app.use(express.static(__dirname));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

async function getData(url, res) {
    try {
        const response = await fetch(url);
        const data = await response.json();

        res.status(response.status).json(data);
    } catch (error) {
        console.error(error);

        res.status(502).json({
            error: 'Не вдалося завантажити дані'
        });
    }
}

app.get('/api/planets', (req, res) => {
    getData(API_URL, res);
});

app.get('/api/planets/:id', (req, res) => {
    getData(`${API_URL}/${req.params.id}`, res);
});

app.listen(PORT, () => {
    console.log(`Сервер: http://localhost:${PORT}`);
    console.log(`Папка проєкту: ${__dirname}`);
});