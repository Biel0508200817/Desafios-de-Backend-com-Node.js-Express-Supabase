const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Supabase
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

// Rota de teste
app.get('/', (req, res) => {
  res.json({ mensagem: 'API de Jogos está rodando!' });
});


// ------------------------------------------------------------
// GET - Buscar todos os jogos + filtro opcional por plataforma
// ------------------------------------------------------------
app.get('/jogos', async (req, res) => {
  try {
    const { plataforma } = req.query;

    let query = supabase.from('jogos').select('*');

    if (plataforma) {
      query = query.eq('plataforma', plataforma);
    }

    const { data, error } = await query;

    if (error) throw error;
    res.json(data);

  } catch (error) {
    res.status(400).json({ erro: error.message });
  }
});


// ------------------------------------------------------------
// GET - Buscar jogo por ID
// ------------------------------------------------------------
app.get('/jogos/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('jogos')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error) throw error;

    res.json(data);

  } catch (error) {
    res.status(400).json({ erro: error.message });
  }
});


// ------------------------------------------------------------
// POST - Criar novo jogo
// ------------------------------------------------------------
app.post('/jogos', async (req, res) => {
  try {
    const { titulo, plataforma, genero, preco } = req.body;

    if (!titulo || !plataforma || !preco) {
      return res.status(400).json({ erro: 'Título, plataforma e preço são obrigatórios.' });
    }

    const { data, error } = await supabase
      .from('jogos')
      .insert([{ titulo, plataforma, genero, preco }])
      .select();

    if (error) throw error;

    res.json(data);

  } catch (error) {
    res.status(400).json({ erro: error.message });
  }
});


// ------------------------------------------------------------
// PUT - Atualizar jogo
// ------------------------------------------------------------
app.put('/jogos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, plataforma, genero, preco } = req.body;

    if (!id) {
      return res.status(400).json({ erro: 'ID do jogo é obrigatório.' });
    }

    const { data, error } = await supabase
      .from('jogos')
      .update({ titulo, plataforma, genero, preco })
      .eq('id', id)
      .select();

    if (error) throw error;

    res.json(data);

  } catch (error) {
    res.status(400).json({ erro: error.message });
  }
});


// ------------------------------------------------------------
// DELETE - Deletar jogo
// ------------------------------------------------------------
app.delete('/jogos/:id', async (req, res) => {
  try {
    const { error } = await supabase
      .from('jogos')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    res.json({ mensagem: 'Jogo deletado com sucesso!' });

  } catch (error) {
    res.status(400).json({ erro: error.message });
  }
});


// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
