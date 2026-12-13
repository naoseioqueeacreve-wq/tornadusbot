# ⚡ Pikachu Bot - Seu assistente definitivo para WhatsApp!

Um bot completo, moderno e personalizável para WhatsApp, feito em **Node.js** com a biblioteca **Baileys**. Diversão, automação, segurança e um RPG completo para transformar a experiência do seu grupo.

---

## 🚀 Funcionalidades

### 🎮 Jogos e Diversão
* **Pokémon:** capture, alimente, troque e batalhe, com spawns automáticos, raids, passe, lojas e câmbio de moedas.
* **FNAF:** minigame de terror com câmeras, portas e luzes.
* **Jogos clássicos:** velha, forca, 21 (blackjack), roleta-russa, pedra-papel-tesoura, memória, stop, anagrama e adivinhação.
* **Desafios:** quiz de animais, bandeiras, matemática, quebra-cabeça, verdade ou desafio, eu nunca e Akinator.
* **Interação:** abraçar, beijar, elogiar, ship e sorteios.
* **Porcentagem com imagem (modo gamer):** `/sortudo`, `/viciado`, `/noob`, `/pro`, `/rico`, `/pobre` e `/gado`.

### 🏦 RPG e Economia
* Trabalhe, aposte, invista, roube, faça pix e empréstimos no banco.
* Compre casas, pets e fazendas, construa cidades e crie seu clã.
* Pesca, exploração, arena, caixas, inventário e rankings.
* Casamento entre membros, bônus diário, XP, níveis, buffs e poções.

### 🛡️ Moderação e Segurança (Admins)
* **Proteções:** anti-bot, antilink, antifake, antipalavrão, antispam, antimídia, antimarcação, anti-pagamento, anti-ligação, anti-PV e blacklist.
* **Gestão:** advertências, mute, banir, promover, rebaixar, apagar mensagens, marcar todos e remover inativos.
* **Grupo:** boas-vindas e despedida personalizadas, regras, filtros, nome e foto do grupo.
* **Automação:** abrir e fechar o grupo, inclusive com fechamento automático.

### 🧠 Inteligência Artificial
* Conversas com a **API Gemini (Google)**.
* Modo IA no grupo com personalidade ajustável.

### 📥 Downloads e Utilidades
* YouTube (MP3/MP4), Reddit, Snapchat, Google Drive, Pinterest e playlists do Spotify.
* Busca no YouTube e na Play Store, letras de músicas e metadinhas.
* Figurinhas, figurinhas animadas, figurinha com som, figurinha para imagem e GIF.
* Clima, calculadora, IMC, juros, regra de três, gerador de senhas, Morse, binário e Base64.

### ✨ Extras
* Menus interativos com botões e listas.
* Sugestão "Você quis dizer?" para comandos digitados errado.
* Aviso de ausência (AFK).
* Menus religioso e católico, com santo do dia.

### 👑 Dono e VIP
* Comandos personalizados e foto por comando.
* Área VIP, sistema de aluguel do bot e parcerias.
* Controle de anti-flood, horário desligado e leitura automática.
* Entrar e sair de grupos, ligar e desligar o bot.

### ⚙️ Atualização pelo WhatsApp
O dono usa `/atualizacao` para verificar e instalar novidades direto do GitHub.

---

## 🛠️ Tecnologias
* [Node.js](https://nodejs.org/) (v22 ou superior)
* [Baileys](https://github.com/WhiskeySockets/Baileys): conexão com o WhatsApp
* [Simple-Git](https://github.com/steveukx/git-js): atualização
* [Sharp](https://sharp.pixelplumbing.com/) e [Wa-Sticker-Formatter](https://github.com/AlenVelocity/wa-sticker-formatter): figurinhas
* [Gemini API](https://ai.google.dev/): inteligência artificial

---

## 📦 Como Instalar e Rodar

### Pré-requisitos
* Node.js 22 ou superior
* Git
* FFmpeg (conversão de áudio e vídeo)

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Configure o arquivo `config.js`:
   * `BOT_NAME`: `Pikachu Bot`
   * `PREFIX`: prefixo dos comandos (ex.: `/`)
   * `GRUPO_SUPORTE`: ID do grupo de suporte
   * `GEMINI_API_KEY`: sua chave do Gemini (não publique a chave no GitHub)
3. Inicie o bot:
   ```bash
   npm start
   ```
4. Conecte seu WhatsApp seguindo as instruções exibidas no terminal.
