CREATE TABLE central (
  chave text PRIMARY KEY,
  valor text NOT NULL,
  atualizado timestamptz DEFAULT now()
);
