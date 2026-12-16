---
title: "Exercices corrigés sur les diagrammes de Venn à trois ensembles"
description: "Résolvez des exercices originaux sur les diagrammes de Venn à trois ensembles. Repérez les huit régions, vérifiez les effectifs et suivez les corrigés pas à pas."
date: "2026-10-18"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/96677b7f7c945be838719c7de0c1f464cac75fbb053b94a1df3ecd92e768f3a5.webp"
keywords:
  - "problèmes de diagrammes de Venn à trois ensembles"
  - "exercices de diagrammes de Venn à trois cercles"
  - "exactement deux ensembles"
  - "principe d’inclusion-exclusion"
  - "probabilités avec un diagramme de Venn"
---

Vingt-quatre photos appartiennent à la fois à A et à B. Dix d’entre elles appartiennent aussi à C. La région « A et B seulement » contient donc 14 photos. Si vous y inscrivez 24 et que vous placez aussi 10 au centre, vous comptez ces dix photos deux fois.

Pour remplir un diagramme de Venn à trois ensembles, partez du centre. Passez ensuite aux trois régions communes à deux ensembles seulement, puis aux trois régions propres à un seul ensemble. Terminez par la région à l’extérieur des cercles. Gardez à côté du dessin un tableau de ces huit régions. Chaque élément correspond à une seule ligne, ce qui aide à repérer un effectif manquant ou négatif.

![Sur une scène de théâtre en bois, un technicien se tient là où se superposent trois halos de lumière, l’un ambré, l’autre rose et le troisième bleu](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/96677b7f7c945be838719c7de0c1f464cac75fbb053b94a1df3ecd92e768f3a5.webp)

Les collections et les effectifs de cet article ont été inventés pour les exercices. Les effectifs sont des nombres entiers exacts. Pour les questions de probabilité, on tire au hasard un élément de la collection indiquée. Chaque élément a la même chance d’être choisi.

## Que recouvre « A et B » ?

On note `n(A)` l’effectif de A, c’est-à-dire le nombre d’éléments de cet ensemble. Le symbole `∩` désigne l’intersection et se lit « et ». Le symbole `∪` désigne la réunion et se lit « ou », avec la possibilité d’appartenir aux deux ensembles à la fois. L’effectif de A comprend toutes les régions de son cercle, y compris celles qu’il partage avec les autres cercles.

Un **effectif inclusif** comme `n(A ∩ B)` compte tous les éléments communs à A et à B, y compris ceux qui sont aussi dans C. Un **effectif exclusif** se limite à la région « A et B seulement », c’est-à-dire à la partie de l’intersection située hors de C.

| Formulation de l’énoncé | Le centre est-il compris ? | Régions à compter |
| --- | --- | --- |
| A et B, soit `n(A ∩ B)` | Oui | A et B seulement, plus le centre |
| A et B seulement, ou A et B sans C | Non | A et B seulement |
| Les trois ensembles, soit `n(A ∩ B ∩ C)` | C’est le centre | Le centre seul |

Dans ces exercices, l’énoncé précise si un effectif donné pour deux ensembles comprend le centre. Si vous rencontrez un énoncé où « A et B » est ambigu, clarifiez le sens avant de calculer. Pour passer de l’effectif inclusif à celui de « A et B seulement », retranchez une fois l’effectif du centre. Si l’effectif est exclusif, reportez-le tel quel.

## Remplir le tableau des huit régions

Une collection contient **120 photos**. L’ensemble A regroupe les photos où l’on voit de l’eau, B celles où l’on voit une personne et C celles qui ont été prises de nuit.

On a `n(A) = 58`, `n(B) = 52` et `n(C) = 44`. Les effectifs **inclusifs** des intersections deux à deux sont `n(A ∩ B) = 24`, `n(A ∩ C) = 20` et `n(B ∩ C) = 18`. Exactement **10** photos appartiennent aux trois ensembles.

