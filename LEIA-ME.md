# Central da Ana

## 1. GitHub
1. Descompacte o zip.
2. Em github.com: **New repository** → marque **Private** → Create.
3. Clique em **uploading an existing file** e arraste o *conteúdo* da pasta (`api`, `lib`, `public`, `package.json`, `vercel.json` etc.) → **Commit changes**.

## 2. Chaves
- **Gemini:** aistudio.google.com → **Get API key**.
- **Metricool:** Configurações da conta → **API** → copie o token.
- **Senha:** invente uma senha longa só para a central.

## 3. Vercel
1. vercel.com → entre com o GitHub → **Add New → Project** → importe o repositório.
2. Em **Environment Variables**, crie `GEMINI_API_KEY`, `APP_SENHA` e `METRICOOL_TOKEN`.
3. **Deploy**.

## 4. Neon (banco de dados)
1. No projeto da Vercel: aba **Storage** → escolha **Neon** → crie o banco (plano gratuito) → conecte ao projeto.
2. Confira em **Settings → Environment Variables** se apareceu `DATABASE_URL`.
3. Vá em **Deployments** → menu **⋯** do último → **Redeploy**.

A tabela é criada sozinha. Não precisa escrever SQL.

## 5. Testar
1. Abra o link, digite a senha.
2. Anote uma ideia, recarregue e veja se continua lá.
3. Teste o chat (Gemini) e o botão de atualizar métricas (Metricool).

## Se der erro
Na Vercel, abra **Logs**: o motivo aparece lá.

- **Buscas na web:** usam o Tavily. Crie a chave grátis (sem cartão) em app.tavily.com e adicione `TAVILY_API_KEY` nas variáveis.
- **Limite do Gemini:** troque `GEMINI_MODEL` por `gemini-3.1-flash-lite` e faça Redeploy.
- Depois de mudar qualquer variável, sempre faça **Redeploy**.

## Opção Netlify (no lugar dos passos 3 e 4)
1. Faça o passo 1 incluindo a pasta `netlify` e o arquivo `netlify.toml`.
2. Em netlify.com: **Add new project → Import an existing project → GitHub** → escolha o repositório.
3. Crie as variáveis `GEMINI_API_KEY`, `APP_SENHA` e `METRICOOL_TOKEN`.
4. **Deploy**. Se mudar uma variável, faça um novo deploy.

O banco de dados é o do próprio Netlify: não precisa de Neon nem de `DATABASE_URL`. Ele e a tabela são criados no deploy.
Os deploys de teste usam uma cópia do banco, então o que você anotar neles não aparece no site principal.

Não use o "arrastar a pasta" do Netlify: publique pelo GitHub, para as funções do servidor funcionarem.
Os erros aparecem em **Logs → Functions**.
