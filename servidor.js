const express = require('express');
const mysql = require('mysql');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

const conexion = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "sistema_reservas"
});

conexion.connect();

app.post('/usuarios', (req, res) => {
  const { nombre, correo, contraseña, rol, claveAdmin } = req.body;
  if (rol === "Administrador") {
    const CLAVE_ESPECIAL = "miespacioutaladministrador";
    if (claveAdmin !== CLAVE_ESPECIAL) {
      return res.status(403).send({ error: 'Clave de administrador incorrecta' });
    }
  }
  if (!nombre || !correo || !contraseña || !rol) {
    return res.status(400).send({ error: 'Faltan datos' });
  }
  const sql = 'INSERT INTO usuario (nombre, correo, contraseña, rol) VALUES (?, ?, ?, ?)';
  conexion.query(sql, [nombre, correo, contraseña, rol], (error, result) => {
    if (error) return res.status(500).send({ error: error.message });
    res.send({ success: true, id: result.insertId });
  });
});


app.post('/login', (req, res) => {
  const { nombre, contraseña } = req.body;
  if (!nombre || !contraseña) {
    return res.status(400).json({ error: "Faltan datos" });
  }
  const sql = 'SELECT * FROM usuario WHERE nombre = ? AND contraseña = ?';
  conexion.query(sql, [nombre, contraseña], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) {
      return res.status(401).json({ error: "Usuario o contraseña incorrectos" });
    }
    res.json({ success: true, user: results[0] }); 
  });
});

app.post('/reservas', (req, res) => {
  console.log("DEBUG usuario_id recibido:", req.body.usuario_id);
  const { tipo, ubicacion, espacio, fecha, hora, motivo, usuario_id } = req.body;
  if (!tipo || !ubicacion || !espacio || !fecha || !hora || !usuario_id) {
    return res.status(400).send({ error: 'Faltan datos' });
  }
  const sql = 'INSERT INTO reserva (tipo, ubicacion, Espacio, fecha, hora, motivo, usuario_id) VALUES (?, ?, ?, ?, ?, ?, ?)';
  conexion.query(sql, [tipo, ubicacion, espacio, fecha, hora, motivo, usuario_id], (error, result) => {
    if (error) return res.status(500).send({ error: error.message });
    res.send({ success: true, id: result.insertId });
  });
});

app.get('/reservas-usuario/:usuario_id', (req, res) => {
  const usuario_id = req.params.usuario_id;
  const sql = `
    SELECT r.ID, r.tipo, r.ubicacion, r.Espacio, r.fecha, r.hora, r.motivo
    FROM reserva r
    WHERE r.usuario_id = ?
    ORDER BY r.fecha DESC, r.hora
  `;
  conexion.query(sql, [usuario_id], (err, results) => {
    if (err) return res.status(500).send({ error: err.message });
    res.json(results);
  });
});

app.delete('/reserva/:id', (req, res) => {
  const id = req.params.id;
  const sql = 'DELETE FROM reserva WHERE ID = ?';
  conexion.query(sql, [id], (err, result) => {
    if (err) return res.status(500).send({ error: err.message });
    res.send({ success: true });
  });
});


app.get('/ver-reservas', (req, res) => {
  const sql = `
    SELECT r.espacio, r.ubicacion, r.fecha, r.hora, r.motivo,
           u.nombre as usuario_nombre, u.correo as usuario_correo
    FROM reserva r
    JOIN usuario u ON r.usuario_id = u.id
    ORDER BY r.fecha DESC, r.hora
  `;
  conexion.query(sql, (err, results) => {
    if (err) return res.status(500).send({ error: err.message });
    res.json(results);
  });
});

const PORT = 3001;
app.listen(PORT, () => console.log(`Servidor escuchando en puerto ${PORT}`));
