---
title: "Como ler a porcentagem passante na curva granulométrica de um solo"
description: "Leia os eixos da curva granulométrica e calcule a porcentagem passante pelo retido acumulado em dois exercícios resolvidos de mecânica dos solos."
date: "2026-12-13"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/271dfb7352e3cc46f566f1b841c1741647ae69f6007a448449ab771f014d767e.webp"
keywords:
  - "curva granulométrica dos solos"
  - "porcentagem passante"
  - "retido acumulado"
  - "exercícios de granulometria dos solos"
---

Na amostra dos exercícios, **10% da massa seca passou pela peneira de 0,075 mm**. Essa peneira reteve outros 20%, e as de abertura maior ficaram com os 70% restantes. A curva granulométrica mostra quanto da massa seca total passa em cada abertura.

![Montes de solo sobre papel claro, dos grãos grossos ao pó fino](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/271dfb7352e3cc46f566f1b841c1741647ae69f6007a448449ab771f014d767e.webp)

## Como ler os eixos da curva granulométrica

- **Eixo horizontal (x).** Mostra o tamanho em milímetros, do menor para o maior, em escala logarítmica. As marcas de 0,15, 0,30 e 0,60 mm ficam igualmente espaçadas porque o tamanho dobra a cada passo.
- **Eixo vertical (y).** Nos exercícios, mostra a porcentagem passante de 0% a 100% em escala linear. Uma subida de 10 pontos percentuais ocupa a mesma distância em qualquer altura.

Um gráfico pode trazer também a escala de **retido acumulado**, com a numeração no sentido inverso. Confira o rótulo antes de ler o ponto. Na mesma abertura, 70% passante corresponde a 30% de retido acumulado. [Apostila de Mecânica dos Solos da UFRRJ, figura 1.11](https://arquivos.ufrrj.br/arquivos/201901321576202125740a1f941aefab6/Apostila-mec-solos.pdf#page=24)

## O que muda entre peneiramento e sedimentação

No **peneiramento**, o tamanho indicado no gráfico é a abertura da peneira. A porcentagem passante expressa a parte da massa seca total que atravessou essa abertura.

Na **sedimentação**, o densímetro mede a densidade da suspensão de solo em água. O tempo de sedimentação e a profundidade associada à leitura permitem estimar o tamanho das maiores partículas ainda em suspensão àquela profundidade. Esse **diâmetro equivalente** é o que teria uma esfera de mesma massa específica que caísse à mesma velocidade que a partícula de solo.

A leitura do densímetro também permite estimar que porcentagem da massa seca total corresponde a partículas mais finas que esse diâmetro. Assim, cada ponto da sedimentação reúne um diâmetro equivalente e uma porcentagem referida à amostra inteira. [DNIT 459/2025 – ME com a Errata 1, seções 7.4 e 7.5](https://www.gov.br/dnit/pt-br/assuntos/planejamento-e-pesquisa/ipr/coletanea-de-normas/coletanea-de-normas/metodo-de-ensaio-me/dnit_459_2025_me_com_incorporacao_da_errata_1.pdf#page=5)

## Como calcular a porcentagem passante

O **retido na peneira** é a massa que ficou naquela peneira. O **retido acumulado** soma essa massa e as retenções em todas as peneiras de abertura maior. Tire o acumulado da massa seca total para achar a massa passante. Em seguida, divida pela massa seca total e multiplique por 100. Essa é a relação usada na equação 3 do DNIT para o peneiramento grosso. [DNIT 459/2025 – ME com a Errata 1, seção 7.3, equação 3](https://www.gov.br/dnit/pt-br/assuntos/planejamento-e-pesquisa/ipr/coletanea-de-normas/coletanea-de-normas/metodo-de-ensaio-me/dnit_459_2025_me_com_incorporacao_da_errata_1.pdf#page=5)

A tabela dos exercícios usa uma amostra fictícia de **500 g de massa seca total**. Todas as massas da tabela vêm dessa mesma amostra.

| Abertura (mm) | Retido na peneira (g) | Retido acumulado (g) | Passante (%) |
| --- | ---: | ---: | ---: |
| 1,20 | 50 | 50 | 90 |
| 0,60 | 100 | 150 | 70 |
| 0,30 | 150 | 300 | 40 |
| 0,15 | 50 | 350 | 30 |
| 0,075 | 100 | 450 | 10 |
| Fundo | 50 | — | — |

O fundo reúne os 50 g que passaram pela menor peneira e completa os 500 g da amostra. Para ler um ponto da curva na tabela, use a abertura como **x** e o passante como **y**. Cada linha com abertura fornece um ponto.

### Exercício 1 — Ler um ponto e comparar duas aberturas

Que porcentagem passa em **0,60 mm**? Que parte da massa seca total passa nessa abertura e fica retida em **0,30 mm**, a peneira seguinte da tabela?

**Resolução.** Num gráfico, partiríamos de 0,60 mm no eixo x, subiríamos até a curva e seguiríamos na horizontal até o eixo y. A tabela dá as mesmas coordenadas do ponto. Em **x = 0,60 mm**, leia **y = 70% passante**.

Em 0,30 mm, passam 40%. Esses 40% fazem parte dos 70% que passam em 0,60 mm. A diferença é de **30 pontos percentuais**, então **30% da massa seca total** passou em 0,60 mm e ficou retida em 0,30 mm. Na tabela, os 150 g retidos nessa peneira correspondem a 30% de 500 g.

### Exercício 2 — Corrigir um valor impossível

Numa cópia da tabela, o passante em **0,15 mm** aparece como **90%**. Só esse valor mudou. Como você identifica o erro e recupera a porcentagem correta?

**Resolução.** Em 0,30 mm passam 40%. A abertura de 0,15 mm é menor, então por ela pode passar, no máximo, a mesma fração da massa. Os 90% ultrapassam esse limite.

Some o que ficou na peneira de 0,15 mm e nas de abertura maior. O retido acumulado é **50 + 100 + 150 + 50 = 350 g**. A massa passante é **500 − 350 = 150 g**. Divida 150 por 500 e multiplique por 100 para obter **30% passante**. Descontar só os 50 g retidos na peneira de 0,15 mm reproduz os 90% da cópia.

Se o enunciado traz massa úmida e teor de umidade, pratique como chegar à massa seca com os [exercícios de massa específica e teor de umidade dos solos](/pt/blog/massa-especifica-teor-de-umidade-solos-exercicios/).

Se a sua lista também pede para identificar a origem de um solo ou localizar o terreno que sustenta o pavimento, veja os [exercícios de solos e subleito na pavimentação](/pt/blog/solos-e-subleito-pavimentacao-exercicios/).

## Como revisar depois dos exercícios

Amanhã, cubra a coluna de passante e refaça a conta para uma abertura. Em outro dia, tente explicar de memória como descobrir a parcela da massa que fica entre duas aberturas. Buscar a resposta na memória em dias diferentes ajuda a lembrar por mais tempo.

Use os [flashcards de granulometria dos solos e porcentagem passante em português](/pt/catalog/packages/granulometria-solos-porcentagem-passante-flashcards/) para revisar em sessões espaçadas. Antes de virar cada cartão, tente responder de memória e diga a que massa a porcentagem se refere.

*O texto foi redigido com apoio de inteligência artificial. A imagem ilustrativa foi gerada por IA. Os dados dos exercícios são fictícios.*
