# Sempre Desbravador — flashcards do VI Campori DSA

App de estudo para o Clube: flashcards, completar lacunas, modo ordem, simulado "Sempre no Alvo", progresso e nós.
HTML + CSS + JavaScript puro, sem backend e sem login. Funciona offline (PWA) e guarda o progresso no próprio celular.

## Rodar no computador

Precisa de um servidor local (o modo offline só funciona via `http://`, não abrindo o arquivo direto).

```powershell
cd flashcards-campori
python -m http.server 5180
```

Abra http://localhost:5180. Alternativa: `npx serve .`

## Publicar

A pasta `flashcards-campori` é o site inteiro. Os caminhos são relativos, então funciona na raiz ou em subpasta.

**GitHub Pages**
1. Crie um repositório novo no GitHub e envie o conteúdo desta pasta para a raiz dele (`index.html` na raiz).
2. No repositório: Settings > Pages > "Deploy from a branch" > branch `main`, pasta `/ (root)` > Save.
3. Em 1 ou 2 minutos o endereço aparece: `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

**Vercel**
1. Importe o repositório em vercel.com/new. Se ele tiver outras coisas além desta pasta, em "Root Directory" escolha `flashcards-campori`.
2. Framework Preset: **Other**. Deixe Build Command e Output Directory vazios. Deploy.

Depois de publicado, mande o link para o grupo. No celular: abra o link uma vez com internet, depois "Instalar app" (Android/Chrome) ou Compartilhar > "Adicionar à Tela de Início" (iPhone/Safari). A partir daí funciona sem internet.

## Editar os textos

Tudo está em `data.js`: pessoas e classes, cards (`texto`, `pista`, `dica`), jogos do Modo Ordem e os nós. Cada card tem um `id` que não deve mudar, pois o progresso fica preso a ele.

Depois de editar e publicar, abra `sw.js` e aumente `VERSAO` (`"v1"` para `"v2"`). Sem isso, quem já instalou o app continua vendo a versão antiga.

Outros ajustes em `data.js`: `acertosParaDominar` (quantos "Sabia" para dominar um card), `simuladoMinutos` e `flechas` de cada classe.
O cálculo das flechas está em `calcularFlechas` no `app.js`: flechas = valor da classe × acertos ÷ itens, arredondado para baixo.

## Arquivos

| Arquivo | Para quê |
|---|---|
| `index.html` | Página única |
| `style.css` | Visual |
| `data.js` | Conteúdo (o que você edita) |
| `app.js` | Telas e lógica |
| `sw.js`, `manifest.webmanifest`, `icons/` | Instalação e modo offline |

As fontes (Anton e Inter) vêm do Google Fonts e ficam guardadas no aparelho na primeira visita.