Tracez un rectangle pour représenter toute la collection. Nommez-le `U` et indiquez qu’il contient 120 photos. À l’intérieur, tracez trois cercles nommés A, B et C. Disposez-les de façon à ce que chaque paire de cercles se chevauche et que les trois cercles aient une région en commun. Laissez de la place autour des cercles, à l’intérieur du rectangle.

Pour chaque photo, on peut poser trois questions. Appartient-elle à A ? À B ? À C ? Avec deux réponses possibles à chaque question, on obtient `2 × 2 × 2 = 8` combinaisons. La [leçon d’OpenStax sur les opérations avec trois ensembles](https://openstax.org/books/contemporary-mathematics/pages/1-5-set-operations-with-three-sets) (en anglais) présente ces huit régions et montre comment les remplir en partant du centre.

| Région | Dans A ? | Dans B ? | Dans C ? | Calcul | Effectif |
| --- | --- | --- | --- | --- | ---: |
| Les trois ensembles | Oui | Oui | Oui | Donné | 10 |
| A et B seulement | Oui | Oui | Non | 24 − 10 | 14 |
| A et C seulement | Oui | Non | Oui | 20 − 10 | 10 |
| B et C seulement | Non | Oui | Oui | 18 − 10 | 8 |
| A seulement | Oui | Non | Non | 58 − 14 − 10 − 10 | 24 |
| B seulement | Non | Oui | Non | 52 − 14 − 8 − 10 | 20 |
| C seulement | Non | Non | Oui | 44 − 10 − 8 − 10 | 16 |
| Aucun ensemble | Non | Non | Non | 120 − 102 | 18 |

Reportez les effectifs sur le diagramme dans cet ordre.

1. Placez **10** au centre, dans la région commune aux trois ensembles.
2. Placez **14** dans la partie commune à A et à B hors de C, **10** dans celle commune à A et à C hors de B et **8** dans celle commune à B et à C hors de A. Chacune de ces régions est commune à deux ensembles seulement.
3. Placez **24** dans « A seulement », **20** dans « B seulement » et **16** dans « C seulement ». Pour chaque ensemble, soustrayez de son effectif total les trois valeurs déjà inscrites dans son cercle.
4. Additionnez les sept effectifs à l’intérieur des cercles pour obtenir **102**, puis placez `120 − 102 = 18` hors des cercles, à l’intérieur du rectangle.

Le nombre 10 apparaît dans deux régions distinctes. L’une correspond à « A et C seulement », l’autre aux trois ensembles. Pour savoir où placer un effectif, regardez à quels ensembles appartiennent les éléments. Gardez aussi une ligne pour chaque région dont l’effectif est nul.

Pour retrouver les effectifs donnés, additionnez les lignes correspondantes. Les quatre régions de A donnent `24 + 14 + 10 + 10 = 58`, celles de B donnent `20 + 14 + 8 + 10 = 52` et celles de C donnent `16 + 10 + 8 + 10 = 44`. Vérifiez aussi les effectifs inclusifs des intersections. On retrouve `14 + 10 = 24` pour A et B, `10 + 10 = 20` pour A et C et `8 + 10 = 18` pour B et C. Enfin, la somme des huit effectifs vaut 120.

## Choisir les régions avant d’additionner

Les mots **exactement**, **au moins** et **seulement** déterminent les lignes à retenir. Sur votre dessin, hachurez légèrement les régions demandées avant d’additionner leurs effectifs. Vous retrouverez ces distinctions dans la [fiche d’exercices de l’Indian Hills Community College](https://webcontent.indianhills.edu/_myhills/courses/MAT110/documents/venn.pdf) (en anglais).

| Appartenance demandée | Lignes à additionner | Effectif |
| --- | --- | ---: |
| Exactement un ensemble | A seulement, B seulement, C seulement | 24 + 20 + 16 = 60 |
| Exactement deux ensembles | Les trois lignes avec deux « Oui » | 14 + 10 + 8 = 32 |
| Au moins deux ensembles | Les trois lignes avec deux « Oui » et celle du centre | 32 + 10 = 42 |
| Au moins un ensemble | Les sept lignes correspondant à l’intérieur des cercles | 102 |
| Aucun ensemble | La ligne « Aucun ensemble » | 18 |
| A ou B, sans C | A seulement, B seulement, A et B seulement | 24 + 20 + 14 = 58 |

Si vous additionnez les effectifs inclusifs donnés pour les photos, vous obtenez `24 + 20 + 18 = 62`. Chaque photo du centre est comptée trois fois, une fois dans chacune des intersections deux à deux.

Pour « exactement deux ensembles », retirez les trois contributions du centre avec `62 − 3 × 10 = 32`. Pour « au moins deux ensembles », comptez le centre une fois avec `62 − 2 × 10 = 42`. Dans le tableau, il suffit de sélectionner les régions voulues.

### Vérifier la réunion par le principe d’inclusion-exclusion

La réunion `A ∪ B ∪ C` regroupe les éléments qui appartiennent à au moins un ensemble. Le principe d’inclusion-exclusion permet de calculer son effectif. La formule utilise les effectifs inclusifs des intersections.

`n(A ∪ B ∪ C) = n(A) + n(B) + n(C) − n(A ∩ B) − n(A ∩ C) − n(B ∩ C) + n(A ∩ B ∩ C)`

Avec les effectifs de la collection de photos, on obtient le calcul suivant.

`58 + 52 + 44 − 24 − 20 − 18 + 10 = 102`

Quand on additionne les trois effectifs totaux, chaque photo du centre compte trois fois. Quand on soustrait les trois intersections deux à deux, on retire ces trois contributions. En ajoutant l’intersection des trois ensembles, on compte enfin chaque photo du centre une seule fois. Il reste `120 − 102 = 18` photos en dehors de la réunion.

Vérifiez l’effectif de la réunion et celui de chaque région. Même si la réunion a un effectif compris entre zéro et la taille de la collection, une région peut avoir un effectif négatif. La question 7 en donne un exemple.

## Choisir le dénominateur d’une probabilité conditionnelle

Revenons aux photos. Parmi celles où l’on voit une personne ou qui ont été prises de nuit, quelle proportion montre de l’eau ? Les photos qui remplissent les deux conditions font aussi partie du groupe. On cherche la probabilité de A sachant `B ∪ C`, que l’on note `P(A | B ∪ C)`.

Le dénominateur est l’effectif de la réunion de B et de C.

`n(B ∪ C) = 52 + 44 − 18 = 78`

Parmi ces 78 photos, celles qui montrent de l’eau se trouvent dans « A et B seulement », « A et C seulement » et au centre.

`14 + 10 + 10 = 34`

On obtient **`P(A | B ∪ C) = 34/78 = 17/39`**, soit environ 43,6 %. On retrouve le même numérateur avec `24 + 20 − 10 = 34`. Les deux intersections comprennent le centre. On retranche donc une fois son effectif.

Les 24 photos de « A seulement » restent en dehors du groupe défini par la condition. Diviser 34 par 120 donnerait la probabilité qu’une photo tirée dans la collection entière appartienne à la fois à A et à la réunion de B et de C.

La [leçon d’OpenStax sur les probabilités](https://openstax.org/books/introductory-statistics-2e/pages/3-3-two-basic-rules-of-probability) (en anglais) donne la règle générale `P(A | D) = P(A ∩ D) / P(D)`, avec `P(D) > 0`. Ici, D désigne `B ∪ C`. Comme toutes les photos ont la même chance d’être choisies, on calcule les deux probabilités sur un total de 120 photos. Ce dénominateur commun se simplifie dans le quotient `(34/120) / (78/120) = 34/78`.

Nos [exercices sur les tableaux à double entrée](/blog/conditional-probability-two-way-tables/) (en anglais) permettent de s’entraîner à choisir le groupe défini par la condition. Même quand les cercles se chevauchent, la question de l’indépendance reste à vérifier. Le [guide sur les événements incompatibles et les événements indépendants](/blog/mutually-exclusive-vs-independent-events/) (en anglais) montre comment faire.

Les [cartes de révision sur les événements incompatibles et indépendants](/fr/catalog/packages/mutually-exclusive-vs-independent-events-flashcards/) (cartes en anglais) permettent de comparer un effectif observé, comme les 18 photos communes à B et à C, à celui qu’on obtiendrait si les événements étaient indépendants.

## Sept exercices sur les diagrammes de Venn à trois ensembles

Faites les calculs sur papier. Pour chaque collection, tracez trois cercles dans un rectangle et recopiez les huit lignes du tableau en laissant les effectifs vides. Pour une question de probabilité, précisez sur quel groupe porte le tirage avant d’écrire une fraction. Essayez de résoudre chaque exercice avant de lire son corrigé.

### Questions 1 à 3 sur les effectifs qui comprennent le centre

Des archives contiennent **80 fiches**. Chaque fiche peut porter les étiquettes A, B et C. Il y a 40 fiches dans A, 34 dans B et 28 dans C. Les effectifs **inclusifs** sont de 18 pour l’intersection de A et de B, 14 pour celle de A et de C et 12 pour celle de B et de C. Six fiches portent les trois étiquettes.

1. Calculez les effectifs des huit régions, en comptant aussi les fiches qui ne portent aucune de ces étiquettes.
2. Combien de fiches appartiennent à exactement deux ensembles ? Combien appartiennent à au moins deux ensembles ? Si l’on tire une fiche au hasard, quelle est la probabilité qu’elle appartienne à exactement deux ensembles ?
3. Calculez la probabilité de A sachant que la fiche appartient à B ou à C. Indiquez le numérateur et le dénominateur avant de simplifier.

### Question 4 sur un centre à retrouver

Une autre collection contient **100 éléments**. Il y en a 50 dans A, 44 dans B et 36 dans C. Les effectifs **inclusifs** des intersections sont de 22 pour A et B, de 18 pour A et C et de 16 pour B et C. Dix-huit éléments n’appartiennent à aucun des ensembles.

4. Trouvez le nombre d’éléments qui appartiennent aux trois ensembles, puis remplissez les sept autres régions.

### Questions 5 et 6 à partir d’effectifs déjà répartis par région

Une nouvelle collection contient **60 éléments**. Le tableau donne les effectifs **exclusifs**, région par région.

| A seulement | B seulement | C seulement | A et B seulement | A et C seulement | B et C seulement | Les trois ensembles | Aucun ensemble |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 12 | 9 | 7 | 8 | 5 | 4 | 3 | 12 |

5. Trouvez l’effectif total de chaque ensemble et les trois effectifs d’intersection qui comprennent le centre. Faut-il soustraire 3 de l’effectif de 8 donné pour « A et B seulement » ?
6. Sachant qu’un élément appartient à au moins un ensemble, quelle est la probabilité qu’il appartienne à exactement deux ensembles ?

### Question 7 sur un relevé d’effectifs à vérifier

Un relevé porte sur **70 éléments**, dont 20 dans A, 30 dans B et 28 dans C. Il donne des effectifs **inclusifs** de 15 pour l’intersection de A et de B, de 14 pour celle de A et de C et de 12 pour celle de B et de C. D’après le relevé, cinq éléments appartiennent aux trois ensembles.

7. Le principe d’inclusion-exclusion donne une réunion de 42 éléments, un effectif plausible pour une collection de 70. Avec ces effectifs exacts, peut-on construire un diagramme de Venn valide ? Montrez quelle région permet de trancher.

## Corrigés détaillés

### 1. Six fiches au centre et seize à l’extérieur

Placez les 6 fiches données au centre, puis retranchez-les de chaque effectif inclusif.

`A et B seulement = 18 − 6 = 12`

`A et C seulement = 14 − 6 = 8`

`B et C seulement = 12 − 6 = 6`

Calculez ensuite les effectifs des régions propres à un seul ensemble. On obtient `A seulement = 40 − 12 − 8 − 6 = 14`, `B seulement = 34 − 12 − 6 − 6 = 10` et `C seulement = 28 − 8 − 6 − 6 = 8`.

| A seulement | B seulement | C seulement | A et B seulement | A et C seulement | B et C seulement | Les trois ensembles | Aucun ensemble |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 14 | 10 | 8 | 12 | 8 | 6 | 6 | 16 |

Les sept régions à l’intérieur des cercles donnent `14 + 10 + 8 + 12 + 8 + 6 + 6 = 64`. Il reste `80 − 64 = 16` fiches à l’extérieur. Pour A, on retrouve bien `14 + 12 + 8 + 6 = 40`. Vérifiez de la même façon les effectifs de B et de C et les effectifs inclusifs des intersections.

### 2. Combien de fiches appartiennent à exactement deux ensembles ?

**`12 + 8 + 6 = 26` fiches** appartiennent à exactement deux ensembles. Pour « au moins deux », ajoutez les fiches du centre une fois. On obtient `26 + 6 = 32` fiches.

Pour calculer la probabilité d’appartenir à exactement deux ensembles, prenez les 80 fiches au dénominateur. On obtient **`26/80 = 13/40`**, soit 32,5 %. Avec 32 au numérateur, on calculerait la probabilité d’appartenir à au moins deux ensembles.

### 3. Cinquante fiches au dénominateur

La condition limite le tirage aux fiches de B ou de C. Le dénominateur vaut donc `34 + 28 − 12 = 50`. Dans ce groupe, `12 + 8 + 6 = 26` fiches appartiennent à A. On obtient **`P(A | B ∪ C) = 26/50 = 13/25`**, soit 52 %.

Les effectifs inclusifs donnent aussi `18 + 14 − 6 = 26`. Les fiches du centre comptent là aussi une seule fois au numérateur.

### 4. Retrouver la réunion à partir de la région extérieure

Dix-huit éléments sont hors des cercles. La réunion en contient donc **82**, puisque `100 − 18 = 82`. Notez `x` l’effectif inconnu au centre et appliquez le principe d’inclusion-exclusion.

`82 = 50 + 44 + 36 − 22 − 18 − 16 + x = 74 + x`

On obtient **`x = 8`**. Placez 8 au centre et remplissez les autres régions en allant vers l’extérieur.

| A seulement | B seulement | C seulement | A et B seulement | A et C seulement | B et C seulement | Les trois ensembles | Aucun ensemble |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 18 | 14 | 10 | 14 | 10 | 8 | 8 | 18 |

Par exemple, « A et B seulement » contient `22 − 8 = 14` éléments et « A seulement » en contient `50 − 14 − 10 − 8 = 18`. Les sept effectifs à l’intérieur des cercles totalisent 82. En ajoutant les 18 éléments à l’extérieur, on retrouve les 100 éléments de la collection.

### 5. Ajouter le centre à un effectif exclusif

Pour chaque ensemble, additionnez les effectifs de ses quatre régions.

- Pour **A**, `12 + 8 + 5 + 3 = 28`
- Pour **B**, `9 + 8 + 4 + 3 = 24`
- Pour **C**, `7 + 5 + 4 + 3 = 19`

On ajoute le centre à chaque effectif exclusif pour retrouver l’effectif de l’intersection. Cela donne `8 + 3 = 11` pour **A et B**, `5 + 3 = 8` pour **A et C** et `4 + 3 = 7` pour **B et C**.

Gardez le 8 tel quel dans « A et B seulement ». Cette région exclut déjà le centre. Retrancher 3 enlèverait trois éléments qui appartiennent bien à cette région.

### 6. Calculer la probabilité parmi les 48 éléments à l’intérieur

Il y a `8 + 5 + 4 = 17` éléments dans exactement deux ensembles et `60 − 12 = 48` éléments dans au moins un ensemble. La probabilité demandée est donc **`17/48`**, soit environ **35,4 %**.

Le rapport `17/60` donnerait la probabilité d’appartenir à exactement deux ensembles dans la collection entière. La condition retire du dénominateur les 12 éléments à l’extérieur des cercles.

### 7. Un effectif négatif suffit à invalider le relevé

Les régions « A et B seulement », « A et C seulement » et « B et C seulement » auraient respectivement pour effectif `15 − 5 = 10`, `14 − 5 = 9` et `12 − 5 = 7`. Pour « A seulement », il resterait alors le résultat suivant.

`20 − 10 − 9 − 5 = −4`

**Les effectifs sont incohérents.** L’effectif de « A seulement » doit être positif ou nul. Les régions « A et B seulement » et « A et C seulement », ajoutées au centre, exigent déjà `10 + 9 + 5 = 24` éléments dans A, alors que le relevé en donne 20.

Le calcul de la réunion donne bien `20 + 30 + 28 − 15 − 14 − 12 + 5 = 42`. Si l’on vérifie seulement que 42 est compris entre 0 et 70, la contradiction passe inaperçue. L’effectif de chaque région disjointe doit être un nombre entier positif ou nul. En additionnant les bonnes régions, on doit aussi retrouver tous les effectifs fournis.

Remplacer −4 par zéro ferait passer l’effectif de A à 24 si toutes les autres régions gardaient les mêmes valeurs. Ce résultat contredirait les 20 annoncés. Plusieurs données du relevé pourraient être en cause. Avant de recommencer, vérifiez les effectifs d’origine et clarifiez si les valeurs données pour deux ensembles devaient inclure le centre.

## Une carte de révision pour l’étape qui vous a posé problème

Si vous vous trompez dans un exercice, repérez d’abord le choix qui a mené à l’erreur. Gardez la reconstruction des huit régions comme exercice sur papier. Pour vous rappeler l’étape qui vous a posé problème, créez une carte courte.

| Recto | Verso |
| --- | --- |
| `n(A ∩ B)` vaut 19 et 7 éléments appartiennent aux trois ensembles. Combien sont dans « A et B seulement » ? | 12. L’effectif inclusif comprend le centre. Soustrayez 7 une fois. |
| Quelles régions faut-il compter pour « exactement deux ensembles » dans un diagramme de Venn à trois ensembles ? | A et B seulement, A et C seulement, B et C seulement. Le centre est exclu. |
| Pour calculer la probabilité de A sachant `B ∪ C`, quel groupe fournit le dénominateur ? | Tous les éléments de B ou de C, y compris ceux qui sont dans les deux. L’effectif de ce groupe doit être strictement positif. |
| L’effectif de la réunion est plausible, mais une région exclusive a un effectif négatif. Le diagramme est-il valide ? | Non. Chaque région disjointe doit avoir un effectif positif ou nul. Cette vérification s’applique même si le total de la réunion semble possible. |

Pour continuer à calculer des effectifs d’intersection avec ou sans le centre, à choisir le dénominateur ou à repérer des effectifs impossibles, essayez les [cartes de révision sur les diagrammes de Venn à trois ensembles](/fr/catalog/packages/three-set-venn-diagram-flashcards/) (cartes en anglais).

Le [guide pour créer de meilleures cartes de révision](/blog/how-to-make-better-flashcards/) (en anglais) montre comment poser une question qui demande de retrouver une seule information précise. Après avoir revu la carte, reprenez l’exercice manqué avec un diagramme vierge. Indiquez quels effectifs sont inclusifs ou exclusifs avant de remplir le centre.

*Des outils d’IA ont aidé à rechercher les sources, à rédiger et à relire le texte, à créer les exercices et à illustrer l’article. Les effectifs et les fractions ont été vérifiés par calcul informatique. Les données ont été inventées pour l’entraînement. La relecture éditoriale s’est faite sans validation par un spécialiste humain.*
