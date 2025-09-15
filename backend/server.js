const express = require('express');
const cors = require('cors');
const app = express();
const usersRouter = require('./routes/users');
require('./database');

app.use(cors());
app.use(express.json());

app.use('/api/users', usersRouter);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
